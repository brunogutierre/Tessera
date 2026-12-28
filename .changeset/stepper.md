---
'@brunogutierre/tessera': minor
'@brunogutierre/tessera-styles': minor
'@brunogutierre/tessera-react': minor
---

New Stepper (`tes-stepper` in Angular, `Stepper` in React) for multi-step flows such as a booking or a checkout. It renders `nav > ol` with `aria-current="step"` on the current step and says "completed" or "has errors" in visually hidden text, so the state never rests on color or icon alone. Earlier steps become buttons when `navigable` (Angular) or with `onStepSelect` (React); later steps stay plain text. Horizontal steps stack vertically in containers narrower than 32rem, or always with `orientation="vertical"`. New labels: `steps`, `stepComplete`, `stepInvalid`.
