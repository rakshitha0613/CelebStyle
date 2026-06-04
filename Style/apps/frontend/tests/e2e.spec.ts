import { test, expect } from '@playwright/test';

test('register -> refresh -> profile renders', async ({ request, browser }) => {
  const apiBase = 'http://localhost:4000';
  const email = `e2e+${Date.now()}@example.com`;
  const registerRes = await request.post(`${apiBase}/api/auth/register`, {
    data: { name: 'E2E User', email, password: 'Password1' },
  });
  expect(registerRes.ok()).toBeTruthy();
  const body = await registerRes.json();
  const user = body.data;
  expect(user).toBeDefined();

  // Extract refresh token from set-cookie header
  const sc = registerRes.headers()['set-cookie'] || registerRes.headers()['Set-Cookie'];
  let refreshValue = '';
  if (sc) {
    const first = Array.isArray(sc) ? sc[0] : sc;
    refreshValue = first.split(';')[0].split('=')[1] || '';
  }

  // Launch browser and create context with refresh cookie
  const context = await browser.newContext();
  if (refreshValue) {
    await context.addCookies([{
      name: 'refreshToken',
      value: refreshValue,
      domain: 'localhost',
      path: '/',
    }]);
  }

  const page = await context.newPage();

  // Prepopulate localStorage with an expired/invalid token to force refresh flow
  await page.addInitScript((u) => {
    try {
      const item = { id: u.id, name: u.name, email: u.email, token: 'invalid-token' };
      window.localStorage.setItem('celebstyle-user', JSON.stringify(item));
    } catch (e) {}
  }, user);

  await page.goto('/profile');

  // Wait for the profile name to appear (refresh should have run and fetched profile)
  await expect(page.locator('h1')).toHaveText('E2E User', { timeout: 10000 });
  await context.close();
});
