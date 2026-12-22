import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Menu } from './menu.js';
import type { MenuEntry } from './menu.js';

const ACTIONS: MenuEntry[] = [
  { value: 'edit', label: 'Edit invoice', icon: 'pencil' },
  { value: 'download', label: 'Download PDF', icon: 'download' },
  { value: 'remind', label: 'Send reminder', icon: 'bell' },
  { value: 'archive', label: 'Archive', icon: 'folder', disabled: true },
  'separator',
  { value: 'delete', label: 'Delete', icon: 'trash-2', danger: true },
];

const meta = {
  title: 'Components/Menu',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-menu',
  component: Menu,
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'outline', 'ghost'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  args: { label: 'Actions', items: ACTIONS, variant: 'outline', size: 'md', onAction: fn() },
  parameters: {
    docs: {
      description: {
        component:
          "`<Menu label items onAction>` is a menu button over React Aria's menu hooks: Enter, Space " +
          'or the arrow keys open it; arrows and typeahead move; Escape closes it and focus returns ' +
          'to the button. Items are data (`MenuEntry`), with icons, disabled and destructive ' +
          'actions and separators.',
      },
    },
  },
} satisfies Meta<typeof Menu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Actions' });
    button.focus();
    await userEvent.keyboard('{Enter}');
    const menu = await within(canvasElement.ownerDocument.body).findByRole('menu');
    await waitFor(() => expect(menu).toBeVisible());
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await expect(args.onAction).toHaveBeenCalledWith('download');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(button).toHaveFocus());
  },
};

export const IconOnly: Story = {
  args: { label: 'More actions', icon: 'ellipsis', iconOnly: true, variant: 'ghost' },
};

export const Open: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Actions' }));
    const menu = await within(canvasElement.ownerDocument.body).findByRole('menu');
    await waitFor(() => expect(menu).toBeVisible());
  },
};
