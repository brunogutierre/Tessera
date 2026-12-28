---
'@brunogutierre/tessera': minor
'@brunogutierre/tessera-styles': minor
'@brunogutierre/tessera-react': minor
---

New PIN input (`tes-pin-input` in Angular, `PinInput` in React) for one-time codes and PINs, shown as one box per character. One real `<input autocomplete="one-time-code">` lies over the boxes, so paste, SMS autofill, undo and screen readers work as with any text field, with one tab stop and one accessible name from its form field. Numeric (the numeric keyboard on phones) or alphanumeric, optionally masked; `completed` / `onComplete` fires when the last box is filled. In Angular it is a Signal Forms `FormValueControl` of a string.
