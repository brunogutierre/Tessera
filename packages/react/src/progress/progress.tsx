'use client';
import type { ComponentProps } from 'react';
import { useNumberFormatter } from 'react-aria';
import { cx } from '../cx.js';

export type ProgressTone = 'primary' | 'success' | 'warning' | 'danger';
export type ProgressSize = 'sm' | 'md';

export interface ProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Current value from 0 to `max`; `undefined` or `null` makes the bar indeterminate. */
  value?: number | null;
  /** Defaults to 100. */
  max?: number;
  /** Accessible name; or name the bar with `aria-labelledby` pointing at a visible label. */
  label?: string;
  /** Defaults to `primary`. */
  tone?: ProgressTone;
  /** Defaults to `md`. */
  size?: ProgressSize;
  /** Shows the percentage next to the bar. */
  showValue?: boolean;
}

const PERCENT_FORMAT: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 0 };

/**
 * A progress bar (`role="progressbar"`). Leave `value` unset for an indeterminate bar.
 *
 * ```tsx
 * <Progress label="Upload" value={uploaded} max={total} showValue />
 * <Progress label="Preparing report" />
 * ```
 *
 * The percentage is formatted for the locale of `TesseraProvider`.
 */
export function Progress({
  value,
  max = 100,
  label,
  tone = 'primary',
  size = 'md',
  showValue = false,
  className,
  ...rest
}: ProgressProps) {
  const format = useNumberFormatter(PERCENT_FORMAT);
  const indeterminate = value === null || value === undefined || Number.isNaN(value);
  const clamped = Math.min(Math.max(value ?? 0, 0), Math.max(max, 0));
  const percent = max > 0 ? (clamped / max) * 100 : 0;
  const valueText = format.format(percent / 100);
  return (
    <div
      {...rest}
      className={cx('tes-progress', className)}
      role="progressbar"
      data-tone={tone}
      data-size={size}
      data-indeterminate={indeterminate || undefined}
      aria-label={label ?? rest['aria-label']}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : clamped}
      aria-valuetext={indeterminate ? undefined : valueText}
    >
      <div className="tes-progress__track" data-tes-part="track">
        <div
          className="tes-progress__bar"
          data-tes-part="bar"
          style={indeterminate ? undefined : { inlineSize: `${String(percent)}%` }}
        />
      </div>
      {showValue && !indeterminate && (
        <span className="tes-progress__value" data-tes-part="value" aria-hidden="true">
          {valueText}
        </span>
      )}
    </div>
  );
}
