import AxeBuilder from '@axe-core/playwright';
import { writeFile } from 'node:fs/promises';
import { mockLoginNavigation } from './fixtures/login-navigation';
import { expect, test } from './fixtures/test';

for (const theme of ['light-theme', 'dark-theme']) {
  for (const width of [1440, 390, 320]) {
    test(`public drawer closes and reopens in ${theme} at ${width}px`, async ({
      page, context,
    }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await mockLoginNavigation(page, '/ref108-drawer-page', { theme });
      let drawerReads = 0;
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await context.route('**/api/v3/landingPage*', route => {
        const content = new URL(route.request().url()).searchParams.get('content');
        if (content?.startsWith('/core/')) return route.fallback();
        if (content === '/ref108-drawer-theme') {
          return route.fulfill({ json: {
            title: 'Theme settings', publicPageKey: 'node:3:zh-hans:1',
            body: [{ type: 'custom-theme' }],
          } });
        }
        if (content === '/ref108-drawer-content') {
          drawerReads++;
          return route.fulfill({ json: {
            title: 'Drawer content', publicPageKey: 'node:2:zh-hans:1',
            body: [{ type: 'text', body: '<p>Drawer content loaded</p>' },
              { type: 'link', label: 'Drawer destination', href: '/ref108-drawer-destination' }],
          } });
        }
        return route.fulfill({ json: {
          title: 'Drawer page', publicPageKey: 'node:1:zh-hans:1',
          body: [{ type: 'dynamic-table', caption: 'Page links',
            header: [{ key: 'value', label: 'Value' }],
            elements: [{ value: '<a href="/ref108-drawer-content" rel="drawer">Open drawer</a>' }] },
            { type: 'link', label: 'Open theme drawer', href: '/ref108-drawer-theme', rel: 'drawer' }],
        } });
      });
      await page.goto('/ref108-drawer-page');
      const trigger = page.getByRole('link', { name: 'Open drawer', exact: true });
      const drawer = page.locator('.drawer-right');
      const backdrop = page.locator('.page .mat-drawer-backdrop');

      for (const close of ['Escape', 'backdrop']) {
        await trigger.focus();
        await page.keyboard.press('Enter');
        await expect(drawer).toBeVisible();
        await expect(drawer).toContainText('Drawer content loaded');
        await expect(page.locator('html')).toHaveClass(/drawer-disable-scroll/);
        const bounds = (await drawer.boundingBox())!;
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
        expect(bounds.width).toBeLessThanOrEqual(width * 0.85 + 1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth))
          .toBeLessThanOrEqual(width);

        if (close === 'Escape') {
          const scan = await new AxeBuilder({ page }).include('.drawer-right')
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
          await writeFile(testInfo.outputPath('drawer-accessibility.json'),
            JSON.stringify(scan.violations));
          await page.screenshot({ path: testInfo.outputPath('drawer.png'), fullPage: true });
          expect(scan.violations).toEqual([]);
          const destination = drawer.getByRole('link', { name: 'Drawer destination', exact: true });
          await destination.focus();
          await page.keyboard.press('Escape');
        } else {
          await backdrop.click({ position: { x: 5, y: 5 } });
        }
        await expect(drawer).toBeHidden();
        await expect(page.locator('html')).not.toHaveClass(/drawer-disable-scroll/);
        await expect(trigger).toBeFocused();
        await expect(page).toHaveURL(/\/ref108-drawer-page$/);
      }

      const themeTrigger = page.getByRole('link', { name: 'Open theme drawer', exact: true });
      await themeTrigger.focus();
      await page.keyboard.press('Enter');
      await expect(drawer.locator('.app-custom-theme')).toBeVisible();
      await expect(page.locator('html')).toHaveClass(/drawer-disable-scroll/);
      expect(await drawer.evaluate(element => getComputedStyle(element).minWidth)).toBe('0px');
      const themeBounds = (await drawer.boundingBox())!;
      expect(themeBounds.x).toBeGreaterThanOrEqual(0);
      expect(themeBounds.width).toBeLessThanOrEqual(width * 0.9 + 1);
      await drawer.locator('input[type="text"]').focus();
      await page.keyboard.press('Escape');
      await expect(drawer).toBeHidden();
      await expect(themeTrigger).toBeFocused();
      await expect(page.locator('html')).not.toHaveClass(/drawer-disable-scroll/);

      // Public drawer reads recheck CMS publication on each opening.
      expect(drawerReads).toBe(2);
      expect(errors).toEqual([]);
    });
  }
}
