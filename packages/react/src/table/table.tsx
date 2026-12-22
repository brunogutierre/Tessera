'use client';
import { useId, useRef } from 'react';
import type { ReactNode } from 'react';
import {
  useCheckbox,
  useIsSSR,
  useTable,
  useTableCell,
  useTableColumnHeader,
  useTableHeaderRow,
  useTableRow,
  useTableRowGroup,
  useTableSelectAllCheckbox,
  useTableSelectionCheckbox,
} from 'react-aria';
import {
  Cell,
  Column,
  Row,
  TableBody,
  TableHeader,
  useTableState,
  useToggleState,
} from 'react-stately';
import type { Key, Selection, SortDescriptor, TableState } from 'react-stately';
import { cx } from '../cx.js';
import { Icon } from '../icon/icon.js';
import type { TableSort } from './sort.js';

/** One column of a Table. */
export interface TableColumn<T> {
  /** The column's key: what `sort.active` names, and the row field shown by default. */
  key: string;
  label: string;
  /** Adds a sort control to the header. */
  sortable?: boolean;
  /** `number` aligns the column to the end, with tabular figures. */
  type?: 'number';
  /** The cell that names its row (such as an invoice number); the first column when none is set. */
  rowHeader?: boolean;
  /** The cell's content; `row[key]` when omitted. */
  render?: (row: T) => ReactNode;
}

export interface TableProps<T extends object> {
  columns: readonly TableColumn<T>[];
  rows: readonly T[];
  /** A stable key for each row, such as its id. */
  rowKey: (row: T) => string;
  /** Visible caption, which also names the table. */
  caption: string;
  /** The active sort. The table shows `rows` in the order given: sort them with `sortRows`. */
  sort?: TableSort | null;
  onSortChange?: (sort: TableSort) => void;
  /** Row selection with checkboxes; the header checkbox selects all. Default `none`. */
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: ReadonlySet<string>;
  defaultSelectedKeys?: ReadonlySet<string>;
  onSelectionChange?: (keys: Set<string>) => void;
  /** Keeps the header row visible while the table's scroll container scrolls. */
  stickyHeader?: boolean;
  striped?: boolean;
  className?: string;
}

/** Row data, read by column key. */
const field = (row: unknown, key: string): ReactNode => {
  const value = (row as Record<string, unknown>)[key];
  return value === null || value === undefined ? null : String(value as string | number);
};

/**
 * A data table that is also a grid: arrow keys move between cells, Home/End and Page Up/Down
 * jump, and Enter on a header sorts by it. Columns and rows are data.
 *
 * ```tsx
 * const [sort, setSort] = useState<TableSort | null>({ active: 'due', direction: 'asc' });
 * <Table caption="Invoices" columns={columns} rows={sortRows(invoices, sort)} rowKey={(r) => r.id}
 *   sort={sort} onSortChange={setSort} selectionMode="multiple" />
 * ```
 *
 * Behavior from React Aria's table hooks. The markup is a native table with the `tes-table`
 * classes, parts and data attributes, so it looks like Angular's `table[tes-table]`.
 */
export function Table<T extends object>({
  columns,
  rows,
  rowKey,
  caption,
  sort = null,
  onSortChange,
  selectionMode = 'none',
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  stickyHeader = false,
  striped = false,
  className,
}: TableProps<T>) {
  const hasRowHeader = columns.some((c) => c.rowHeader);
  const state = useTableState<T>({
    children: [
      <TableHeader key="header" columns={columns}>
        {(column) => (
          <Column
            key={column.key}
            allowsSorting={column.sortable}
            isRowHeader={column.rowHeader ?? (!hasRowHeader && column === columns[0])}
            textValue={column.label}
          >
            {column.label}
          </Column>
        )}
      </TableHeader>,
      <TableBody key="body" items={rows}>
        {(row) => (
          <Row key={rowKey(row)}>
            {(columnKey) => {
              const column = columns.find((c) => c.key === columnKey);
              return (
                <Cell>{column?.render ? column.render(row) : field(row, String(columnKey))}</Cell>
              );
            }}
          </Row>
        )}
      </TableBody>,
    ],
    sortDescriptor: sort
      ? { column: sort.active, direction: sort.direction === 'asc' ? 'ascending' : 'descending' }
      : undefined,
    onSortChange: ({ column, direction }: SortDescriptor) =>
      onSortChange?.({
        active: String(column),
        direction: direction === 'descending' ? 'desc' : 'asc',
      }),
    selectionMode,
    showSelectionCheckboxes: selectionMode !== 'none',
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange: (keys: Selection) =>
      onSelectionChange?.(new Set(keys === 'all' ? rows.map(rowKey) : [...keys].map(String))),
  });
  const ref = useRef<HTMLTableElement>(null);
  const captionId = useId();
  const { gridProps } = useTable({ 'aria-labelledby': captionId }, state, ref);
  const types = new Map(columns.map((c) => [c.key, c.type]));
  const { collection } = state;
  // React Aria keys the selection column with a random id per page load, so the server's differs
  // from the browser's. Its header leaves that id and data-key off until hydration is over, then
  // remounts (keyed by the phase) with the browser's: React never patches hydrated attributes.
  const hydrating = useIsSSR();
  const phase = hydrating ? 'server' : 'client';

  return (
    <table
      {...gridProps}
      ref={ref}
      className={cx('tes-table', className)}
      data-sticky={stickyHeader || undefined}
      data-striped={striped || undefined}
    >
      <caption id={captionId}>{caption}</caption>
      <RowGroup as="thead">
        {collection.headerRows.map((headerRow) => (
          <HeaderRow key={headerRow.key} item={headerRow} state={state}>
            {[...headerRow.childNodes].map((column) =>
              column.props?.isSelectionCell ? (
                <SelectAllCell
                  key={`${column.key}-${phase}`}
                  column={column}
                  state={state}
                  hydrating={hydrating}
                />
              ) : (
                <ColumnHeader
                  key={column.key}
                  column={column}
                  state={state}
                  type={types.get(String(column.key))}
                  sort={sort}
                />
              ),
            )}
          </HeaderRow>
        ))}
      </RowGroup>
      <RowGroup as="tbody">
        {[...collection.body.childNodes].map((row) => (
          <TableRow key={row.key} item={row} state={state}>
            {[...row.childNodes].map((cell) =>
              cell.props?.isSelectionCell ? (
                <SelectionCell key={cell.key} cell={cell} state={state} />
              ) : (
                <TableCell
                  key={cell.key}
                  cell={cell}
                  state={state}
                  type={types.get(String(collection.columns[cell.index]?.key))}
                />
              ),
            )}
          </TableRow>
        ))}
      </RowGroup>
    </table>
  );
}

type State = TableState<unknown>;
type GridNode<T> = TableState<T>['collection']['headerRows'][number];

function RowGroup({ as: Element, children }: { as: 'thead' | 'tbody'; children: ReactNode }) {
  const { rowGroupProps } = useTableRowGroup();
  return <Element {...rowGroupProps}>{children}</Element>;
}

interface RowProps {
  item: GridNode<unknown>;
  state: State;
  children: ReactNode;
}

function HeaderRow({ item, state, children }: RowProps) {
  const ref = useRef<HTMLTableRowElement>(null);
  const { rowProps } = useTableHeaderRow({ node: item }, state, ref);
  return (
    <tr {...rowProps} ref={ref}>
      {children}
    </tr>
  );
}

interface ColumnHeaderProps {
  column: GridNode<unknown>;
  state: State;
  type?: 'number';
  sort: TableSort | null;
}

function ColumnHeader({ column, state, type, sort }: ColumnHeaderProps) {
  const ref = useRef<HTMLTableCellElement>(null);
  const { columnHeaderProps } = useTableColumnHeader({ node: column }, state, ref);
  const sortable = Boolean(column.props?.allowsSorting);
  const direction = sort && sort.active === column.key ? sort.direction : null;
  const icon =
    direction === null ? 'arrow-up-down' : direction === 'asc' ? 'arrow-up' : 'arrow-down';
  return (
    <th
      {...columnHeaderProps}
      ref={ref}
      scope="col"
      data-type={type}
      data-sorted={direction ?? undefined}
    >
      {sortable ? (
        // The header cell itself takes focus and sorts (grid pattern); this only lays it out.
        <span className="tes-sort-button" data-tes-part="sort-button">
          {column.rendered}
          <Icon name={icon} className="tes-sort-icon" data-tes-part="sort-icon" />
        </span>
      ) : (
        column.rendered
      )}
    </th>
  );
}

function TableRow({ item, state, children }: RowProps) {
  const ref = useRef<HTMLTableRowElement>(null);
  const { rowProps, isSelected } = useTableRow({ node: item }, state, ref);
  return (
    <tr {...rowProps} ref={ref} data-selected={isSelected || undefined}>
      {children}
    </tr>
  );
}

interface CellProps {
  cell: GridNode<unknown>;
  state: State;
  type?: 'number';
}

function TableCell({ cell, state, type }: CellProps) {
  const ref = useRef<HTMLTableCellElement>(null);
  const { gridCellProps } = useTableCell({ node: cell }, state, ref);
  const rowHeader = state.collection.rowHeaderColumnKeys.has(
    state.collection.columns[cell.index]?.key ?? '',
  );
  const Element = rowHeader ? 'th' : 'td';
  return (
    <Element {...gridCellProps} ref={ref} scope={rowHeader ? 'row' : undefined} data-type={type}>
      {cell.rendered}
    </Element>
  );
}

interface SelectAllCellProps {
  column: GridNode<unknown>;
  state: State;
  /** Rendering on the server or hydrating: the random id and data-key are left off. */
  hydrating: boolean;
}

function SelectAllCell({ column, state, hydrating }: SelectAllCellProps) {
  const ref = useRef<HTMLTableCellElement>(null);
  const { columnHeaderProps } = useTableColumnHeader({ node: column }, state, ref);
  const { checkboxProps } = useTableSelectAllCheckbox(state);
  const props: Record<string, unknown> = { ...columnHeaderProps };
  if (hydrating) {
    delete props.id;
    delete props['data-key'];
  }
  return (
    <th {...props} ref={ref} scope="col">
      {state.selectionManager.selectionMode === 'multiple' && (
        <SelectionCheckbox {...checkboxProps} />
      )}
    </th>
  );
}

function SelectionCell({ cell, state }: { cell: GridNode<unknown>; state: State }) {
  const ref = useRef<HTMLTableCellElement>(null);
  const { gridCellProps } = useTableCell({ node: cell }, state, ref);
  const { checkboxProps } = useTableSelectionCheckbox({ key: cell.parentKey as Key }, state);
  return (
    <td {...gridCellProps} ref={ref}>
      <SelectionCheckbox {...checkboxProps} />
    </td>
  );
}

/** A native Tessera checkbox driven by React Aria's selection props. */
function SelectionCheckbox(props: Parameters<typeof useCheckbox>[0]) {
  const ref = useRef<HTMLInputElement>(null);
  const state = useToggleState(props);
  const { inputProps } = useCheckbox(props, state, ref);
  return <input {...inputProps} ref={ref} className="tes-checkbox" />;
}
