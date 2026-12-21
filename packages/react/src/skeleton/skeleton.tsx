import type { ComponentProps, CSSProperties } from 'react';
import { cx } from '../cx.js';

export type SkeletonShape = 'text' | 'rect' | 'circle';

export interface SkeletonProps extends Omit<ComponentProps<'span'>, 'children'> {
  shape?: SkeletonShape;
  /** Any CSS length. Text defaults to the full width; circles to their height. */
  width?: string;
  height?: string;
  /** Number of text lines; the last one is shorter, like a paragraph. */
  lines?: number;
}

/**
 * A placeholder for content that is still loading. Hidden from assistive technology: mark the
 * loading region itself with `aria-busy`.
 *
 * ```tsx
 * <Skeleton lines={3} />
 * <Skeleton shape="circle" width="3rem" />
 * ```
 */
export function Skeleton({
  shape = 'text',
  width,
  height,
  lines = 1,
  className,
  style,
  ...rest
}: SkeletonProps) {
  const count = shape === 'text' ? Math.max(1, lines) : 1;
  const sizes = { '--_width': width, '--_height': height } as CSSProperties;
  return (
    <span
      {...rest}
      className={cx('tes-skeleton', className)}
      style={{ ...style, ...sizes }}
      aria-hidden="true"
      data-shape={shape}
    >
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="tes-skeleton__bone" data-tes-part="bone" />
      ))}
    </span>
  );
}
