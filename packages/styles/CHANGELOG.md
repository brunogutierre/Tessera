# @brunogutierre/tessera-styles

## 0.5.0

### Minor Changes

- 92fd134: Add `.tes-dialog-overlay`, the page-level layer under a dialog for renderers that draw their own: a backdrop that centers the dialog, or holds a drawer (`data-drawer`) against the inline-end edge. The React `Dialog` uses it; Angular keeps the CDK overlay.
- 156ac05: Table rows, cells and headers that take focus (grid navigation, as in the React Table) show the focus ring inside their box. Angular's native table has no focusable cells, so it is unaffected.
- 8e1fdd1: Add page placement for the toast stack (`.tes-toast-stack[data-placement="page"]`) for renderers that place it themselves, and a focus ring for focusable toasts. The React `ToastStack` uses both; Angular keeps the CDK pane.

### Patch Changes

- 9635f90: The select trigger also styles a `<button>` (font, alignment and width reset) and shows the invalid border for `data-invalid="true"`, as the React Select renders it.

## 0.4.0

First release. Framework-agnostic CSS for Tessera components, versioned together with `@brunogutierre/tessera` and `@brunogutierre/tessera-tokens`.

### Minor Changes

- `@brunogutierre/tessera-styles/base.css`: the framework-agnostic base layer (theme scope painting of text, background and font, `.tes-visually-hidden`, and the forced-colors focus color). Pages that use the shared styles without Angular import it after the tokens instead of writing those rules by hand.
- Component CSS now comes from the new `@brunogutierre/tessera-styles` package: framework-agnostic stylesheets under a tested styling contract, which can also style plain HTML (see the Shared styles guide). Components render without view encapsulation, and every rule stays in the `tessera.components` layer, so unlayered app CSS still wins.

  **Migration.** The public styling API is unchanged: host classes, `data-tes-part`, `data-*` options, custom properties and cascade layers. Internal class names are now `tes-<component>__<part>` (for example `tes-card__header`) and stay private. If your CSS reached inside a component through an old internal class (`.tes-card .header`), select the part instead: `.tes-card [data-tes-part='header']`.

  **Fixes:**

  - Accordion items show their separator line. It was in the stylesheet but never matched under emulated encapsulation.
  - The active option of an open Select shows the focus ring.
  - Skeleton placeholders stay visible in forced colors mode.
  - The Alert's dismiss button, the Date Picker's button and input, and the Paginator's page-size select keep their styles whatever order the stylesheets load in.
