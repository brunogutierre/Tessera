import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import type { SelectOption } from '../select/select.js';
import { Listbox } from './listbox.js';

const COLUMNS: SelectOption[] = [
  { value: 'date', label: 'Date' },
  { value: 'customer', label: 'Customer' },
  { value: 'amount', label: 'Amount' },
  { value: 'currency', label: 'Currency', disabled: true },
  { value: 'status', label: 'Status' },
];

const meta = {
  title: 'Components/Listbox',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-listbox',
  component: Listbox,
  args: {
    label: 'Visible columns',
    options: COLUMNS,
    multiple: true,
    defaultValue: ['date', 'amount'],
  },
  render: (args) => (
    <div style={{ maxInlineSize: '16rem' }}>
      <Listbox {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'An always-visible list: one tab stop, arrows, Home/End and typeahead. A single selection ' +
          'follows focus; with `multiple`, Space or Enter toggles. Selected options show a check mark ' +
          'and a tinted background, never color alone.',
      },
    },
  },
} satisfies Meta<typeof Listbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Multiple: Story = {
  play: async ({ canvas, userEvent }) => {
    const option = (name: string) => canvas.getByRole('option', { name });
    await expect(option('Date')).toHaveAttribute('tabindex', '0');

    await userEvent.click(option('Status'));
    await expect(option('Status')).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{Home}');
    await expect(option('Date')).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(option('Date')).toHaveAttribute('aria-selected', 'false');

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await expect(option('Currency')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(option('Currency')).toHaveAttribute('aria-selected', 'false');
  },
};

export const Single: Story = {
  args: { label: 'Sort by', multiple: false, defaultValue: 'date' },
  play: async ({ canvas, userEvent }) => {
    const option = (name: string) => canvas.getByRole('option', { name });
    option('Date').focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(option('Customer')).toHaveFocus();
    await expect(option('Customer')).toHaveAttribute('aria-selected', 'true');
    await expect(option('Date')).toHaveAttribute('aria-selected', 'false');

    await userEvent.keyboard('s');
    await expect(option('Status')).toHaveFocus();
    await expect(option('Status')).toHaveAttribute('aria-selected', 'true');
  },
};
