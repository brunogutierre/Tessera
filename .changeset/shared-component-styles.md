---
'@brunogutierre/tessera': minor
'@brunogutierre/tessera-styles': minor
---

Component CSS now comes from the new `@brunogutierre/tessera-styles` package: framework-agnostic stylesheets under a tested styling contract, which can also style plain HTML (see the Shared styles guide). Components render without view encapsulation, and every rule stays in the `tessera.components` layer, so unlayered app CSS still wins.

**Migration.** The public styling API is unchanged: host classes, `data-tes-part`, `data-*` options, custom properties and cascade layers. Internal class names are now `tes-<component>__<part>` (for example `tes-card__header`) and stay private. If your CSS reached inside a component through an old internal class (`.tes-card .header`), select the part instead: `.tes-card [data-tes-part='header']`.

**Fixes:**

- Accordion items show their separator line. It was in the stylesheet but never matched under emulated encapsulation.
- The active option of an open Select shows the focus ring.
- Skeleton placeholders stay visible in forced colors mode.
- The Alert's dismiss button, the Date Picker's button and input, and the Paginator's page-size select keep their styles whatever order the stylesheets load in.
