'use strict';
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { registerMockApi } = require('./fixtures/mockApi');

function ids(violations) {
  return violations.map(v => ({ id:v.id, impact:v.impact, nodes:v.nodes.length }));
}

test('A11Y-01: a bejelentkezési képernyő automatikus WCAG-ellenőrzése', async ({page}) => {
  await registerMockApi(page);
  await page.goto('/');
  await expect(page.locator('#loginView')).toBeVisible();
  const { violations } = await new AxeBuilder({page})
    .withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa'])
    .analyze();
  expect(ids(violations)).toEqual([]);
});

test('A11Y-02: belépett alkalmazás automatikus WCAG-ellenőrzése', async ({page}) => {
  await registerMockApi(page, {loggedInAs:'admin'});
  await page.goto('/');
  await expect(page.locator('.task-card')).toHaveCount(3);
  const { violations } = await new AxeBuilder({page})
    .withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa'])
    .analyze();
  if (violations.length) console.log('A11Y_DIAGNOSTIC:', JSON.stringify(violations.map(v => ({id:v.id, impact:v.impact, nodes:v.nodes.map(n => ({target:n.target, failureSummary:n.failureSummary, html:n.html}))}))));
  expect(ids(violations)).toEqual([]);
});

test('A11Y-03: a bejelentkezési mezők Tab billentyűvel sorban elérhetők', async ({page}) => {
  await registerMockApi(page);
  await page.goto('/');
  await expect(page.locator('#loginView')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('#username')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#password')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', {name:'Belépés'})).toBeFocused();
});

test('A11Y-04: visszajelzés élő státuszként hozzáférhető', async ({page}) => {
  await registerMockApi(page, {loggedInAs:'admin'});
  await page.goto('/');
  const feedback=page.locator('#feedback');
  await expect(feedback).toHaveAttribute('role','status');
  await expect(feedback).toHaveAttribute('aria-live','polite');
  await expect(feedback).toContainText('használatra kész');
});

test('A11Y-05: 320 és 375 pixelen nincs oldalszintű vízszintes kilógás', async ({page}) => {
  await registerMockApi(page, {loggedInAs:'admin'});
  for (const width of [320,375]) {
    await page.setViewportSize({width,height:812});
    await page.goto('/');
    await expect(page.locator('.task-card')).toHaveCount(3);
    const sizes=await page.evaluate(() => ({
      viewport:window.innerWidth, page:document.documentElement.scrollWidth
    }));
    expect(sizes.page).toBeLessThanOrEqual(sizes.viewport+1);
  }
});
