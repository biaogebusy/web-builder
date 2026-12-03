# AGENTS.md

This file provides guidance to Codex and other coding agents when working with code in this repository.

## Project Overview

**Xinshi (信使) Web Builder** — an AI-powered low-code platform for building modern responsive web applications. Built with Angular 20 (standalone-only, zoneless, SSR) + Angular Material + TailwindCSS, using Drupal as headless CMS backend via JSON:API.

## Backend Repositories

The Drupal backends are sibling directories of this repo (not inside it); check them before assuming server behavior or debugging API responses:

- `../xinshi-cms` — the open-source base CMS (Drupal 11.x), kept in delivery/maintenance state. No new features are added here. Custom modules live in `docroot/modules/custom/`.
- `../builder-cms` — the builder.design deployment CMS (Drupal 11.x); the active development target for new features. Custom modules live in `docroot/modules/custom/`. The dev proxy target is configured in `config/proxy.config.js`. Local environments: base at `http://builder-cms-base.docker.localhost`, Pro at `http://builder-cms-pro.docker.localhost`.

## Sibling Frontend Repository

- `../pro` — the pro deployment checkout of this frontend (branch `pro`). It merges `master` in and carries the deployment-specific delta; the same thin-seam rules as downstream CMS branches apply.

## Sibling Docker Deployment Repository

- `../builder-docker` — a Docker deployment kit for trial users to install the web builder frontend and its CMS backend quickly. `docker-compose.yml` defines the PHP (`wodby/drupal-php`), nginx (`wodby/nginx`), MariaDB (`wodby/mariadb`) and frontend Node services. `install.sh` reads `.env` for ports, database credentials, image tags and the Drupal root password, then installs the CMS baseline from `init.d/` (`drupal.sql`, `services.yml`). The kit installs the base stack: the `web-builder` frontend checkout plus `builder-cms`.
- When a change in this repository affects that kit, update `../builder-docker` in the same delivery. Sync at least: image tags in `.env` (`PHP_TAG`, `NGINX_TAG`, `MARIADB_TAG`) when required runtime versions change; CORS origins in `init.d/services.yml`; `init.d/drupal.sql` when the installed CMS baseline changes; and the install steps in `README.md` and `install.sh` when the production environment shape or build inputs change. Read the actual files in `../builder-docker` before each sync; do not assume they still match this repository's local configuration.

## Sibling Documentation Repository

- `../xinshi-docs/stories/` is the single maintenance location for feature, architecture, API, operations, and WBS documentation. See the [documentation index](../xinshi-docs/stories/develop/engineering/documentation.mdx). Keep the relevant MDX in sync when behavior changes; this application retains only `docs/README.md` and source entry points, not duplicate specifications. Documentation-only changes do not require application tests; follow the documentation repository's instructions for index generation, builds, and link checks.

- Maintain the [frontend API catalog](../xinshi-docs/stories/develop/api/frontend-api-catalog.mdx) when adding, changing or removing frontend API calls. Record the frontend scope, method, path, authentication, CSRF policy, purpose, caller and backend authority. Follow the documentation repository checks. Shared CMS authentication policy belongs in the shared interceptor; custom CMS writes declare `cmsWriteContext()` in their owning service.

- When work involves architecture or complex process logic, you may add architecture diagrams or flowcharts to the corresponding documentation in `../xinshi-docs/stories/` when they help clarify component relationships or process steps.

### Continuous refactoring

- Treat refactoring that preserves existing behavior and UI as routine project maintenance.
  This rule applies to all project areas.
- Control code growth across the project. Before adding code, search for and reuse existing
  services, helpers and contracts. Keep responsibilities cohesive and dependencies explicit.
- Add abstractions only for demonstrated shared behavior. Avoid speculative frameworks,
  duplicate execution paths and unnecessary dependencies. Remove replaced code within the task scope.
- Record implementation and test line additions, deletions and net changes separately in the tracker.
  State the commits and path scope. Explain net growth, the reuse considered and the required new
  responsibility. Do not count downstream merges twice or trade correctness for fewer lines.
- Before development, fixes or reviews, read the
  [project refactoring tracker](../xinshi-docs/stories/develop/engineering/continuous-refactoring.mdx).
  Identify open items that affect the task and keep each change within the active task scope.
- Record candidates, repository and branch scope, refactoring type, source evidence, risks and
  acceptance criteria in the tracker. For completed work, record the actual type and supporting
  evidence. Keep defect fixes and feature changes separate from equivalent refactoring.
- When refactoring affects base functionality, implement and validate it in `xinshi-base/master`
  first. After the required checks pass, merge the base changes into the downstream branch,
  including `xinshi-pro/pro`, then validate affected downstream behavior. Classify by dependency;
  base functionality remains base even when an optional feature uses it. Keep deployment-specific
  changes downstream. Record base and downstream validation separately.
- At handoff, update affected items with evidence, status and the next action. Briefly remind the
  user of relevant unfinished items. Keep item lists and progress in the tracker, not here.

### Documentation writing (ASD-STE100)

These rules are mandatory whenever a task creates or updates documentation, including
MDX, Markdown, source README files, and repository guidance.

- Read the [terminology and writing rules](../xinshi-docs/stories/develop/engineering/terminology.mdx)
  before writing. Use one term for one concept.
- For English, follow ASD-STE100 writing rules and approved vocabulary, including its rules
  for technical names and verbs. For Chinese, apply the clear-expression principles below.
  Do not claim full ASD-STE100 compliance for Chinese text or from a keyword scan alone.
- Write short sentences in active voice. Name the actor. Keep one idea per sentence and
  one topic per paragraph. Replace ambiguous pronouns and remove filler or promotional claims.
- Put conditions before actions. Write procedures in execution order, with one main action
  per step. State prerequisites, expected results, and what to do when a step fails.
- Use lists for parallel requirements and tables for comparisons. Distinguish mandatory,
  optional, and default behavior. State the scope of claims; avoid unsupported absolutes.
- Verify behavior, defaults, permissions, paths, and versions against the responsible source.
  Keep planned, implemented, tested, and deployed states separate.
- Preserve dates, finding IDs, quantities, units, code identifiers, commands, headings,
  anchors, links, and diagram names. Do not relabel historical evidence as current acceptance.
  Record source-verified factual corrections separately from expression-only edits.
- After a full rewrite, compare code blocks, identifiers, numbers, links, and diagram names
  programmatically, then review meaning and procedure order. Follow the documentation
  repository's instructions for index generation, builds, and link checks.

### Chinese interface copy

- Review Chinese interface text with the [terminology and writing rules](../xinshi-docs/stories/develop/engineering/terminology.mdx).
- Use Chinese punctuation in Chinese prose. Keep code, URLs, interpolation tokens and technical syntax unchanged.
- For one short status message and its consequence or recovery action, prefer one coherent sentence.
  Connect related clauses with a comma and use one sentence-ending mark, for example:
  “页面已发布，聊天中的后续修改不会自动更新此页面。”
- Keep independent instructions, qualifications and paragraph topics in separate sentences or lists.
  Multiple full stops in a genuine paragraph are valid; never judge correctness by punctuation count alone.
- Omit full stops from short button labels, field labels and headings. Use a question mark for confirmation questions.
- When changing interface copy, review matching translations and hardcoded UI messages by meaning.
  Preserve conditions, action order, numbers and placeholders; update affected exact-text checks.
  Use punctuation scans to find candidates, not to replace punctuation across the project automatically.

## Branches & Deployments

- **`master` is the open-source base branch and the single source of truth.** Downstream deployment branches build on it: they merge `master` in, never the other way. Anything that is not part of the base product stays out of `master`.
- **Order matters**: land base work on `master` first, then merge it downstream and add the deployment-specific delta there. Building everything downstream and back-porting later conflicts in the shared files.
- **Keep the seam thin in shared files.** When base code has to know about an optional feature, use the smallest hook available: one entry in a registry/route/provider pointing at a separate file, or a flag input on a shared component that defaults to off — with the optional UI referenced **inside `@defer`**, the same gate that keeps builder code out of public-page bundles.
- **Never hardcode values that differ per deployment.** Backend origins live in `config/proxy.config.js` and `src/environments/environment*.ts` and differ per deployment — point at the files, never copy a domain into code, comments or docs.

## AI on This Branch

This section is branch-only; never merge it up into `master`, and keep branch names and
deployment details out of anything that ships upstream.

- **This branch = base + AI. Decide by dependency, not by directory.** AI code is not confined to `modules/builder/ai/**`: `core/service/chat*.ts`, `core/service/{ai-model-registry,media-chat,model-config,style-preset}.service.ts`, `core/state/AIState.ts`, `core/interface/{IAiModel,IChat,IPlan}.ts`, `core/config/chat-menus.ts`, `core/config/dynamic-components/pro-ai-chat.ts` and AI-specific documentation maintained in `../xinshi-docs/stories/` are branch-only too.
- A change belongs upstream unless it depends on one of those, or adds AI-only i18n (`BUILDER.AI_*`) / AI docs. Base behavior that AI merely consumes is still base — inline editing itself, for example.
- Seam examples to copy: `pro-ai-chat.ts` registered as one entry in `dynamic-component-loaders.ts`; `TiptapBubbleMenuComponent.ai` (default off) switched on by `InlineEditorService`, with the AI panel behind `@defer`.
- **Verify before committing**: `git diff --stat master HEAD -- <shared path>` should show only the hook lines; anything else is base work that belongs upstream.

### Fixed test assets

- Store all fixed external test inputs in `../xinshi-docs/stories/assets/testing/`.
  This applies to unit, integration, browser and business evaluation tests across the project.
  Register each input in `registry.json` with a stable ID, relative path and SHA256.
- Read registered inputs through `scripts/test-assets.cjs`. Use `XINSHI_TEST_ASSETS_ROOT`
  for isolated worktrees and CI. Run `npm run check:test-assets` before dependent checks.
  Keep versioned evaluation corpora immutable. Change the corpus version when inputs change.
- Keep test execution code and tested production sources in their owning repositories.
  Generate runtime databases, exports and reports in temporary directories.
  Temporary cleanup must not remove the versioned inputs or their only copy.
- See the [test asset guide](../xinshi-docs/stories/develop/engineering/testing.mdx#fixed-test-assets)
  for the asset inventory, reader setup and CI prerequisites.

## Common Commands

- `npm start` — local dev server (proxies API to the backend configured in `config/proxy.config.js`; the target differs per branch)
- `npm run build` — production build plus static asset precompression (`ng build --configuration production && npm run precompress`)
- `npm run perf:build` — production measurement build and public initial JS dependency check
- `npm run check:public-bundle -- <output directory>` — check existing Angular stats and CSR entry
- `npm run check:test-assets` — verify fixed external test inputs in the documentation repository
- `npm test` — run unit tests once (Vitest via `@angular/build:unit-test` builder); covers all `src/**` specs except `src/server/**`; setup in `src/test-setup.ts`, shared test providers in `src/test-providers.ts`
- `npm run check:server-types` — type-check server-side specs with `tsconfig.server-spec.json`
- `npm run test:server` — type-check server-side specs, then run them via root `vitest.config.ts`; the two channels split coverage with no overlap
- `npm run test:unit` — run both unit test channels in sequence on demand
- `npm run test:watch` — run unit tests in watch mode
- `npm run lint` — ESLint (flat config in `eslint.config.js`)
- `npm run e2e` — end-to-end tests (Playwright, specs in `e2e/`)
- `npm run e2e:ui` — Playwright UI mode
- `npm run serve:ssr:xinshi` — serve SSR build (`node dist/server/server.mjs`)

Pre-commit hook runs `lint-staged` which auto-fixes `*.ts` and `*.html` with ESLint and formats `*.md` with Prettier.

Run unit tests on demand based on the affected behavior. Git pushes do not run unit tests.
Prefer targeted tests for ordinary code changes; run both full suites when broader regression
coverage is needed. Documentation-only changes do not require application tests. Area-specific
required checks remain mandatory for applicable changes.
Use a Node version supported by `package.json`. GitHub unit tests run only through manual
`workflow_dispatch`; pushes and pull requests do not start them. The deployment workflow retains
build and deployment checks. See the
[testing guide](../xinshi-docs/stories/develop/engineering/testing.mdx) for setup and limitations.

## Architecture

### Bootstrap & Routing

The app is NgModule-free: `src/main.ts` calls `bootstrapApplication(AppComponent, appConfig)`. Providers (router, HTTP client + interceptors, hydration, i18n, DI token factories, app initializers) live in `src/app/app.config.ts` (server variant: `app.config.server.ts`). Routes in `src/app/app.routes.ts`:

- `/me` → lazy `modules/user/user.routes.ts`
- `/preview` → builder preview component
- `/builder` (and `/en/builder`) → lazy `modules/builder/builder.routes.ts`, guarded by `authMatchGuard`
- `**` catch-all → `PageComponent` (CMS-driven pages) with route-level providers (`PAGE_CONTENT`, `BUILDER_CONFIG`, …)

### Module Structure (`src/app/`)

- **`core/`** — singleton services, state management, guards, interceptors, pipes, directives, interfaces, DI tokens, factory functions, and `branding/` (header/footer trees, menus)
- **`uiux/`** — all visual components, split into:
  - `widgets/` — atomic UI elements (card, btn, text, img, icon, title, etc.)
  - `combs/` — composite page sections (hero, showcase, carousel, chart, form, map, calendar, dashboard, masonry, node, profile, search, tab, video)
  - `base/` — abstract base classes that combs extend (`BaseComponent` in `base.widget.ts`, node base in `node.widget.ts`), providing shared API/param helpers
- **`modules/`** — feature areas loaded by the router:
  - `page/` — renders CMS-driven pages
  - `builder/` — the drag-and-drop page builder (auth-guarded): main editor, sidebar, toolbar, preview
  - `user/` — user authentication and profile (lazy-loaded under `/me`)
  - `manage/` — content management components
- **`share/`** — no NgModule; `share-imports.ts` exports the `SHARE_IMPORTS` const array (CommonModule, Material modules, forms, ngx-pipes, shared directives) that standalone components spread into their `imports`

### Dynamic Component System

The app uses a JSON-driven dynamic component architecture. Pages are defined as JSON with a `body[]` array of component descriptors, each rendered dynamically at runtime.

- `DYNAMIC_COMPONENT_LOADERS` (`core/config/dynamic-component-loaders.ts`) maps component type strings (e.g., `'hero-1v1'`, `'showcase-2v1'`, `'card-1v4'`) to lazy loaders that resolve **standalone component classes**, grouped into chunk files under `core/config/dynamic-components/` (hero, showcase, chart, form, …)
- `ComponentService` (`core/service/component.service.ts`) resolves and caches component types from that registry
- `preloadInitialDynamicComponents()` (app initializer from `core/factory/factory.ts`) preloads the first components
- Components follow a naming convention: `{type}-{major}v{minor}` (e.g., `showcase-3v5`). The component type string maps to a selector like `app-showcase3v5`

### State Management

Injectable state classes (not NgRx) in `core/state/`, using a mix of Angular signals and RxJS `BehaviorSubject`/`Subject` (newer code favors signals):

- `ContentState` — page config, drawer, media assets, comments (mostly signals)
- `BuilderState` — builder UI state (fullscreen, preview mode, drag-drop, theme mode)
- `CalendarState` — calendar state
- `ScreenState` (`core/state/screen/`) — responsive breakpoints, drawer toggle

### Dependency Injection Tokens

Global app state is provided via InjectionToken factories in `core/token/token-providers.ts` and `core/factory/factory.ts`; many tokens are `Signal`-typed. App-level tokens are provided in `app.config.ts`, page/builder tokens at route level in `app.routes.ts`. Key tokens: `CORE_CONFIG`, `BRANDING`, `PAGE_CONTENT`, `USER`, `THEME`, `LANG`, `API_URL`, `NOTIFY_CONTENT`, `MEDIA_ASSETS`, `BUILDER_CONFIG`, `BUILDER_CURRENT_PAGE`, `BUILDER_FULL_SCREEN`, `DEBUG_ANIMATE`, `UIUX`.

### Environment Configuration (`src/environments/`)

Both files implement `IEnvironment`: `apiUrl`, `production`, `port`, `multiLang`, `langs`, `oauth` (OAuth2 client/endpoints).

- `environment.ts` — dev config (`apiUrl: http://localhost:4200`); production builds swap in `environment.prod.ts` via `fileReplacements`. The production `apiUrl` and the dev proxy target are **branch-specific** — read the files instead of assuming a domain
- Both files ship `production: true` — dev fetches live data through the proxy. A legacy `production: false` branch in `ContentService.loadPageContent` reads page JSON from `{apiUrl}/assets/app/**.json`, but the local JSON samples were removed from the repo
- `multiLang` / `langs` — multi-language support with lang prefix routing (zh-hans default, en); UI strings loaded via @ngx-translate from `{apiUrl}/assets/i18n/*.json`

### SSR

Angular SSR via `@angular/ssr` (`outputMode: server`). Express entry point: `src/server.ts`, kept a thin assembly close to the Angular CLI template (easier upgrades); server-only helpers with their own specs live in `src/server/` (SSR render handler, HTML cache, cache policy, request timing, graceful shutdown with `onShutdown()` hooks). The app uses zoneless change detection (`provideZonelessChangeDetection()`), incremental hydration, and an HTTP transfer cache that excludes authorized/user-state requests.

### Styling

- SCSS with TailwindCSS. Theme SCSS files are in `src/theme/` (included via `stylePreprocessorOptions`).
- Angular Material theming with multiple switchable themes (stored in localStorage).
- Components use SCSS files co-located with their `.ts` files.
- **Prefer TailwindCSS `@apply` in component SCSS for layout, spacing, sizing, flex/grid, and typography utilities** — instead of hand-writing equivalent CSS properties. Example: `@apply flex justify-center items-center gap-3 p-3;` rather than `display: flex; justify-content: center; ...`. This keeps styles consistent with Tailwind's design tokens and matches the established pattern across the codebase (850+ usages). Reserve raw CSS for things Tailwind can't express cleanly (complex selectors, `::ng-deep` overrides, keyframes, Material system variables for colors/borders).
- **Use Material system variables (`var(--mat-sys-*)`) for color/border in component styles by default** — avoid hardcoded hex/rgb values unless there is a special reason (e.g., third-party widget needs a fixed contrast). System tokens auto-adapt across themes.
  - Default theme: `src/theme/theme-config/_light-colors.scss` (light, primary `#0049db`)
  - Dark theme: `src/theme/theme-config/_dark-colors.scss` (dark)
  - shadcn-style token/component layers also live there (`_shadcn-tokens.scss`, `_shadcn-components.scss`)
  - Common tokens: `--mat-sys-primary` / `--mat-sys-on-primary`, `--mat-sys-surface` / `--mat-sys-on-surface`, `--mat-sys-surface-container[-low|-high|-highest]`, `--mat-sys-outline` / `--mat-sys-outline-variant`, `--mat-sys-inverse-surface` / `--mat-sys-inverse-on-surface`, `--mat-sys-error` / `--mat-sys-on-error`
  - Note: `inverse-surface` flips between themes (dark in light theme, light in dark theme). Pick tokens that yield the correct contrast in both themes for the content rendered on top.

### Path Aliases (tsconfig.json)

- `@core/*` → `src/app/core/*`
- `@uiux/*` → `src/app/uiux/*`
- `@share/*` → `src/app/share/*`
- `@modules/*` → `src/app/modules/*`
- `@assets/*` → `src/assets/*`
- `@stories/*` → `src/stories/*`

## Key Libraries

- **@ngx-formly** — dynamic form generation
- **@ngx-translate** — i18n (translations served from `{apiUrl}/assets/i18n/`)
- **echarts** — charts
- **swiper** — carousels/sliders
- **@fullcalendar** — calendar combs
- **video.js** — video player
- **monaco-editor** (via ngx-monaco-editor-v2) — code editor
- **tiptap** — rich text editor (loaded lazily outside builder-only routes)
- **lightgallery** — image gallery/lightbox
- **gsap** + **aos** — animations (GSAP for fine-grained, AOS for scroll-triggered)
- **@amap/amap-jsapi-loader** — AMap maps
- **dompurify** — HTML sanitization
- **mustache** — string templating
- **ngx-webstorage** — localStorage access
- **lodash-es** — utility functions
- **drupal-jsonapi-params** — Drupal JSON:API query builder
- **crypto-js** — user credential encryption

## Conventions

- **Standalone-only (NgModules fully removed)**: every `@Component` in `src/app/` is standalone and no `@NgModule` remains anywhere. Feature routing uses plain `Routes` files (`*.routes.ts`) with `loadChildren`/`loadComponent`.
  - Shared dependencies come from spreadable const arrays instead of shared modules: `SHARE_IMPORTS` (`@share/share-imports`) and `WIDGETS_IMPORTS` (`@uiux/widgets/widgets-imports`), e.g. `imports: [...SHARE_IMPORTS, MyWidgetComponent]`
  - `forwardRef(() => Component)` in `@Component.imports` resolves circular dependencies — required for recursive components (`SubMenuComponent`, `AccordionMenuComponent`, `CommentItemComponent`, `DialogComponent ↔ DynamicComponentComponent`)
  - All dependencies must be explicitly imported in `@Component.imports`: Material modules (MatButtonModule, MatIconModule, etc.), Angular pipes (AsyncPipe, DatePipe, etc.), NgPipesModule, custom pipes (SafeHtmlPipe), directives (ReqRolesDirective, CheckChildMenuActiveDirective), Router primitives (RouterOutlet, RouterLink, RouterLinkActive), and child standalone components
- Use `inject()` function for DI (not constructor injection)
- **Builder-only code must never ship in public-page bundles**: if a component, service, or library (e.g., tiptap) is only used inside the builder canvas, keep it out of the chunks that public CMS pages load. Chunking follows imports (not directories), so the rules are about import style:
  - Put builder-only components/services under `modules/builder/` (lazy `/builder` route) and let them import shared pieces from `uiux/`/`core/` — never the reverse: no static `import '@modules/builder/...'` from `core/`, `uiux/`, or anything in `SHARE_IMPORTS`
  - When shared code (used on public pages) needs builder behavior, gate it: dynamic `import('@modules/builder/...')` triggered only inside the canvas (see `ContenteditDirective`), or wrap builder-only template regions in `@defer` (see `dynamic-component` / `layout-builder` toolbars)
  - Editor libraries reachable from public registries (e.g., `tiptap-editor` in `DYNAMIC_COMPONENT_LOADERS` / formly types) must stay behind their lazy loaders — never import them eagerly from shared code
  - Before adding such a dependency, verify: does any public-page chunk now pull it in?
  - After changing routes or shared imports, run `npm run perf:build`. Its initial JS check rejects
    Builder, Tiptap, ProseMirror, Monaco and JSONEditor runtime inputs in the static entry graph.
    Check other public lazy paths separately; this command does not validate all public chunks or CSS.
- Use `npm install` only (not yarn or pnpm) — respects `package-lock.json`
- ESLint rules: single quotes, semicolons required, max line length 100 (warnings), `any` type is allowed
- Angular self-closing tags preferred in templates

### Comments

- **Language: all code comments are written in English** (TS/SCSS/HTML alike). Never mix Chinese and English in the same file.
- Use half-width punctuation and a space after the comment marker (`// text`, `/* text */`, `/** text */`) — enforced by the `spaced-comment` ESLint rule.
- Use JSDoc (`/** ... */`) for exported APIs: interfaces/fields, public methods of services/state classes, `input()`/`output()` on components, and standalone exported functions. Single-line entries may use the inline form `/** ... */`.
- Use `//` line comments for internal logic. Multi-line comments put each line under `//` (no `/* */` blocks).
- Explain **why**, not **what** — the code already says what it does. Delete redundant "what" comments (e.g. `// create the button`) rather than translating them.
- Keep comment lines under 100 chars where practical.
- Mark unfinished work as `// TODO: <what and why>`; reference a ticket ID when one exists.

You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- **All components are standalone; NgModules have been fully removed**
- For new components: Always use standalone components (default in Angular v20+, no need to set `standalone: true`)
- When working with existing standalone components:
  - All dependencies must be explicitly imported in `@Component.imports` array
  - Use `forwardRef(() => Component)` for circular dependencies
  - Common dependencies: Material modules, Angular pipes (AsyncPipe, DatePipe, SlicePipe), NgPipesModule, SafeHtmlPipe, ReactiveFormsModule — or spread `SHARE_IMPORTS`
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `computed()` for derived state
- Set `changeDetection: ChangeDetectionStrategy.OnPush` in `@Component` decorator
- Prefer inline templates for small components
- Prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- When using external templates/styles, use paths relative to the component TS file.

### Unified Widget Components

**General rule**: When building combs or new components, prefer the atomic widgets in `@uiux/widgets/*` over raw HTML / Material elements whenever an equivalent widget exists. Widgets centralize inline editing (`ContenteditDirective`), role gating (`ReqRolesDirective`), routing (`RouteService`), theming via `--mat-sys-*` tokens, and accessibility behavior. Reaching for the underlying HTML/Material element should be a deliberate exception, not the default.

Key widgets and what they replace:

- **`app-btn`** (`widgets/btn/`) — replaces raw `<button mat-button>` / `<button>` / `<a>`-as-button. Accepts an `IBtn` content input.
- **`app-icon`** (`widgets/icon/`) — replaces raw `<mat-icon>` / `<i class="fa-*">`. Unifies Material, SVG, and font-icon sources.
- **`app-img`** (`widgets/img/`) — replaces raw `<img>`. Integrates `NgOptimizedImage`, lightbox, and responsive sources.
- **`app-title`** (`widgets/title/`) — replaces ad-hoc `<h1>`–`<h6>` headings with style/level/alignment config.
- **`app-text`** (`widgets/text/`) — replaces raw `<p>` / `innerHTML` blocks for rich text bodies (supports `SafeHtmlPipe`).
- **`app-link`** (`widgets/link/`) — replaces raw `<a [routerLink]>` for CMS-driven links (handles internal/external, lang prefix, role gating).
- **`app-card`** (`widgets/card/`) — replaces hand-rolled card markup.
- **`app-media`** (`widgets/media/`) — replaces media-object compositions (img + body).
- **`app-dialog`** (`widgets/dialog/`) — replaces direct `MatDialog.open()` usage for CMS-driven dialogs.
- **`app-notify`** (`widgets/notify/`) — replaces ad-hoc `MatSnackBar` / alert markup.
- **`app-pagination`** (`widgets/pagination/`) — replaces hand-rolled pagers / `MatPaginator` wiring.
- **`app-loading`** / **`app-spinner`** (`widgets/loading/`, `widgets/spinner/`) — replaces ad-hoc loading states.
- **`app-progress-bar`** / **`app-progress-group`** (`widgets/progress-bar/`, `widgets/progress-group/`) — replaces raw `<mat-progress-bar>`.
- **`app-divider`** (`widgets/divider/`) — replaces raw `<mat-divider>` / `<hr>`.
- **`app-dropdown-menu`** (`widgets/dropdown-menu/`) — replaces hand-built `MatMenu` triggers for CMS-driven menus.
- **`app-feature-box`**, **`app-content-box`**, **`app-content-text-center`**, **`app-box`**, **`app-panel`**, **`app-sidebar`**, **`app-bg`**, **`app-bg-img`**, **`app-shape`**, **`app-spacer`** — layout/decoration primitives; prefer them over bespoke wrappers.

Full inventory lives in `src/app/uiux/widgets/`. Before adding new markup, check if a widget already covers the need.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Use the `inject()` function instead of constructor injection

# Agent Behavioral Guidelines

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:

- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:

- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:

```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
