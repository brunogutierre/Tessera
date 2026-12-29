import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { FormField } from '../form-field/form-field.js';
import { NumberField } from './number-field.js';

const CAD = { style: 'currency', currency: 'CAD' } as const;

const meta = {
  title: 'Components/Number field',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-number-field',
  component: NumberField,
  args: { locale: 'en-CA', format: CAD, min: 0, max: 5000, disabled: false, readOnly: false },
  argTypes: {
    locale: { control: 'inline-radio', options: ['en-CA', 'fr-CA', 'en-US', 'de-DE'] },
  },
  render: (args) => (
    <FormField label="Transfer amount" hint="Up to $5,000 a day">
      <NumberField defaultValue={1234.5} {...args} />
    </FormField>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'A number typed and shown in a locale: money, a percentage or a measure. It reads ' +
          '"1 234,50 $" in Canadian French and "$1,234.50" in English, clamps to `min` and `max` ' +
          'and writes the value back formatted on blur or Enter. Text that is not a number returns ' +
          'to the last value. Arrow keys step, Page Up and Page Down step ten times, Home and End ' +
          'go to `min` and `max`. A plain text box, so formatted text stays editable.',
      },
    },
  },
} satisfies Meta<typeof NumberField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function CurrencyDemo() {
  const [amount, setAmount] = useState<number | null>(1234.5);
  return (
    <>
      <FormField label="Amount">
        <NumberField
          value={amount}
          onChange={setAmount}
          format={CAD}
          locale="en-CA"
          min={0}
          max={5000}
        />
      </FormField>
      <p role="status">Value: {amount}</p>
    </>
  );
}

export const Currency: Story = {
  render: () => <CurrencyDemo />,
  play: async ({ canvas, userEvent }) => {
    const amount = canvas.getByRole('textbox', { name: 'Amount' });
    await expect(amount).toHaveValue('$1,234.50');
    await userEvent.clear(amount);
    await userEvent.type(amount, '2,000.5{Enter}');
    await expect(amount).toHaveValue('$2,000.50');
    await expect(canvas.getByRole('status')).toHaveTextContent('Value: 2000.5');
    await userEvent.keyboard('{ArrowUp}');
    await expect(amount).toHaveValue('$2,001.50');
  },
};

export const CanadianFrench: Story = {
  render: () => (
    <FormField label="Montant" hint="Jusqu’à 5 000 $ par jour">
      <NumberField defaultValue={1234.5} format={CAD} locale="fr-CA" />
    </FormField>
  ),
};

export const Percent: Story = {
  render: () => (
    <FormField label="Interest rate" hint="Arrow keys step by one percent">
      <NumberField
        defaultValue={0.0425}
        format={{ style: 'percent', maximumFractionDigits: 2 }}
        locale="en-CA"
        min={0}
        max={1}
      />
    </FormField>
  ),
};

export const Unit: Story = {
  render: () => (
    <FormField label="Weight">
      <NumberField
        defaultValue={72.5}
        format={{ style: 'unit', unit: 'kilogram' }}
        locale="en-CA"
        step={0.5}
      />
    </FormField>
  ),
};

export const WithError: Story = {
  render: () => (
    <FormField label="Transfer amount" error="Enter an amount up to $5,000.">
      <NumberField defaultValue={7500} format={CAD} locale="en-CA" />
    </FormField>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
};
