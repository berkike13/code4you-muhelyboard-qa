'use strict';
const { test, expect } = require('@playwright/test');
const { registerMockApi } = require('./fixtures/mockApi');

async function login(page, username = 'admin') {
  await page.locator('#username').fill(username);
  await page.locator('#password').fill('demo-pass');
  await page.getByRole('button', { name:'Belépés' }).click();
  await expect(page.locator('#boardView')).toBeVisible();
}

test('UI-01: kijelentkezett felhasználó csak bejelentkezési űrlapot lát', async ({page}) => {
  await registerMockApi(page);
  await page.goto('/');
  await expect(page.locator('#loginView')).toBeVisible();
  await expect(page.locator('#boardView')).toBeHidden();
  await expect(page.locator('#feedback')).toContainText('Jelentkezz be');
});

test('UI-02: hibás bejelentkezéskor a felület érthető hibát mutat', async ({page}) => {
  await registerMockApi(page);
  await page.goto('/');
  await page.locator('#username').fill('admin');
  await page.locator('#password').fill('rossz-jelszo');
  await page.getByRole('button', {name:'Belépés'}).click();
  await expect(page.locator('#feedback')).toContainText('Hibás bejelentkezés');
  await expect(page.locator('#loginView')).toBeVisible();
});

test('UI-03: admin belépés után megjelennek a kártyák és a műveletek', async ({page}) => {
  await registerMockApi(page);
  await page.goto('/');
  await login(page);
  await expect(page.locator('#identity')).toContainText('(admin)');
  await expect(page.locator('.task-card')).toHaveCount(3);
  await expect(page.locator('#createPanel')).toBeVisible();
  await expect(page.getByRole('button',{name:'Archiválás'})).toHaveCount(3);
});

test('UI-04: viewer láthatja a listát, de nem láthat módosító gombokat', async ({page}) => {
  await registerMockApi(page,{loggedInAs:'viewer'});
  await page.goto('/');
  await expect(page.locator('#boardView')).toBeVisible();
  await expect(page.locator('#createPanel')).toBeHidden();
  await expect(page.getByRole('button',{name:'Átnevezés'})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Archiválás'})).toHaveCount(0);
});

test('UI-05: 3 karakteres cím menthető, a megjelenő kártya frissül', async ({page}) => {
  await registerMockApi(page);
  await page.goto('/');
  await login(page);
  await page.locator('#taskTitle').fill('ABC');
  await page.locator('#taskDescription').fill('Határérték');
  await page.locator('#taskPriority').selectOption('HIGH');
  await page.getByRole('button',{name:'Feladat létrehozása'}).click();
  await expect(page.locator('.task-card')).toHaveCount(4);
  await expect(page.locator('.task-card').first()).toContainText('ABC');
  await expect(page.locator('#feedback')).toContainText('Feladat létrehozva.');
});

test('UI-06: szűrés cím és állapot alapján', async ({page}) => {
  await registerMockApi(page,{loggedInAs:'admin'});
  await page.goto('/');
  await page.locator('#search').fill('API');
  await page.locator('#status').selectOption('DONE');
  await page.getByRole('button',{name:'Szűrés'}).click();
  await expect(page.locator('.task-card')).toHaveCount(1);
  await expect(page.locator('.task-card')).toContainText('API ellenőrzés');
});

test('UI-07: üres találathalmazhoz önálló visszajelzés tartozik', async ({page}) => {
  await registerMockApi(page,{loggedInAs:'member'});
  await page.goto('/');
  await page.locator('#search').fill('egészen-nemlétező');
  await page.getByRole('button',{name:'Szűrés'}).click();
  await expect(page.locator('#tasks')).toContainText('Nincs a szűrésnek megfelelő feladat.');
});

test('UI-08: saját feladat állapota megváltoztatható', async ({page}) => {
  await registerMockApi(page,{loggedInAs:'member'});
  await page.goto('/');
  const card=page.locator('.task-card').filter({hasText:'Sprintterv'});
  await card.getByRole('button',{name:'Állapot: IN_PROGRESS'}).click();
  await expect(page.locator('.task-card').filter({hasText:'Sprintterv'})).toContainText('IN_PROGRESS');
  await expect(page.locator('#feedback')).toContainText('Állapot frissítve');
});

test('UI-09: külső HTML-szerű szöveg soha nem válik DOM-elemmé', async ({page}) => {
  await registerMockApi(page,{loggedInAs:'admin',tasks:[
    {id:99,title:'<img src=x onerror=alert(1)>',description:'<script>alert(1)</script>',owner_id:1,owner_name:'Admin',priority:'LOW',status:'TODO'}
  ]});
  await page.goto('/');
  await expect(page.locator('.task-card h3')).toHaveText('<img src=x onerror=alert(1)>');
  await expect(page.locator('.task-card img')).toHaveCount(0);
  await expect(page.locator('.task-card script')).toHaveCount(0);
});

test('UI-10: hálózati hiba a szűrésnél olvasható hibajelzést ad', async ({page}) => {
  const mock=await registerMockApi(page,{loggedInAs:'admin'});
  await page.goto('/');
  await expect(page.locator('.task-card')).toHaveCount(3);
  mock.failNextList();
  await page.getByRole('button',{name:'Szűrés'}).click();
  await expect(page.locator('#feedback')).toContainText('Ideiglenes API-hiba');
});

test('UI-11: kijelentkezés után az űrlap ismét látható, a lista nem', async ({page}) => {
  await registerMockApi(page,{loggedInAs:'admin'});
  await page.goto('/');
  await page.getByRole('button',{name:'Kijelentkezés'}).click();
  await expect(page.locator('#loginView')).toBeVisible();
  await expect(page.locator('#boardView')).toBeHidden();
});

test('UI-12: keskeny mobilnézetben nincs vízszintes oldalkilógás', async ({page}) => {
  await registerMockApi(page,{loggedInAs:'admin'});
  await page.setViewportSize({width:375,height:812});
  await page.goto('/');
  const widths=await page.evaluate(() => ({viewport:window.innerWidth,content:document.documentElement.scrollWidth}));
  expect(widths.content).toBeLessThanOrEqual(widths.viewport+1);
  await expect(page.getByRole('button',{name:'Szűrés'})).toBeVisible();
});
