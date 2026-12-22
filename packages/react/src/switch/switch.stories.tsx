import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Choice } from '../choice/choice.js';
import { Switch } from './switch.js';

const meta = {
  title: 'Components/Switch',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-switch',
  component: Switch,
  render: () => (
    <div className="sb-stack">
      <Choice>
        <Switch defaultChecked /> Price alerts
      </Choice>
      <Choice>
        <Switch /> Two-factor login
      </Choice>
      <Choice>
        <Switch disabled /> Beta features (admins only)
      </Choice>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'A native checkbox announced as a switch (`role="switch"`). Use it for settings that apply ' +
          'at once; use a checkbox for choices submitted with a form. The knob starts on the ' +
          'inline-start side, so it mirrors in RTL.',
      },
    },
  },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole('switch', { name: 'Two-factor login' });
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
  },
};

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
