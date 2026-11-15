'use strict';
const express = require('express');
const path = require('node:path');
const {
  validateTitle, validatePriority, validateDescription,
  canEdit, canArchive, validateTransition, sortByPriority
} = require('./domain');
const { verifyPassword, createSessionStore, readSessionCookie } = require('./auth');
const { createTaskRepository } = require('./repositories/taskRepository');
const { createTaskService } = require('./services/taskCreation');

function createApp(pool, sessions = createSessionStore()) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  app.use(express.static(path.join(__dirname, '..', 'frontend')));

  const getUser = req => sessions.get(readSessionCookie(req.headers.cookie));
  const needLogin = (req, res, next) => {
    req.user = getUser(req);
    if (!req.user) return res.status(401).json({ error: 'Bejelentkezés szükséges.' });
    next();
  };
  const handle = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
  const validId = raw => /^[1-9]\d*$/.test(raw) && Number.isSafeInteger(Number(raw));
  const error = (res, status, message) => res.status(status).json({ error: message });

  app.get('/api/health', handle(async (req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  }));

  app.post('/api/login', handle(async (req, res) => {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || typeof password !== 'string' ||
        username.length > 40 || password.length > 256) {
      return error(res, 400, 'Hibás bejelentkezési adatok.');
    }
    const [rows] = await pool.execute(
      'SELECT id, username, display_name, role, password_hash FROM users WHERE username = ?',
      [username]
    );
    const record = rows[0];
    if (!record || !verifyPassword(password, record.password_hash)) {
      return error(res, 401, 'Hibás felhasználónév vagy jelszó.');
    }
    const user = { id: record.id, username: record.username, name: record.display_name, role: record.role };
    const token = sessions.add(user);
    res.cookie('mb_session', token, {
      httpOnly: true, sameSite: 'strict', secure: process.env.APP_ENV === 'production',
      maxAge: 8 * 60 * 60 * 1000, path: '/'
    });
    res.json({ user });
  }));

  app.post('/api/logout', needLogin, (req, res) => {
    sessions.delete(readSessionCookie(req.headers.cookie));
    res.clearCookie('mb_session', { path: '/', sameSite: 'strict' });
    res.status(204).end();
  });

  app.get('/api/me', needLogin, (req, res) => res.json({ user: req.user }));

  app.get('/api/tasks', needLogin, handle(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const priority = typeof req.query.priority === 'string' ? req.query.priority : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
    if (!['newest', 'priority'].includes(sort)) return error(res, 400, 'Hibás rendezés.');
    if (Array.from(search).length > 80) return error(res, 400, 'Túl hosszú keresőkifejezés.');
    if (status && !['TODO', 'IN_PROGRESS', 'DONE'].includes(status)) return error(res, 400, 'Hibás státuszszűrő.');
    if (priority && !validatePriority(priority)) return error(res, 400, 'Hibás prioritásszűrő.');
    const [rows] = await pool.execute(
      `SELECT t.id, t.title, t.description, t.priority, t.status, t.owner_id,
              u.display_name AS owner_name
         FROM tasks t JOIN users u ON u.id=t.owner_id
        WHERE t.archived_at IS NULL
          AND (? = '' OR LOCATE(?, t.title) > 0)
          AND (? = '' OR t.status = ?)
          AND (? = '' OR t.priority = ?)
        ORDER BY t.id DESC LIMIT 100`,
      [search, search, status, status, priority, priority]
    );
    // Az aktuális, legfeljebb 100 találatot rendezzük.
    res.json({ tasks: sort === 'priority' ? sortByPriority(rows) : rows });
  }));

  app.get('/api/tasks/:id', needLogin, handle(async (req, res) => {
    if (!validId(req.params.id)) return error(res, 400, 'Hibás feladatazonosító.');
    const [rows] = await pool.execute(
      'SELECT id, title, description, priority, status, owner_id FROM tasks WHERE id=? AND archived_at IS NULL',
      [Number(req.params.id)]
    );
    if (!rows[0]) return error(res, 404, 'Nincs ilyen feladat.');
    res.json({ task: rows[0] });
  }));

  app.post('/api/tasks', needLogin, handle(async (req, res) => {
    const service = createTaskService(createTaskRepository(pool));
    const outcome = await service.create(req.body, req.user);
    if (outcome.error) return error(res, outcome.status, outcome.error);
    return res.status(outcome.status).json({ task: outcome.task });
  }));

  app.patch('/api/tasks/:id', needLogin, handle(async (req, res) => {
    if (!validId(req.params.id)) return error(res, 400, 'Hibás feladatazonosító.');
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) return error(res, 400, 'Hibás adatok.');
    const allowed = ['title', 'description', 'priority', 'status'];
    const keys = Object.keys(body);
    if (!keys.length || keys.some(key => !allowed.includes(key))) return error(res, 400, 'Hibás módosítási mező.');
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute(
        'SELECT id, owner_id, title, description, priority, status FROM tasks WHERE id=? AND archived_at IS NULL FOR UPDATE',
        [Number(req.params.id)]
      );
      const old = rows[0];
      if (!old) { await conn.rollback(); return error(res, 404, 'Nincs ilyen feladat.'); }
      if (!canEdit(req.user.role, req.user.id, old.owner_id)) {
        await conn.rollback(); return error(res, 403, 'Nincs jogosultság a módosításhoz.');
      }
      const titleCheck = Object.hasOwn(body, 'title') ? validateTitle(body.title) : { ok: true, value: old.title };
      const description = Object.hasOwn(body, 'description') ? body.description : old.description;
      const priority = Object.hasOwn(body, 'priority') ? body.priority : old.priority;
      const status = Object.hasOwn(body, 'status') ? body.status : old.status;
      if (!titleCheck.ok || !validateDescription(description) || !validatePriority(priority)) {
        await conn.rollback(); return error(res, 400, titleCheck.ok ? 'Érvénytelen leírás vagy prioritás.' : titleCheck.message);
      }
      const transition = validateTransition(old.status, status);
      if (!transition.ok) {
        await conn.rollback(); return error(res, transition.code, 'Nem engedélyezett státuszváltás.');
      }
      await conn.execute(
        'UPDATE tasks SET title=?, description=?, priority=?, status=? WHERE id=?',
        [titleCheck.value, description, priority, status, old.id]
      );
      if (transition.changed) {
        await conn.execute(
          'INSERT INTO task_events (task_id, actor_id, from_status, to_status) VALUES (?, ?, ?, ?)',
          [old.id, req.user.id, old.status, status]
        );
      }
      await conn.commit();
      res.json({ task: { id: old.id, title: titleCheck.value, description, priority, status, owner_id: old.owner_id } });
    } catch (cause) {
      try { await conn.rollback(); } catch {}
      throw cause;
    } finally { conn.release(); }
  }));

  app.delete('/api/tasks/:id', needLogin, handle(async (req, res) => {
    if (!canArchive(req.user.role)) return error(res, 403, 'Csak admin archiválhat.');
    if (!validId(req.params.id)) return error(res, 400, 'Hibás feladatazonosító.');
    const [result] = await pool.execute(
      'UPDATE tasks SET archived_at=NOW() WHERE id=? AND archived_at IS NULL',
      [Number(req.params.id)]
    );
    if (!result.affectedRows) return error(res, 404, 'Nincs ilyen feladat.');
    res.status(204).end();
  }));

  app.use((req, res) => res.status(404).json({ error: 'Ismeretlen végpont.' }));
  app.use((err, req, res, next) => {
    console.error('API-hiba:', err);
    if (err.type === 'entity.parse.failed') return error(res, 400, 'Érvénytelen JSON-törzs.');
    if (err.type === 'entity.too.large') return error(res, 413, 'Túl nagy kérés.');
    return error(res, 500, 'Belső szerverhiba.');
  });
  return app;
}

module.exports = { createApp };
