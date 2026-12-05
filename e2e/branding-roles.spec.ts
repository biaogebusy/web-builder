import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures/test';

interface MenuEntry {
  label: string;
  href?: string;
  params?: { reqRoles?: string[]; marker?: string };
  child?: MenuEntry[];
}

const group: MenuEntry = {
  label: 'Main',
  params: { reqRoles: ['retired'], marker: 'keep' },
  child: [{ label: 'Child', href: '/child' }],
};
const branding = {
  header: {
    params: { themeSwitch: false, userInfo: false, menuHoverOpen: false },
    mainMenu: [{ ...group, child: [{ ...group.child![0], child: [{ label: 'Grandchild' }] }] }],
    search: { enable: false, placeholder: '', tooltip: '', link: '', type: '', key: '' },
    actions: [],
  },
  footer: {
    params: { mode: 'light' },
    mainMenu: [group],
    mobileMenu: [{ ...group, label: 'Mobile', params: undefined }],
  },
};

for (const [section, theme] of [
  ['header', 'light-theme'],
  ['header', 'dark-theme'],
  ['footer', 'light-theme'],
  ['footer', 'dark-theme'],
] as const) {
  test(`${section} ${theme} saves and clears roles with keyboard access and retry`, async ({ context, page }) => {
    const writes: typeof branding[] = [];
    let roleReads = 0;
    await context.route('**/api/**', route => route.fulfill({ json: {} }));
    await context.route('**/session/token*', route => route.fulfill({ body: 'b'.repeat(43) }));
    await context.route('**/api/v3/landingPage*', route => {
      const content = new URL(route.request().url()).searchParams.get('content');
      return route.fulfill({ json: content === '/core/base'
        ? { defaultTheme: theme, builder: { guard: false } }
        : content === '/core/branding' ? branding : {} });
    });
    await context.route('**/api/v3/roles*', route => {
      expect(route.request().method()).toBe('GET');
      roleReads++;
      return roleReads === 1
        ? route.fulfill({ status: 503, json: { error: 'Synthetic failure' } })
        : route.fulfill({ json: [
          { id: 'webmaster', label: '编辑员' }, { id: 'vip', label: '会员' },
        ] });
    });
    await context.route('**/api/v1/node/json**', route => {
      if (route.request().method() === 'PATCH') {
        const { data } = route.request().postDataJSON();
        writes.push(JSON.parse(data.attributes.body));
        return route.fulfill({ json: { data: { type: 'node--json', id: data.id } } });
      }
      return route.fulfill({ json: { data: [{ id: 'branding', attributes: {
        langcode: 'zh-hans', path: { alias: '/core/branding' },
      } }] } });
    });

    await page.goto(`/builder/edit-branding/${section}?uuid=branding&langcode=zh-hans`);
    const editor = page.locator(`app-edit-${section}`);
    await expect(editor.locator('formly-form').first()).toBeVisible();
    await expect(page.locator('html')).toHaveClass(new RegExp(theme));
    const titles = section === 'header' ? ['导航菜单'] : ['底部导航', '移动端导航'];
    const openMenu = async (title: string) => {
      const heading = editor.getByRole('button', { name: new RegExp(title) });
      await expect(heading).toContainText('1');
      const body = heading.locator('..').locator('.card-body');
      if (!await body.isVisible()) await heading.click();
      await expect(body).toBeVisible();
      if (section === 'header') {
        for (const name of ['子菜单', '三级菜单']) {
          const expand = body.getByRole('button', { name, exact: true });
          if (await expand.getAttribute('aria-expanded') === 'false') await expand.click();
          await expect(expand).toHaveAttribute('aria-expanded', 'true');
        }
      } else {
        const expand = body.locator('.row-main > button[aria-expanded]');
        if (await expand.getAttribute('aria-expanded') === 'false') await expand.click();
        await expect(expand).toHaveAttribute('aria-expanded', 'true');
      }
      const triggers = body.locator('app-branding-role-menu .trigger');
      await expect(triggers).toHaveCount(section === 'header' ? 3 : 2);
      return triggers;
    };
    const triggers = await openMenu(titles[0]);
    const first = triggers.first();
    await first.focus();
    await first.press('Enter');
    await expect(page.getByText('角色列表加载失败，请重新打开此菜单重试。', { exact: true })).toBeVisible();
    await expect(page.getByRole('menuitemcheckbox', { name: 'retired' })).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('Escape');
    await expect(first).toBeFocused();

    await first.press('Enter');
    await page.getByRole('menuitemcheckbox', { name: 'retired' }).click();
    const webmaster = page.getByRole('menuitemcheckbox', { name: '编辑员' });
    await webmaster.focus();
    await webmaster.press('Space');
    await expect(webmaster).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('menuitemcheckbox', { name: '会员' }).click();
    await expect(page.getByRole('menu')).toBeVisible();
    const axe = await new AxeBuilder({ page })
      .include('app-branding-role-menu').include('[role="menu"]').analyze();
    expect(axe.violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(first).toBeFocused();
    await expect(first).toHaveAttribute('aria-label', '可见角色 (2)');

    for (let index = 1; index < await triggers.count(); index++) {
      await triggers.nth(index).click();
      await page.getByRole('menuitemcheckbox', { name: '会员' }).click();
      await page.keyboard.press('Escape');
    }
    if (section === 'footer') {
      for (const trigger of await (await openMenu(titles[1])).all()) {
        await trigger.click();
        await page.getByRole('menuitemcheckbox', { name: '会员' }).click();
        await page.keyboard.press('Escape');
      }
    }
    const save = editor.getByRole('button', { name: '保存更改', exact: true });
    await save.click();
    await expect(save).toBeDisabled();
    expect(writes).toHaveLength(1);
    const entries = (data: typeof branding): MenuEntry[] => section === 'header'
      ? [data.header.mainMenu[0], data.header.mainMenu[0].child[0],
        data.header.mainMenu[0].child[0].child[0]]
      : [data.footer.mainMenu[0], data.footer.mainMenu[0].child![0],
        data.footer.mobileMenu[0], data.footer.mobileMenu[0].child![0]];
    expect(entries(writes[0]).map(entry => entry.params?.reqRoles))
      .toEqual([['webmaster', 'vip'], ...Array(section === 'header' ? 2 : 3).fill(['vip'])]);

    for (const title of titles) {
      for (const trigger of await (await openMenu(title)).all()) {
        await trigger.click();
        for (const name of ['编辑员', '会员']) {
          const option = page.getByRole('menuitemcheckbox', { name });
          if (await option.getAttribute('aria-checked') === 'true') await option.click();
        }
        await page.keyboard.press('Escape');
        await expect(trigger).not.toHaveClass(/active/);
      }
    }
    await save.click();
    await expect(save).toBeDisabled();
    expect(writes).toHaveLength(2);
    expect(entries(writes[1]).map(entry => entry.params)).toEqual([
      { marker: 'keep' }, ...Array(section === 'header' ? 2 : 3).fill(undefined),
    ]);
    const other = section === 'header' ? 'footer' : 'header';
    expect(writes[1][other]).toEqual(JSON.parse(JSON.stringify(branding[other])));
    expect(roleReads).toBe(2);
  });
}
