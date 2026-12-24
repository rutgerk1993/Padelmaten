import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', route =>
    new URL(route.request().url()).origin === 'http://127.0.0.1:4173'
      ? route.continue()
      : route.abort('blockedbyclient'));
});

test('Motion laadt lokaal; demonstratie van aanmelden en navigatie', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto('/motion-demo/');
  await expect(page.locator('#mode')).toHaveText('Motion actief');
  expect(await page.evaluate(() => typeof window.Motion?.animate)).toBe('function');
  const join = page.getByRole('button', { name: 'Ik doe mee', exact: true });
  await join.click();
  await expect(page.locator('#occupancy')).toHaveText('4 van 4 spelers');
  await expect(page.locator('#status-label')).toHaveText('Groep compleet');
  await expect(page.locator('#join')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Bekijk speelavond' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('#sheet-status')).toHaveText('Groep compleet');
  await page.getByRole('button', { name: 'Terug naar overzicht' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.getByRole('button', { name: 'Planning', exact: true }).click();
  await expect(page.locator('#planning')).toBeVisible();
  await page.getByRole('button', { name: 'Kosten', exact: true }).click();
  await expect(page.locator('#kosten')).toBeVisible();
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await expect(page.locator('#occupancy')).toHaveText('4 van 4 spelers');
  await page.locator('#join').click();
  await expect(page.locator('#occupancy')).toHaveText('3 van 4 spelers');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(pageErrors).toEqual([]);
});

test('handmatig animaties uitschakelen; minder beweging respecteren', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/motion-demo/');
  await expect(page.locator('#mode')).toHaveText('Zonder animatie');
  await expect(page.locator('#animations')).toBeDisabled();
  await page.locator('#join').click();
  await expect(page.locator('#occupancy')).toHaveText('4 van 4 spelers');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('#mode')).toHaveText('Motion actief');
  await page.locator('#animations').uncheck();
  await expect(page.locator('#mode')).toHaveText('Zonder animatie');
  await page.getByRole('button', { name: 'Planning', exact: true }).click();
  await expect(page.locator('#planning')).toBeVisible();
  expect(await page.locator('#planning').evaluate(el => el.getAnimations().length)).toBe(0);
  await page.locator('#animations').check();
  await expect(page.locator('#mode')).toHaveText('Motion actief');
});

test('Motion demo blijft lokaal; willekeurige npm-bestanden niet beschikbaar', async ({ request }) => {
  const response = await request.get('/motion-demo/motion.js');
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('text/javascript');
  expect((await request.get('/testing/node_modules/motion/package.json')).status()).toBe(404);
  expect((await request.get('/motion-demo/unknown.js')).status()).toBe(404);
  expect(response.headers()['content-security-policy']).toContain("connect-src 'none'");
});
