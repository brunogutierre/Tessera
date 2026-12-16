# @brunogutierre/tessera-styles

Framework-agnostic CSS for [Tessera](https://github.com/brunogutierre/Tessera) components: one stylesheet per component, written against classes, `data-*` and ARIA attributes, and [design tokens](https://www.npmjs.com/package/@brunogutierre/tessera-tokens). The Angular components in `@brunogutierre/tessera` load these stylesheets, and any other renderer that produces the same markup can use them too.

Every Tessera component loads its CSS from this package. Angular apps need nothing from it directly: `@brunogutierre/tessera` already includes the CSS of every component it renders. The [Shared styles](https://brunogutierre.github.io/Tessera/?path=/docs/guides-shared-styles--docs) guide shows plain HTML styled with it.

## Use

```css
/* The layer order first, then tokens and a theme, then the components you render. */
@import '@brunogutierre/tessera-styles/layers.css';
@import '@brunogutierre/tessera-tokens/css/enterprise.css';
@import '@brunogutierre/tessera-styles/components/icon.css';
```

`components.css` holds every component stylesheet in one file, for pages without a bundler.

The Angular package also paints each theme scope with its text color, background and font. Without Angular, give `[data-tes-theme]` elements `color: var(--tes-color-text)`, `background-color: var(--tes-color-bg)`, `font-family: var(--tes-font-sans)` and `line-height: var(--tes-leading-normal)`.

### Right to left

The stylesheets follow the `dir` attribute through `:dir(rtl)`. Some CSS tools rewrite `:dir()` for older browsers as a list of `:lang()` values, which ignores `dir`, so right-to-left pages would render left to right. Vite does this through Lightning CSS with its default targets. Keep `:dir()` as written:

```ts
// vite.config.ts
import { Features } from 'lightningcss';

export default { css: { lightningcss: { exclude: Features.DirSelector } } };
```

## The styling contract

These rules hold for every stylesheet in `src/components/`. `test/contract.test.mjs` checks the first four on every commit; the repository's `check-parts` checks rules 2 and 6 against the Angular templates.

1. **One layer.** Every rule sits in `@layer tessera.components`. The order is `tessera.tokens, tessera.themes, tessera.base, tessera.components`, so unlayered app CSS always wins without `!important`, and theme packages add their own layers after these.
2. **Block and element classes.** The component's root carries `tes-<component>` (for example `tes-button`). Each inner element carries `tes-<component>__<element>`. Element names match the `data-tes-part` names, which are the public hooks (`tes-button__label` is the element with `data-tes-part="label"`). Each stylesheet is named after its block: `toast-stack.css` styles `tes-toast-stack`.
3. **Every selector starts from a `tes-` class.** Element selectors only follow one (`.tes-icon > svg`), so no rule reaches app content, including content an app projects into a component.
4. **No framework selectors.** No `:host`, `::ng-deep` or generated attributes. The same CSS styles Angular's markup and any other.
5. **State lives in attributes.** Options are `data-*` attributes set by the component (`data-variant`, `data-size`, `data-tone`). Interactive state comes from native pseudo-classes and ARIA (`:disabled`, `:focus-visible`, `[aria-expanded='true']`, `[aria-invalid='true']`).
6. **Nested components keep their own contract.** A parent styles a child component through the child's custom properties (`--tes-icon-size`). When it must set something else, it uses a compound selector such as `.tes-select__check.tes-icon`, which wins over the child's own rule whatever order the stylesheets load in.

### Public and private

| Public: semver applies                                                | Private: may change in any release    |
| --------------------------------------------------------------------- | ------------------------------------- |
| Block classes (`tes-button`), `data-tes-part` names, `data-*` options | Element classes (`tes-button__label`) |
| Component custom properties (`--tes-button-radius`) and design tokens | Private custom properties (`--_bg`)   |
| The cascade layer names and order                                     | Selector specificity and rule order   |

Style a component through the public column. The element classes exist so the stylesheets can be shared, not as an extension point: target `[data-tes-part='label']` instead.

## Tests

`npm test` builds `dist/` and checks the contract: one layer per file, no framework selectors, class names in the `tes-` namespace with elements under their own block, every selector scoped by a `tes-` class, and a bundle that contains every stylesheet.
