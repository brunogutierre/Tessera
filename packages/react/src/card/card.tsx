import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';
import { cx } from '../cx.js';

export type CardVariant = 'outlined' | 'elevated' | 'filled';

export interface CardProps extends ComponentPropsWithoutRef<'div'> {
  /** Defaults to `outlined`. */
  variant?: CardVariant;
  /** The element: `section` or `article` when the card needs a landmark or article role. */
  as?: 'div' | 'section' | 'article';
  /** Title area, usually a heading: `header={<h3>Monthly revenue</h3>}`. */
  header?: ReactNode;
  /** Actions row: buttons and links, laid out in a wrapping row. */
  footer?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/**
 * A surface that groups related content, with an optional header and footer.
 *
 * ```tsx
 * <Card header={<h3>Monthly revenue</h3>} footer={<Button>Details</Button>}>
 *   <p>…</p>
 * </Card>
 * ```
 *
 * Empty header and footer regions take no space.
 */
export function Card({
  variant = 'outlined',
  as: Element = 'div',
  header,
  footer,
  className,
  children,
  ref,
  ...rest
}: CardProps) {
  return (
    <Element
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      className={cx('tes-card', className)}
      data-variant={variant}
    >
      <div className="tes-card__header" data-tes-part="header">
        {header}
      </div>
      <div className="tes-card__body" data-tes-part="body">
        {children}
      </div>
      <div className="tes-card__footer" data-tes-part="footer">
        {footer}
      </div>
    </Element>
  );
}
