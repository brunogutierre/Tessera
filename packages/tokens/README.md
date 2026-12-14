# @brunogutierre/tessera-tokens

The design tokens of [Tessera](https://github.com/brunogutierre/Tessera), from one source in the [W3C Design Tokens (DTCG) 2025.10](https://www.designtokens.org/tr/2025.10/) format.

These are the tokens [`@brunogutierre/tessera`](https://www.npmjs.com/package/@brunogutierre/tessera) ships, generated from the same source, with the same version. Use this package to share the Tessera look with code that does not use the Angular components: another framework, a Tailwind app, a design tool. Guide: [Design tokens](https://brunogutierre.github.io/Tessera/?path=/docs/guides-design-tokens--docs) in the Storybook.

## Use it

```bash
npm install @brunogutierre/tessera-tokens
```

| Output                | Import                                                           | Contents                                                                                                                                                 |
| --------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CSS custom properties | `@brunogutierre/tessera-tokens/css/tokens.css`                   | Primitives and all three themes. Pick one with `data-tes-theme` and `data-tes-mode` on any element; `light-dark()` switches the mode with no JavaScript. |
| CSS, one theme        | `css/primitives.css`, `css/modes.css`, `css/themes/<theme>.css`  | The same files, for loading only what you need                                                                                                           |
| SCSS variables        | `pkg:@brunogutierre/tessera-tokens/scss/<theme>-<mode>`          | `$tes-color-primary`, … resolved for one theme and mode                                                                                                  |
| TypeScript            | `@brunogutierre/tessera-tokens/ts/<theme>-<mode>`                | `tesColorPrimary`, … as typed constants, for charts, canvas or emails                                                                                    |
| Tailwind CSS v4       | `@brunogutierre/tessera-tokens/tailwind/theme.css`               | Utilities such as `bg-primary`, `rounded-md` and `h-control-md` that follow the theme and mode (see below)                                               |
| Design tools          | `@brunogutierre/tessera-tokens/figma/<theme>.<mode>.tokens.json` | Every token of one theme and mode, resolved, for Figma variables plugins and Tokens Studio                                                               |
| DTCG source           | `@brunogutierre/tessera-tokens/resolver`                         | The resolver document, for tools that read DTCG (Figma plugins, Tokens Studio)                                                                           |

```html
<link rel="stylesheet" href="node_modules/@brunogutierre/tessera-tokens/dist/css/tokens.css" />
<body data-tes-theme="care" data-tes-mode="system">
  <button style="background: var(--tes-color-primary); color: var(--tes-color-on-primary)">
    Book
  </button>
</body>
```

The CSS keeps Tessera's three tiers: themes point at primitives with `var()`, so overriding `--tes-palette-teal-600` changes every token that uses it. All rules live in the `tessera.tokens` and `tessera.themes` cascade layers, so your unlayered CSS always wins.

## Source

```
src/primitives/color.tokens.json   111 OKLCH colors: neutral and hue ramps from 50 to 950
src/primitives/size.tokens.json    20 lengths in rem, named after their pixel value at 16px
src/primitives/time.tokens.json    7 durations in ms
src/themes/<theme>.tokens.json     semantic tokens of enterprise, fintech and care
src/modes/<mode>.tokens.json       light and dark: which colors and shadows apply
src/tessera.resolver.json          how they combine (DTCG Resolver Module 2025.10)
```

The resolver applies the primitives, then a theme, then a mode. Each theme declares its colors and shadows twice, in a `light` and a `dark` group, and the mode file points `color.*` and `shadow.*` at one of them:

```json
// themes/care.tokens.json
"light": { "color": { "primary": { "$value": "{palette.teal.600}" } } }
// modes/dark.tokens.json
"color": { "primary": { "$value": "{dark.color.primary}" } }
```

The Resolver Module does not let a modifier depend on another, so this keeps theme and mode independent: any theme combines with any mode, 6 resolutions in all. `lib/resolve.mjs` implements the part of the module this document uses, because Style Dictionary does not read resolver documents yet.

`numeric` (CSS `font-variant-numeric`) has no DTCG type. It is a plain string token, marked in `$extensions`.

Colors use DTCG color objects in the OKLCH color space:

```json
"600": { "$value": { "colorSpace": "oklch", "components": [0.52, 0.165, 258] } }
```

### Chart colors

Each theme has 6 categorical colors (`--tes-color-dataviz-1` to `-6`, starting with the theme's primary hue) and a 5-step sequential ramp of the primary hue (`--tes-color-dataviz-seq-1` to `-5`, faint to strong in both modes). Every categorical color stands out from the page and surfaces at 3:1 in light and dark (WCAG 1.4.11), which the tests check. Color alone never identifies a series: pair it with labels, markers or patterns.

### Tailwind CSS v4

```css
@import 'tailwindcss';
@import '@brunogutierre/tessera-tokens/tailwind/theme.css';
```

```html
<body data-tes-theme="fintech" data-tes-mode="system">
  <button class="bg-primary text-on-primary rounded-md shadow-sm px-tes-6 h-control-md">
    Trade
  </button>
</body>
```

The theme uses `@theme inline`, so every utility reads the Tessera variable where it is used: changing `data-tes-theme` or `data-tes-mode` restyles the page, with no `dark:` variants. Colors, fonts, text sizes, line heights, weights, radii, shadows and easings map to Tailwind's own namespaces. Tessera's spacing steps become `*-tes-1` to `*-tes-8` and control heights `*-control-sm|md|lg`, because overriding `--spacing-4` would silently change what `p-4` means.

## Build

`npm run build` writes `dist/`:

- **CSS** comes from `lib/css.mjs`: for each theme it resolves the light and dark permutations and writes each token once, as `light-dark(<light>, <dark>)` when the two differ (shadows switch only their color). Tokens that alias a primitive stay `var(--tes-palette-…)`.
- **Tailwind** (`lib/tailwind.mjs`) and **design-tool files** (`lib/figma.mjs`) are small formats of their own.
- **SCSS and TypeScript** come from [Style Dictionary](https://styledictionary.com) 5 built-in formats, one file per theme and mode. A custom transform keeps colors in OKLCH; the built-in `color/css` would convert them to hex.

## Tests

`npm test` builds, then checks the output token by token: the primitives, and every theme in both modes after resolving aliases, `var()`, `light-dark()` and `color-mix()`, plus the contrast of the chart colors. Tessera copies the generated CSS into its own `styles/` folder, and `npm run check:tokens` at the repository root fails CI when the copy is out of date.
