import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';
import { Badge } from '../badge/badge.js';
import { Paginator } from '../paginator/paginator.js';
import type { Tone } from '../types.js';
import { sortRows } from './sort.js';
import type { TableSort } from './sort.js';
import { Table } from './table.js';
import type { TableColumn } from './table.js';

interface Invoice {
  id: string;
  customer: string;
  due: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
}

const STATUS_TONE: Record<Invoice['status'], Tone> = {
  Paid: 'success',
  Pending: 'warning',
  Overdue: 'danger',
};

const CUSTOMERS = [
  'Acme Corp',
  'Globex',
  'Initech',
  'Umbrella',
  'Stark Industries',
  'Wayne Enterprises',
];
const INVOICES: Invoice[] = Array.from({ length: 23 }, (_, i) => ({
  id: `INV-2026-${String(184 + i).padStart(4, '0')}`,
  customer: CUSTOMERS[i % CUSTOMERS.length] ?? 'Acme Corp',
  due: `2026-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
  amount: Math.round(((i * 7919) % 20000) + 250) + 0.5,
  status: (['Paid', 'Pending', 'Overdue'] as const)[i % 3] ?? 'Paid',
}));

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const COLUMNS: TableColumn<Invoice>[] = [
  { key: 'id', label: 'Invoice', sortable: true, rowHeader: true },
  { key: 'customer', label: 'Customer', sortable: true },
  { key: 'due', label: 'Due', sortable: true },
  {
    key: 'status',
    label: 'Status',
    render: (row) => <Badge tone={STATUS_TONE[row.status]}>{row.status}</Badge>,
  },
  {
    key: 'amount',
    label: 'Amount',
    sortable: true,
    type: 'number',
    render: (row) => money.format(row.amount),
  },
];

function InvoiceTable() {
  const [sort, setSort] = useState<TableSort | null>({ active: 'due', direction: 'asc' });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(['INV-2026-0185']));
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const start = pageIndex * pageSize;
  return (
    <>
      <Table
        caption="Invoices"
        columns={COLUMNS}
        rows={sortRows(INVOICES, sort).slice(start, start + pageSize)}
        rowKey={(row) => row.id}
        sort={sort}
        onSortChange={setSort}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
      />
      <Paginator
        style={{ marginBlockStart: 'var(--tes-space-3)' }}
        length={INVOICES.length}
        pageIndex={pageIndex}
        onPageIndexChange={setPageIndex}
        pageSize={pageSize}
        onPageSizeChange={(size, page) => {
          setPageSize(size);
          setPageIndex(page);
        }}
        pageSizes={[5, 10, 25]}
      />
    </>
  );
}

const meta = {
  title: 'Components/Table',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-table',
  component: Table,
  render: () => <InvoiceTable />,
  args: { caption: '', columns: [], rows: [], rowKey: () => '' },
  parameters: {
    docs: {
      description: {
        component:
          '`<Table caption columns rows rowKey>` is a data table with grid keyboard navigation, ' +
          "over React Aria's table hooks: arrow keys move between cells, Enter on a header sorts " +
          'by it, and `selectionMode` adds checkboxes. `sortRows(rows, sort)` sorts with locale ' +
          'rules. Columns with `type: "number"` align to the end with tabular figures. `Paginator` ' +
          'pages the rows.',
      },
    },
  },
} satisfies Meta<typeof Table>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    // The selection checkbox is named by the row header.
    await expect(canvas.getByRole('checkbox', { name: /INV-2026-0185/ })).toBeChecked();
    const amount = canvas.getByRole('columnheader', { name: /Amount/ });
    await userEvent.click(amount);
    await expect(amount).toHaveAttribute('aria-sort', 'ascending');
    // Grid navigation: the arrow keys move from the header into the rows.
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(
        canvas.getAllByRole('gridcell').find((c) => c === document.activeElement),
      ).toBeTruthy(),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('6–10 of 23');
  },
};
