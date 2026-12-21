'use client';
import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../cx.js';
import { Icon } from '../icon/icon.js';

export interface FieldsetProps extends ComponentProps<'fieldset'> {
  legend: ReactNode;
  hint?: ReactNode;
  /** Error message for the whole group; it describes the group while set. */
  error?: ReactNode;
  /** Defaults to `vertical`. */
  orientation?: 'vertical' | 'horizontal';
}

/**
 * Groups related controls (a radio group, a set of checkboxes) under a legend, with an optional
 * hint and error that describe the whole group.
 *
 * ```tsx
 * <Fieldset legend="Delivery" error={errors.delivery}>
 *   <Choice><Radio name="delivery" value="standard" /> Standard</Choice>
 *   <Choice><Radio name="delivery" value="express" /> Express</Choice>
 * </Fieldset>
 * ```
 */
export function Fieldset({
  legend,
  hint,
  error,
  orientation = 'vertical',
  className,
  children,
  'aria-describedby': describedBy,
  ...rest
}: FieldsetProps) {
  const base = useId();
  const hintId = `${base}hint`;
  const errorId = `${base}error`;
  const hasHint = hint != null && hint !== '';
  const hasError = error != null && error !== '';
  // The app's own descriptions first, then the hint and the error.
  const ids = [describedBy, hasHint ? hintId : null, hasError ? errorId : null].filter(Boolean);
  return (
    <fieldset
      {...rest}
      className={cx('tes-fieldset', className)}
      data-orientation={orientation}
      aria-describedby={ids.length > 0 ? ids.join(' ') : undefined}
    >
      <legend className="tes-fieldset__legend" data-tes-part="legend">
        {legend}
      </legend>
      {hasHint && (
        <p className="tes-fieldset__hint" data-tes-part="hint" id={hintId}>
          {hint}
        </p>
      )}
      <div className="tes-fieldset__options" data-tes-part="options">
        {children}
      </div>
      {hasError && (
        <p className="tes-fieldset__error" data-tes-part="error" id={errorId}>
          <Icon name="circle-alert" />
          {error}
        </p>
      )}
    </fieldset>
  );
}
