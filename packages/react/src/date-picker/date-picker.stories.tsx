import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { FormField } from '../form-field/form-field.js';
import { DatePicker } from './date-picker.js';

const meta = {
  title: 'Components/Date picker',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-date-picker',
  component: DatePicker,
  // An English format in every run, so the typed date reads the same in the right-to-left one.
  args: { defaultValue: '2026-11-10', locale: 'en-US', disabled: false },
  render: (args) => (
    <div style={{ maxInlineSize: '16rem' }}>
      <FormField label="Due date" hint="Type it or pick it from the calendar.">
        <DatePicker {...args} />
      </FormField>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'A date field with a calendar dialog (APG date picker dialog). Type the date in the locale ' +
          'format, or open the calendar: focus starts on the selected day, Escape closes, focus ' +
          'returns to the button. The value is an ISO date (`YYYY-MM-DD`) or `null`.',
      },
    },
  },
} satisfies Meta<typeof DatePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: /Due date/ });
    await expect(input).toHaveValue('11/10/2026');
    await userEvent.clear(input);
    await userEvent.type(input, '12/24/2026');
    await userEvent.tab();
    await expect(
      await canvas.findByRole('button', { name: 'Choose date, December 24, 2026' }),
    ).toBeVisible();

    await userEvent.clear(input);
    await userEvent.type(input, '13/45/2026{Enter}');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.getByRole('button', { name: 'Choose date' })).toBeVisible();
  },
};

export const Open: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const toggle = canvas.getByRole('button', { name: /Choose date/ });
    await userEvent.click(toggle);
    const dialog = await screen.findByRole('dialog', { name: 'Choose date' });
    await expect(dialog).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    // Focus starts on the selected day.
    await expect(dialog.querySelector('[data-date="2026-11-10"]')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(canvasElement.querySelector('input')).toHaveValue('11/17/2026');
    // Focus returns on the next frame, once the panel is gone.
    await waitFor(() => expect(toggle).toHaveFocus());

    await userEvent.click(toggle);
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(toggle).toHaveFocus());
  },
};

export const Disabled: Story = { args: { disabled: true } };
