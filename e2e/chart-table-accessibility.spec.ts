import AxeBuilder from '@axe-core/playwright';
import { writeFile } from 'node:fs/promises';
import { mockLoginNavigation } from './fixtures/login-navigation';
import { expect, test } from './fixtures/test';

for (const theme of ['light-theme', 'dark-theme']) {
  for (const width of [1440, 390, 320]) {
    test(`chart and table native controls in ${theme} at ${width}px`, async ({
      page, context,
    }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await mockLoginNavigation(page, '/ref108-accessibility', { theme });
      let documents = 0;
      const errors: string[] = [];
      page.on('request', request => {
        if (request.resourceType() === 'document' && !request.url().endsWith('/ref108-report.pdf')) {
          documents++;
        }
      });
      page.on('pageerror', error => errors.push(error.message));
      await context.route('**/api/v3/landingPage*', route => {
        const content = new URL(route.request().url()).searchParams.get('content');
        if (content?.startsWith('/core/')) return route.fallback();
        if (content === '/ref108-drawer') {
          return route.fulfill({ json: {
            title: 'Drawer content', publicPageKey: 'node:2:zh-hans:1',
            body: [{ type: 'text', body: 'Drawer content loaded' }],
          } });
        }
        return route.fulfill({ json: {
          title: 'Chart and table accessibility', publicPageKey: 'node:1:zh-hans:1',
          body: [
            { type: 'chart-box', label: 'Measured total', total: 7, chart: { series: [] } },
            { type: 'dynamic-table', caption: 'Navigation values',
              header: [{ key: 'value', label: 'Value' }],
              elements: [
                { value: '' }, { value: 'Plain text' }, { value: 0 }, { value: false },
                { value: '<a href="/ref108-destination">Internal page</a>' },
                { value: '<a href="/ref108-drawer" rel="drawer">Drawer page</a>' },
                { value: { type: 'link', label: 'New window',
                  href: '/ref108-new-window', target: '_blank' } },
                { value: '<a href="/ref108-report.pdf" download>Download report</a>' },
              ] },
            { type: 'dynamic-table', caption: 'Dialog values',
              header: [{ key: 'value', label: 'Details',
                dialog: { label: 'Read details', shorten: 10 } }],
              elements: [{ value: 'Complete description for the dialog' }, { value: '' }] },
          ],
        } });
      });
      await context.route('**/ref108-report.pdf', route => route.fulfill({
        contentType: 'application/pdf', body: 'Synthetic download',
      }));
      await page.goto('/ref108-accessibility');
      await expect(page.locator('html')).toHaveClass(new RegExp(theme));
      await expect(page.locator('app-chart-box .title')).toHaveText('Measured total');
      await expect(page.locator('app-chart-box .count')).toHaveText('7');
      await expect(page.locator('app-dynamic-table')).toHaveCount(2);
      const scan = await new AxeBuilder({ page })
        .include('app-chart-box').include('app-dynamic-table')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      await writeFile(testInfo.outputPath('accessibility.json'), JSON.stringify(scan.violations));
      await page.screenshot({ path: testInfo.outputPath('components.png'), fullPage: true });
      expect(scan.violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
      await expect(page.locator('app-dynamic-table td [role="button"], td [tabindex]'))
        .toHaveCount(0);

      const details = page.getByRole('button', { name: 'Read details', exact: true });
      for (const key of ['Enter', 'Space']) {
        await details.focus();
        await page.keyboard.press(key);
        await expect(page.getByRole('dialog')).toHaveCount(1);
        await expect(page.getByRole('dialog')).toContainText('Complete description for the dialog');
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toHaveCount(0);
        await expect(details).toBeFocused();
      }
      const popupPromise = page.waitForEvent('popup', { timeout: 10_000 });
      await page.getByRole('link', { name: 'New window', exact: true }).click();
      const popup = await popupPromise;
      await expect(popup).toHaveURL(/\/ref108-new-window$/);
      await popup.close();
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('link', { name: 'Download report', exact: true }).click();
      expect((await downloadPromise).suggestedFilename()).toBe('ref108-report.pdf');

      const internal = page.getByRole('link', { name: 'Internal page', exact: true });
      await internal.focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/\/ref108-destination$/);
      expect(documents).toBe(1);
      await page.goBack();
      await expect(page).toHaveURL(/\/ref108-accessibility$/);
      await internal.click();
      await expect(page).toHaveURL(/\/ref108-destination$/);
      const drawer = page.getByRole('link', { name: 'Drawer page', exact: true });
      await drawer.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('.drawer-right')).toBeVisible();
      await expect(page.locator('.drawer-right')).toContainText('Drawer content loaded');
      await expect(page).toHaveURL(/\/ref108-destination$/);
      expect(documents).toBe(1);
      expect(errors).toEqual([]);
    });
  }
}
