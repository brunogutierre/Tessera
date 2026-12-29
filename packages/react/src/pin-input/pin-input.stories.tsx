import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { FormField } from '../form-field/form-field.js';
import { PinInput } from './pin-input.js';

const meta = {
  title: 'Components/PIN input',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-pin-input',
  component: PinInput,
  args: { length: 6, type: 'numeric', mask: false, disabled: false },
  argTypes: {
    type: { control: 'inline-radio', options: ['numeric', 'alphanumeric'] },
  },
  render: (args) => (
    <FormField label="Verification code" hint="We sent it to •••• 0142">
      <PinInput {...args} />
    </FormField>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'A one-time code shown as one box per character. One real ' +
          '`<input autocomplete="one-time-code">` lies over the boxes, so paste, SMS autofill, ' +
          'undo and screen readers work as with any text field: one tab stop, one name. ' +
          '`onComplete` runs when the last box is filled.',
      },
    },
  },
} satisfies Meta<typeof PinInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function Verification() {
  const [status, setStatus] = useState('');
  return (
    <>
      <FormField label="Verification code" hint="We sent it to •••• 0142">
        <PinInput onComplete={(code) => setStatus(`Checking ${code}…`)} />
      </FormField>
      <p role="status">{status}</p>
    </>
  );
}

export const VerificationFlow: Story = {
  name: 'Verification',
  render: () => <Verification />,
  play: async ({ canvas, userEvent }) => {
    const code = canvas.getByRole('textbox', { name: 'Verification code' });
    await userEvent.click(code);
    await userEvent.keyboard('12x3456');
    await expect(code).toHaveValue('123456');
    await expect(canvas.getByRole('status')).toHaveTextContent('Checking 123456…');
    // A digit typed into a full code is dropped.
    await userEvent.keyboard('7');
    await expect(code).toHaveValue('123456');

    // A code pasted with a separator, longer than the PIN until the space is dropped.
    await userEvent.clear(code);
    await userEvent.paste('987 654');
    await expect(code).toHaveValue('987654');
    await expect(canvas.getByRole('status')).toHaveTextContent('Checking 987654…');
  },
};

export const MaskedPin: Story = {
  render: () => (
    <FormField label="Card PIN">
      <PinInput length={4} mask defaultValue="12" />
    </FormField>
  ),
};

export const WithError: Story = {
  render: () => (
    <FormField label="Verification code" error="This code has expired. Ask for a new one.">
      <PinInput defaultValue="482" />
    </FormField>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
};
