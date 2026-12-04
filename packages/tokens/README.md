# @brunogutierre/tessera-tokens

The design tokens of [Tessera](https://github.com/brunogutierre/Tessera), from one source in the [W3C Design Tokens (DTCG) 2025.10](https://www.designtokens.org/tr/2025.10/) format.

> Work in progress (roadmap Phase 2). The DTCG source is complete: primitives, and semantic tokens for 3 themes × 2 modes. Generated CSS, SCSS, TypeScript, Tailwind v4 and Figma outputs follow.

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

## Tests

`npm test` checks that the DTCG source matches the CSS Tessera ships today, token by token: the primitives, and every theme in both modes after resolving aliases, `light-dark()` and `color-mix()`. It guards the source until Tessera consumes the generated CSS.
