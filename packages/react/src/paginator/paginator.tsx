'use client';
import type { CSSProperties } from 'react';
import { Button } from '../button/button.js';
import { cx } from '../cx.js';
import { Icon } from '../icon/icon.js';
import { useLabels } from '../provider.js';
import { Select } from '../select/select.js';

export interface PaginatorProps {
  /** Total number of items. */
  length: number;
  /** Zero-based index of the current page. */
  pageIndex: number;
  onPageIndexChange: (pageIndex: number) => void;
  /** Defaults to 10. */
  pageSize?: number;
  /** Called with the new size and the page that keeps the first visible item on screen. */
  onPageSizeChange?: (pageSize: number, pageIndex: number) => void;
  /** Sizes to choose from; the select shows when there is more than one. Default `[10, 25, 50]`. */
  pageSizes?: readonly number[];
  className?: string;
  style?: CSSProperties;
}

/**
 * Moves through pages of a list or table.
 *
 * ```tsx
 * <Paginator length={invoices.length} pageIndex={page} onPageIndexChange={setPage}
 *   pageSize={size} onPageSizeChange={(size, page) => { setSize(size); setPage(page); }} />
 * ```
 *
 * A `nav` landmark with a page-size select, the visible range ("11–20 of 87", announced politely
 * when it changes) and first, previous, next and last buttons. All strings come from the labels
 * of `TesseraProvider`. Controlled: the app owns the page, since it slices its rows.
 */
export function Paginator({
  length,
  pageIndex,
  onPageIndexChange,
  pageSize = 10,
  onPageSizeChange,
  pageSizes = [10, 25, 50],
  className,
  style,
}: PaginatorProps) {
  const labels = useLabels();
  const pageCount = Math.max(1, Math.ceil(length / Math.max(1, pageSize)));
  // The page shown: the requested index, clamped when the list shrinks below it.
  const page = Math.min(Math.max(pageIndex, 0), pageCount - 1);
  const isFirst = page <= 0;
  const isLast = page >= pageCount - 1;
  const first = length === 0 ? 0 : page * pageSize + 1;
  const last = Math.min(length, (page + 1) * pageSize);

  const setPageSize = (value: string | null) => {
    if (value === null) return;
    const size = Number(value);
    // Keeps the first visible item on screen.
    onPageSizeChange?.(size, Math.floor((page * pageSize) / size));
  };

  const pageButton = (
    label: string,
    icon: 'chevrons-left' | 'chevron-left' | 'chevron-right' | 'chevrons-right',
    disabled: boolean,
    target: number,
  ) => (
    <Button
      variant="ghost"
      size="sm"
      iconOnly
      type="button"
      aria-label={label}
      softDisabled={disabled}
      onClick={() => onPageIndexChange(target)}
    >
      <Icon name={icon} />
    </Button>
  );

  return (
    <div className={cx('tes-paginator', className)} style={style}>
      <nav className="tes-paginator__bar" data-tes-part="bar" aria-label={labels.pagination}>
        {pageSizes.length > 1 && (
          <span className="tes-paginator__size" data-tes-part="size">
            <span
              className="tes-paginator__size-label"
              data-tes-part="size-label"
              aria-hidden="true"
            >
              {labels.itemsPerPage}
            </span>
            <Select
              className="tes-paginator__size-select"
              data-tes-part="size-select"
              label={labels.itemsPerPage}
              options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
              value={String(pageSize)}
              onChange={setPageSize}
            />
          </span>
        )}
        <span className="tes-paginator__range" data-tes-part="range" role="status">
          {labels.pageRange(first, last, length)}
        </span>
        <span className="tes-paginator__buttons" data-tes-part="buttons">
          {pageButton(labels.firstPage, 'chevrons-left', isFirst, 0)}
          {pageButton(labels.previousPage, 'chevron-left', isFirst, page - 1)}
          {pageButton(labels.nextPage, 'chevron-right', isLast, page + 1)}
          {pageButton(labels.lastPage, 'chevrons-right', isLast, pageCount - 1)}
        </span>
      </nav>
    </div>
  );
}
