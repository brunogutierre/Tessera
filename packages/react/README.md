# @brunogutierre/tessera-react

React 19 components for the [Tessera](https://github.com/brunogutierre/Tessera) design system. They render the same classes, parts and state attributes as the Angular components, so both frameworks share one set of design tokens ([`tessera-tokens`](../tokens/README.md)) and one component stylesheet ([`tessera-styles`](../styles/README.md)).

> **Status: 0.x.** Released on its own version line, while the Angular, styles and tokens packages move in lockstep. Before 1.0, a minor version may change the API; see [VERSIONING.md](../../VERSIONING.md).

## Components

| Group      | Components                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| Display    | Badge, Icon, Spinner, Avatar, Skeleton, Stat, Progress                                                                      |
| Actions    | Button, ButtonLink, Tag, TagGroup, Toolbar, ToolbarItem, ToolbarSeparator                                                   |
| Surfaces   | Card, Alert, Accordion, AccordionItem                                                                                       |
| Navigation | Breadcrumbs, Stepper                                                                                                        |
| Forms      | FormField, Input, Textarea, Checkbox, Radio, Switch, Choice, Fieldset, PinInput, NumberField, Slider                        |
| Widgets    | Tabs, TabPanel, Tooltip, Dialog, Select, Autocomplete, Listbox, Tree, Calendar, Menu, ToastStack, toaster, Table, Paginator |

Every Angular component has its React counterpart, with the same markup (checked by the contract test in `contract/`).

## Setup

```bash
npm install @brunogutierre/tessera-react @brunogutierre/tessera-styles @brunogutierre/tessera-tokens
```

Import the CSS once, in this order, then pick a theme and mode on any element (usually `<html>`):

```ts
import '@brunogutierre/tessera-styles/layers.css'; // cascade layer order
import '@brunogutierre/tessera-tokens/css/tokens.css'; // tokens: all three themes, light and dark
import '@brunogutierre/tessera-styles/base.css'; // theme scope painting, .tes-visually-hidden
import '@brunogutierre/tessera-styles/components.css'; // every component stylesheet
```

```html
<html data-tes-theme="enterprise" data-tes-mode="light"></html>
```

The CSS is not imported by the components themselves: the app owns its CSS pipeline, so it can load one theme only (`css/themes/fintech.css` with `css/primitives.css` and `css/modes.css`) or one stylesheet per component (`tessera-styles/components/button.css`).

## Usage

```tsx
import { Alert, Button, FormField, Input, TesseraProvider } from '@brunogutierre/tessera-react';

export function Profile() {
  return (
    <TesseraProvider>
      <Alert tone="warning" heading="Payment overdue">
        Invoice INV-0184 was due on 30 Nov.
      </Alert>
      <FormField label="Email" hint="Receipts are sent here." required>
        <Input type="email" name="email" />
      </FormField>
      <Button variant="primary" type="submit">
        Save
      </Button>
    </TesseraProvider>
  );
}
```

`TesseraProvider` is optional. It sets the built-in labels ("Loading", "Remove {item}", "Dismiss", tone names…); nest it with partial `labels` to translate them:

```tsx
<TesseraProvider labels={{ loading: 'Chargement', dismiss: 'Fermer' }}>…</TesseraProvider>
```

The interactive widgets are built on [React Aria](https://react-spectrum.adobe.com/react-aria/) hooks, which read the text direction from the locale, not from `dir`. In a right-to-left app, pass the locale so arrow keys follow the layout:

```tsx
<TesseraProvider locale="ar-EG">…</TesseraProvider>
```

## API conventions

- **Props mirror the Angular inputs**, without the `tes` prefix: `<Badge tone="success">` is `<tes-badge tone="success">`. Angular outputs become callbacks: `(removed)` is `onRemove`, `(dismissed)` is `onDismiss`.
- **Every component takes its root element's props** (`ComponentProps<'button'>` and so on), including `ref`, which React 19 passes as a normal prop. `className` is merged; the contract attributes (`data-tone`, `aria-busy`…) are written last, so they are not overridden by accident.
- **Form controls are native elements.** `value` / `onChange`, `defaultValue`, `checked`, form actions and any form library work as they do on plain inputs.
- **FormField wires its control** through context: the label's `for`, the control's `id`, `aria-describedby` (the app's own ids first, then hint and error), `aria-invalid` and `required`. Put `required` on the FormField: it draws the asterisk and makes the control required. Custom controls can join a field with `useFormField()` or `useFieldControl()`.
- **Server components where possible.** Only files that use state, context or event handlers start with `'use client'`; Badge, Icon, Skeleton, Card, Radio, Switch, Choice and ButtonLink can render as React Server Components.

## Differences from the Angular package

- `ButtonLink` is the link version of `Button` (Angular uses `a[tes-button]`); `Card` takes `as="section" | "article"` (Angular uses `section[tes-card]`).
- `Card` takes `header` and `footer` props instead of `[tesCardHeader]` / `[tesCardFooter]` content.
- `Tag` shows its remove button when it has `onRemove`. Its accessible name comes from the text of the children, or from `removeLabel` when they hold no text.
- `Tabs` builds its tabs from `TabPanel` children, like `tes-tabs`, and takes `selected` / `defaultSelected` / `onSelectedChange` instead of `[(selected)]`. Arrow keys skip a disabled tab (React Aria); in Angular it stays focusable.
- `Tooltip` wraps its trigger (`<Tooltip text="…"><Button …/></Tooltip>`) instead of the `tesTooltip` attribute. The description is a hidden element next to the trigger; Angular's `AriaDescriber` keeps it in a container at the end of `<body>`.
- `Dialog` is a controlled component (`open`, `onOpenChange`, actions in `footer`) instead of the `TesDialog.open(Component)` service and `<tes-dialog>` layout. It draws its own page layer with `.tes-dialog-overlay` from `tessera-styles`, where the Angular CDK draws its overlay container.
- `Select` takes `options`, `value` / `defaultValue` / `onChange` (a string, or an array with `multiple`) and `name` for native forms. Its trigger is a button and focus moves into the list while it is open (React Aria's select pattern); Angular's trigger is a `role="combobox"` that keeps focus and moves an active descendant. The invalid state is `data-invalid` on the trigger, since a button takes no `aria-invalid`; the field's error still describes it.
- `Menu` takes `onAction(value)` instead of the `(selected)` output; items and separators are the same data (`MenuEntry`).
- Toasts: `toaster.show({ message, tone, action, duration })` (callable from anywhere) replaces the injected `TesToaster`, and `<ToastStack />` must be rendered once in the app; Angular creates its stack on the first toast. Each toast is a React Aria alert dialog with its message in a `role="alert"`, so every tone is announced assertively and toasts take focus (F6 reaches the region); Angular announces through the CDK `LiveAnnouncer`, politely except for `danger`, and renders a plain list.
- `Table` is data-driven (`columns`, `rows`, `rowKey`, `caption`) and is a grid: arrow keys move between cells, Enter on a header sorts by it, and `selectionMode` adds checkbox selection with a select-all header (React Aria's table hooks). Angular's `table[tes-table]` styles a native table the app writes, with sort buttons in the headers and no cell navigation. Both use the same classes, `data-type="number"`, `data-sorted` and `data-selected`, and the same `{ active, direction }` sort, sorted by `sortRows` (`tesSortRows` in Angular).
- `AccordionItem` takes `expanded` / `defaultExpanded` / `onExpandedChange` instead of `[(expanded)]`. Arrow keys, Home and End move between the headers, as with `@angular/aria`.
- `TagGroup` takes `selected` / `defaultSelected` / `onSelectedChange` instead of `[(selected)]`, and shows remove buttons when it has `onRemove` (Angular: `removable` and `(removed)`). It reads the text direction from the `TesseraProvider` locale; Angular reads the CDK `Directionality`. It does not use React Aria's `useTagGroup`: that hook brings its own ids, labelling and focus state, which the Angular markup would then have to copy; the one-row grid's keyboard rules are small, so both packages write them (`tagGroupNext`, `tagGroupAfterRemove`) and the contract test checks they agree.
- `PinInput` takes `value` / `defaultValue` / `onChange(value)` and `onComplete(code)` instead of `[(value)]` and `(completed)`; `className` goes on the wrapper and every other prop on the input.
- A toolbar item is a `ToolbarItem` wrapped around one control (`<ToolbarItem disabled><Button>…</Button></ToolbarItem>`) instead of the `tesToolbarItem` attribute; `disabled` goes on `ToolbarItem`, which keeps the control focusable and ignores its clicks.
- `NumberField` takes `value` / `defaultValue` / `onChange(value)` with a `number | null`, and reads its locale from the `TesseraProvider` (or `locale`) instead of `LOCALE_ID`; `className` goes on the wrapper and every other prop on the input.
- `Stepper` makes earlier steps buttons when it has `onStepSelect`; Angular uses the `navigable` input and the `(stepSelected)` output.
- `Stat` and `Progress` format their percentages for the `TesseraProvider` locale (React Aria's number formatter); Angular uses `LOCALE_ID`.
- `Paginator` is controlled: `pageIndex` / `onPageIndexChange`, and `onPageSizeChange(size, pageIndex)` gives the page that keeps the first visible item on screen, instead of the two-way `[(pageIndex)]` and `[(pageSize)]`.
- Tooltip, Dialog, Select's list, Menu's actions and the toast stack render in a portal at the end of `<body>` (React Aria), where Angular places its popovers next to the trigger. A theme or mode set on an inner element (`data-tes-theme`, `data-tes-mode`) does not reach them; set it on `<html>`.
- On the server, React renders the children of an expanded Tree node, the required asterisk, the Tag remove label and the content of an expanded accordion section; Angular only adds them after the first render in the browser. The contract test records them as known Angular gaps.

## How it is tested

- **Cross-framework contract test** (`npm run test:contract` at the repository root): every case renders on the server with both Angular and React (from this package's built `dist`), and the markup that the stylesheet and assistive technology read must be equal.
- **Stories are browser tests:** `npm run test:stories:react` renders each story in Chromium, runs its play function and axe (WCAG 2.2 AA) in all three themes, light and dark, right to left and forced colors.
- **Package checks:** publint and `@arethetypeswrong/cli` on the build. The build is plain `tsc`, one module per source file, so `'use client'` directives survive.

## License

MIT. Icons adapted from Lucide (ISC), see `THIRD-PARTY-NOTICES.md`.
