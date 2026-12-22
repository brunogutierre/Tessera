import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Button } from '../button/button.js';
import { Icon } from '../icon/icon.js';
import { Tooltip } from './tooltip.js';

const meta = {
  title: 'Components/Tooltip',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-tooltip',
  component: Tooltip,
  render: () => (
    <div className="sb-row" style={{ padding: '3rem 4rem' }}>
      <Tooltip text="Export as CSV">
        <Button iconOnly variant="outline" aria-label="Export">
          <Icon name="download" />
        </Button>
      </Tooltip>
      <Tooltip text="Filter by status, region and amount">
        <Button iconOnly variant="outline" aria-label="Filter">
          <Icon name="filter" />
        </Button>
      </Tooltip>
      <Tooltip text="Sum of settled transactions, in USD">
        <Button variant="ghost">Net volume</Button>
      </Tooltip>
    </div>
  ),
  args: { text: '', children: <span /> },
  parameters: {
    docs: {
      description: {
        component:
          "Short description on hover and keyboard focus, over React Aria's tooltip hooks. The text is " +
          "always the trigger's accessible description; Escape dismisses it, and the pointer can move " +
          'onto it (WCAG 1.4.13). Never put essential or interactive content in a tooltip.',
      },
    },
  },
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Export' });
    await expect(button).toHaveAccessibleDescription('Export as CSV');
  },
};

export const OnFocus: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Export' })).toHaveFocus();
    // Keyboard focus shows it at once; Escape dismisses it.
    await expect(document.querySelector('.tes-tooltip')).toHaveTextContent('Export as CSV');
    await userEvent.keyboard('{Escape}');
    await expect(document.querySelector('.tes-tooltip')).toBeNull();
  },
};
