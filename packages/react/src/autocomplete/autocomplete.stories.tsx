import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, screen } from 'storybook/test';
import { FormField } from '../form-field/form-field.js';
import type { SelectOption } from '../select/select.js';
import { Autocomplete } from './autocomplete.js';
import type { AutocompleteProps } from './autocomplete.js';

const TICKERS: SelectOption[] = [
  { value: 'AAPL', label: 'AAPL · Apple' },
  { value: 'MSFT', label: 'MSFT · Microsoft' },
  { value: 'NVDA', label: 'NVDA · NVIDIA' },
  { value: 'PETR4', label: 'PETR4 · Petrobras' },
  { value: 'VALE3', label: 'VALE3 · Vale' },
  { value: 'ITUB4', label: 'ITUB4 · Itaú Unibanco' },
  { value: 'TSLA', label: 'TSLA · Tesla', disabled: true },
];

function Instrument(args: AutocompleteProps) {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div style={{ maxInlineSize: '22rem' }}>
      <FormField label="Instrument" hint="Trading for TSLA is halted.">
        <Autocomplete {...args} value={value} onChange={setValue} />
      </FormField>
      <p data-testid="value">Value: {value ?? 'none'}</p>
    </div>
  );
}

const meta = {
  title: 'Components/Autocomplete',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-autocomplete',
  component: Autocomplete,
  args: { options: TICKERS, placeholder: 'Ticker or company', disabled: false },
  render: (args) => <Instrument {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'An editable combobox: a real input that suggests options as you type (case- and ' +
          'accent-insensitive by default; pass `filter` to change it). The value is the chosen ' +
          'option, or `null` while the text matches no choice.',
      },
    },
  },
} satisfies Meta<typeof Autocomplete>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Instrument' });
    await userEvent.type(input, 'vale');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    // The list renders in a portal, outside the story's canvas.
    await userEvent.click(await screen.findByRole('option', { name: 'VALE3 · Vale' }));
    await expect(input).toHaveValue('VALE3 · Vale');
    await expect(canvas.getByTestId('value')).toHaveTextContent('Value: VALE3');

    // Accent-insensitive, by keyboard.
    await userEvent.clear(input);
    await expect(canvas.getByTestId('value')).toHaveTextContent('Value: none');
    await userEvent.type(input, 'itau');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(input).toHaveValue('ITUB4 · Itaú Unibanco');
    await expect(canvas.getByTestId('value')).toHaveTextContent('Value: ITUB4');
  },
};

export const NoResults: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: 'Instrument' }), 'zzz');
    await expect(await screen.findByRole('status')).toHaveTextContent('No results');
  },
};

export const Disabled: Story = { args: { disabled: true } };
