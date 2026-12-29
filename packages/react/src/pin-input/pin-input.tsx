'use client';
import { useState } from 'react';
import type { ChangeEvent, ComponentProps, SyntheticEvent } from 'react';
import { cx } from '../cx.js';
import { Input } from '../input/input.js';

/** Which characters a PIN input accepts. */
export type PinType = 'numeric' | 'alphanumeric';

const NOT_ALLOWED: Record<PinType, RegExp> = {
  numeric: /[^0-9]/g,
  alphanumeric: /[^0-9A-Za-z]/g,
};

/** The characters of `text` a PIN of `type` accepts, cut to `length`. */
export function pinClean(text: string, type: PinType, length: number): string {
  return text.replace(NOT_ALLOWED[type], '').slice(0, length);
}

export interface PinInputProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'children'
> {
  /** Number of characters. */
  length?: number;
  /** Digits only (the numeric keyboard on phones), or letters and digits. */
  type?: PinType;
  /** Shows dots instead of the characters, for a PIN rather than a one-time code. */
  mask?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called with the code when its last character is typed or pasted. */
  onComplete?: (value: string) => void;
  /** Accessible name when the PIN input is not inside a `FormField`. */
  label?: string;
  invalid?: boolean;
}

/**
 * A one-time code, such as the 6 digits sent by text message, shown as one box per character.
 *
 * ```tsx
 * <FormField label="Verification code" hint="We sent it to •••• 0142">
 *   <PinInput onComplete={verify} />
 * </FormField>
 * ```
 *
 * One real `<input autocomplete="one-time-code">` lies over the boxes, so paste, SMS autofill,
 * undo and screen readers work as with any text field, with one tab stop and one name. Typed
 * characters the type does not accept are dropped. `className` styles the wrapper; every other
 * prop (`name`, `required`, `onBlur`, …) goes to the input.
 */
export function PinInput({
  length = 6,
  type = 'numeric',
  mask = false,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  label,
  className,
  onFocus,
  onBlur,
  onClick,
  onKeyUp,
  onSelect,
  ...rest
}: PinInputProps) {
  const [own, setOwn] = useState(defaultValue);
  const [caret, setCaret] = useState<number | null>(null);
  const current = value ?? own;
  const active = caret === null ? -1 : Math.min(caret, length - 1);

  function change(event: ChangeEvent<HTMLInputElement>) {
    const clean = pinClean(event.target.value, type, length);
    setOwn(clean);
    setCaret(event.target.selectionStart ?? clean.length);
    // A character typed into a full code is dropped: nothing changed, nothing to report.
    if (clean === current) return;
    onChange?.(clean);
    if (clean.length === length) onComplete?.(clean);
  }

  function track(event: SyntheticEvent<HTMLInputElement>) {
    setCaret(event.currentTarget.selectionStart ?? event.currentTarget.value.length);
  }

  return (
    <div className={cx('tes-pin-input', className)}>
      <Input
        {...rest}
        className="tes-pin-input__input"
        data-tes-part="input"
        type="text"
        autoComplete="one-time-code"
        spellCheck={false}
        dir="ltr"
        inputMode={type === 'numeric' ? 'numeric' : 'text'}
        pattern={`${type === 'numeric' ? '[0-9]' : '[0-9A-Za-z]'}{${String(length)}}`}
        aria-label={label ?? rest['aria-label']}
        value={current}
        onChange={change}
        onFocus={(event) => {
          track(event);
          onFocus?.(event);
        }}
        onClick={(event) => {
          track(event);
          onClick?.(event);
        }}
        onKeyUp={(event) => {
          track(event);
          onKeyUp?.(event);
        }}
        onSelect={(event) => {
          track(event);
          onSelect?.(event);
        }}
        onBlur={(event) => {
          setCaret(null);
          onBlur?.(event);
        }}
      />
      <div className="tes-pin-input__slots" data-tes-part="slots" aria-hidden="true">
        {Array.from({ length }, (_, index) => {
          const char = current[index] ?? '';
          return (
            <span
              // Slots are positions, not items: the index is their identity.
              key={index}
              className="tes-pin-input__slot"
              data-tes-part="slot"
              data-filled={char !== '' || undefined}
              data-active={index === active || undefined}
            >
              {char && mask ? '•' : char}
            </span>
          );
        })}
      </div>
    </div>
  );
}
