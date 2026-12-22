import type { Meta, StoryObj } from '@storybook/react-vite';
import { useActionState } from 'react';
import { expect } from 'storybook/test';
import { Button } from '../button/button.js';
import { Input, Textarea as TextareaControl } from '../input/input.js';
import { FormField } from './form-field.js';

const meta = {
  title: 'Components/Form field',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-form-field',
  component: FormField,
  subcomponents: { Input, Textarea: TextareaControl },
  args: {
    label: 'Email',
    hint: 'Receipts are sent here.',
    error: '',
    required: true,
    optional: false,
    style: { maxInlineSize: '22rem' },
    children: <Input type="email" autoComplete="email" />,
  },
  argTypes: { children: { control: false } },
  parameters: {
    docs: {
      description: {
        component:
          'Label, hint and error for one control. `Input` and `Textarea` read the field, which wires ' +
          '`for`, `aria-describedby`, `aria-invalid` and `required`. Works with any form library, ' +
          'since the control stays native.',
      },
    },
  },
} satisfies Meta<typeof FormField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: /Email/ });
    await expect(input).toBeRequired();
    await expect(input).toHaveAccessibleDescription('Receipts are sent here.');
    await userEvent.type(input, 'ana@example.com');
    await expect(input).toHaveValue('ana@example.com');
  },
};

export const WithError: Story = {
  args: { error: 'Enter an email address like name@example.com' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: /Email/ });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription(
      'Receipts are sent here. Enter an email address like name@example.com',
    );
  },
};

export const States: Story = {
  render: () => (
    <div className="sb-grid">
      <FormField label="Optional" optional>
        <Input placeholder="e.g. ACME-42" />
      </FormField>
      <FormField label="Read only">
        <Input defaultValue="INV-2026-0184" readOnly />
      </FormField>
      <FormField label="Disabled">
        <Input defaultValue="Locked" disabled />
      </FormField>
      <FormField label="Small">
        <Input size="sm" />
      </FormField>
      <FormField label="Large">
        <Input size="lg" />
      </FormField>
    </div>
  ),
};

export const Textarea: Story = {
  render: () => (
    <FormField
      label="Clinical notes"
      hint="Grows with the text, up to twelve lines."
      style={{ maxInlineSize: '28rem' }}
    >
      <TextareaControl />
    </FormField>
  ),
};

interface SignupState {
  /** What was submitted: React resets the form after an action, so the fields start from it. */
  values: { name: string; email: string };
  errors: { name?: string; email?: string };
  sentTo?: string;
}

/** A React 19 form action: the server-friendly way to validate and submit. */
async function signup(_previous: SignupState, data: FormData): Promise<SignupState> {
  const name = String(data.get('name') ?? '').trim();
  const email = String(data.get('email') ?? '').trim();
  const errors: SignupState['errors'] = {};
  if (!name) errors.name = 'Enter your name';
  if (!email) errors.email = 'Enter your work email';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter an email address like name@example.com';
  }
  if (errors.name || errors.email) return { values: { name, email }, errors };
  await Promise.resolve();
  return { values: { name: '', email: '' }, errors: {}, sentTo: email };
}

function SignupForm() {
  const [state, action, pending] = useActionState(signup, {
    values: { name: '', email: '' },
    errors: {},
  });
  return (
    <form className="sb-stack" style={{ maxInlineSize: '22rem' }} noValidate action={action}>
      <FormField label="Full name" error={state.errors.name}>
        <Input name="name" autoComplete="name" defaultValue={state.values.name} />
      </FormField>
      <FormField label="Work email" error={state.errors.email}>
        <Input name="email" type="email" autoComplete="email" defaultValue={state.values.email} />
      </FormField>
      <div>
        <Button variant="primary" type="submit" loading={pending}>
          Create account
        </Button>
      </div>
      {state.sentTo && <p role="status">Account created for {state.sentTo}.</p>}
    </form>
  );
}

export const WithFormAction: Story = {
  render: () => <SignupForm />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    const email = canvas.getByRole('textbox', { name: /Work email/ });
    await expect(email).toBeInvalid();
    await expect(email).toHaveAccessibleDescription('Enter your work email');

    // A failed submit keeps what was typed.
    await userEvent.type(canvas.getByRole('textbox', { name: /Full name/ }), 'Ana Souza');
    await userEvent.type(email, 'ana@');
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    await expect(
      await canvas.findByText('Enter an email address like name@example.com'),
    ).toBeVisible();
    await expect(canvas.getByRole('textbox', { name: /Full name/ })).toHaveValue('Ana Souza');
    await expect(email).toHaveValue('ana@');

    await userEvent.type(email, 'acme.com');
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    await expect(await canvas.findByRole('status')).toHaveTextContent('ana@acme.com');
  },
};
