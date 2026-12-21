'use client';
import type { ComponentProps, MouseEvent } from 'react';
import { cx } from '../cx.js';
import { Spinner } from '../spinner/spinner.js';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

/** The look shared by Button and ButtonLink. */
export interface ButtonLookProps {
  /** Defaults to `secondary`. */
  variant?: ButtonVariant;
  /** Defaults to `md`. */
  size?: ButtonSize;
  /** Square button for a single icon. Requires `aria-label` (or `aria-labelledby`). */
  iconOnly?: boolean;
}

export interface ButtonProps extends ComponentProps<'button'>, ButtonLookProps {
  /** Shows a spinner, sets `aria-busy` and ignores clicks, without losing focus. */
  loading?: boolean;
  /**
   * Unavailable but still focusable (`aria-disabled`): use it for buttons that become unavailable
   * right after being pressed (pagination ends), so keyboard focus is not thrown to the page.
   */
  softDisabled?: boolean;
}

/**
 * A native `<button>`, so `type`, `form`, `disabled` and every ARIA attribute keep their native
 * behavior. For a link that looks like a button, use ButtonLink.
 *
 * ```tsx
 * <Button variant="primary" onClick={save}>Save</Button>
 * <Button iconOnly aria-label="Close"><Icon name="x" /></Button>
 * ```
 *
 * `loading` keeps the button focusable (`aria-disabled`, unlike `disabled`) and blocks clicks
 * while a spinner replaces the label.
 */
export function Button({
  variant = 'secondary',
  size = 'md',
  iconOnly = false,
  loading = false,
  softDisabled = false,
  className,
  children,
  onClick,
  'aria-disabled': ariaDisabled,
  ...rest
}: ButtonProps) {
  const blocked = loading || softDisabled;
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    // preventDefault also stops a submit button from submitting its form.
    if (blocked) event.preventDefault();
    else onClick?.(event);
  };
  return (
    <button
      {...rest}
      className={cx('tes-button', className)}
      data-variant={variant}
      data-size={size}
      data-icon-only={iconOnly || undefined}
      data-loading={loading || undefined}
      aria-disabled={blocked || ariaDisabled || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
    >
      <span className="tes-button__label" data-tes-part="label">
        {children}
      </span>
      {loading && (
        <Spinner className="tes-button__spinner" data-tes-part="spinner" size="sm" decorative />
      )}
    </button>
  );
}
