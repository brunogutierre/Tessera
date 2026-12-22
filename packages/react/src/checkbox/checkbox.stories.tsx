import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Choice } from '../choice/choice.js';
import { Fieldset } from '../fieldset/fieldset.js';
import { Checkbox } from './checkbox.js';

const meta = {
  title: 'Components/Checkbox',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-checkbox',
  component: Checkbox,
  subcomponents: { Choice, Fieldset },
  render: () => (
    <Choice>
      <Checkbox /> Email me a copy of each invoice
    </Choice>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Native checkbox inside a `Choice` label. Checked, disabled and form binding stay native; ' +
          '`indeterminate` is a prop. The mark is cut out of the filled box with a CSS mask, so it ' +
          'shows the surface behind it in every theme and mode.',
      },
    },
  },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const box = canvas.getByRole('checkbox', { name: 'Email me a copy of each invoice' });
    await userEvent.click(canvas.getByText('Email me a copy of each invoice'));
    await expect(box).toBeChecked();
  },
};

export const States: Story = {
  render: () => (
    <div className="sb-stack">
      <Choice>
        <Checkbox /> Unchecked
      </Choice>
      <Choice>
        <Checkbox defaultChecked /> Checked
      </Choice>
      <Choice>
        <Checkbox indeterminate /> Indeterminate
      </Choice>
      <Choice>
        <Checkbox aria-invalid="true" /> Invalid
      </Choice>
      <Choice>
        <Checkbox disabled /> Disabled
      </Choice>
      <Choice>
        <Checkbox disabled defaultChecked /> Disabled and checked
      </Choice>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Indeterminate' })).toBePartiallyChecked();
  },
};

export const Group: Story = {
  render: () => (
    <Fieldset legend="Notify me about" hint="You can change this later in Settings.">
      <Choice>
        <Checkbox defaultChecked /> Large transfers
      </Choice>
      <Choice>
        <Checkbox /> Failed payments
      </Choice>
      <Choice>
        <Checkbox /> Monthly statements
      </Choice>
    </Fieldset>
  ),
};
