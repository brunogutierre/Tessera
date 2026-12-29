---
'@brunogutierre/tessera': minor
---

`ng add @brunogutierre/tessera` sets Tessera up in an Angular application: it adds the stylesheet to `angular.json`, sets the first theme and mode on `<html>` in `index.html` (asking which theme), adds `provideTessera()` to the app's providers and adds `@angular/cdk` and `@angular/aria` when missing. Options: `--project`, `--theme` (`enterprise`, `fintech`, `care`) and `--mode` (`system`, `light`, `dark`). Every step is skipped when already done.
