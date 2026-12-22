import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';
import { Button } from '../button/button.js';
import { FormField } from '../form-field/form-field.js';
import { Input, Textarea } from '../input/input.js';
import { Dialog } from './dialog.js';

function Launcher() {
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);
  const [result, setResult] = useState('');
  const finish = (deleted: boolean) => {
    setConfirming(false);
    setResult(deleted ? 'Invoice deleted.' : 'Nothing was deleted.');
  };

  return (
    <>
      <div className="sb-row">
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Delete invoice…
        </Button>
        <Button variant="outline" onClick={() => setEditing(true)}>
          Edit customer…
        </Button>
      </div>
      <p role="status">{result}</p>

      <Dialog
        open={confirming}
        onOpenChange={(open) => !open && finish(false)}
        heading="Delete invoice INV-2026-0184?"
        role="alertdialog"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => finish(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => finish(true)}>
              Delete invoice
            </Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          The invoice and its payment history will be removed. This cannot be undone.
        </p>
      </Dialog>

      <Dialog
        open={editing}
        onOpenChange={setEditing}
        heading="Edit customer"
        drawer
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setEditing(false)}>
              Save changes
            </Button>
          </>
        }
      >
        <div className="sb-stack">
          <FormField label="Company name">
            <Input defaultValue="Acme Corp" />
          </FormField>
          <FormField label="Billing email">
            <Input type="email" defaultValue="ap@acme.example" />
          </FormField>
          <FormField label="Notes" optional>
            <Textarea />
          </FormField>
        </div>
      </Dialog>
    </>
  );
}

const meta = {
  title: 'Components/Dialog',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-dialog',
  component: Dialog,
  render: () => <Launcher />,
  args: { open: false, onOpenChange: () => undefined, heading: '' },
  parameters: {
    docs: {
      description: {
        component:
          "`<Dialog open onOpenChange heading>` is a modal dialog or a drawer, over React Aria's modal " +
          'hooks: focus trap, focus return, Escape, `aria-modal`, and the page behind hidden and not ' +
          'scrolling. The heading names the dialog; actions go in `footer`. `role="alertdialog"` is ' +
          'for urgent confirmations: no Escape, no backdrop dismissal, no close button.',
      },
    },
  },
} satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Confirmation: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete invoice…' }));
    const page = within(canvasElement.ownerDocument.body);
    const dialog = await page.findByRole('alertdialog', { name: 'Delete invoice INV-2026-0184?' });
    // Visible once its entry transition (from opacity 0) has started.
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.click(page.getByRole('button', { name: 'Cancel' }));
    await expect(await canvas.findByText('Nothing was deleted.')).toBeVisible();
  },
};

export const Drawer: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit customer…' }));
    const page = within(canvasElement.ownerDocument.body);
    const drawer = await page.findByRole('dialog', { name: 'Edit customer' });
    await waitFor(() => expect(drawer).toBeVisible());
    await userEvent.keyboard('{Escape}');
  },
};

export const FocusReturns: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Edit customer…' });
    await userEvent.click(trigger);
    const page = within(canvasElement.ownerDocument.body);
    const dialog = await page.findByRole('dialog', { name: 'Edit customer' });
    // Focus starts inside, on the close button, and Escape closes and returns it to the trigger.
    // React Aria moves and restores focus in an animation frame.
    await waitFor(() => expect(page.getByRole('button', { name: 'Close' })).toHaveFocus());
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(page.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
