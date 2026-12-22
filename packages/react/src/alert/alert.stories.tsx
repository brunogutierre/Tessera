import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Alert } from './alert.js';

const meta = {
  title: 'Components/Alert',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-alert',
  component: Alert,
  argTypes: {
    tone: { control: 'inline-radio', options: ['info', 'success', 'warning', 'danger'] },
    live: { control: 'inline-radio', options: ['off', 'polite', 'assertive'] },
  },
  args: {
    tone: 'warning',
    heading: 'Payment overdue',
    live: 'off',
    children: 'Invoice INV-2026-0184 for Acme Corp was due on 30 November.',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Inline message. The tone is spoken first ("Warning: …") from the `tones` labels. Set `live` ' +
          'only for alerts that appear in response to an action. `onDismiss` shows a dismiss button; ' +
          'removing the alert is up to the app.',
      },
    },
  },
} satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="sb-stack">
      <Alert tone="info" heading="Scheduled maintenance">
        The portal is unavailable on Sunday, 02:00–04:00 UTC.
      </Alert>
      <Alert tone="success" heading="Payment received">
        $12,480.00 from Acme Corp was applied to INV-2026-0184.
      </Alert>
      <Alert tone="warning" heading="Payment overdue">
        Invoice INV-2026-0184 was due on 30 November.
      </Alert>
      <Alert tone="danger" heading="Transfer failed">
        The receiving bank rejected the account number.
      </Alert>
    </div>
  ),
};

export const WithoutHeading: Story = {
  args: { heading: undefined, tone: 'info' },
};

export const Dismissible: Story = {
  args: { onDismiss: fn(), tone: 'success', heading: 'Changes saved', live: 'polite' },
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Success: Changes saved');
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  },
};
