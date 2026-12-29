# @brunogutierre/tessera-react

## 0.3.1

### Patch Changes

- 9c2825f: PIN input: a code pasted with spaces or dashes, such as `987 654` or `123-456`, is kept whole. The input no longer sets a native `maxlength`, which made the browser cut the pasted text before the separators were dropped. A character typed into a full code is dropped without firing `completed` / `onComplete` again.
- @brunogutierre/tessera-styles@0.6.1
  - @brunogutierre/tessera-tokens@0.6.1

## 0.3.0

### Minor Changes

- d98172e: New Number field (`tes-number-field` in Angular, `NumberField` in React) for amounts of money, percentages and measures typed in the page's locale. It reads what people type and what it writes ("$1,234.50", "1 234,50 $", "4,25 %", "72.5 kg"), clamps to `min` and `max`, rounds to the digits it shows and writes the value back formatted on blur or Enter; text that is not a number returns to the last value. Arrow keys step by `step`, Page Up and Page Down by ten steps, Home and End go to `min` and `max`. A plain text box for assistive technology. The value is a `number | null`; in Angular it is a Signal Forms `FormValueControl`. The parser and formatter are exported too (`tesParseNumber`, `tesFormatNumber` / `parseNumber`, `formatNumber`).
- 1a3a653: New PIN input (`tes-pin-input` in Angular, `PinInput` in React) for one-time codes and PINs, shown as one box per character. One real `<input autocomplete="one-time-code">` lies over the boxes, so paste, SMS autofill, undo and screen readers work as with any text field, with one tab stop and one accessible name from its form field. Numeric (the numeric keyboard on phones) or alphanumeric, optionally masked; `completed` / `onComplete` fires when the last box is filled. In Angular it is a Signal Forms `FormValueControl` of a string.
- 3c8e31a: New `Autocomplete` in React, matching the Angular `tes-autocomplete`: a text field that suggests options as you type (case- and accent-insensitive by default, or any `filter`). The value is the chosen option's value, or `null` while the text matches no choice; typing that no longer matches clears it. Focus stays in the input while the arrows move through the suggestions; Enter chooses, Escape closes. With it, every Angular component has a React counterpart. Also exports `containsFilter`.
- 109335e: New `Calendar` in React, matching the Angular `tes-calendar`: a month grid to pick one ISO date (`YYYY-MM-DD`) with the APG date grid keyboard (arrows by day and week, flipped in right-to-left text; Home and End to the week edges; Page Up and Page Down by month, with Shift by year). `min`, `max` and `today` work as in Angular; month and weekday names and the first day of the week come from the provider locale or `locale`. Also exports the `IsoDate` type.
- 7813c0c: New `DatePicker` in React, matching the Angular `tes-date-picker`: type the date in the locale's numeric format, or pick it from a calendar in a dialog popover. The value is an ISO date (`YYYY-MM-DD`) or `null`. Typed text is read on blur or Enter; text that is not a date, or is out of range, marks the field invalid and clears the value. Focus starts on the selected day; a pick or Escape closes the calendar and returns focus to its button.
- bb8846b: New `Listbox` in React, matching the Angular `tes-listbox`: an always-visible list with one tab stop. Arrow keys, Home, End and typeahead move between options. A single selection follows focus; with `multiple`, Space or Enter toggles, Shift with an arrow selects while moving, and Ctrl+A (⌘A) toggles all. Disabled options stay focusable but cannot be chosen. It takes `value` / `defaultValue` / `onChange` like `Select`, and its name, description, invalid state and `required` come from a surrounding `FormField`.
- fd19cab: New `Slider` in React, matching the Angular `input[type=range][tes-slider]`: a native range input whose filled track follows the value, including values set from code. Value, `min`, `max`, `step`, the keyboard and form behavior stay native.
- 896947d: New `Toolbar`, `ToolbarItem` and `ToolbarSeparator` in React, matching the Angular `tes-toolbar`: a single tab stop, with the arrow keys (flipped in right-to-left text), Home and End moving between items. Disabled items stay focusable and are announced as disabled. Same markup as Angular, so one stylesheet serves both.
- 8af56fc: New `Tree` in React, matching the Angular `tes-tree`: a hierarchical list built from `TreeNode` data with one tab stop. Up and Down move, Right expands or enters, Left collapses or goes to the parent (flipped in right-to-left text), Home, End, typeahead and Shift+* work; Enter or Space selects (toggles with `multiple`). A click selects and expands or collapses. Disabled nodes are skipped. `value` / `defaultValue` / `onChange` hold the selected values.
- ce0ebaa: New Stepper (`tes-stepper` in Angular, `Stepper` in React) for multi-step flows such as a booking or a checkout. It renders `nav > ol` with `aria-current="step"` on the current step and says "completed" or "has errors" in visually hidden text, so the state never rests on color or icon alone. Earlier steps become buttons when `navigable` (Angular) or with `onStepSelect` (React); later steps stay plain text. Horizontal steps stack vertically in containers narrower than 32rem, or always with `orientation="vertical"`. New labels: `steps`, `stepComplete`, `stepInvalid`.
- 6397c81: New Tag group (`tes-tag-group` in Angular, `TagGroup` in React): a group of tags reached as one tab stop, for filters, keywords or recipients. It is a one-row ARIA grid: arrow keys move between tags (flipped in right-to-left), Home and End jump, Space or Enter selects one or many (shown with a check, not color alone), Delete or Backspace removes. The app removes the tag from its items and focus moves to the next one, or to the "No tags" text. Optional description and error. New label: `noTags`.

### Patch Changes

- Updated dependencies [d98172e]
- Updated dependencies [1a3a653]
- Updated dependencies [ce0ebaa]
- Updated dependencies [6397c81]
  - @brunogutierre/tessera-styles@0.6.0
  - @brunogutierre/tessera-tokens@0.6.0

## 0.2.0

### Minor Changes

- Add `Stat`, `Progress`, `Breadcrumbs`, `Accordion` and `AccordionItem`, with the same markup as their Angular counterparts. `Stat` and `Progress` format their percentages for the `TesseraProvider` locale; `Accordion` supports controlled and uncontrolled items, single or `multiple` expansion and arrow-key navigation between headers.

## 0.1.0

### Minor Changes

- 8a1caff: First release of `@brunogutierre/tessera-react`: React 19 components that render the same markup and classes as the Angular package, styled by `tessera-styles` and themed by `tessera-tokens`. Display, actions, surfaces and native form controls with `FormField`, and interactive widgets on React Aria hooks: Tabs, Tooltip, Dialog, Select, Menu, Toast, Table (a keyboard grid) and Paginator.

### Patch Changes

- Updated dependencies [92fd134]
- Updated dependencies [9635f90]
- Updated dependencies [156ac05]
- Updated dependencies [8e1fdd1]
  - @brunogutierre/tessera-styles@0.5.0
  - @brunogutierre/tessera-tokens@0.5.0
