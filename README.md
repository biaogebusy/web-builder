<p align="center">
<img src="src/assets/images/logo/logo-white.png" alt="logo" width="100px"/>
</p>
<h1 align="center">信使 Web builder<br>AI 驱动的可视化页面生产、内容管理与发布平台</h1>

<p align="center">
  <br>
  <i>信使 Web Builder 不只是响应式 UI 编辑器：它将 AI 驱动的可视化 Builder、Drupal 内容管理和页面发布连接在一起。
    你可以通过拖拽和代码模式构建页面与自定义组件，也可以通过 AI 对话生成页面、组件和图片，使用项目设计规范统一体验，经过预览、审批和版本管理后发布到网站或小程序。
    AI-powered visual page production and publishing platform that connects a drag-and-drop builder,
    Drupal CMS, and an AI workspace. Build pages and custom components visually or in code,
    generate UI and images through chat, apply project design systems, review changes, and publish
    multilingual web applications and mini-program pages.
    </i>
  <br>
</p>

<p align="center">
  <a href="https://builder.design"><strong>https://builder.design</strong></a>
  <br>
</p>

<p align="center">
  <a href="https://github.com/biaogebusy/builder-cms">Builder CMS</a>
  ·
  <a href="https://github.com/biaogebusy/web-builder-skills">Web Builder Skills</a>
  ·
  <a href="https://github.com/biaogebusy/xinshi-mini">信使小程序</a>
  ·
  <a href="https://docs.builder.design"> 文档 </a>
  ·
  <a href="https://www.zhihu.com/people/biaogebusy"> 知乎 </a>
   ·
  <a href="https://github.com/biaogebusy/builder-docker"> Docker 部署</a>
  <br>
  <br>
  <a href="https://space.bilibili.com/457248997/lists/2430152?type=season">观看演示视频</a>
</p>

<p align="center">
  <img style="border-radius:10px" src="src/assets/images/builder/home-page.png" alt="logo" width="100%"/>
  <br>
  <img style="border-radius:10px" src="src/assets/images/builder/builder-entry.png" alt="logo" width="100%"/>
  <br>
  <br>
</p>

> 奥陌陌是已知的第一颗经过太阳系的星际天体，意为"远方信使"。

## web builder

| 功能点               | 说明                                                                  |
| -------------------- | --------------------------------------------------------------------- |
| Layout builder       | 动态 layout，基于 TailwindCss 的动态组件，支持静态数据和 API 数据来源 |
| 组件编辑             | 删除、复制 JSON、编辑组件数据、拖动上下排列                           |
| 媒体库               | 可在前台批量上传、查看、更新媒体库                                    |
| 小程序数据维护       | 通过 builder 管理小程序的页面和组件                                   |
| 页面历史版本         | 当提交、清空、加载示例等覆盖操作时新增历史版本                        |
| 草稿检测             | 当前内容有最新时，提醒是否拉取最新                                    |
| 丰富的模板库、示例库 | 基于模板库选择模板，快速生成页面                                      |
| 复制整个页面的 JSON  | 可直接复制 json，部署到后台发布                                       |
| 动画                 | 支持通用的AOS页面滚动动画和高细粒度的GSAP动画                         |
| 切换全宽             | 方便大屏编辑，减少干扰                                                |
| 快速生成页面         | 根据一定的规则从组件库中生成页面                                      |
| 多主题切换预览       | 预览在多主题下的组件显示情况                                          |
| 暗黑风格             | 支持切换浅色风格和暗黑风格，专注内容创作                              |
| 页面预览             | 调转到新窗口查看真实的页面                                            |
| 响应式预览           | 可切换不同设备尺寸查看页面响应式排版                                  |

## Builder 预览

|                                                      |                                                     |
| ---------------------------------------------------- | --------------------------------------------------- |
| ![swiper](src/assets/images/builder/builder-01.png)  | ![layout](src/assets/images/builder/builder-02.png) |
| ![title](src/assets/images/builder/builder-03.png)   | ![widget](src/assets/images/builder/builder-04.png) |
| ![animate](src/assets/images/builder/builder-05.png) | ![layout](src/assets/images/builder/builder-09.png) |
| ![swiper](src/assets/images/builder/builder-07.png)  | ![layout](src/assets/images/builder/builder-08.png) |

## Builder Pro 预览

> 基于AI大模型生成UI、页面和工具应用，欢迎体验。

|                                                         |                                                               |
| ------------------------------------------------------- | ------------------------------------------------------------- |
| ![chat-entry](src/assets/images/builder/chat-entry.png) | ![chat-tailwind](src/assets/images/builder/chat-tailwind.png) |
| ![chat-chart](src/assets/images/builder/chat-chart.png) | ![chat-mermaid](src/assets/images/builder/chat-mermaid.png)   |

## Web Builder Skills

[Web Builder Skills](https://github.com/biaogebusy/web-builder-skills) 是为 Web Builder
提供的 Claude Code 技能包，覆盖 UI 构建、多语言翻译和网页配图提示词生成。

| Skill                                                                                               | 能力说明                                                                |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [`ui-builder`](https://github.com/biaogebusy/web-builder-skills/tree/master/ui-builder)             | 在 Storybook 中创建、优化 UI 组件，并生成 stories 与 AI 提示词文档      |
| [`translate-json`](https://github.com/biaogebusy/web-builder-skills/tree/master/translate-json)     | 翻译页面或组件 JSON 的可见文案，并为站内链接添加对应语言前缀            |
| [`web-image-prompt`](https://github.com/biaogebusy/web-builder-skills/tree/master/web-image-prompt) | 为网页组件生成面向 gpt-image-2 的中文配图提示词，支持多种风格与图片比例 |

## 信使 Mini 小程序

<p align="center">
  <i>信使小程序是基于 Taro+NutUI 的小程序，Vue3拥有更好的编辑开发体验，<br>在<strong>Web builder</strong>中通过拖拽可视化配置，小程序可动态构建页面。
    </i>
  <br>
  <a href="https://github.com/biaogebusy/xinshi-mini">Github 开源地址</a>
</p>

<p align="center">
  <img style="border-radius:10px" src="src/assets/images/mini/xinshi-mini.png" alt="logo" width="70%"/>
</p>

## 相关视频演示

- [DeepSeek 生成自定义组件](https://www.bilibili.com/video/BV1Xx9rYyEfK/)
- [AI 创建自定义组件，优化文案，一句话生成整个页面](https://www.bilibili.com/video/BV17HfhYKEMz/)
- [构建Drupal CMS 预览版宣传着陆页](https://www.bilibili.com/video/BV1mD6hY6Et3/)
- [支持AOS通用页面滚动动画](https://www.bilibili.com/video/BV1VKkSY3E1r/)
- [Layout 嵌套](https://www.bilibili.com/video/BV1pH4y1L7qk)
- [API 数据来源](https://www.bilibili.com/video/BV1ux4y1n7MA/) | [静态数据来源](https://www.bilibili.com/video/BV1rf421R7He/) TailwindCss 自定义组件
- [复制功能快速构建组件](https://www.bilibili.com/video/BV1nF4m1w7cs/)
- [多语言发布及媒体库管理](https://www.bilibili.com/video/BV1XohfeoEtz/)
- [自定义示例和模板库](https://www.bilibili.com/video/BV1wExPeBEdn)

<p>
  <img style="border-radius:10px" src="src/assets/images/mini/wechat-video.jpg" alt="logo" width="160px"/>
  <p>微信扫码查看更多视频</p>
</p>

## 对应版本

| Web builder | Angular | Node     | TS     |
| :---------- | :------ | :------- | :----- |
| v12         | v20     | v22+     | v5.8+  |
| v11         | v20     | v22+     | v5.8+  |
| v10         | v19     | v18+     | v5.5+  |
| v9          | v18     | v18+     | v5.4   |
| v8          | v17     | v18+     | v5.2   |
| v7          | v16     | v16+     | v4.9.3 |
| v6          | v14     | v14.15.0 | v4.6   |
| v5          | v12     | v14      | v4     |
| <=v4        | v11     | v14      | v4     |

## 技术选型

- 前端：Angular 20 (standalone components、signals、zoneless change detection、incremental hydration) + Angular Material + TailwindCss
- SSR：@angular/ssr + Express
- 动态表单：ngx-formly
- web 动画：aos 页面滚动动画，gsap 细粒度定制化动画
- 图表：Echarts
- 视频：Video.js
- 日历：FullCalendar
- 编辑器：tiptap, jsoneditor, monaco-editor
- 幻灯片：swiper
- 图片画廊：lightgallery
- 字体图标：material design icons + 自定义 svg icon
- 加密：crypto-js
- 工具函数：lodash-es、dayjs
- Drupal JSON:API 查询：drupal-jsonapi-params
- 认证：OAuth2 (Drupal simple_oauth)
- web 服务：Nginx
- 后端：Drupal(推荐)，通过 Drupal 的 views 视图可灵活配置动态组件、动态 api；

## 开发指南

## 安装 npm install

1. 代码下载或者 clone 项目到本地：`git clone git@github.com:biaogebusy/web-builder.git`
2. 请使用 npm install 安装，严格按照 package-lock.json 锁版本安装，依赖较多，请多等待，使用 yarn 或者 pnpm 会有报错；

## 常用命令

- `npm start` — 本地开发服务（自动通过 `config/proxy.config.js` 代理 API 到 `https://base.builder.design`）
- `npm run build` — 生产环境打包并预压缩静态资源（`ng build --configuration production && npm run precompress`）
- `npm test` — 单元测试（Vitest，覆盖 `src/**` 下除 `src/server/**` 外的所有 spec）
- `npm run test:server` — 服务端单元测试（`src/server/**`，经根目录 `vitest.config.ts` 运行）
- `npm run test:watch` — 单元测试 watch 模式
- `npm run lint` — ESLint 代码检查（flat config）
- `npm run e2e` — 端到端测试（Playwright）
- `npm run e2e:ui` — Playwright UI 模式
- `npm run serve:ssr:xinshi` — 运行 SSR 构建产物（`node dist/server/server.mjs`）

提交时 husky 会触发 `lint-staged`，自动用 ESLint 修复 `*.ts`/`*.html`，并用 Prettier 格式化 `*.md`。

## 开发环境设置

```typescript
// src/environments/environment.ts
export const environment: IEnvironment = {
  apiUrl: 'http://localhost:4200',
  production: true,
  port: 4200,
  multiLang: true,
  langs: [
    {
      label: '中文',
      langCode: 'zh-hans',
      default: true,
    },
    {
      label: 'EN',
      langCode: 'en',
    },
  ],
  oauth: {
    clientId: 'pd1DDpR9atXvciFn3Wt7jLsCweLXv0JCC8k1-9XNJTw',
    tokenUrl: '/oauth/token',
    authorizeUrl: '/oauth/authorize',
    redirectPath: '/me/login/callback',
    logoutPath: '/user/logout',
    scope: 'webmaster',
  },
};
```

- apiUrl: 整个应用的 Base api 参数；
- production: 为 false 时页面内容 api 调用本地 json 文件，true 时调用线上接口；
- port: 自定义 Node 端口；
- multiLang / langs: 多语言开关及语言列表配置（默认语言不带前缀，其余语言以 langCode 作为路由前缀）；
- oauth: 基于 Drupal simple_oauth 的 OAuth2 认证配置（授权码模式）。

## 本地开发环境 Proxy 代理

为了体验一致，本地默认配置体验站的 API 代理，配置文件 `config/proxy.config.js`，根据实际情况进行修改：

```javascript
const PROXY_CONFIG = [
  {
    context: [
      '/en/api',
      '/api',
      '/oauth',
      '/session',
      '/user',
      '/sites',
      '/admin',
      '/manage',
      '/system',
      '/core',
      '/libraries',
      '/modules',
      '/themes',
      '/webform_rest',
      '/media-library',
      '/views/ajax',
      '/editor',
      '/export',
      '/print',
      '/wechat',
      '/media',
      // ...更多 Drupal 路径
    ],
    target: 'https://base.builder.design',
    secure: false,
    changeOrigin: true,
  },
];

module.exports = PROXY_CONFIG;
```

## 为生产环境打包

`npm run build`

## 上线前检查：扫描线上内容的 Tailwind class

Tailwind 的 safelist 已从全量颜色矩阵收敛为「布局 pattern + 历史精确类清单」（`config/tailwind.safelist.json`），线上 CMS 内容若用到清单之外的颜色类，构建产物中将没有对应样式。发布前请扫描一次线上内容。

第一步，在 Drupal 侧导出 builder 内容。node 侧的 `landing_page`（页面）、`json`（页头/页脚品牌配置）、`component`（自定义组件）都把页面 JSON 存在 `body` 字段；前台展示的区块（自定义区块 `block_content`，如首页区块）同样把 JSON 存在 `body` 字段。

```bash
$(drush sql:connect) -q -C -B -N --max-allowed-packet=1G \
  -e "SELECT body_value FROM node__body WHERE bundle IN ('landing_page','json','component') AND deleted = 0" \
  | gzip > prod-content.txt.gz
$(drush sql:connect) -q -C -B -N --max-allowed-packet=1G \
  -e "SELECT body_value FROM block_content__body WHERE deleted = 0" \
  | gzip > prod-blocks.txt.gz
```

第二步，处理结果。全部缺失类会自动并入 `config/tailwind.safelist.json`（`group`/`peer` 这类无 CSS 的标记类自动排除），再正常重跑一次确认 OK：

```bash
node scripts/scan-content-classes.mjs --fix prod-content.txt.gz prod-blocks.txt.gz
```

> 新内容的颜色请写在组件的 `<style>` 块或行内 style 中，不要再依赖调色板工具类，避免清单再次膨胀。

## 最后

- QQ 交流群：1176468251
- 感谢 [LINUX DO](https://linux.do/) 的支持
- 如果觉得这个项目对您有所助益，请帮忙点个 star

[![Star History Chart](https://star-history.dera.page/svg?repos=biaogebusy/web-builder&type=Date)](https://star-history.dera.page/#biaogebusy/web-builder&Date)
