---
'@brunogutierre/tessera': patch
'@brunogutierre/tessera-react': patch
---

PIN input: a code pasted with spaces or dashes, such as `987 654` or `123-456`, is kept whole. The input no longer sets a native `maxlength`, which made the browser cut the pasted text before the separators were dropped. A character typed into a full code is dropped without firing `completed` / `onComplete` again.
