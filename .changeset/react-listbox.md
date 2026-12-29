---
'@brunogutierre/tessera-react': minor
---

New `Listbox` in React, matching the Angular `tes-listbox`: an always-visible list with one tab stop. Arrow keys, Home, End and typeahead move between options. A single selection follows focus; with `multiple`, Space or Enter toggles, Shift with an arrow selects while moving, and Ctrl+A (⌘A) toggles all. Disabled options stay focusable but cannot be chosen. It takes `value` / `defaultValue` / `onChange` like `Select`, and its name, description, invalid state and `required` come from a surrounding `FormField`.
