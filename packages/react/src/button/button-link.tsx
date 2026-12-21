import type { ComponentProps } from 'react';
import { cx } from '../cx.js';
import type { ButtonLookProps } from './button.js';

export interface ButtonLinkProps extends ComponentProps<'a'>, ButtonLookProps {}

/**
 * A native `<a>` that looks like a Button: navigation stays a link (middle click, "open in new
 * tab", the link role) while matching the buttons around it.
 *
 * ```tsx
 * <ButtonLink variant="ghost" href="/help"><Icon name="info" />Help</ButtonLink>
 * ```
 */
export function ButtonLink({
  variant = 'secondary',
  size = 'md',
  iconOnly = false,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <a
      {...rest}
      className={cx('tes-button', className)}
      data-variant={variant}
      data-size={size}
      data-icon-only={iconOnly || undefined}
    >
      <span className="tes-button__label" data-tes-part="label">
        {children}
      </span>
    </a>
  );
}
