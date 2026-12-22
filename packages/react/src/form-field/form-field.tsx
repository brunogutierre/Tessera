'use client';
import { createContext, use, useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../cx.js';
import { Icon } from '../icon/icon.js';
import { useLabels } from '../provider.js';

/** What a FormField tells the control inside it. */
export interface FormFieldContextValue {
  /** The control's id, which the label's `for` points to. */
  id: string;
  /** The label's id, for controls the label's `for` cannot name (such as Select). */
  labelId: string;
  /** Hint and error ids, for the control's `aria-describedby`. */
  describedBy: string[];
  invalid: boolean;
  required: boolean;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

/** The surrounding FormField, or `null`: for custom controls that wire themselves to a field. */
export function useFormField(): FormFieldContextValue | null {
  return use(FormFieldContext);
}

export interface FormFieldProps extends ComponentProps<'div'> {
  label: ReactNode;
  hint?: ReactNode;
  /** Error message; while set, the control is `aria-invalid` and described by it. */
  error?: ReactNode;
  /** Makes the control required and marks the label with an asterisk. */
  required?: boolean;
  /** Marks the field as optional in the label. */
  optional?: boolean;
  /** The control's id. Generated when omitted. */
  controlId?: string;
}

/**
 * Label, hint and error for one form control. The control inside reads the field, so the label's
 * `for` and the control's `id`, `aria-describedby`, `aria-invalid` and `required` are wired
 * without ids in your code.
 *
 * ```tsx
 * <FormField label="Email" hint="We only use it for receipts" error={errors.email} required>
 *   <Input type="email" name="email" />
 * </FormField>
 * ```
 *
 * Works with any form library: the app decides when an error is shown by passing its message.
 */
export function FormField({
  label,
  hint,
  error,
  required = false,
  optional = false,
  controlId,
  className,
  children,
  ...rest
}: FormFieldProps) {
  const labels = useLabels();
  const base = useId();
  const ids = {
    control: controlId ?? `${base}control`,
    label: `${base}label`,
    hint: `${base}hint`,
    error: `${base}error`,
  };
  const hasHint = hint != null && hint !== '';
  const hasError = error != null && error !== '';
  const field: FormFieldContextValue = {
    id: ids.control,
    labelId: ids.label,
    describedBy: [hasHint ? ids.hint : null, hasError ? ids.error : null].filter(
      (id): id is string => id !== null,
    ),
    invalid: hasError,
    required,
  };
  return (
    <div {...rest} className={cx('tes-form-field', className)}>
      <label
        className="tes-form-field__label"
        data-tes-part="label"
        id={ids.label}
        htmlFor={ids.control}
      >
        {label}
        {/* The same space Angular's template leaves between the text and the marker. */}
        {required || optional ? ' ' : null}
        {required ? (
          <span className="tes-form-field__marker" data-tes-part="marker" aria-hidden="true">
            *
          </span>
        ) : optional ? (
          <span className="tes-form-field__marker tes-form-field__optional" data-tes-part="marker">
            ({labels.optional})
          </span>
        ) : null}
      </label>
      <FormFieldContext value={field}>{children}</FormFieldContext>
      {hasHint && (
        <p className="tes-form-field__hint" data-tes-part="hint" id={ids.hint}>
          {hint}
        </p>
      )}
      {hasError && (
        <p className="tes-form-field__error" data-tes-part="error" id={ids.error}>
          <Icon name="circle-alert" />
          {error}
        </p>
      )}
    </div>
  );
}

interface ControlProps {
  id?: string | undefined;
  required?: boolean | undefined;
  invalid?: boolean | undefined;
  'aria-describedby'?: string | undefined;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling' | undefined;
}

/**
 * The id, description, invalid state and `required` of a control, merged from its own props and
 * the surrounding FormField. Ids and ARIA attributes written by the app are kept.
 */
export function useFieldControl({
  id,
  required,
  invalid,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
}: ControlProps) {
  const field = useFormField();
  const generated = useId();
  const describedByIds = [describedBy, ...(field?.describedBy ?? [])].filter(Boolean);
  return {
    id: id ?? field?.id ?? generated,
    required: required ?? field?.required,
    'aria-describedby': describedByIds.length > 0 ? describedByIds.join(' ') : undefined,
    'aria-invalid': (field?.invalid ?? false) || invalid || ariaInvalid || undefined,
  };
}
