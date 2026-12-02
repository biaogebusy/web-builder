import { IMainMenu } from '@core/interface/branding/IBranding';

/** Management center entries (data-driven): shared by the hub page group cards and the sidebar "Manage" menu */
export interface IHubEntry {
  /** i18n key */
  label: string;
  /** i18n key */
  desc: string;
  link: string;
  /** MDI icon name (served per icon from /assets/svg-icons/), shared by cards and sidebar submenus */
  icon: string;
  /** Required roles; entry hiding and route guards are a double safeguard (guards live on each route) */
  reqRoles?: string[];
}

export interface IHubGroup {
  /** i18n key */
  title: string;
  entries: IHubEntry[];
}

/**
 * The one page group that ships with the base product: it holds the landing pages
 * behind the builder's own admin screens (dashboard, users, taxonomy, ...), which
 * the catch-all ManagePageComponent route renders. Every other page group is
 * site-specific taxonomy data, so the hub reads those from page_group at runtime
 * instead of listing them here.
 */
export const BUILDER_PAGE_GROUP = 'Builder';

export const HUB_GROUPS: IHubGroup[] = [
  {
    // Node content and landing pages are both "published things on the site",
    // so they share one group; the two cards are told apart by their own
    // labels and descriptions (nodes of all types vs builder-built landing pages)
    title: 'BUILDER.HUB.CONTENT_TITLE',
    entries: [
      {
        label: 'BUILDER.HUB.MANAGE_ENTRY',
        desc: 'BUILDER.HUB.MANAGE_ENTRY_DESC',
        link: '/builder/node/manage',
        icon: 'file-document-multiple-outline',
      },
      {
        label: 'BUILDER.HUB.PAGE_LIST_ENTRY',
        desc: 'BUILDER.HUB.PAGE_LIST_ENTRY_DESC',
        link: '/builder/page-list',
        icon: 'web',
      },
    ],
  },
  {
    title: 'BUILDER.HUB.APPEARANCE_TITLE',
    entries: [
      {
        label: 'BUILDER.HUB.HEADER_ENTRY',
        desc: 'BUILDER.HUB.HEADER_ENTRY_DESC',
        link: '/builder/edit-branding/header',
        icon: 'border-top-variant',
      },
      {
        label: 'BUILDER.HUB.FOOTER_ENTRY',
        desc: 'BUILDER.HUB.FOOTER_ENTRY_DESC',
        link: '/builder/edit-branding/footer',
        icon: 'border-bottom-variant',
      },
      {
        label: 'BUILDER.HUB.UIUX_ENTRY',
        desc: 'BUILDER.HUB.UIUX_ENTRY_DESC',
        link: '/builder/node/uiux',
        icon: 'view-quilt-outline',
        reqRoles: ['administrator'],
      },
    ],
  },
  {
    title: 'BUILDER.HUB.SYSTEM_TITLE',
    entries: [
      {
        // "Builder" is fixed, so it earns a permanent entry here; the site-specific
        // page groups are listed by the hub's dynamic page-group section instead
        label: 'BUILDER.HUB.BUILDER_PAGES_ENTRY',
        desc: 'BUILDER.HUB.BUILDER_PAGES_ENTRY_DESC',
        link: `/builder/pages/${BUILDER_PAGE_GROUP}`,
        icon: 'tune',
      },
      {
        label: 'BUILDER.HUB.CONFIG_CHECK_ENTRY',
        desc: 'BUILDER.HUB.CONFIG_CHECK_ENTRY_DESC',
        link: '/builder/config-check',
        icon: 'clipboard-check-outline',
      },
      {
        label: 'BUILDER.EDIT_BUILDER.TITLE',
        desc: 'BUILDER.EDIT_BUILDER.DESCRIPTION',
        link: '/builder/edit-builder',
        icon: 'menu',
      },
      {
        label: 'BUILDER.HUB.SETTINGS_ENTRY',
        desc: 'BUILDER.HUB.SETTINGS_ENTRY_DESC',
        link: '/builder/settings',
        icon: 'cog-outline',
      },
    ],
  },
];

/** i18n keys for the sidebar "Manage" menu, prefetched via translate.stream */
export const HUB_MENU_KEYS: string[] = [
  'BUILDER.HUB.MENU',
  ...HUB_GROUPS.flatMap(group => [group.title, ...group.entries.map(entry => entry.label)]),
];

/**
 * Builds the sidebar "Manage" menu items from the entry data, structurally
 * identical to BUILDER_CONFIG.menu.
 *
 * Only fixed management entries are included: publish entries are generated
 * dynamically from the site's actual content types and vary in number (5 by
 * default, more can be enabled via core_config), which would stretch a
 * permanent sidebar menu, so they only appear on the hub page. Section labels
 * retain the hub's organization without repeating its entry descriptions.
 * The landing-page list remains available through its hub card.
 */
export function buildHubMenu(translate: (key: string) => string): IMainMenu {
  return {
    label: translate('BUILDER.HUB.MENU'),
    href: '/builder/hub',
    icon: { svg: 'view-grid-outline' },
    child: HUB_GROUPS.flatMap(group =>
      group.entries
        .filter(entry => entry.link !== '/builder/page-list')
        .map(entry => ({
          group: translate(group.title),
          label: translate(entry.label),
          href: entry.link,
          icon: { svg: entry.icon },
          ...(entry.reqRoles ? { params: { reqRoles: entry.reqRoles } } : {}),
        }))
    ),
  };
}
