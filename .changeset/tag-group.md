---
'@brunogutierre/tessera': minor
'@brunogutierre/tessera-styles': minor
'@brunogutierre/tessera-react': minor
---

New Tag group (`tes-tag-group` in Angular, `TagGroup` in React): a group of tags reached as one tab stop, for filters, keywords or recipients. It is a one-row ARIA grid: arrow keys move between tags (flipped in right-to-left), Home and End jump, Space or Enter selects one or many (shown with a check, not color alone), Delete or Backspace removes. The app removes the tag from its items and focus moves to the next one, or to the "No tags" text. Optional description and error. New label: `noTags`.
