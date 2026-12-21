'use client';
import type { ComponentProps } from 'react';
import { cx } from '../cx.js';
import { useLabels } from '../provider.js';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps extends Omit<ComponentProps<'span'>, 'children'> {
  size?: SpinnerSize;
  /** Accessible name; defaults to the `loading` label. */
  label?: string;
  /** Hides the spinner from assistive technology when the context already conveys busy state. */
  decorative?: boolean;
}

/**
 * An indeterminate progress indicator.
 *
 * ```tsx
 * <Spinner />
 * <Spinner size="sm" decorative />
 * ```
 */
export function Spinner({
  size = 'md',
  label,
  decorative = false,
  className,
  ...rest
}: SpinnerProps) {
  const labels = useLabels();
  return (
    <span
      {...rest}
      className={cx('tes-spinner', className)}
      data-size={size}
      role={decorative ? undefined : 'progressbar'}
      aria-label={decorative ? undefined : (label ?? labels.loading)}
      aria-hidden={decorative ? true : undefined}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle className="tes-spinner__track" data-tes-part="track" cx="12" cy="12" r="9.5" />
        <circle className="tes-spinner__arc" data-tes-part="arc" cx="12" cy="12" r="9.5" />
      </svg>
    </span>
  );
}
