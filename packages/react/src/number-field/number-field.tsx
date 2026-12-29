'use client';
import { useState } from 'react';
import type { ComponentProps, KeyboardEvent } from 'react';
import { useLocale } from 'react-aria';
import { cx } from '../cx.js';
import { Input } from '../input/input.js';
import {
  type NumberFormat,
  clampNumber,
  formatNumber,
  parseNumber,
  stepNumber,
} from './number-format.js';

export interface NumberFieldProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'min' | 'max' | 'step' | 'children'
> {
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  /** How the number is written: `{ style: 'currency', currency: 'CAD' }`, `{ style: 'percent' }`… */
  format?: NumberFormat;
  /** The locale it is read and written in; the `TesseraProvider` locale by default. */
  locale?: string;
  min?: number;
  max?: number;
  /** One arrow-key step, in value units: 0.01 is one percent. 1 by default, 0.01 for percent. */
  step?: number;
  /** Accessible name when the number field is not inside a `FormField`. */
  label?: string;
  invalid?: boolean;
}

/** Steps for each key: arrows move one step, Page Up and Page Down ten. */
const STEP_KEYS: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
const NO_FORMAT: NumberFormat = {};

/**
 * A number typed and shown in a locale: an amount of money, a percentage or a measure.
 *
 * ```tsx
 * <FormField label="Amount" hint="Up to $5,000 a day">
 *   <NumberField format={{ style: 'currency', currency: 'CAD' }} max={5000} onChange={setAmount} />
 * </FormField>
 * ```
 *
 * While focused it keeps the text as typed; on blur or Enter it reads the text ("1 234,50 $" in
 * Canadian French), clamps it to `min` and `max` and writes it back formatted. Text that is not a
 * number returns to the last value. The arrow keys step by `step`, Page Up and Page Down by ten
 * steps, Home and End go to `min` and `max`. A plain text box for assistive technology, not a
 * spin button: formatted text is edited reliably that way. `className` styles the wrapper; every
 * other prop (`name`, `required`, `onBlur`, …) goes to the input.
 */
export function NumberField({
  value,
  defaultValue = null,
  onChange,
  format = NO_FORMAT,
  locale: localeProp,
  min,
  max,
  step,
  label,
  className,
  readOnly,
  onBlur,
  onKeyDown,
  ...rest
}: NumberFieldProps) {
  const { locale: providerLocale } = useLocale();
  const locale = localeProp ?? providerLocale;
  const [own, setOwn] = useState(defaultValue);
  const [draft, setDraft] = useState<string | null>(null);
  const current = value === undefined ? own : value;
  const stepSize = step ?? (format.style === 'percent' ? 0.01 : 1);

  function set(next: number | null) {
    setDraft(null);
    setOwn(next);
    if (next !== current) onChange?.(next);
  }

  /** The draft read as a number, or the value when there is no draft or it is not a number. */
  function read(): number | null {
    if (draft === null) return current;
    const parsed = parseNumber(draft, locale, format);
    return Number.isNaN(parsed) ? current : parsed;
  }

  function commit() {
    if (draft === null) return;
    const next = read();
    set(next === null ? null : clampNumber(next, min, max));
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (readOnly || event.defaultPrevented) return;
    if (event.key === 'Enter') {
      commit(); // before the form submits, so it submits the read value
      return;
    }
    const steps = STEP_KEYS[event.key];
    let next: number | undefined;
    if (steps !== undefined) next = stepNumber(read(), steps, stepSize, min, max);
    else if (event.key === 'Home') next = min;
    else if (event.key === 'End') next = max;
    if (next === undefined) return;
    event.preventDefault();
    set(next);
  }

  return (
    <div className={cx('tes-number-field', className)}>
      <Input
        {...rest}
        className="tes-number-field__input"
        data-tes-part="input"
        type="text"
        autoComplete="off"
        spellCheck={false}
        inputMode={format.maximumFractionDigits === 0 ? 'numeric' : 'decimal'}
        readOnly={readOnly}
        aria-label={label ?? rest['aria-label']}
        value={draft ?? formatNumber(current, locale, format)}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={keyDown}
        onBlur={(event) => {
          commit();
          onBlur?.(event);
        }}
      />
    </div>
  );
}
