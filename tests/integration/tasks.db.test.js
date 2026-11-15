'use strict';
const request = require('supertest');
const { createApp } = require('../../backend/app');
const { createSessionStore } = require('../../backend/auth');
const { TEST_PASSWORD, resetTestData, taskCount, pool } = require('../helpers/testDb');

let users;
let app;
let browser;

// Kizárólag az elkülönített muhelyboard_test adatbázist módosítjuk.
beforeEach(async () => {
  users = await resetTestData();
  app = createApp(pool, createSessionStore());
  browser = request.agent(app);
});

afterAll(async () => {
  await pool.end();
});

async function login(username = 'anna') {
  const result = await browser.post('/api/login').send({
    username, password: TEST_PASSWORD
  });
  expect(result.status).toBe(200);
}

async function insertTask(ownerId, title = 'Egy mentett feladat') {
  const [result] = await pool.execute(
    'INSERT INTO tasks(title, description, priority, owner_id) VALUES (?, ?, ?, ?)',
    [title, '', 'MEDIUM', ownerId]
  );
  return result.insertId;
}

describe('Valódi MySQL-integráció: API, adatok, jogosultság', () => {
  test('A health végpont eléri a tényleges MySQL szervert', async () => {
    const res = await browser.get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('Létrehozás: HTTP 201 után a rekord tényleg megjelenik a táblában', async () => {
    await login('anna');
    const result = await browser.post('/api/tasks').send({
      title: '  Integrációs próba  ', priority: 'HIGH'
    });
    expect(result.status).toBe(201);
    const [rows] = await pool.execute('SELECT title, priority, status, owner_id FROM tasks WHERE id=?', [result.body.task.id]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      title: 'Integrációs próba', priority: 'HIGH', status: 'TODO', owner_id: users.anna
    });
  });

  test('Hibás címnél 400 és egyetlen rekord sem keletkezik', async () => {
    await login('anna');
    const result = await browser.post('/api/tasks').send({ title: 'A'.repeat(81) });
    expect(result.status).toBe(400);
    expect(await taskCount()).toBe(0);
  });

  test('Viewer írása 403, adatbázisbeli mellékhatás nélkül', async () => {
    await login('nezelo');
    const result = await browser.post('/api/tasks').send({ title: 'Tiltott feladat' });
    expect(result.status).toBe(403);
    expect(await taskCount()).toBe(0);
  });

  test('Member más feladatát nem módosíthatja, az eredeti cím megmarad', async () => {
    const id = await insertTask(users.bela, 'Béla eredeti feladata');
    await login('anna');
    const result = await browser.patch(`/api/tasks/${id}`).send({ title: 'Jogtalan módosítás' });
    expect(result.status).toBe(403);
    const [rows] = await pool.execute('SELECT title FROM tasks WHERE id=?', [id]);
    expect(rows[0].title).toBe('Béla eredeti feladata');
  });

  test('Engedélyezett státuszváltások naplózódnak, no-op nem naplóz', async () => {
    const id = await insertTask(users.anna);
    await login('anna');
    expect((await browser.patch(`/api/tasks/${id}`).send({ status: 'IN_PROGRESS' })).status).toBe(200);
    expect((await browser.patch(`/api/tasks/${id}`).send({ status: 'DONE' })).status).toBe(200);
    expect((await browser.patch(`/api/tasks/${id}`).send({ status: 'DONE' })).status).toBe(200);
    const [events] = await pool.execute('SELECT from_status, to_status FROM task_events WHERE task_id=? ORDER BY id', [id]);
    expect(events.map(x => [x.from_status, x.to_status])).toEqual([
      ['TODO', 'IN_PROGRESS'], ['IN_PROGRESS', 'DONE']
    ]);
  });

  test('Tiltott TODO→DONE ugrás után változatlan DB-állapot és nulla esemény', async () => {
    const id = await insertTask(users.anna);
    await login('anna');
    const result = await browser.patch(`/api/tasks/${id}`).send({ status: 'DONE' });
    expect(result.status).toBe(409);
    const [rows] = await pool.execute('SELECT status FROM tasks WHERE id=?', [id]);
    const [events] = await pool.execute('SELECT id FROM task_events WHERE task_id=?', [id]);
    expect(rows[0].status).toBe('TODO');
    expect(events).toHaveLength(0);
  });

  test('Archiválás: csak admin, a rekord megmarad, a listából eltűnik', async () => {
    const id = await insertTask(users.anna);
    await login('admin');
    const result = await browser.delete(`/api/tasks/${id}`);
    expect(result.status).toBe(204);
    const [rows] = await pool.execute('SELECT archived_at FROM tasks WHERE id=?', [id]);
    expect(rows).toHaveLength(1);
    expect(rows[0].archived_at).not.toBeNull();
    const list = await browser.get('/api/tasks');
    expect(list.status).toBe(200);
    expect(list.body.tasks).toHaveLength(0);
  });

  test('SQL-mezőbe írt speciális keresőszöveg nem módosítja a lekérdezést', async () => {
    await insertTask(users.anna, 'Közönséges feladat');
    await login('anna');
    const malicious = "%' OR 1=1 --";
    const noMatch = await browser.get('/api/tasks').query({ search: malicious });
    expect(noMatch.status).toBe(200);
    expect(noMatch.body.tasks).toHaveLength(0);
    const yesMatch = await browser.get('/api/tasks').query({ search: 'Közönséges' });
    expect(yesMatch.status).toBe(200);
    expect(yesMatch.body.tasks).toHaveLength(1);
  });

  test('MySQL idegen kulcs tiltja a nem létező feladattulajdonost', async () => {
    await expect(pool.execute(
      'INSERT INTO tasks(title, description, priority, owner_id) VALUES (?, ?, ?, ?)',
      ['Árva feladat', '', 'MEDIUM', 2147483647]
    )).rejects.toMatchObject({ code: 'ER_NO_REFERENCED_ROW_2' });
    expect(await taskCount()).toBe(0);
  });

  test('Valódi tranzakció: ROLLBACK után nincs elmentett rekord', async () => {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute(
        'INSERT INTO tasks(title, description, priority, owner_id) VALUES (?, ?, ?, ?)',
        ['Visszagörgetett feladat', '', 'LOW', users.anna]
      );
      await conn.rollback();
    } finally {
      conn.release();
    }
    expect(await taskCount()).toBe(0);
  });
});
