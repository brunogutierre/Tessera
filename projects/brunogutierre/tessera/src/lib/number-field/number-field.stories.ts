import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { TesFormField } from '../form-field/form-field';
import { TesNumberField } from './number-field';

const meta: Meta<TesNumberField> = {
  title: 'Components/Number field',
  component: TesNumberField,
  args: { locale: 'en-CA', disabled: false, readonly: false },
  argTypes: {
    locale: { control: 'inline-radio', options: ['en-CA', 'fr-CA', 'en-US', 'de-DE'] },
  },
  render: (args) => ({
    props: args,
    template: `<tes-form-field label="Transfer amount" hint="Up to $5,000 a day">
      <tes-number-field [value]="1234.5" [format]="{ style: 'currency', currency: 'CAD' }"
        [locale]="locale" [min]="0" [max]="5000" [disabled]="disabled" [readonly]="readonly" />
    </tes-form-field>`,
    moduleMetadata: { imports: [TesFormField] },
  }),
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
};
export default meta;
type Story = StoryObj<TesNumberField>;

export const Playground: Story = {};

export const Currency: Story = {
  render: () => ({
    props: { amount: 1234.5 },
    template: `<tes-form-field label="Amount">
        <tes-number-field [(value)]="amount" [format]="{ style: 'currency', currency: 'CAD' }"
          locale="en-CA" [min]="0" [max]="5000" />
      </tes-form-field>
      <p role="status">Value: {{ amount }}</p>`,
    moduleMetadata: { imports: [TesFormField] },
  }),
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
  render: () => ({
    template: `<tes-form-field label="Montant" hint="Jusqu’à 5 000 $ par jour">
      <tes-number-field [value]="1234.5" [format]="{ style: 'currency', currency: 'CAD' }" locale="fr-CA" />
    </tes-form-field>`,
    moduleMetadata: { imports: [TesFormField] },
  }),
};

export const Percent: Story = {
  render: () => ({
    template: `<tes-form-field label="Interest rate" hint="Arrow keys step by one percent">
      <tes-number-field [value]="0.0425" [format]="{ style: 'percent', maximumFractionDigits: 2 }"
        locale="en-CA" [min]="0" [max]="1" />
    </tes-form-field>`,
    moduleMetadata: { imports: [TesFormField] },
  }),
};

export const Unit: Story = {
  render: () => ({
    template: `<tes-form-field label="Weight">
      <tes-number-field [value]="72.5" [format]="{ style: 'unit', unit: 'kilogram' }" locale="en-CA" [step]="0.5" />
    </tes-form-field>`,
    moduleMetadata: { imports: [TesFormField] },
  }),
};

export const WithError: Story = {
  render: () => ({
    template: `<tes-form-field label="Transfer amount" error="Enter an amount up to $5,000.">
      <tes-number-field [value]="7500" [format]="{ style: 'currency', currency: 'CAD' }" locale="en-CA" />
    </tes-form-field>`,
    moduleMetadata: { imports: [TesFormField] },
  }),
};

export const Disabled: Story = {
  args: { disabled: true },
};
