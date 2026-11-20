import { test, expect } from './fixtures/test';
import { mockLoginNavigation, submitLogin } from './fixtures/login-navigation';
import type { IUser } from '@core/interface/IUser';
import AES from 'crypto-js/aes';
import Utf8 from 'crypto-js/enc-utf8';

test('returns an anonymous profile viewer to login without listing users', async ({ page }) => {
  await mockLoginNavigation(page, '/me');
  const profileReads: string[] = [];
  await page.route('**/api/v1/user/user*', route => {
    profileReads.push(route.request().url());
    return route.fulfill({ json: { data: [] } });
  });

  await page.goto('/me');

  await expect(page).toHaveURL(/\/me\/login$/);
  await expect(page.locator('app-login')).toBeVisible();
  expect(profileReads).toEqual([]);
});

test('reads the signed-in profile using its authenticated UID', async ({ page }) => {
  await mockLoginNavigation(page, '/me');
  const requestedUids: (string | null)[] = [];
  await page.route('**/api/v1/user/user*', route => {
    requestedUids.push(new URL(route.request().url()).searchParams.get('filter[drupal_internal__uid]'));
    return route.fulfill({
      json: {
        data: [{
          id: 'login-test-user',
          name: 'profile-owner',
          display_name: 'Profile owner',
          roles: [{ meta: { drupal_internal__target_id: 'authenticated' } }],
        }],
      },
    });
  });

  await page.goto('/me/login');
  await submitLogin(page);
  await expect(page).toHaveURL(/\/home$/);
  await page.goto('/me');

  await expect(page.locator('app-user .username')).toHaveText('profile-owner');
  expect(requestedUids.length).toBeGreaterThan(0);
  expect(requestedUids.every(uid => uid === '7')).toBe(true);
});

test('cancels a pending profile on account change during refresh', async ({ page, context }) => {
  await mockLoginNavigation(page, '/me');
  await page.goto('/me/login');
  await submitLogin(page);
  await expect(page).toHaveURL(/\/home$/);

  const decode = (value: string) =>
    JSON.parse(AES.decrypt(decodeURIComponent(value), 'xinshi').toString(Utf8)) as IUser;
  const encode = (user: IUser) =>
    encodeURIComponent(AES.encrypt(JSON.stringify(user), 'xinshi').toString());
  const cookie = (await context.cookies()).find(value => {
    try {
      return decode(value.value).access_token === 'login-navigation-token';
    } catch {
      return false;
    }
  })!;
  const previous = decode(cookie.value);
  const pageErrors: string[] = [];
  const wrongReads: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname.endsWith('/api/v1/user/user') &&
        url.searchParams.get('filter[drupal_internal__uid]') === '7' &&
        request.headers()['authorization'] === 'Bearer next-account-token') {
      wrongReads.push(request.url());
    }
  });
  let releaseRefresh!: () => void;
  const gate = new Promise<void>(resolve => { releaseRefresh = resolve; });
  let refreshRequested = false;
  await page.route('**/oauth/token', async route => {
    refreshRequested = true;
    await gate;
    await route.fulfill({ json: {
      access_token: 'previous-refreshed-token', refresh_token: 'previous-refreshed-refresh',
      token_type: 'Bearer', expires_in: 3600,
    } });
  });
  try {
    previous.expires_at = Date.now() + 20_000;
    await context.addCookies([{ ...cookie, value: encode(previous) }]);
    await page.evaluate(() => {
      history.pushState({}, '', '/me');
      dispatchEvent(new PopStateEvent('popstate'));
    });
    await expect.poll(() => refreshRequested).toBe(true);
    await expect(page.locator('app-user')).toBeAttached();
    const next = { ...previous, access_token: 'next-account-token',
      refresh_token: 'next-account-refresh', expires_at: Date.now() + 3600_000,
      current_user: { ...previous.current_user, uid: '8' } };
    await context.addCookies([{ ...cookie, value: encode(next) }]);
    const loaded = page.waitForEvent('load');
    await page.evaluate(() => {
      const channel = new BroadcastChannel('xinshi-auth');
      channel.postMessage({ type: 'login' });
      channel.close();
    });
    await loaded;
    releaseRefresh();
    await expect(page.locator('app-user')).toBeVisible();
    const current = (await context.cookies()).find(value => value.name === cookie.name)!;
    expect(decode(current.value).current_user?.uid).toBe('8');
    expect(wrongReads).toEqual([]);
    expect(pageErrors).toEqual([]);
  } finally {
    releaseRefresh();
  }
});
