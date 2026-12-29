# @brunogutierre/tessera-styles

## 0.6.1

No changes in this release.

## 0.6.0

### Minor Changes

- d98172e: New Number field (`tes-number-field` in Angular, `NumberField` in React) for amounts of money, percentages and measures typed in the page's locale. It reads what people type and what it writes ("$1,234.50", "1 234,50 $", "4,25 %", "72.5 kg"), clamps to `min` and `max`, rounds to the digits it shows and writes the value back formatted on blur or Enter; text that is not a number returns to the last value. Arrow keys step by `step`, Page Up and Page Down by ten steps, Home and End go to `min` and `max`. A plain text box for assistive technology. The value is a `number | null`; in Angular it is a Signal Forms `FormValueControl`. The parser and formatter are exported too (`tesParseNumber`, `tesFormatNumber` / `parseNumber`, `formatNumber`).
- 1a3a653: New PIN input (`tes-pin-input` in Angular, `PinInput` in React) for one-time codes and PINs, shown as one box per character. One real `<input autocomplete="one-time-code">` lies over the boxes, so paste, SMS autofill, undo and screen readers work as with any text field, with one tab stop and one accessible name from its form field. Numeric (the numeric keyboard on phones) or alphanumeric, optionally masked; `completed` / `onComplete` fires when the last box is filled. In Angular it is a Signal Forms `FormValueControl` of a string.
- ce0ebaa: New Stepper (`tes-stepper` in Angular, `Stepper` in React) for multi-step flows such as a booking or a checkout. It renders `nav > ol` with `aria-current="step"` on the current step and says "completed" or "has errors" in visually hidden text, so the state never rests on color or icon alone. Earlier steps become buttons when `navigable` (Angular) or with `onStepSelect` (React); later steps stay plain text. Horizontal steps stack vertically in containers narrower than 32rem, or always with `orientation="vertical"`. New labels: `steps`, `stepComplete`, `stepInvalid`.
- 6397c81: New Tag group (`tes-tag-group` in Angular, `TagGroup` in React): a group of tags reached as one tab stop, for filters, keywords or recipients. It is a one-row ARIA grid: arrow keys move between tags (flipped in right-to-left), Home and End jump, Space or Enter selects one or many (shown with a check, not color alone), Delete or Backspace removes. The app removes the tag from its items and focus moves to the next one, or to the "No tags" text. Optional description and error. New label: `noTags`.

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
