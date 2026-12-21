import type { ComponentProps } from 'react';
import { cx } from '../cx.js';
import type { Tone } from '../types.js';

export type BadgeVariant = 'subtle' | 'solid';

export interface BadgeProps extends ComponentProps<'span'> {
  /** Status color. Defaults to `neutral`. */
  tone?: Tone;
  /** `subtle` (tinted background) or `solid`. Defaults to `subtle`. */
  variant?: BadgeVariant;
}

/**
 * A short status or count label.
 *
 * ```tsx
 * <Badge tone="success">Paid</Badge>
 * <Badge tone="danger" variant="solid">3</Badge>
 * ```
 *
 * Color is never the only cue: the text says the status. For counts, give the context in nearby
 * text or an `aria-label` on the badge's container.
 */
export function Badge({ tone = 'neutral', variant = 'subtle', className, ...rest }: BadgeProps) {
  return (
    <span
      {...rest}
      className={cx('tes-badge', className)}
      data-tone={tone}
      data-variant={variant}
    />
  );
}
