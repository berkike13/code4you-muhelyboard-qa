'use strict';
// Oktatási biztonsági regresszió. Csak az izolált muhelyboard_test használható.
if (process.env.APP_ENV !== 'test' || process.env.DB_NAME !== 'muhelyboard_test') {
  throw new Error('A biztonsági tesztek kizárólag az izolált test DB-vel futtathatók.');
}
const request = require('supertest');
const { createApp } = require('../../backend/app');
const { createSessionStore } = require('../../backend/auth');
const { TEST_PASSWORD, resetTestData, pool } = require('../helpers/testDb');

let ids;
let app;
let anna;

beforeEach(async () => {
  ids = await resetTestData(); // Ellenőrzi a tényleges SELECT DATABASE() eredményt is.
  app = createApp(pool, createSessionStore());
  anna = request.agent(app);
});

afterAll(async () => { await pool.end(); });

async function login(agent, username) {
  const response = await agent.post('/api/login').send({ username, password: TEST_PASSWORD });
  expect(response.status).toBe(200);
  return response;
}

async function insertTask(ownerId, title = 'Béla saját feladata') {
  const [result] = await pool.execute(
    'INSERT INTO tasks(title, description, priority, owner_id) VALUES (?, ?, ?, ?)',
    [title, 'Biztonsági minta', 'MEDIUM', ownerId]
  );
  return result.insertId;
}

describe('SEC-01: belépés és munkamenet-védelem', () => {
  test('A védett végpont bejelentkezés nélkül 401', async () => {
    const response = await request(app).get('/api/tasks');
    expect(response.status).toBe(401);
  });

  test('A munkamenet-cookie HttpOnly és SameSite=Strict', async () => {
    const response = await login(anna, 'anna');
    const cookie = response.headers['set-cookie'][0];
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
    expect(cookie).not.toMatch(/password/i);
  });

  test('Kijelentkezés után a régi session nem jogosít', async () => {
    await login(anna, 'anna');
    expect((await anna.get('/api/me')).status).toBe(200);
    expect((await anna.post('/api/logout')).status).toBe(204);
    expect((await anna.get('/api/me')).status).toBe(401);
  });
});

describe('SEC-02: jogosultság szerveren, nem csupán a UI-ban', () => {
  test('A viewer nem hozhat létre feladatot és nem módosítja a DB-t', async () => {
    const viewer = request.agent(app);
    await login(viewer, 'nezelo');
    const response = await viewer.post('/api/tasks').send({title: 'Tiltott mentés'});
    expect(response.status).toBe(403);
    const [rows] = await pool.query('SELECT COUNT(*) AS n FROM tasks');
    expect(Number(rows[0].n)).toBe(0);
  });

  test('A member nem módosíthatja a másik tag feladatát (IDOR védelem)', async () => {
    const id = await insertTask(ids.bela);
    await login(anna, 'anna');
    const response = await anna.patch(`/api/tasks/${id}`).send({ title: 'Illetéktelen átírás' });
    expect(response.status).toBe(403);
    const [rows] = await pool.execute('SELECT title FROM tasks WHERE id=?', [id]);
    expect(rows[0].title).toBe('Béla saját feladata');
  });

  test('A nem admin felhasználó archiválása 403, nincs mellékhatás', async () => {
    const id = await insertTask(ids.anna);
    await login(anna, 'anna');
    expect((await anna.delete(`/api/tasks/${id}`)).status).toBe(403);
    const [rows] = await pool.execute('SELECT archived_at FROM tasks WHERE id=?', [id]);
    expect(rows[0].archived_at).toBeNull();
  });
});

describe('SEC-03: bemenetek és adatintegritás', () => {
  test('SQL-vezérlőnek tűnő keresőszöveg nem változtatja meg a találatokat', async () => {
    await insertTask(ids.anna, 'Látható feladat');
    await login(anna, 'anna');
    const response = await anna.get('/api/tasks').query({ search: "%' OR 1=1 --" });
    expect(response.status).toBe(200);
    expect(response.body.tasks).toHaveLength(0);
  });

  test('HTML-szerű cím adatként tárolódik, nem parancsként', async () => {
    await login(anna, 'anna');
    const payload = '<img src=x onerror=alert(1)>';
    const response = await anna.post('/api/tasks').send({ title: payload });
    expect(response.status).toBe(201);
    const [rows] = await pool.execute('SELECT title FROM tasks WHERE id=?', [response.body.task.id]);
    expect(rows[0].title).toBe(payload);
    // A tényleges DOM-értelmezést az L11 UI-teszteli: textContent, nem innerHTML.
  });

  test('Sérült JSON-törzs 400; túl nagy kérés 413', async () => {
    await login(anna, 'anna');
    const bad = await anna.post('/api/tasks').set('Content-Type', 'application/json').send('{"title":');
    expect(bad.status).toBe(400);
    const huge = await anna.post('/api/tasks').send({ title: 'A'.repeat(40000) });
    expect(huge.status).toBe(413);
  });
});
