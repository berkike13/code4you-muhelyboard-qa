'use strict';
if (process.env.APP_ENV !== 'test' || process.env.DB_NAME !== 'muhelyboard_test') {
  throw new Error('E2E leállítva: csak muhelyboard_test + APP_ENV=test engedélyezett.');
}
const { test, expect } = require('@playwright/test');
const { resetTestData, TEST_PASSWORD, pool } = require('../helpers/testDb');

// A tesztek SZÁNDÉKOSAN sorosak: közös tesztadatbázist nulláznak.
test.describe.configure({mode:'serial'});

test.beforeEach(async () => {
  await resetTestData(); // SELECT DATABASE() védelem és pontosan ismert tesztállapot.
});

test.afterAll(async () => {
  await pool.end();
});

async function signIn(page, username) {
  await page.goto('/');
  await expect(page.locator('#loginView')).toBeVisible();
  await page.locator('#username').fill(username);
  await page.locator('#password').fill(TEST_PASSWORD);
  await page.getByRole('button',{name:'Belépés'}).click();
  await expect(page.locator('#boardView')).toBeVisible();
}

async function createTask(page,title) {
  await page.locator('#taskTitle').fill(title);
  await page.locator('#taskDescription').fill('E2E ellenőrzés');
  await page.locator('#taskPriority').selectOption('HIGH');
  await page.getByRole('button',{name:'Feladat létrehozása'}).click();
  await expect(page.locator('.task-card').filter({hasText:title})).toBeVisible();
}

test('E2E-01: bejelentkezés után a szerveroldali szerepkör megjelenik', async ({page}) => {
  await signIn(page,'anna');
  await expect(page.locator('#identity')).toContainText('Anna (member)');
  await page.getByRole('button',{name:'Kijelentkezés'}).click();
  await expect(page.locator('#loginView')).toBeVisible();
});

test('E2E-02: a böngészőből létrehozott feladat valóban a MySQL-be kerül', async ({page}) => {
  await signIn(page,'anna');
  const title='Teljes lánc ellenőrzése';
  await createTask(page,title);
  const [rows] = await pool.execute('SELECT title, priority, status FROM tasks WHERE title=?',[title]);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({title,priority:'HIGH',status:'TODO'});
});

test('E2E-03: két UI-állapotváltás két külön MySQL eseményt hoz létre', async ({page}) => {
  await signIn(page,'anna');
  const title='Állapotváltás UI-ból';
  await createTask(page,title);
  let card=page.locator('.task-card').filter({hasText:title});
  await card.getByRole('button',{name:'Állapot: IN_PROGRESS'}).click();
  await expect(card).toContainText('IN_PROGRESS');
  card=page.locator('.task-card').filter({hasText:title});
  await card.getByRole('button',{name:'Állapot: DONE'}).click();
  await expect(card).toContainText('DONE');
  const [rows] = await pool.execute(
    `SELECT e.from_status, e.to_status FROM task_events e
       JOIN tasks t ON t.id=e.task_id WHERE t.title=? ORDER BY e.id`, [title]
  );
  expect(rows.map(x=>[x.from_status,x.to_status])).toEqual([
    ['TODO','IN_PROGRESS'],['IN_PROGRESS','DONE']
  ]);
});

test('E2E-04: viewer UI-ban nem hozhat létre feladatot, a backend is 403-at ad', async ({page}) => {
  await signIn(page,'nezelo');
  await expect(page.locator('#createPanel')).toBeHidden();
  const response=await page.request.post('/api/tasks',{
    data:{title:'Tiltott E2E mentés',description:'x',priority:'LOW'}
  });
  expect(response.status()).toBe(403);
  const [rows]=await pool.execute('SELECT COUNT(*) AS n FROM tasks');
  expect(Number(rows[0].n)).toBe(0);
});

test('E2E-05: admin archiválása elrejti, de nem törli fizikailag a feladatot', async ({page}) => {
  await signIn(page,'admin');
  const title='Archiválandó E2E feladat';
  await createTask(page,title);
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('.task-card').filter({hasText:title}).getByRole('button',{name:'Archiválás'}).click();
  await expect(page.locator('.task-card').filter({hasText:title})).toHaveCount(0);
  const [rows]=await pool.execute('SELECT title,archived_at FROM tasks WHERE title=?',[title]);
  expect(rows).toHaveLength(1);
  expect(rows[0].archived_at).not.toBeNull();
});
