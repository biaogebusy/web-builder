import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures/test';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

for (const prefix of ['', '/en']) {
  test(`Retired configuration checklist ${prefix || 'default'} opens the management center`, async ({
    context,
    page,
  }) => {
    await context.route('**/api/**', route => route.fulfill({ json: { data: [] } }));
    await context.route('**/api/v3/landingPage*', route =>
      route.fulfill({
        json: new URL(route.request().url()).searchParams.get('content') === '/core/base'
          ? { builder: { guard: false } }
          : { menu: [] },
      })
    );
    await context.route('**/api/v3/node/component*', route => route.fulfill({ json: [] }));
    await page.goto(`${prefix}/builder/config-check`);
    await expect(page).toHaveURL(new RegExp(`${prefix}/builder/hub$`));
    await expect(page.locator('app-hub')).toBeVisible();
    await expect(page.locator('a[href$="/builder/config-check"]')).toHaveCount(0);
    await expect(page.locator('app-config-check')).toHaveCount(0);
  });
}

function initialConfig() {
  return {
    menu: [
      {
        label: 'Parent',
        icon: { svg: 'menu', color: 'primary' },
        params: { marker: 'keep', reqRoles: ['retired'] },
        child: [{ label: 'Child', href: '/builder/dashboard', child: [{ label: 'Grandchild' }] }],
      },
      { label: 'Second', href: '/builder', icon: { svg: 'pencil' } },
    ],
    tour: { enable: false, delay: 123, steps: [] },
    unknown: { preserved: [1, 2, 3] },
  };
}

for (const [theme, width] of [
  ['light-theme', 1440],
  ['dark-theme', 1440],
  ['light-theme', 390],
  ['dark-theme', 390],
] as const) {
  test(`Builder menus ${theme} ${width}: recursive editing, role selection, retry and preview`, async ({
    context,
    page,
  }) => {
    const original = initialConfig();
    let saved = structuredClone(original);
    let rejectWrite = true;
    const writes: { path: string; body: typeof original }[] = [];
    const resource = (langcode: string) => ({
      type: 'node--json',
      id: `builder-${langcode}`,
      attributes: {
        langcode,
        path: { alias: '/core/builder' },
        body: { value: JSON.stringify(saved), format: 'json', processed: '' },
      },
    });
    await page.setViewportSize({ width, height: 1000 });
    await context.route('**/api/**', route => route.fulfill({ json: {} }));
    await context.route('**/session/token*', route => route.fulfill({ body: 'b'.repeat(43) }));
    await context.route('**/api/v3/landingPage*', route => {
      const content = new URL(route.request().url()).searchParams.get('content');
      return route.fulfill({
        json:
          content === '/core/base'
            ? { defaultTheme: theme, builder: { guard: false } }
            : content === '/core/builder'
              ? original
              : {},
      });
    });
    await context.route('**/api/v3/node/component*', route => route.fulfill({ json: [] }));
    await context.route('**/api/v3/roles*', route =>
      route.fulfill({
        json: [
          { id: 'editor', label: '编辑员' },
          { id: 'administrator', label: '管理员' },
        ],
      })
    );
    await context.route('**/api/v1/node/json**', route => {
      const request = route.request();
      expect(new URL(request.url()).pathname).not.toMatch(/^\/zh-hans\/api\//);
      if (request.method() === 'PATCH') {
        const data = request.postDataJSON().data;
        expect(data.attributes.body.format).toBe('json');
        expect(data.attributes.body.processed).toBeUndefined();
        writes.push({
          path: new URL(request.url()).pathname,
          body: JSON.parse(data.attributes.body.value),
        });
        if (rejectWrite)
          return route.fulfill({ status: 403, json: { errors: [{ detail: 'Denied' }] } });
        saved = writes.at(-1)!.body;
        return route.fulfill({ json: { data: resource('zh-hans') } });
      }
      const detail = /\/json\/builder-/.test(new URL(request.url()).pathname);
      return route.fulfill({
        json: { data: detail ? resource('zh-hans') : ['zh-hans', 'en'].map(resource) },
      });
    });
    await page.goto('/builder/edit-builder?langcode=zh-hans');
    const editor = page.locator('app-edit-builder');
    await expect(editor.getByRole('heading', { name: '自定义菜单' })).toBeVisible();
    await expect(page.locator('html')).toHaveClass(new RegExp(theme));
    const form = editor.locator('fieldset');
    await form.locator('#menu-0-label').fill('Renamed');
    await form.getByRole('button', { name: '下移 Renamed', exact: true }).click();
    await expect(form.locator('#menu-1-label')).toBeFocused();
    await expect(form.locator('#menu-1-label')).toHaveValue('Renamed');
    await form.getByRole('button', { name: '上移 Renamed', exact: true }).click();
    await form.locator('#menu-0-0-0-label').fill('Grandchild edited');
    const role = form.locator('app-branding-role-menu button').first();
    await role.focus();
    await role.press('Enter');
    await page.getByRole('menuitemcheckbox', { name: 'retired' }).click();
    await page.getByRole('menuitemcheckbox', { name: '编辑员' }).click();
    await page.keyboard.press('Escape');
    await expect(role).toBeFocused();
    const remove = form.getByRole('button', { name: '删除 Second', exact: true });
    await remove.click();
    const deletion = page.getByRole('dialog');
    await expect(deletion.getByRole('heading')).toHaveText('删除菜单“Second”？');
    await expect(deletion).toContainText('该菜单及其全部子菜单');
    await deletion.getByRole('button', { name: '取消', exact: true }).click();
    await expect(form.locator('#menu-1-label')).toHaveValue('Second');
    await expect(remove).toBeFocused();
    await remove.click();
    await deletion.getByRole('button', { name: '确认删除', exact: true }).click();
    await expect(form.locator('#menu-1-label')).toHaveCount(0);
    await expect(editor.locator('aside')).toContainText('Grandchild edited');
    await expect(editor.locator('aside').getByRole('link')).toHaveCount(0);
    const save = editor.getByRole('button', { name: '保存更改', exact: true });
    await save.click();
    await expect(editor.locator('.dirty-label')).toBeVisible();
    await expect(save).toBeEnabled();
    expect(writes).toHaveLength(1);
    expect(writes[0].path).toBe('/api/v1/node/json/builder-zh-hans');
    expect(writes[0].body.unknown).toEqual(original.unknown);
    expect(writes[0].body.tour).toEqual(original.tour);
    expect(writes[0].body.menu).toHaveLength(1);
    expect(writes[0].body.menu[0].params).toEqual({ marker: 'keep', reqRoles: ['editor'] });
    expect(writes[0].body.menu[0].icon).toEqual(original.menu[0].icon);
    rejectWrite = false;
    await save.click();
    await expect(save).toBeDisabled();
    await expect(editor.locator('.dirty-label')).toHaveCount(0);
    expect(writes).toHaveLength(2);
    expect(writes[1]).toEqual(writes[0]);
    await expect(page.locator('app-builder-sidebar')).toContainText('Renamed');
    await expect(page.locator('app-builder-sidebar')).not.toContainText('Second');
    const violations = (
      await new AxeBuilder({ page })
        .include('app-edit-builder')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
    ).violations;
    expect(violations).toEqual([]);
    expect(await editor.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    if (process.env['E2E_EVIDENCE_DIR']) {
      await page.evaluate(() => {
        document.querySelectorAll('*').forEach(el => { el.scrollTop = 0; });
        window.scrollTo(0, 0);
      });
      await expect(page.getByText('Builder 菜单配置已保存。', { exact: true })).toBeHidden();
      await mkdir(process.env['E2E_EVIDENCE_DIR'], { recursive: true });
      await page.screenshot({
        path: join(process.env['E2E_EVIDENCE_DIR'], `${theme}-${width}.png`),
      });
    }
    await editor.getByRole('button', { name: '重新加载', exact: true }).click();
    await expect(form.locator('#menu-0-label')).toHaveValue('Renamed');
  });
}

test('Builder config list opens the visual editor and invalid node selection cannot save', async ({
  context,
  page,
}) => {
  await context.route('**/api/**', route => route.fulfill({ json: {} }));
  await context.route('**/api/v3/landingPage*', route =>
    route.fulfill({
      json:
        new URL(route.request().url()).searchParams.get('content') === '/core/base'
          ? { builder: { guard: false } }
          : {},
    })
  );
  await context.route('**/api/v2/node/core*', route =>
    route.fulfill({
      json: {
        rows: [
          { title: 'Builder config', url: '/core/builder', uuid: 'not-builder', langcode: 'en' },
        ],
        pager: { current_page: 0, total_pages: 1, total_items: 1, items_per_page: 10 },
      },
    })
  );
  await context.route('**/api/v1/node/json**', route =>
    route.fulfill({
      json: {
        data: [
          {
            id: 'base',
            attributes: { langcode: 'en', path: { alias: '/core/base' } },
          },
        ],
      },
    })
  );
  await page.goto('/builder/settings');
  await page.getByRole('button', { name: /Builder config/ }).click();
  await expect(page).toHaveURL(/edit-builder\?uuid=not-builder&langcode=en/);
  const editor = page.locator('app-edit-builder');
  await expect(editor.getByRole('alert')).toContainText('配置加载失败');
  await expect(editor.getByRole('button', { name: '保存更改', exact: true })).toBeDisabled();
});

test('Advanced JSON, language changes and leaving retain drafts until confirmed', async ({
  context,
  page,
}) => {
  const configs: Record<string, object> = {
    'zh-hans': initialConfig(),
    'en': { ...initialConfig(), menu: [] },
  };
  const writes: string[] = [];
  const resource = (langcode: string) => ({
    type: 'node--json',
    id: `builder-${langcode}`,
    attributes: {
      langcode,
      path: { alias: '/core/builder' },
      body: { value: JSON.stringify(configs[langcode]), format: 'json' },
    },
  });
  await context.route('**/api/**', route => route.fulfill({ json: {} }));
  await context.route('**/session/token*', route => route.fulfill({ body: 'b'.repeat(43) }));
  await context.route('**/api/v3/landingPage*', route =>
    route.fulfill({
      json:
        new URL(route.request().url()).searchParams.get('content') === '/core/base'
          ? { defaultTheme: 'light-theme', builder: { guard: false } }
          : initialConfig(),
    })
  );
  await context.route('**/api/v3/node/component*', route => route.fulfill({ json: [] }));
  await context.route('**/api/v1/node/json**', route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    expect(path).not.toMatch(/^\/zh-hans\/api\//);
    const language = path.includes('/en/') ? 'en' : 'zh-hans';
    if (request.method() === 'PATCH') {
      writes.push(path);
      configs[language] = JSON.parse(request.postDataJSON().data.attributes.body.value);
      return route.fulfill({ json: { data: resource(language) } });
    }
    return route.fulfill({
      json: {
        data: /\/json\/builder-/.test(path) ? resource(language) : ['zh-hans', 'en'].map(resource),
      },
    });
  });
  await page.goto('/builder/edit-builder?langcode=zh-hans');
  const editor = page.locator('app-edit-builder');
  const save = editor.getByRole('button', { name: '保存更改', exact: true });
  await editor.getByRole('button', { name: '高级 JSON 配置', exact: true }).click();
  await expect(editor.locator('.monaco-editor')).toBeVisible();
  const setJson = (value: string) =>
    page.evaluate(text => {
      const monaco = (window as any).monaco;
      monaco.editor
        .getModels()
        .find((model: any) => model.getLanguageId() === 'json')
        .setValue(text);
    }, value);
  await setJson('{');
  await editor.getByRole('button', { name: '应用 JSON', exact: true }).click();
  await expect(editor.getByRole('alert')).toContainText('JSON 格式或菜单结构无效');
  await expect(save).toBeDisabled();
  await expect(editor.locator('#menu-0-label')).toHaveValue('Parent');
  const english = editor.getByRole('button', { name: 'EN', exact: true });
  await english.click();
  await page.getByRole('dialog').getByRole('button', { name: '留下', exact: true }).click();
  await expect(page).toHaveURL(/langcode=zh-hans/);
  const replacement = { ...initialConfig(), menu: [] };
  await setJson(JSON.stringify(replacement));
  await editor.getByRole('button', { name: '应用 JSON', exact: true }).click();
  await expect(editor.locator('#menu-0-label')).toHaveCount(0);
  await expect(save).toBeEnabled();
  expect(writes).toEqual([]);
  await english.click();
  await page.getByRole('dialog').getByRole('button', { name: '继续', exact: true }).click();
  await expect(english).toHaveAttribute('aria-pressed', 'true');
  await editor.locator('fieldset').getByRole('button', { name: '添加菜单', exact: false }).click();
  await editor.locator('#menu-0-label').fill('English entry');
  await save.click();
  await expect(save).toBeDisabled();
  expect(writes).toEqual(['/en/api/v1/node/json/builder-en']);
  await expect(page.locator('app-builder-sidebar')).toContainText('Second');
  await expect(page.locator('app-builder-sidebar')).not.toContainText('English entry');
  await editor.locator('#menu-0-label').fill('Unsaved English entry');
  await page
    .locator('app-builder-sidebar')
    .getByRole('link', { name: 'Second', exact: true })
    .first()
    .click({ force: true });
  await page.getByRole('dialog').getByRole('button', { name: '留下', exact: true }).click();
  await expect(editor.locator('#menu-0-label')).toHaveValue('Unsaved English entry');
});
