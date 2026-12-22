# Changelog

All notable changes to `@brunogutierre/tessera` are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [0.5.0]

Released with the first version of `@brunogutierre/tessera-react`, which shares Tessera's tokens and component stylesheets. Nothing changes in how Angular apps use Tessera or how its components look.

### Changed

- The shared stylesheets gained rules for renderers that draw their own overlays and focus (the React package): a dialog page layer (`.tes-dialog-overlay`), page placement for the toast stack, a select trigger that can be a `<button>`, and focus rings on focusable table cells and toasts. Angular's components never match them.
- Built and tested with Angular 22.3 and TypeScript 6.0.

## [0.4.0] - 2026-12-21

Component CSS moves to the new framework-agnostic package `@brunogutierre/tessera-styles`, released with the same version, so the same stylesheets can style other frameworks and plain HTML. Nothing changes in how apps use Tessera.

### Changed

- Components load their stylesheets from `@brunogutierre/tessera-styles` and render without view encapsulation. Every rule stays in the `tessera.components` layer, so unlayered app CSS still wins.
- The framework-agnostic part of the base layer (theme scope painting, `.tes-visually-hidden`, the forced-colors focus color) now comes from `tessera-styles` and ships as `styles/shared-base.css`, imported by `styles/tessera.css`.

### Migration

The public styling API is unchanged: host classes, `data-tes-part`, `data-*` options, custom properties and cascade layers. Internal class names are now `tes-<component>__<part>` (for example `tes-card__header`) and stay private. If your CSS reached inside a component through an old internal class (`.tes-card .header`), select the part instead: `.tes-card [data-tes-part='header']`.

### Fixed

- Accordion items show their separator line. It was in the stylesheet but never matched under emulated encapsulation.
- The active option of an open Select shows the focus ring.
- Skeleton placeholders stay visible in forced colors mode.
- The Alert's dismiss button, the Date Picker's button and input, and the Paginator's page-size select keep their styles whatever order the stylesheets load in.

## [0.3.0] - 2026-12-14

Tessera's tokens now come from one W3C DTCG source, published as `@brunogutierre/tessera-tokens` with the same version. Values are identical: every visual baseline passes unchanged.

### Added

- Chart colors in every theme and mode: `--tes-color-dataviz-1` to `-6` (categorical, the theme's primary first, 3:1 on every surface) and `--tes-color-dataviz-seq-1` to `-5` (sequential). They are listed in the new `DATAVIZ_TOKENS` export and stay out of the `SEMANTIC_TOKENS` theme contract, so existing theme packages keep working.
- Storybook: a theme builder (Tools/Theme builder) that turns a brand hue into contrast-checked tokens, exported as CSS or DTCG.
- Storybook: a new landing page, a design tokens guide (CSS, Tailwind v4, Sass, TypeScript, design tools) and the chart colors in Foundations/Tokens.

### Changed

- `styles/tokens/primitives.css` and `styles/themes/*.css` are generated from `@brunogutierre/tessera-tokens`. Paths and values are unchanged.

## [0.2.0] - 2026-11-12

Hooks for theme packages, such as `@brunogutierre/tessera-themes`. All changes are additive.

### Added

- Theme registry: `TesThemeRegistry` (augment it to add theme names to the types), `provideTesseraThemes()` and `TES_EXTRA_THEMES` to register them at runtime, and `TesseraTheme.themes`, which lists every theme the app can show.
- Public styling API, documented in Foundations/Extending Tessera: `data-tes-part` on the internal elements of components, next to the host classes, state attributes and component tokens. `npm run check:parts` keeps the docs and templates in sync.
- Component tokens for native controls: `--tes-checkbox-mark`, `--tes-checkbox-mark-indeterminate`, `--tes-switch-knob`, `--tes-switch-knob-checked`, `--tes-slider-filled`, `--tes-slider-empty` and `--tes-slider-thumb-image`.
- `TES_CONTRAST_PAIRS`: the 49 color pairs, with their WCAG minimum ratios, that every theme must pass. A theme is complete when it defines `SEMANTIC_TOKENS` and passes these pairs.

## [0.1.1] - 2026-11-11

### Changed

- First version published from CI through npm Trusted Publishing, with a signed provenance statement. The code is the same as 0.1.0.

## [0.1.0] - 2026-11-11

First release.

### Added

- Design tokens as CSS custom properties in three tiers (primitives, semantic, component) and three themes, Enterprise, Fintech and Care, each with light and dark modes through `light-dark()`.
- Runtime theming: `provideTessera()`, `TesseraTheme` (theme and mode signals, resolved system mode) and the `tesTheme` scope directive.
- Built-in, overridable strings through `TES_LABELS`.
- 35 components:
  - Actions and display: Button, Icon, Spinner, Badge, Tag, Avatar, Card, Skeleton, Alert, Progress, Stat.
  - Navigation: Breadcrumbs, Tabs, Accordion, Toolbar, Tree, Paginator.
  - Forms: Form field, Input/Textarea, Checkbox, Radio, Switch, Slider, Choice, Fieldset, Select, Listbox, Autocomplete, Calendar, Date picker.
  - Overlays: Tooltip, Menu, Dialog (modal and drawer), Toast.
  - Data: Table with sortable headers and `tesSortRows`.
- Signal Forms `FormValueControl` support for composite controls; Reactive Forms and `ngModel` work without value accessors.
- WCAG 2.2 AA: contrast-tested tokens in all six theme and mode combinations, APG keyboard patterns from `@angular/aria`, axe checks on every story.
