import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { TesFormField } from '../form-field/form-field';
import { TesPinInput } from './pin-input';

const meta: Meta<TesPinInput> = {
  title: 'Components/PIN input',
  component: TesPinInput,
  args: { length: 6, type: 'numeric', mask: false, disabled: false },
  argTypes: {
    type: { control: 'inline-radio', options: ['numeric', 'alphanumeric'] },
  },
  render: (args) => ({
    props: args,
    template: `<tes-form-field label="Verification code" hint="We sent it to •••• 0142">
      <tes-pin-input [length]="length" [type]="type" [mask]="mask" [disabled]="disabled" />
    </tes-form-field>`,
    moduleMetadata: { imports: [TesFormField] },
  }),
  parameters: {
    docs: {
      description: {
        component:
          'A one-time code shown as one box per character. One real ' +
          '`<input autocomplete="one-time-code">` lies over the boxes, so paste, SMS autofill, ' +
          'undo and screen readers work as with any text field: one tab stop, one name. ' +
          '`completed` fires when the last box is filled.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<TesPinInput>;

export const Playground: Story = {};

export const Verification: Story = {
  render: () => ({
    props: {
      status: '',
      verify(this: { status: string }, code: string) {
        this.status = `Checking ${code}…`;
      },
    },
    template: `<tes-form-field label="Verification code" hint="We sent it to •••• 0142">
        <tes-pin-input (completed)="verify($event)" />
      </tes-form-field>
      <p role="status">{{ status }}</p>`,
    moduleMetadata: { imports: [TesFormField] },
  }),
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
  args: { length: 4, mask: true },
  render: (args) => ({
    props: args,
    template: `<tes-form-field label="Card PIN">
      <tes-pin-input [length]="length" [mask]="mask" value="12" />
    </tes-form-field>`,
    moduleMetadata: { imports: [TesFormField] },
  }),
};

export const WithError: Story = {
  render: () => ({
    template: `<tes-form-field label="Verification code" error="This code has expired. Ask for a new one.">
      <tes-pin-input value="482" />
    </tes-form-field>`,
    moduleMetadata: { imports: [TesFormField] },
  }),
};

export const Disabled: Story = {
  args: { disabled: true },
};
