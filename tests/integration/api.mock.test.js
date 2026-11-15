'use strict';
const request = require('supertest');
const { createApp } = require('../../backend/app');
const { hashPassword, createSessionStore } = require('../../backend/auth');

const PASSWORD = 'tanmuhely-eros-jelszo-2026';

// Itt a MySQL műveleteket helyettesítjük. A valódi adatbázist az L09 teszteli!
function createFakePool() {
  const user = {
    id: 2, username: 'anna', display_name: 'Anna', role: 'member',
    password_hash: hashPassword(PASSWORD)
  };
  const tasks = [
    { id: 7, title: 'Házi feladat', description: '', priority: 'LOW',
      status: 'TODO', owner_id: 2, owner_name: 'Anna' },
    { id: 9, title: 'Fontos ügy', description: '', priority: 'HIGH',
      status: 'TODO', owner_id: 2, owner_name: 'Anna' },
    { id: 8, title: 'Közepes munka', description: '', priority: 'MEDIUM',
      status: 'TODO', owner_id: 2, owner_name: 'Anna' }
  ];
  return {
    user,
    tasks,
    query: jest.fn(async sql => {
      if (sql !== 'SELECT 1') throw new Error('Váratlan SQL a health végponton.');
      return [[{ '1': 1 }]];
    }),
    execute: jest.fn(async (sql, params) => {
      if (sql.includes('FROM users WHERE username')) {
        return [[params[0] === user.username ? user : undefined].filter(Boolean)];
      }
      if (sql.includes('FROM tasks t JOIN users')) return [tasks];
      if (sql.includes('INSERT INTO tasks')) return [{ insertId: 51 }];
      throw new Error(`A mock nem ismeri ezt az SQL-hívást: ${sql.slice(0, 90)}`);
    })
  };
}

let fakePool;
let browser;
let app;

beforeEach(() => {
  fakePool = createFakePool();
  app = createApp(fakePool, createSessionStore());
  browser = request.agent(app); // A kliens megtartja a session cookie-t.
});

async function loginAs(role = 'member') {
  fakePool.user.role = role;
  const result = await browser.post('/api/login').send({
    username: 'anna', password: PASSWORD
  });
  expect(result.status).toBe(200);
  return result;
}

describe('ILT: útvonal + middleware + autentikáció + válasz', () => {
  test('GET /api/health valóban meghívja a DB-függőséget', async () => {
    const result = await request(app).get('/api/health');
    expect(result.status).toBe(200);
    expect(result.body).toEqual({ status: 'ok' });
    expect(fakePool.query).toHaveBeenCalledWith('SELECT 1');
  });

  test('Bejelentkezés nélkül a védett végpont 401', async () => {
    const result = await browser.get('/api/tasks');
    expect(result.status).toBe(401);
    expect(fakePool.execute).not.toHaveBeenCalled();
  });

  test('Hibás jelszóra 401, nem kapunk bejelentkezett munkamenetet', async () => {
    const rejected = await browser.post('/api/login').send({
      username: 'anna', password: 'nem-a-valodi-jelszo'
    });
    expect(rejected.status).toBe(401);
    expect((await browser.get('/api/me')).status).toBe(401);
  });

  test('Login → /api/me → logout → újabb /api/me', async () => {
    const logged = await loginAs();
    expect(logged.headers['set-cookie']).toBeDefined();
    expect(logged.headers['set-cookie'][0]).toMatch(/HttpOnly/);
    const current = await browser.get('/api/me');
    expect(current.status).toBe(200);
    expect(current.body.user.role).toBe('member');
    expect((await browser.post('/api/logout')).status).toBe(204);
    expect((await browser.get('/api/me')).status).toBe(401);
  });

  test('Ismeretlen API-végpontra 404', async () => {
    const result = await browser.get('/api/nem-letezik');
    expect(result.status).toBe(404);
  });

  test('Sérült JSON-törzsre 400, nem belső 500-as hiba', async () => {
    const result = await browser.post('/api/tasks')
      .set('Content-Type', 'application/json')
      .send('{"title":');
    expect(result.status).toBe(400);
    expect(result.body.error).toMatch(/JSON/);
  });
});

describe('ILT: jogosultság, validáció, szolgáltatás és repository kapcsolat', () => {
  test('Viewer nem hozhat létre feladatot, INSERT nem fut', async () => {
    await loginAs('viewer');
    fakePool.execute.mockClear();
    const result = await browser.post('/api/tasks').send({ title: 'Új feladat' });
    expect(result.status).toBe(403);
    expect(fakePool.execute).not.toHaveBeenCalled();
  });

  test('81 karakteres cím elutasítva, INSERT nem fut', async () => {
    await loginAs();
    fakePool.execute.mockClear();
    const result = await browser.post('/api/tasks').send({ title: 'A'.repeat(81) });
    expect(result.status).toBe(400);
    expect(fakePool.execute).not.toHaveBeenCalled();
  });

  test('Érvényes cím: trim, 201, helyes paraméterezett SQL', async () => {
    await loginAs();
    fakePool.execute.mockClear();
    const result = await browser.post('/api/tasks').send({ title: '  Házi teszt  ' });
    expect(result.status).toBe(201);
    expect(result.body.task).toMatchObject({
      id: 51, title: 'Házi teszt', priority: 'MEDIUM', owner_id: 2, status: 'TODO'
    });
    expect(fakePool.execute).toHaveBeenCalledTimes(1);
    const [sql, params] = fakePool.execute.mock.calls[0];
    expect(sql).toContain('VALUES (?, ?, ?, ?)');
    expect(params).toEqual(['Házi teszt', '', 'MEDIUM', 2]);
  });

  test('GET /api/tasks?sort=priority rendez, a poolból kapott adatot nem írja át', async () => {
    await loginAs();
    const result = await browser.get('/api/tasks?sort=priority');
    expect(result.status).toBe(200);
    expect(result.body.tasks.map(task => task.id)).toEqual([9, 8, 7]);
    expect(fakePool.tasks.map(task => task.id)).toEqual([7, 9, 8]);
  });

  test('Érvénytelen sort= érték 400 és nem indít adatlekérést', async () => {
    await loginAs();
    fakePool.execute.mockClear();
    const result = await browser.get('/api/tasks?sort=szuper');
    expect(result.status).toBe(400);
    expect(fakePool.execute).not.toHaveBeenCalled();
  });

  test('Érvénytelen státuszszűrő 400 és nem indít adatlekérést', async () => {
    await loginAs();
    fakePool.execute.mockClear();
    const result = await browser.get('/api/tasks?status=CANCELLED');
    expect(result.status).toBe(400);
    expect(fakePool.execute).not.toHaveBeenCalled();
  });

  test('Nem létező numerikus azonosító helyett hibás ID 400', async () => {
    await loginAs();
    fakePool.execute.mockClear();
    const result = await browser.get('/api/tasks/abc');
    expect(result.status).toBe(400);
    expect(fakePool.execute).not.toHaveBeenCalled();
  });
});
