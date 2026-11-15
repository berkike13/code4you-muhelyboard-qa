'use strict';
const { test, expect } = require('@playwright/test');
const { registerMockApi } = require('./fixtures/mockApi');

// A kártyák adatállapota rögzített, ezért a képek összehasonlíthatók.
// Az első jóváhagyott baseline-t a tanuló állítja elő --update-snapshots-szal.
async function openBoard(page, size) {
  await registerMockApi(page, {loggedInAs:'admin'});
  await page.setViewportSize(size);
  await page.goto('/');
  await expect(page.locator('.task-card')).toHaveCount(3);
  await expect(page.locator('#feedback')).toContainText('használatra kész');
}

test('VIS-01: asztali MűhelyBoard-kép összevetése jóváhagyott alapállapottal', async ({page}) => {
  await openBoard(page, {width:1280,height:900});
  await expect(page.locator('body')).toHaveScreenshot('board-desktop.png', {
    animations:'disabled', threshold:0.2, maxDiffPixels:150
  });
});

test('VIS-02: mobil MűhelyBoard-kép összevetése jóváhagyott alapállapottal', async ({page}) => {
  await openBoard(page, {width:375,height:812});
  await expect(page.locator('body')).toHaveScreenshot('board-mobile.png', {
    animations:'disabled', threshold:0.2, maxDiffPixels:100
  });
});

test('VIS-03: szűrés után az üres állapot külön képet kap', async ({page}) => {
  await openBoard(page, {width:1280,height:900});
  await page.locator('#search').fill('nemlétező-feladat-9999');
  await page.getByRole('button', {name:'Szűrés'}).click();
  await expect(page.locator('#tasks')).toContainText('Nincs a szűrésnek megfelelő feladat.');
  await expect(page.locator('#tasks')).toHaveScreenshot('board-empty.png', {
    animations:'disabled', threshold:0.2, maxDiffPixels:50
  });
});
