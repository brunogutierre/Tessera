import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { Button } from '../button/button.js';
import { Stepper } from './stepper.js';
import type { Step } from './stepper.js';

const BOOKING: Step[] = [
  { label: 'Reason' },
  { label: 'Clinician' },
  { label: 'Date and time' },
  { label: 'Confirm' },
];

const meta = {
  title: 'Components/Stepper',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-stepper',
  component: Stepper,
  args: { label: 'Booking', steps: BOOKING, current: 2, orientation: 'horizontal' },
  argTypes: {
    current: { control: { type: 'number', min: 0, max: 3 } },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Where the user is in a multi-step flow. The app owns the flow; the stepper shows the ' +
          'steps. The current step has `aria-current="step"`; completed and invalid steps say so ' +
          'in visually hidden text. With `onStepSelect`, earlier steps are buttons. Narrow ' +
          'containers stack the steps vertically.',
      },
    },
  },
} satisfies Meta<typeof Stepper>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function Booking() {
  const [step, setStep] = useState(0);
  return (
    <>
      <Stepper label="Booking" steps={BOOKING} current={step} onStepSelect={setStep} />
      <p className="sb-row">
        <Button disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        <Button variant="primary" disabled={step === 3} onClick={() => setStep(step + 1)}>
          Next
        </Button>
      </p>
    </>
  );
}

export const BookingFlow: Story = {
  render: () => <Booking />,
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
    onStepSelect: () => undefined,
  },
};

export const Vertical: Story = {
  args: { orientation: 'vertical', current: 1 },
};

/** In a container narrower than 32rem, horizontal steps stack on their own. */
export const NarrowContainer: Story = {
  render: (args) => (
    <div style={{ maxInlineSize: '20rem' }}>
      <Stepper {...args} />
    </div>
  ),
};
