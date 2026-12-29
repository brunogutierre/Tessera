<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/tessera-logo-dark.svg" />
    <img src="assets/brand/tessera-logo.svg" alt="Tessera" height="48" />
  </picture>
</h1>

[![npm](https://img.shields.io/npm/v/@brunogutierre/tessera?label=npm&color=2563eb)](https://www.npmjs.com/package/@brunogutierre/tessera)
[![CI](https://github.com/brunogutierre/Tessera/actions/workflows/ci.yml/badge.svg)](https://github.com/brunogutierre/Tessera/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fbrunogutierre.github.io%2FTessera%2Fbadges%2Fcoverage.json)](https://github.com/brunogutierre/Tessera/actions/workflows/pages.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/brunogutierre/Tessera/badge)](https://scorecard.dev/viewer/?uri=github.com/brunogutierre/Tessera)
[![Storybook](https://img.shields.io/badge/Storybook-live-ff4785?logo=storybook&logoColor=white)](https://brunogutierre.github.io/Tessera/)
[![Angular 22](https://img.shields.io/badge/Angular-22-dd0031?logo=angular&logoColor=white)](https://angular.dev)
[![WCAG 2.2 AA](https://img.shields.io/badge/WCAG-2.2%20AA-0a7d32)](https://www.w3.org/TR/WCAG22/)
[![npm provenance](https://img.shields.io/badge/npm-provenance-blue)](https://docs.npmjs.com/generating-provenance-statements)
[![License: MIT](https://img.shields.io/badge/license-MIT-black)](LICENSE)

**An accessible design system for modern Angular.** 35 components on `@angular/aria` and the Angular CDK, three professional themes (Enterprise, Fintech and Care) with light and dark modes, and an extension API that other packages already use to add their own themes.

**[Live Storybook](https://brunogutierre.github.io/Tessera/)** (Angular and React) · **[StackBlitz starters](starters/README.md)** · **npm: [Angular](https://www.npmjs.com/package/@brunogutierre/tessera), [React](https://www.npmjs.com/package/@brunogutierre/tessera-react)** · **[Roadmap](ROADMAP.md)** · **[llms.txt](llms.txt)** · **[Seasonal themes (TesseraThemes)](https://github.com/brunogutierre/TesseraThemes)**

Start with the **Showcase** pages in Storybook: a purchase-order back office (Enterprise), a portfolio dashboard (Fintech) and an appointment booking form (Care), built only from Tessera components.

| Enterprise · light                                                                                        | Fintech · dark                                                                             | Care · light                                                                                      |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| ![Enterprise purchase orders](visual/__screenshots__/showcase-light-showcase--enterprise-back-office.png) | ![Fintech portfolio](visual/__screenshots__/showcase-dark-showcase--fintech-dashboard.png) | ![Care appointment booking](visual/__screenshots__/showcase-light-showcase--care-appointment.png) |

## Highlights

- **Accessible by default, and proven.** Every story runs axe (WCAG 2.2 AA) in all six theme and mode combinations, right to left and in forced colors, and unit tests check 49 contrast pairs per combination. Keyboard behavior follows the ARIA Authoring Practices.
- **Modern Angular only.** Standalone components, signals, OnPush, zoneless-ready and Signal Forms `FormValueControl`, with no `ControlValueAccessor` anywhere.
- **Themes are data, not forks.** Tokens are CSS custom properties in cascade layers, so themes switch at runtime, a subtree can carry its own theme, and app CSS always wins without `!important`. A [theme builder](https://brunogutierre.github.io/Tessera/?path=/story/tools-theme-builder--theme-builder) turns a brand hue into a checked theme, exported as CSS or DTCG tokens.
- **Open to extension.** A typed theme registry, `data-tes-part` styling hooks and exported contrast pairs let packages such as [TesseraThemes](https://github.com/brunogutierre/TesseraThemes) add themes without forking.
- **One stylesheet, two frameworks.** A React 19 package (in development) renders the same markup as the Angular components, checked by a cross-framework contract test, so both share the tokens and the component CSS.
- **Tested like a product.** About 98% line coverage in a real browser, 162 visual baselines (two themes, right to left, forced colors and interaction states) rendered in the official Playwright container, and npm releases with provenance through OIDC trusted publishing.

## Goal

Show how a production-grade design system is built with modern Angular: design tokens as CSS custom properties, runtime theming, headless accessibility primitives (`@angular/aria` and the Angular CDK) with fully custom visuals, and documentation that doubles as a test suite.

## Stack

| Area            | Choice                                                                         |
| --------------- | ------------------------------------------------------------------------------ |
| Framework       | Angular 22 (standalone components, signals, OnPush, zoneless-ready)            |
| Styling         | Plain CSS: custom properties, `oklch()`, `light-dark()`, cascade layers        |
| Behavior        | `@angular/aria` (headless APG widgets) and Angular CDK (overlay, dialog, a11y) |
| Forms           | Signal Forms `FormValueControl`; works with Reactive Forms and `ngModel`       |
| Packaging       | ng-packagr (Angular Package Format), single entry point plus `styles/*`        |
| Documentation   | Storybook 11 (`@storybook/angular-vite`), deployed to GitHub Pages             |
| Unit tests      | Vitest 5 via `@angular/build:unit-test`, browser mode in headless Chromium     |
| Story tests     | `@storybook/addon-vitest` + `@storybook/addon-a11y` (axe, WCAG 2.2 AA)         |
| Visual tests    | Playwright `toHaveScreenshot` in the official Playwright container             |
| Lint and format | angular-eslint (type-checked rules), Prettier                                  |
| Package checks  | publint, `@arethetypeswrong/cli`, `npm pack --dry-run`                         |
| React package   | React 19, `tsc` build, `@storybook/react-vite`; same CSS and tokens            |

## Components

| Component    | Selector                                  | Built on   | Notes                                                                       |
| ------------ | ----------------------------------------- | ---------- | --------------------------------------------------------------------------- |
| Button       | `button[tes-button]`, `a[tes-button]`     | native     | 5 variants, 3 sizes, icon-only, loading (stays focusable)                   |
| Icon         | `tes-icon`                                | inline SVG | 35 icons adapted from Lucide; decorative unless labelled                    |
| Spinner      | `tes-spinner`                             | native     | Indeterminate progressbar; pulses with reduced motion                       |
| Badge        | `tes-badge`                               | native     | 6 tones, subtle or solid; text always states the status                     |
| Tag          | `tes-tag`                                 | native     | Optional remove button named "Remove {text}"                                |
| Tag group    | `tes-tag-group`                           | CDK bidi   | One-row grid: arrows, select one or many, Delete removes; focus moves on    |
| Avatar       | `tes-avatar`                              | native     | Picture or initials; falls back when the picture fails                      |
| Card         | `tes-card`, `article[tes-card]`           | native     | Outlined, elevated or filled; optional header and footer                    |
| Skeleton     | `tes-skeleton`                            | native     | Text lines, rectangle or circle; always `aria-hidden`                       |
| Alert        | `tes-alert`                               | native     | 4 tones spoken first ("Warning: …"); optional live region                   |
| Progress     | `tes-progress`                            | native     | Determinate or indeterminate progressbar, localized value                   |
| Stat         | `tes-stat`                                | native     | KPI with localized change; `positive` picks the color                       |
| Breadcrumbs  | `tes-breadcrumbs`                         | native     | `nav > ol` over your own `<li>` links (any router)                          |
| Stepper      | `tes-stepper`                             | native     | Steps of a flow; `aria-current="step"`, states spoken, optional back links  |
| Form field   | `tes-form-field`                          | native     | Label, hint and error wired to the control by itself                        |
| Input        | `input[tes-input]`, `textarea[tes-input]` | native     | Native value and validation; textareas grow with content                    |
| Checkbox     | `input[type=checkbox][tes-checkbox]`      | native     | Checked, indeterminate; mark cut out with a CSS mask                        |
| Radio        | `input[type=radio][tes-radio]`            | native     | Browser arrow keys and single tab stop                                      |
| Switch       | `input[type=checkbox][tes-switch]`        | native     | `role="switch"`; knob mirrors in RTL                                        |
| Slider       | `input[type=range][tes-slider]`           | native     | Filled track follows the value, even when set by a form                     |
| Choice       | `label[tes-choice]`                       | native     | Clickable label for a checkbox, radio or switch                             |
| Fieldset     | `fieldset[tes-fieldset]`                  | native     | Legend, hint and error for a group of choices                               |
| Number field | `tes-number-field`                        | native     | Locale-aware money, percent and units; arrow keys step                      |
| PIN input    | `tes-pin-input`                           | native     | One-time code in boxes over one real input: paste and SMS autofill work     |
| Tooltip      | `[tesTooltip]`                            | CDK        | WCAG 1.4.13: dismissible, hoverable; always the description                 |
| Menu         | `tes-menu`                                | Aria + CDK | Menu button with data-driven items, separators, danger                      |
| Select       | `tes-select`                              | Aria + CDK | Single or multiple; a Signal Forms `FormValueControl`                       |
| Listbox      | `tes-listbox`                             | Aria       | Always-visible list, single (follows focus) or multiple                     |
| Autocomplete | `tes-autocomplete`                        | Aria + CDK | Editable combobox, accent-insensitive filter, "no results"                  |
| Tabs         | `tes-tabs`, `tes-tab-panel`               | Aria       | Tabs built from panel labels; hidden panels stay rendered                   |
| Accordion    | `tes-accordion`, `tes-accordion-item`     | Aria       | One section at a time unless `multiple`; lazy content                       |
| Toolbar      | `tes-toolbar`, `[tesToolbarItem]`         | Aria       | Single tab stop, arrow keys, separators                                     |
| Tree         | `tes-tree`                                | Aria       | Data-driven hierarchy; expand, collapse, typeahead, select                  |
| Dialog       | `TesDialog`, `tes-dialog`                 | CDK        | Modal or drawer; focus trap and return, `alertdialog`                       |
| Toast        | `TesToaster`                              | CDK        | Announced, pausable, optional action; never color alone                     |
| Table        | `table[tes-table]`, `th[tes-sort-header]` | native     | Native table, sortable headers with `aria-sort`, `tesSortRows`              |
| Paginator    | `tes-paginator`                           | native     | Page size select, announced range, first to last buttons                    |
| Calendar     | `tes-calendar`                            | native     | Month grid for one ISO date; APG date grid keyboard, min/max, locale-aware  |
| Date picker  | `tes-date-picker`                         | CDK        | Typed locale date plus calendar dialog; `FormValueControl` of an ISO string |

## Themes and design tokens

| Theme          | Built for                    | Character                                             |
| -------------- | ---------------------------- | ----------------------------------------------------- |
| **Enterprise** | ERP, back office, admin      | Dense and sober: IBM Plex Sans, small radii, compact  |
| **Fintech**    | Trading, banking, dashboards | High contrast, dark-first: Inter with tabular numbers |
| **Care**       | Healthcare and services      | Soft and calm: Nunito, large radii, roomy spacing     |

Tokens come in three tiers:

1. **Primitives** (`--tes-palette-blue-600`, `--tes-size-16`): raw values, never used by components.
2. **Semantic tokens** (`--tes-color-primary`, `--tes-control-height-md`): what components read. Every theme defines the same set, listed in `SEMANTIC_TOKENS`.
3. **Component tokens** (`--tes-button-radius`): optional overrides that fall back to semantic tokens.

All of them come from one [W3C DTCG 2025.10](https://www.designtokens.org/tr/2025.10/) source, published with the same version as [`@brunogutierre/tessera-tokens`](packages/tokens/README.md): CSS custom properties, SCSS, TypeScript, a Tailwind CSS v4 theme and files for Figma variables, for apps that want the Tessera look without the Angular components. The [design tokens guide](https://brunogutierre.github.io/Tessera/?path=/docs/guides-design-tokens--docs) shows each output.

## Usage

```bash
ng add @brunogutierre/tessera
```

`ng add` installs the package with its peers and does the three steps below: the stylesheet in `angular.json`, the first theme on `<html>` and `provideTessera()` in the app's providers. By hand, after `npm install @brunogutierre/tessera @angular/cdk @angular/aria`:

1. Add `node_modules/@brunogutierre/tessera/styles/tessera.css` to the `styles` of your `angular.json`.
2. Set the first theme in `index.html`, so the first paint is already themed: `<html data-tes-theme="enterprise" data-tes-mode="system">`.
3. Provide Tessera and import the components you use:

```ts
bootstrapApplication(App, {
  providers: [provideTessera({ theme: 'fintech', mode: 'dark', labels: { close: 'Fechar' } })],
});
```

```html
<tes-form-field label="Country" [error]="countryError()">
  <tes-select [options]="countries" [formField]="address.country" />
</tes-form-field>
<button tes-button variant="primary" type="submit">Save</button>
```

Switch at runtime with signals, or theme a subtree with a directive:

```ts
const theme = inject(TesseraTheme);
theme.theme.set('care');
theme.mode.set('system');
theme.resolvedMode(); // 'light' | 'dark'
```

```html
<aside tesTheme="enterprise" tesMode="light">…</aside>
```

Every built-in string (button names, screen-reader text, the paginator summary) comes from `TES_LABELS`, in English by default and overridable through `provideTessera({ labels })`. Any unlayered CSS in your app overrides Tessera, so customizing never needs `!important`.

## Architecture and decisions

### Styling and theming

- **Plain CSS tokens, no Sass and no token pipeline.** Custom properties switch at runtime and cross component boundaries. A pipeline such as Style Dictionary only pays off when tokens must also reach native apps or design tools.
- **`light-dark()` with `color-scheme` for modes.** Each theme defines each color once, `system` mode needs no JavaScript, and a subtree can switch mode by setting one attribute.
- **Cascade layers** (`tessera.tokens`, `tessera.themes`, `tessera.base`, `tessera.components`). Any unlayered app CSS wins over Tessera regardless of specificity.
- **Theme state is two attributes on `<html>`** (`data-tes-theme`, `data-tes-mode`, prefixed so they never clash with an app's `data-theme`). `TesseraTheme` only writes them and the CSS does the rest. It adopts attributes already in `index.html`, so static or server-rendered pages never flash the wrong theme.
- **Themes are open to extension, but still typed.** Theme names come from the `TesThemeRegistry` interface, which a theme package augments (`declare module '@brunogutierre/tessera'`), and `provideTesseraThemes([...])` registers the same names at runtime. A plain `string` would have been simpler but would let typos through, and `TesseraTheme` could no longer ignore unknown attribute values.
- **Contrast is tested, not eyeballed.** Unit tests resolve every token in Chromium and check the 49 foreground/background pairs of `TES_CONTRAST_PAIRS` (exported, so theme packages run the same check) in all six theme and mode combinations: 4.5:1 for text, 3:1 for borders, focus rings and icons. Dark mode puts dark text on bright fills, because one `primary` token must work both as link text and as a button fill.
- **The root font size is left to the browser.** Tokens are in rem; setting a root size once shrank every control below the 24px target size, until a review caught it.
- **Fonts only in Storybook.** The package ships no fonts and its tokens end in system stacks. Storybook loads OFL fonts locally (`@fontsource-variable/*`), so pages and screenshots never depend on a CDN.

### Components and accessibility

- **Native elements stay native.** Components that enhance a native element are attributes on it (`<button tes-button>`, `<input tes-input>`), so `type="submit"`, `href`, `disabled`, ARIA attributes and form bindings work as usual.
- **Behavior comes from `@angular/aria` and the CDK; the visuals are ours.** Containers host Aria's directives with `hostDirectives`, so the panels and items an app projects find their Aria parent through dependency injection, and apps never import Aria. Menus take their items as data, because Aria links a trigger to its menu through a template input.
- **Anchored panels are inline popovers.** Menus, selects and tooltips use the CDK Overlay with the browser Popover API, placed next to their origin. They render in the top layer (no z-index, never clipped), yet stay in the DOM subtree, so a scoped `tesTheme` and encapsulated styles still apply. Dialogs and toasts render at the page level and follow the page theme.
- **Attributes have one owner.** Host bindings merge, never replace, what the app writes (`id`, `aria-describedby`, `aria-invalid`, `aria-disabled`), read through `HostAttributeToken`.
- **Status is never color alone.** Alerts and toasts speak their tone first ("Warning: …"), stats speak the direction of a change, badges carry text, selected rows add a start bar.
- **Disabled has two meanings.** Form controls are natively disabled. Items of composite widgets and buttons that become unavailable right after being pressed are soft-disabled (focusable, `aria-disabled`), so keyboard focus is never thrown to the page.
- **Tables stay native HTML.** A read-only data table is not an interactive grid. `th[tes-sort-header]` adds the sort button and `aria-sort`. Row selection uses a checkbox, since `aria-selected` is only valid on grid rows.
- **The calendar keyboard is hand-written.** `tes-calendar` follows the APG date grid, but moving past the first or last day must change the month, and Page Up/Down change month and year. `@angular/aria/grid` navigates inside a fixed set of cells, so the calendar owns a roving tab stop over a native table with `role="grid"` instead.
- **A public styling API for theme packages.** Host classes (`tes-*`), state attributes, component tokens and `data-tes-part` on internal elements are documented in Foundations/Extending Tessera and versioned; internal class names stay private. `npm run check:parts` keeps the docs and templates in sync. Native controls expose images as tokens (`--tes-checkbox-mark`, `--tes-switch-knob`, `--tes-slider-thumb-image`), because `<input>` elements cannot hold pseudo-elements in every browser.
- **Icons are drawn from a typed map in the template.** There is no icon font, no runtime registry and no `innerHTML`: unknown names fail at compile time and nothing needs sanitizing.

### Forms

- **No `ControlValueAccessor` anywhere.** Native controls bind through each form library's own accessors. Composite controls (`tes-select`, `tes-listbox`, `tes-autocomplete`, `tes-date-picker`) are Signal Forms `FormValueControl`s (`value` as a `model()` plus a `touch` output); Angular 22 binds that shape from `[formField]`, Reactive Forms and `ngModel` alike, and tests cover all three.
- **Dates are ISO strings.** `tes-date-picker` and `tes-calendar` read and write `YYYY-MM-DD` strings, not `Date` objects: a calendar date has no time zone, the value serializes as is, and equality is `===`. Date math runs in UTC; names, the first day of the week and the typed format come from `LOCALE_ID` through `Intl`, with no date library.
- **The app decides when an error shows.** `tes-form-field` takes the message, not a validation rule, so it works with any form library and any "after blur or submit" policy. The control registers with the field, which wires `for`/`aria-labelledby`, `aria-describedby` and `aria-invalid`.

- **Component CSS is shared, framework-agnostic CSS.** Stylesheets live in [`@brunogutierre/tessera-styles`](packages/styles/README.md) and are written against classes, data and ARIA attributes, not Angular's `:host`. Each Angular component still loads its own stylesheet (`styleUrl` into the package, `ViewEncapsulation.None`), so apps keep per-component CSS and nothing changes for them, while the React package renders the same markup with the same CSS. Every selector starts from a `tes-` class, so unencapsulated rules never reach app content; contract tests check it. A nested component (an icon inside a select) is styled with a compound selector that wins in any load order, because without encapsulation the order of injected stylesheets is not fixed. The [shared styles guide](https://brunogutierre.github.io/Tessera/?path=/docs/guides-shared-styles--docs) styles plain HTML with it.

### Repository and releases

- **npm workspaces, not Nx or Turborepo.** The repository is growing into a tokens package, a shared styles package and a React package next to the Angular library. They change together, so one pull request can update all of them and be gated on the same visual baselines. Workspaces link them with no extra tool; a build orchestrator only pays off with many more packages.
- **`ng add` with no runtime dependency.** The schematic is compiled to CommonJS into the package's `schematics/` folder (a nested `package.json` marks it, since the package itself is ESM) and imports `@angular-devkit/schematics` and `@schematics/angular` from the Angular CLI that runs it, as Angular Material's do. The library's only dependency stays `tslib`. Every step checks first, so `ng add` can run twice; tests run the built schematic on a fresh `ng new` workspace in memory.
- **Changesets for versions and changelogs.** Each user-facing change carries a small changeset file written in its pull request; a release turns them into version bumps and `CHANGELOG.md` entries. The changelog lives next to the package and ships inside it.

### React

- **Same markup, same CSS.** [`tessera-react`](packages/react/README.md) components render the classes, parts and data and ARIA attributes of their Angular counterparts. A contract test (`npm run test:contract`) server-renders each case with both frameworks, reduces the HTML to what the stylesheet and assistive technology read, and fails on any difference; the React side is tested from its built `dist`.
- **Native elements first.** Buttons, inputs, checkboxes and radios are the real elements, so controlled and uncontrolled state, form actions and form libraries work as in plain React. Interactive widgets (Tabs, Tooltip, Dialog, Select, Menu, Toast, Table, Paginator) use React Aria's hooks, not React Aria Components, so they keep the Angular markup.
- **A `tsc` build, not a bundler.** One module per source file keeps `'use client'` on the components that need it, so the rest can render as React Server Components.
- **The same stories, as tests.** A second Storybook runs every React story with axe in the same theme, mode, RTL and forced-colors matrix. The stories match the Angular ones by name and render the same screenshots.
- **One Storybook site, both frameworks.** The published Storybook composes the React one under a "React" section (Storybook refs; built into `react/` by `pages.yml`). React story ids carry a `react-` prefix: with the Angular ids, the composed site mixed the two stories' controls.

### Documentation and tests

- **Library-only workspace.** Storybook is the documentation and the playground, so there is no demo app to keep in sync.
- **Storybook on Vite (`@storybook/angular-vite`).** It is the only Angular framework that runs stories as Vitest tests. It is still marked preview, so versions are pinned exactly; the fallback is `@storybook/angular`.
- **Every story is a test, in every theme.** `npm run test:stories` renders each story in Chromium, runs its play function and fails on any axe violation, once per theme and mode plus a right-to-left run and a forced-colors run (Windows High Contrast, where contrast is the user's choice, so axe skips that one rule), sequentially to keep memory low. Keyboard plays follow the direction: the next tab is to the left in RTL.
- **Every component renders on the server.** `npm run test:ssr` bootstraps each one with `@angular/platform-server` in Node and checks that no browser global is touched, the host class is in the HTML and the component's styles are inlined, so apps using Angular SSR or prerendering get styled HTML.
- **Unit tests run in a real browser.** Components rely on the Popover API, focus, `:focus-visible`, `matchMedia` and the CSS cascade; jsdom fakes or lacks all of them. Coverage gate: 80% (currently about 98% of lines).
- **Visual baselines are rendered in the official Playwright container,** locally with podman and in CI, because screenshots only compare reliably with the same browser build and fonts. The per-pixel tolerance is tight (0.02), so a subtle surface color change is caught. The suite holds 81 images: every component in Enterprise light and Fintech dark, open overlays, and the showcase pages in both modes.
- **Bundle size budgets.** `npm run size` ([size-limit](https://github.com/ai/size-limit)) measures what an app pays for, minified and brotli-compressed, with the framework excluded: the whole Angular and React libraries, single components (a Button, a form field, the date picker) and the CSS. Angular is measured after the CLI's own linker and optimizer with `ngDevMode` off, as in `ng build`, so unused components drop out exactly as they do in an app. Limits sit about 10% above today's sizes and CI fails past them.
- **Supply chain checked by OpenSSF Scorecard.** Every GitHub Action is pinned to a commit SHA (Dependabot updates the SHA and its version comment), workflows are read-only by default and each job asks only for the permissions it needs, and `main` requires a pull request. The [Scorecard](https://scorecard.dev/viewer/?uri=github.com/brunogutierre/Tessera) runs weekly and on every push to `main`.
- **Lint enforces the conventions.** It checks the `tes` selector prefix, OnPush and signals, so reviews can focus on behavior. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Repository layout

```
packages/tokens/                  @brunogutierre/tessera-tokens: DTCG source and its build
packages/styles/                  @brunogutierre/tessera-styles: framework-agnostic component CSS
packages/react/                   @brunogutierre/tessera-react: React components, their stories and Storybook
projects/brunogutierre/tessera/   the library (@brunogutierre/tessera)
  styles/                         tokens and themes, shipped as @brunogutierre/tessera/styles/*
  src/lib/<component>/            component, styles, spec and stories side by side
  src/lib/core/                   tokens, theme service, labels, overlay defaults
  src/docs/                       MDX pages, foundation stories and the showcase pages
  src/test-utils/                 test helpers (stylesheet loader, color and contrast)
.storybook/                       Storybook config: theme, mode and direction toolbar; fonts; branding
assets/brand/                     logo and favicon (SVG, text outlined)
ssr/                              server-render smoke test for every component
contract/                         cross-framework contract test (Angular and React markup)
starters/                         StackBlitz starters: Angular, React, Tailwind CSS with tokens only
visual/                           Playwright visual regression and its baselines
scripts/test-stories.mjs          runs the story tests per theme and mode, RTL and forced colors
scripts/check-starters.mjs        builds every starter against the packages packed from this commit
.github/workflows/                ci.yml (checks), pages.yml (Storybook deploy), publish.yml (npm), scorecard.yml
```

## Development

Requirements: Node 24 and npm 11. Browser tests need Chromium: `npx playwright install chromium-headless-shell` (once). Visual tests need podman or Docker.

```bash
npm ci
npm test
```

| Command                         | What it does                                                            |
| ------------------------------- | ----------------------------------------------------------------------- |
| `npm test`                      | Unit tests in headless Chromium                                         |
| `npm run test:coverage`         | Unit tests with coverage thresholds (80%)                               |
| `npm run test:stories`          | Every story as a browser test with axe: 6 theme/mode runs, RTL, forced  |
| `npm run test:ssr`              | Server-render smoke test for every component, in Node                   |
| `npm run test:schematics`       | Builds `ng add` and runs it on a fresh workspace in memory              |
| `npm run build-storybook`       | Static Storybook in `storybook-static/`                                 |
| `npm run test:visual:container` | Visual regression in the Playwright container (after `build-storybook`) |
| `npm run storybook`             | Storybook at http://localhost:6006                                      |
| `npm run lint`                  | ESLint (TypeScript and templates)                                       |
| `npm run format:check`          | Prettier check (`npm run format` fixes)                                 |
| `npm run build`                 | Builds the library into `dist/`                                         |
| `npm run check:package`         | Build, then publint, attw and `npm pack --dry-run`                      |
| `npm run check:starters`        | Pack the packages and build every starter in `starters/` with them      |
| `npm run storybook:react`       | React Storybook at http://localhost:6007                                |
| `npm run test:stories:react`    | Every React story with axe, in the same matrix                          |
| `npm run test:contract`         | Angular and React render the same markup                                |
| `npm run size`                  | Builds every package and checks the bundle size budgets                 |

To accept an intended visual change: `npm run build-storybook && npm run test:visual:container -- --update-snapshots`.

## Tessera Pro

Tessera Pro is a set of commercial demo products built only from the published Tessera packages. The first is **[Kestrel Admin](https://brunogutierre.github.io/TesseraShowcase/admin/)**, an admin console for a fictional company (Angular, Enterprise theme, English and Canadian French): users, roles and permissions, workspace settings, API keys, billing and an audit log. The demo runs on fixture data with no backend. Its source is private; the open-source demos live in [TesseraShowcase](https://github.com/brunogutierre/TesseraShowcase).

## Releases

Versions follow SemVer and are listed in [CHANGELOG.md](projects/brunogutierre/tessera/CHANGELOG.md). [VERSIONING.md](VERSIONING.md) defines the public API, the deprecation policy and the support window; [SECURITY.md](SECURITY.md) explains how to report a vulnerability. Publishing a GitHub Release `vX.Y.Z` runs `.github/workflows/publish.yml`: it checks that the tag matches the package version, runs lint, tests and package checks, and publishes to npm with provenance through npm Trusted Publishing (OIDC, no token).

## Roadmap

Tessera is growing into a multi-framework design system: a framework-agnostic tokens package (W3C DTCG), shared component CSS, a React package (30 of the Angular components so far, the rest in the parity phase), and live demo products. See [ROADMAP.md](ROADMAP.md) for the phases and their status.

## License

[MIT](LICENSE). Icons adapted from [Lucide](https://lucide.dev) (ISC), see `THIRD-PARTY-NOTICES.md`.
