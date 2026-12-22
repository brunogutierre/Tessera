'use client';
import type { ComponentPropsWithoutRef } from 'react';
import { cx } from '../cx.js';
import { useLabels } from '../provider.js';

export type BreadcrumbsProps = ComponentPropsWithoutRef<'div'>;

/**
 * The path to the current page. Write the items as list items, with whatever links the app uses,
 * and mark the current page with `aria-current="page"`:
 *
 * ```tsx
 * <Breadcrumbs>
 *   <li><a href="/">Home</a></li>
 *   <li><a href="/invoices">Invoices</a></li>
 *   <li aria-current="page">INV-2026-0184</li>
 * </Breadcrumbs>
 * ```
 *
 * Renders `nav > ol` named by the `breadcrumbs` label of `TesseraProvider`.
 */
export function Breadcrumbs({ className, children, ...rest }: BreadcrumbsProps) {
  const labels = useLabels();
  return (
    <div {...rest} className={cx('tes-breadcrumbs', className)}>
      <nav aria-label={labels.breadcrumbs}>
        <ol>{children}</ol>
      </nav>
    </div>
  );
}
