# @brunogutierre/tessera-tokens

The design tokens of [Tessera](https://github.com/brunogutierre/Tessera), from one source in the [W3C Design Tokens (DTCG) 2025.10](https://www.designtokens.org/tr/2025.10/) format.

> Work in progress (roadmap Phase 2). This first version holds the DTCG source of the primitives. Semantic tokens for 3 themes × 2 modes, and generated CSS, SCSS, TypeScript, Tailwind v4 and Figma outputs follow.

## Source

```
src/primitives/color.tokens.json   111 OKLCH colors: neutral and hue ramps from 50 to 950
src/primitives/size.tokens.json    20 lengths in rem, named after their pixel value at 16px
src/primitives/time.tokens.json    7 durations in ms
```

Colors use DTCG color objects in the OKLCH color space:

```json
"600": { "$value": { "colorSpace": "oklch", "components": [0.52, 0.165, 258] } }
```

## Tests

`npm test` checks that the DTCG primitives match the CSS Tessera ships today, token by token, until Tessera consumes the generated CSS.
