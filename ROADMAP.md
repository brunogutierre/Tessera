# Tessera roadmap

## Where Tessera stands (0.2.0)

- Modern Angular 22: standalone, signals, OnPush, zoneless-ready, Signal Forms `FormValueControl`
- Accessibility built in: `@angular/aria` and CDK behavior, and an axe matrix over 6 theme/mode combinations
- 35 components, including table, tree, calendar and date picker
- Three themes × light/dark, with a three-tier token architecture
- A typed extension API (theme registry, `data-tes-part`, contrast pairs), already used by [TesseraThemes](https://github.com/brunogutierre/TesseraThemes)
- Visual regression baselines and npm publishing with provenance

## Direction

1. **One design language, more than one framework.** The Angular components stay first-class. A React package renders the same classes, parts and state attributes, so both frameworks share one set of tokens and one component stylesheet; a contract test keeps the markup equal. Simple and form components are native elements; interactive widgets (select, menu, tabs, dialog) build on [React Aria](https://react-aria.adobe.com/)'s hooks, which keep the Angular markup.
2. **Tokens from a single standard source.** Tokens move to a package generated from [W3C DTCG 2025.10](https://www.designtokens.org/tr/2025.10/) JSON into CSS, SCSS, TypeScript, a Tailwind v4 preset and Figma Variables, so any stack can use the Tessera look.
3. **Quality you can check.** WCAG 2.2 AA (with an EN 301 549 / European Accessibility Act note), server rendering, RTL, forced colors, bundle budgets and Lighthouse budgets are tested in CI and shown as public numbers.
4. **Real products, not only stories.** A separate showcase repository hosts live demo products for fictional companies, built from the published packages exactly as a customer would use them.
5. **Open core.** Every component, theme, token and package in this repository stays MIT, as does TesseraThemes and the open-source demos in the showcase (the Northvale Bank lite demo and the clinic portal). A separate commercial **Tessera Pro** offers the source of the full demo products as page templates. Pro never holds back fixes or accessibility work from the open packages.

## Target architecture

```
Tessera (npm workspaces, lockstep versions)
  packages/tokens     @brunogutierre/tessera-tokens   DTCG source → CSS, SCSS, TS, Tailwind v4, Figma Variables
  packages/styles     @brunogutierre/tessera-styles   framework-agnostic component CSS (classes, ARIA states, data-tes-part)
  projects/…/tessera  @brunogutierre/tessera          Angular components (@angular/aria + CDK)
  packages/react      @brunogutierre/tessera-react    React 19 components (native elements; React Aria for widgets)

TesseraThemes        seasonal themes on the public hooks (work in both frameworks)
TesseraShowcase      landing page, live demos (Northvale Bank lite, clinic portal)
```

## Phases

Each phase ends with something visible: a release, a demo or a page.

### Phase 1: Seasonal launch and storefront

- TesseraThemes: festive icons, seals, garland and ambient effects, showcase pages, visual tests, release 0.1.0
- This repository: README and roadmap, contributor and security policies, issue and PR templates
- Storybook landing page and guides: getting started, theming, extending, accessibility

### Phase 2: Design tokens

- npm workspaces and Changesets
- DTCG source for primitives and for semantic tokens of 3 themes × 2 modes
- Style Dictionary build: CSS, SCSS, TypeScript, Tailwind v4 preset, Figma Variables, dataviz palettes
- Tessera consumes the generated tokens. Gate: zero visual diff.
- Theme builder in Storybook: brand hue, contrast, radius and density, with a live preview and token export
- Release: `tessera-tokens` and Tessera 0.3.0 (one shared version, Changesets fixed mode)

### Phase 3: Shared styles and quality gates

- `tessera-styles` package and a documented styling contract
- Component CSS moves from `:host` selectors to shared class selectors, one component family per PR. Gate: zero visual diff.
- Server-render smoke test for every component
- RTL and forced colors in the story and visual matrix
- Bundle size budgets, coverage and OpenSSF Scorecard badges
- Release 0.4.0 with migration notes

### Phase 4: React

- Done (released as `tessera-react` 0.1.0 with the other packages at 0.5.0):
  - `tessera-react` package, built with `tsc` (one module per file, so `'use client'` survives; no bundler);
  - a React Storybook whose stories run as browser tests with the axe matrix;
  - a cross-framework contract test: Angular and React server-render the same markup for the same inputs;
  - the framework-agnostic part of `base.css` (theme scope painting, `.tes-visually-hidden`) moved to `tessera-styles`;
  - 18 components, all pixel-identical to their Angular stories: Badge, Icon, Spinner, Avatar, Skeleton, Button, ButtonLink, Tag, Card, Alert, FormField, Input, Textarea, Checkbox, Radio, Switch, Choice, Fieldset;
  - interactive widgets on React Aria's hooks (the hooks keep the Angular markup, which React Aria Components would replace): Tabs, Tooltip, Dialog, Select, Menu, Toast, Table (a grid with keyboard navigation) and Paginator;
  - composed Angular and React Storybooks, `llms.txt`, StackBlitz starters (Angular, React, Tailwind with tokens only) built in CI.
- Done in `tessera-react` 0.2.0 (released on its own with a `react-v` tag): Stat, Progress, Breadcrumbs and Accordion, pixel-identical to their Angular stories.

### Phase 5: React live demo

- New public repository [`TesseraShowcase`](https://github.com/brunogutierre/TesseraShowcase), deployed to GitHub Pages
- First content: **Northvale Bank lite**, an open-source (MIT) demo of a fictional digital bank: Fintech theme, React, built only from the published npm packages; screens for overview, transactions, transfer and settings
- Tessera Pro later sells a fuller version of the bank (Phase 7)

### Phase 6: Showcase and the open-source clinic portal

- `TesseraShowcase` grows: prerendering, Lighthouse budgets and a landing page
- An open-source patient portal (Angular, Care theme, a demo session with fixture data and no backend): sign-in, dashboard, appointment booking, records and messages; English and Canadian French, RTL toggle, Playwright and axe on every route, accessibility statement
- New components, in Angular and React, each added with the portal screen that first uses it:
  - **Stepper**: the steps of a multi-step flow, with the current, completed and invalid steps announced (appointment booking)
  - **PIN input**: a one-time code shown as single-character slots over one real input, so paste, autofill (`autocomplete="one-time-code"`) and screen readers work natively (sign-in verification)
  - **Tag group**: a focusable list of tags with keyboard navigation, selection and removal (filters in records and messages)

### Phase 7: Tessera Pro and the live demos

- Demo products for fictional companies: an admin console (Angular, Enterprise), the full digital bank (React, Fintech, growing from Northvale Bank lite) and a seasonal store (TesseraThemes)
- All demos live on the showcase site, plus a pricing page
- New component, in Angular and React: **Number field** with currency, percent and unit formats through `Intl.NumberFormat`, locale-aware parsing (English and Canadian French), and stepping by arrow keys (the bank's transfer and budget screens)
- Progress:
  - Done: **Kestrel Admin**, the admin console (Angular, Enterprise), built in a private `tessera-pro` repository and deployed as a static demo under the showcase site's `/admin/` path, with a card on the landing page. Screens: dashboard, users (list, bulk actions, detail and profile form), roles and permissions, workspace settings, API keys, billing and audit log; English and Canadian French; Playwright and axe on every route
  - Next: a waitlist on GitHub Discussions and the pricing page link to it, then the full bank and the seasonal store

### Phase 8: Parity and 1.0

- The remaining React components: Autocomplete, Calendar, Date picker, Listbox, Slider, Toolbar and Tree
- `ng add @brunogutierre/tessera`
- Per-component WCAG 2.2 mapping and keyboard maps
- Released in Tessera 0.6.0 and `tessera-react` 0.3.0: the Phase 6 and 7 components (Stepper, PIN input, Tag group, Number field), React parity, `ng add` and the accessibility map
- 1.0.0 for all packages: API freeze and a deprecation policy

### Version 1.1 (optional)

Candidates, not commitments: each one ships only if a demo needs it or users ask for it, in both frameworks, as a minor release.

- Command palette: a <kbd>Ctrl</kbd>+<kbd>K</kbd> search dialog for pages and actions (admin console)
- Drop zone and file trigger: file upload by drag and drop or by a button
- Timeline: events in chronological order (patient history, account activity)
- Splitter: resizable panels, also by keyboard
- Sparkline and other small charts drawn with the generated dataviz palettes
- Ring progress and meter group: several values within one known range, such as a budget by category
- QR code: generated as SVG with no runtime dependency
- Signature pad, with a typed signature as the accessible alternative
- Color area and color picker, also used by the Storybook theme builder
- Comparison: a before-and-after slider (light and dark modes, seasonal themes)
- Guided tour for a first visit
- Carousel on CSS scroll snap, using scroll markers where the browser supports them
- Organization chart built on the tree
- Formatters: relative time, file size and number, through `Intl`
- Rating

## Later

- Date range selection and a month/year view in the calendar
- More free themes through the theme registry
- Storybook 11 once `@storybook/angular-vite` leaves preview
