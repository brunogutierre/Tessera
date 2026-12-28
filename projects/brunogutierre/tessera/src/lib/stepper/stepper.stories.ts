import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { TesButton } from '../button/button';
import { TesStepper } from './stepper';
import type { TesStep } from './stepper';

const BOOKING: TesStep[] = [
  { label: 'Reason' },
  { label: 'Clinician' },
  { label: 'Date and time' },
  { label: 'Confirm' },
];

const meta: Meta<TesStepper> = {
  title: 'Components/Stepper',
  component: TesStepper,
  args: { steps: BOOKING, current: 2, navigable: false, orientation: 'horizontal' },
  argTypes: {
    current: { control: { type: 'number', min: 0, max: 3 } },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: (args) => ({
    props: args,
    template: `<tes-stepper label="Booking" [steps]="steps" [current]="current"
      [navigable]="navigable" [orientation]="orientation" />`,
  }),
  parameters: {
    docs: {
      description: {
        component:
          'Where the user is in a multi-step flow. The app owns the flow; the stepper shows the ' +
          'steps. The current step has `aria-current="step"`; completed and invalid steps say so ' +
          'in visually hidden text. With `navigable`, earlier steps are buttons that emit ' +
          '`stepSelected`. Narrow containers stack the steps vertically.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<TesStepper>;

export const Playground: Story = {};

export const BookingFlow: Story = {
  render: () => ({
    props: {
      steps: BOOKING,
      step: 0,
      go(this: { step: number }, step: number) {
        this.step = step;
      },
    },
    template: `
      <tes-stepper label="Booking" [steps]="steps" [current]="step" navigable
        (stepSelected)="go($event)" />
      <p class="sb-row">
        <button tes-button [disabled]="step === 0" (click)="go(step - 1)">Back</button>
        <button tes-button variant="primary" [disabled]="step === 3" (click)="go(step + 1)">
          Next
        </button>
      </p>`,
    moduleMetadata: { imports: [TesButton] },
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await expect(canvas.getByText('Date and time').closest('[aria-current]')).not.toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: /^Reason ?, completed$/ }));
    await expect(canvas.getByText('Reason').closest('[aria-current]')).not.toBeNull();
    await expect(canvas.queryByRole('button', { name: /completed/ })).toBeNull();
  },
};

export const WithErrors: Story = {
  args: {
    steps: [{ label: 'Reason' }, { label: 'Clinician', invalid: true }, ...BOOKING.slice(2)],
    current: 2,
    navigable: true,
  },
};

export const Vertical: Story = {
  args: { orientation: 'vertical', current: 1 },
};

/** In a container narrower than 32rem, horizontal steps stack on their own. */
export const NarrowContainer: Story = {
  render: (args) => ({
    props: args,
    template: `<div style="max-inline-size: 20rem">
      <tes-stepper label="Booking" [steps]="steps" [current]="current" />
    </div>`,
  }),
};
