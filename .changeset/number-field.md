---
'@brunogutierre/tessera': minor
'@brunogutierre/tessera-styles': minor
'@brunogutierre/tessera-react': minor
---

New Number field (`tes-number-field` in Angular, `NumberField` in React) for amounts of money, percentages and measures typed in the page's locale. It reads what people type and what it writes ("$1,234.50", "1 234,50 $", "4,25 %", "72.5 kg"), clamps to `min` and `max`, rounds to the digits it shows and writes the value back formatted on blur or Enter; text that is not a number returns to the last value. Arrow keys step by `step`, Page Up and Page Down by ten steps, Home and End go to `min` and `max`. A plain text box for assistive technology. The value is a `number | null`; in Angular it is a Signal Forms `FormValueControl`. The parser and formatter are exported too (`tesParseNumber`, `tesFormatNumber` / `parseNumber`, `formatNumber`).
