'use client';
import type { ComponentProps } from 'react';
import { cx } from '../cx.js';
import { useFieldControl } from '../form-field/form-field.js';

export type InputSize = 'sm' | 'md' | 'lg';

interface ControlLookProps {
  /** Defaults to `md`. */
  size?: InputSize;
  /** Marks the control invalid outside a FormField (or in addition to its error). */
  invalid?: boolean;
}

export interface InputProps extends Omit<ComponentProps<'input'>, 'size'>, ControlLookProps {}
export interface TextareaProps extends ComponentProps<'textarea'>, ControlLookProps {}

/**
 * A native `<input>`: value, `required`, `disabled` and validation stay native, so it works
 * controlled (`value` + `onChange`), uncontrolled (`defaultValue`) and with any form library.
 *
 * ```tsx
 * <FormField label="Name"><Input name="name" /></FormField>
 * ```
 *
 * Inside a FormField it gets its id, description, invalid state and `required` from the field.
 */
export function Input({ size = 'md', invalid, className, ...rest }: InputProps) {
  const control = useFieldControl({ ...rest, invalid });
  return <input {...rest} {...control} className={cx('tes-input', className)} data-size={size} />;
}

/** A native `<textarea>` with the Input look; see Input. */
export function Textarea({ size = 'md', invalid, className, ...rest }: TextareaProps) {
  const control = useFieldControl({ ...rest, invalid });
  return (
    <textarea {...rest} {...control} className={cx('tes-input', className)} data-size={size} />
  );
}
