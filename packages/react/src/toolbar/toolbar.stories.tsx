import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Button } from '../button/button.js';
import { Icon } from '../icon/icon.js';
import { Toolbar, ToolbarItem, ToolbarSeparator } from './toolbar.js';

const meta = {
  title: 'Components/Toolbar',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-toolbar',
  component: Toolbar,
  subcomponents: { ToolbarItem, ToolbarSeparator },
  render: (args) => (
    <Toolbar {...args} aria-label="Invoice actions" style={{ inlineSize: 'fit-content' }}>
      <ToolbarItem>
        <Button variant="ghost">
          <Icon name="check" />
          Approve
        </Button>
      </ToolbarItem>
      <ToolbarItem>
        <Button variant="ghost">
          <Icon name="x" />
          Reject
        </Button>
      </ToolbarItem>
      <ToolbarSeparator />
      <ToolbarItem>
        <Button variant="ghost" iconOnly aria-label="Download">
          <Icon name="download" />
        </Button>
      </ToolbarItem>
      <ToolbarItem disabled>
        <Button variant="ghost" iconOnly aria-label="Delete">
          <Icon name="trash-2" />
        </Button>
      </ToolbarItem>
    </Toolbar>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'A single tab stop; the arrow keys (flipped in right-to-left text), Home and End move ' +
          'between the controls wrapped in `ToolbarItem`. Disable an item through `ToolbarItem` ' +
          'so it stays focusable and is announced as disabled. Always give it an `aria-label`.',
      },
    },
  },
} satisfies Meta<typeof Toolbar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const approve = canvas.getByRole('button', { name: 'Approve' });
    const reject = canvas.getByRole('button', { name: 'Reject' });
    const remove = canvas.getByRole('button', { name: 'Delete' });
    await expect(approve).toHaveAttribute('tabindex', '0');
    await expect(reject).toHaveAttribute('tabindex', '-1');

    approve.focus();
    // The next item is to the left in right-to-left layouts.
    const next = document.dir === 'rtl' ? '{ArrowLeft}' : '{ArrowRight}';
    await userEvent.keyboard(next);
    await expect(reject).toHaveFocus();
    await expect(reject).toHaveAttribute('tabindex', '0');
    await expect(approve).toHaveAttribute('tabindex', '-1');

    await userEvent.keyboard('{End}');
    await expect(remove).toHaveFocus();
    await expect(remove).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard(next);
    await expect(approve).toHaveFocus();
  },
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Approve' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('button', { name: 'Reject' })).toHaveFocus();
    await expect(canvas.getAllByRole('separator')[0]).toHaveAttribute(
      'aria-orientation',
      'horizontal',
    );
  },
};

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
