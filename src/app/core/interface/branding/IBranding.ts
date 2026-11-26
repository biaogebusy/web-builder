import { ILink } from '@core/interface/widgets/ILink';
import { IImg } from '@core/interface/widgets/IImg';
import { IIcon } from '@core/interface/widgets/IIcon';
export interface IBranding {
  header: IHeader;
  footer?: IFooter;
}
export interface IHeader {
  params: IHeaderParams;
  logo?: ILogo;
  top?: IHeaderTop;
  banner?: any;
  mainMenu: IMainMenu[];
  search: IHeaderSearch;
  actions: ILink[];
}

export interface IHeaderTop {
  banner: {
    left: Left[];
    right: Right[];
  };
}

interface Right {
  label: string;
  href: string;
  svg?: string;
}

interface Left {
  icon: IIcon;
  label: string;
}

export interface IHeaderParams {
  themeSwitch: boolean;
  userInfo: boolean;
  isMegaMenu?: boolean;
  menuHoverOpen: boolean;
  inverse?: boolean;
}

export interface IFooter {
  params: FooterParams;
  dynamicFooter?: any;
  dynamic?: IFooterDynamic;
  footerBrand?: FooterBrand;
  mainMenu?: FooterMenu[];
  mobileMenu?: FooterMenu[];
  footerNewsletter?: FooterNewsletter;
  footerBottom?: FooterBottom;
  fixBar?: any[];
  logo?: {
    label: string;
  };
  copyRight?: string;
  content?: {
    left: {
      spacer: string;
      body: string;
    };
    middle: {
      spacer: string;
      body: string;
    };
  };
}

interface FooterBottom {
  left?: string;
  right: ILink[];
}

export interface IFooterDynamic {
  classes?: string;
  content?: {
    type: string;
    fullWidth?: boolean;
    isAPI?: boolean;
    html?: string;
    [key: string]: any;
  };
}

interface FooterNewsletter {
  params: LetterParams;
  label: string;
  summary: string;
  form: FooterNewsletterField[];
  action: {
    label: string;
  };
}

interface FooterNewsletterField {
  type?: string;
  key: string;
  value?: string;
  defaultValue?: string;
  props?: {
    label?: string;
    required?: boolean;
    email?: boolean;
    placeholder?: string;
  };
}

interface LetterParams {
  webform_id: string;
}

interface FooterMenu {
  label: string;
  /** `reqRoles` limits the group to matching signed-in users. */
  params?: { reqRoles?: string[] };
  child: ILink[];
}
interface FooterBrand {
  logo: {
    img: IImg;
  };
  summary?: string;
  social?: Social[];
}

interface Social {
  label: string;
  icon: IIcon;
  href: string;
}

interface FooterParams {
  mode: 'light' | 'inverse';
  shape?: boolean;
}

export interface IHeaderSearch {
  enable: boolean;
  placeholder: string;
  tooltip: string;
  link: string;
  type: string;
  key: string;
  value?: string;
}

export interface IMainMenu extends ILink {
  label: string;
  /** Optional section label for adjacent entries in a submenu. */
  group?: string;
  classes?: string;
  href?: string;
  queryParams?: QueryParams;
  fragment?: string;
  expanded?: boolean;
  icon?: IIcon;
  child?: IMainMenu[];
  dynamicMenu?: boolean;
  uuid?: string;
}

interface QueryParams {
  demo: string;
}

export interface ILogo {
  label: string;
  href: string;
  img?: IImg;
  invert?: string;
}
