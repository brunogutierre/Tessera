export type TableSortDirection = 'asc' | 'desc';

/** The active sort of a Table: a column key and a direction. */
export interface TableSort {
  active: string;
  direction: TableSortDirection;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function toText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return value.toString();
  }
  return JSON.stringify(value);
}

/**
 * Returns a sorted copy of `rows`. Strings compare with locale rules ("item 2" before "item 10"),
 * numbers and dates numerically; `null` and `undefined` go last. The same rules as Angular's
 * `tesSortRows`.
 */
export function sortRows<T>(
  rows: readonly T[],
  sort: TableSort | null,
  value: (row: T, key: string) => unknown = (row, key) => (row as Record<string, unknown>)[key],
): T[] {
  if (!sort) return [...rows];
  const factor = sort.direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = value(a, sort.active);
    const y = value(b, sort.active);
    if (x === y) return 0;
    if (x === null || x === undefined) return 1;
    if (y === null || y === undefined) return -1;
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * factor;
    if (x instanceof Date && y instanceof Date) return (x.getTime() - y.getTime()) * factor;
    return collator.compare(toText(x), toText(y)) * factor;
  });
}
