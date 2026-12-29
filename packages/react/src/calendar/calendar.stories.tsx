import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Calendar } from './calendar.js';

const meta = {
  title: 'Components/Calendar',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-calendar',
  component: Calendar,
  // A fixed "today" keeps the story (and its screenshot) the same on any day.
  args: { defaultValue: '2026-11-10', today: '2026-11-12' },
  parameters: {
    docs: {
      description: {
        component:
          'A month grid to pick one ISO date (`YYYY-MM-DD`). APG date grid keyboard: arrows move by ' +
          'day and week (flipped in RTL), Home/End go to the week edges, Page Up/Down change the ' +
          'month, with Shift the year. Names and the first day of the week come from the provider ' +
          'locale. Today has an outline, the selection a fill.',
      },
    },
  },
} satisfies Meta<typeof Calendar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    // Days by date, not by name: the right-to-left run names them in Arabic.
    const day = (iso: string) =>
      canvasElement.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)!;
    await expect(day('2026-11-10')).toHaveAttribute('tabindex', '0');
    await expect(day('2026-11-12')).toHaveAttribute('aria-current', 'date');

    await userEvent.click(day('2026-11-20'));
    await expect(canvas.getByRole('gridcell', { selected: true })).toHaveTextContent('20');

    const forward = document.dir === 'rtl' ? '{ArrowLeft}' : '{ArrowRight}';
    await userEvent.keyboard(`${forward}{ArrowDown}`);
    await expect(day('2026-11-28')).toHaveFocus();
    await userEvent.keyboard('{PageDown}');
    await expect(day('2026-12-28')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('gridcell', { selected: true })).toHaveTextContent('28');
  },
};

export const WithLimits: Story = {
  args: { min: '2026-11-05', max: '2026-11-25' },
  play: async ({ canvasElement, userEvent }) => {
    const day = (iso: string) =>
      canvasElement.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)!;
    await expect(day('2026-11-04')).toBeDisabled();
    day('2026-11-10').focus();
    await userEvent.keyboard('{PageDown}');
    await expect(day('2026-11-25')).toHaveFocus();
  },
};

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
