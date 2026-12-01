import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mockLoginNavigation } from './fixtures/login-navigation';
import { storageKey } from './fixtures/storage';
import { expect, test } from './fixtures/test';

async function expectThemes(page: Page, english: boolean): Promise<void> {
  await page.getByRole('button', { name: 'switch theme', exact: true }).click();
  await expect(page.locator('[aria-label="switch theme item"] [matListItemTitle]'))
    .toHaveText(english ? ['Blue theme', 'Dark theme'] : ['蓝色主题', '暗黑主题']);
  await page.locator('.cdk-overlay-backdrop').click({ position: { x: 20, y: 180 } });
  await expect(page.locator('.cdk-overlay-backdrop')).toHaveCount(0);
}

for (const failedContent of ['/core/branding', '/core/base', null]) {
  const scenario = failedContent
    ? `recovers ${failedContent} after a transient language failure`
    : 'refreshes themes while reusing successful language caches';
  test(`public navigation ${scenario}`, async ({
    page, context,
  }) => {
    await mockLoginNavigation(page, '/home');
    let rejectEnglish = true;
    let englishReads = 0;
    let documents = 0;
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (request.resourceType() === 'document') documents++; });
    await context.route('**/api/v3/landingPage*', route => {
      const url = new URL(route.request().url());
      const content = url.searchParams.get('content');
      const english = url.pathname.startsWith('/en/');
      if (english && content === (failedContent ?? '/core/base')) {
        englishReads++;
        if (failedContent && rejectEnglish) {
          return route.fulfill({ status: 503, json: { error: 'Synthetic configuration failure' } });
        }
      }
      if (content === '/core/branding') {
        return route.fulfill({ json: {
          header: { params: { themeSwitch: true, userInfo: false }, mainMenu: [],
            search: { enable: false }, actions: [] },
          footer: { params: { mode: 'light' }, mainMenu: [],
            logo: { label: english ? 'English branding' : 'Chinese branding' } },
        } });
      }
      if (content === '/core/base') {
        return route.fulfill({ json: {
          defaultTheme: 'light-theme', librariesUseLocal: true,
          theme: [
            { name: english ? 'Blue theme' : '蓝色主题', style: 'light-theme' },
            { name: english ? 'Dark theme' : '暗黑主题', style: 'dark-theme' },
          ],
        } });
      }
      if (content?.startsWith('/core/')) return route.fallback();
      return route.fulfill({ json: {
        title: 'Configuration recovery', publicPageKey: `node:1:${english ? 'en' : 'zh-hans'}:1`,
        body: [
          { type: 'link', label: 'English page', href: '/en/ref105' },
          { type: 'link', label: 'Chinese page', href: '/ref105' },
        ],
      } });
    });
    await page.goto('/ref105');
    await expect(page.getByText('Chinese branding', { exact: true })).toBeVisible();
    await expectThemes(page, false);
    await page.getByRole('link', { name: 'English page', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/ref105$/);
    const attempts = failedContent === '/core/branding' ? 2 : failedContent ? 3 : 1;
    await expect.poll(() => englishReads).toBe(attempts);
    if (failedContent === '/core/branding') {
      await expect(page.getByText('Chinese branding', { exact: true })).toHaveCount(0);
      await expect(page.getByText('English branding', { exact: true })).toHaveCount(0);
    } else {
      await expect(page.getByText('English branding', { exact: true })).toBeVisible();
    }
    if (failedContent) {
      await expect(page.getByRole('button', { name: 'switch theme', exact: true })).toHaveCount(0);
    } else {
      await expectThemes(page, true);
    }
    rejectEnglish = false;
    await page.getByRole('link', { name: 'Chinese page', exact: true }).click();
    await expect(page).toHaveURL(/\/ref105$/);
    await expect(page.getByText('Chinese branding', { exact: true })).toBeVisible();
    await expectThemes(page, false);
    await page.getByRole('link', { name: 'English page', exact: true }).click();
    await expect(page.getByText('English branding', { exact: true })).toBeVisible();
    const recoveredReads = attempts + (failedContent ? 1 : 0);
    await expect.poll(() => englishReads).toBe(recoveredReads);
    await expectThemes(page, true);
    await page.getByRole('link', { name: 'Chinese page', exact: true }).click();
    await expect(page.getByText('Chinese branding', { exact: true })).toBeVisible();
    await expectThemes(page, false);
    await page.getByRole('link', { name: 'English page', exact: true }).click();
    await expect(page.getByText('English branding', { exact: true })).toBeVisible();
    await expectThemes(page, true);
    const trigger = page.getByRole('button', { name: 'switch theme', exact: true });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const choices = page.locator('[aria-label="switch theme item"]');
    await expect(choices.first()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(choices.nth(1)).toBeFocused();
    const accessibility = await new AxeBuilder({ page })
      .include('app-switch-theme').include('.mat-mdc-menu-panel').analyze();
    expect(accessibility.violations).toEqual([]);
    await page.keyboard.press('Enter');
    await expect(page.locator('.cdk-overlay-backdrop')).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(page.locator('html')).toHaveClass(/dark-theme/);
    expect(await page.evaluate(key => localStorage.getItem(key), storageKey('themeMode')))
      .toBe('"dark-theme"');
    expect(englishReads).toBe(recoveredReads);
    expect(documents).toBe(1);
    expect(errors).toEqual([]);
  });
}
