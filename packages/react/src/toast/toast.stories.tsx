import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { Button } from '../button/button.js';
import { ToastStack, toaster } from './toast.js';

function Launcher() {
  return (
    <>
      <div className="sb-row">
        <Button
          variant="outline"
          onClick={() =>
            toaster.show({ message: 'Invoice INV-2026-0184 sent to Acme Corp.', tone: 'success' })
          }
        >
          Send invoice
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toaster.show({
              message: 'Invoice archived.',
              action: { label: 'Undo', run: () => undefined },
            })
          }
        >
          Archive invoice
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toaster.show({ message: 'The receiving bank rejected the transfer.', tone: 'danger' })
          }
        >
          Retry transfer
        </Button>
      </div>
      <ToastStack />
    </>
  );
}

const meta = {
  title: 'Components/Toast',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-toast',
  component: ToastStack,
  render: () => <Launcher />,
  parameters: {
    docs: {
      description: {
        component:
          '`toaster.show({ message, tone, action, duration })`: brief messages stacked at the ' +
          "inline-end bottom of the page by `<ToastStack />`, over React Aria's toast hooks. Every " +
          'toast is an alert; timers pause while the pointer or focus is on the stack, and a toast ' +
          'with an action stays until it is used or dismissed.',
      },
    },
  },
} satisfies Meta<typeof ToastStack>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Archive invoice' }));
    const page = within(canvasElement.ownerDocument.body);
    const region = await page.findByRole('region', { name: 'Notifications' });
    await expect(region).toHaveTextContent('Invoice archived.');
    await userEvent.click(page.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(page.queryByRole('region', { name: 'Notifications' })).toBeNull());
  },
};
