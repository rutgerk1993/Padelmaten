import { test, expect } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:4173') return route.continue();
    return route.abort('blockedbyclient');
  });
});

test('openbare ingang laadt en heeft toegankelijke labels', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  await page.goto('/');
  await expect(page).toHaveTitle('PadelMaten');
  await expect(page.getByRole('heading', { name: 'Open je groep' })).toBeVisible();
  await expect(page.getByLabel('Groepslink of groepscode')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Naar mijn planning', exact: false })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('ongeldige groepscode in de URL toont een duidelijke uitleg', async ({ page }) => {
  await page.goto('/?groep=ongeldig');
  await expect(page.getByText('De groepscode in deze link klopt niet.', { exact: false })).toBeVisible();
});

test('foutieve invoer blijft op de lokale pagina', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Groepslink of groepscode').fill('ongeldig');
  await page.getByRole('button', { name: 'Naar mijn planning', exact: false }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  expect(new URL(page.url()).origin).toBe('http://127.0.0.1:4173');
  expect(new URL(page.url()).search).toBe('');
});

test('een link naar een andere website wordt geweigerd', async ({ page }) => {
  await page.goto('/');
  // Purely fictitious code: never reaches the Firebase environment.
  await page.getByLabel('Groepslink of groepscode').fill('https://example.invalid/?groep=' + 'a'.repeat(32));
  await page.getByRole('button', { name: 'Naar mijn planning', exact: false }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  expect(new URL(page.url()).origin).toBe('http://127.0.0.1:4173');
});

test('ingang past op de viewport zonder horizontaal scrollen', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Open je groep' })).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    viewportWidth: document.documentElement.clientWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.viewportWidth + 1);
});

test('testserver blokkeert syntactisch geldige groepscodes en productieconfiguratie', async ({ request }) => {
  const group = await request.get('/?groep=' + 'a'.repeat(32));
  expect(group.status()).toBe(403);
  const config = await request.get('/firebase-config.js');
  expect(config.status()).toBe(404);
  const pushConfig = await request.get('/push-config.js');
  expect(pushConfig.status()).toBe(404);
});
