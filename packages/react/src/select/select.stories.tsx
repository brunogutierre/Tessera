import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { FormField } from '../form-field/form-field.js';
import { Select } from './select.js';
import type { SelectOption } from './select.js';

const SPECIALTIES: SelectOption[] = [
  { value: 'cardiology', label: 'Cardiology' },
  { value: 'dermatology', label: 'Dermatology' },
  { value: 'neurology', label: 'Neurology', disabled: true },
  { value: 'pediatrics', label: 'Pediatrics' },
  { value: 'orthopedics', label: 'Orthopedics' },
];

const meta = {
  title: 'Components/Select',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-select',
  component: Select,
  args: { options: SPECIALTIES, placeholder: 'Choose a specialty', disabled: false },
  render: (args) => (
    <FormField
      label="Specialty"
      hint="Neurology has no openings this month."
      style={{ maxInlineSize: '20rem' }}
    >
      <Select {...args} />
    </FormField>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "`<Select options value onChange>` over React Aria's select hooks: a button trigger with a " +
          'listbox popup, typeahead, and focus in the list while it is open. Controlled or ' +
          'uncontrolled; with `name` it submits with a native form. Inside `FormField` it is ' +
          'labelled, described and marked invalid automatically.',
      },
    },
  },
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The list renders in a portal, outside the story's canvas. */
const page = (canvasElement: HTMLElement) => within(canvasElement.ownerDocument.body);

export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: /^Specialty/ });
    await userEvent.click(trigger);
    const listbox = await page(canvasElement).findByRole('listbox');
    await waitFor(() => expect(listbox).toBeVisible());
    await userEvent.click(page(canvasElement).getByRole('option', { name: 'Pediatrics' }));
    await expect(trigger).toHaveTextContent('Pediatrics');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

export const Multiple: Story = {
  args: { multiple: true, placeholder: 'Choose specialties' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: /^Specialty/ });
    await userEvent.click(trigger);
    const list = page(canvasElement);
    await waitFor(() => expect(list.getByRole('listbox')).toBeVisible());
    // The list stays open while choosing several.
    await userEvent.click(list.getByRole('option', { name: 'Cardiology' }));
    await userEvent.click(list.getByRole('option', { name: 'Pediatrics' }));
    await expect(trigger).toHaveTextContent('Cardiology, Pediatrics');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Open: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    canvas.getByRole('button', { name: /^Specialty/ }).focus();
    await userEvent.keyboard('{ArrowDown}');
    const listbox = await page(canvasElement).findByRole('listbox');
    await waitFor(() => expect(listbox).toBeVisible());
    // Focus moves into the list, on the first option.
    await waitFor(() =>
      expect(page(canvasElement).getByRole('option', { name: 'Cardiology' })).toHaveFocus(),
    );
  },
};
