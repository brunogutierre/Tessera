# Starters

Small apps that show Tessera set up the way the package READMEs describe. Open one in the browser on StackBlitz, or copy its folder and run `npm install` and `npm start` / `npm run dev`.

| Starter                   | What it shows                                                                                           | Open                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [Angular](angular/)       | `@brunogutierre/tessera` components, `provideTessera()`, `TesseraTheme` switching, `TesToaster`         | [StackBlitz](https://stackblitz.com/github/brunogutierre/Tessera/tree/main/starters/angular?file=src/main.ts) |
| [React](react/)           | `@brunogutierre/tessera-react` components, the CSS import order, `<ToastStack />` and `toaster.show()`  | [StackBlitz](https://stackblitz.com/github/brunogutierre/Tessera/tree/main/starters/react?file=src/App.tsx)   |
| [Tailwind CSS](tailwind/) | Tailwind CSS v4 utilities from `@brunogutierre/tessera-tokens` only: no components, no `dark:` variants | [StackBlitz](https://stackblitz.com/github/brunogutierre/Tessera/tree/main/starters/tailwind?file=index.html) |

The Angular and React starters build the same page (an invoice form with a theme and mode switcher, an alert, validation and a toast), so the two APIs can be compared side by side.

## Kept in sync

The starters name the published version ranges, so StackBlitz installs them from npm. CI (`npm run check:starters`) builds every starter against the packages packed from the same commit, so a change that breaks a starter fails the pull request that makes it.
