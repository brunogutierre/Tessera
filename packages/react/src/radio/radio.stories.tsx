import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Choice } from '../choice/choice.js';
import { Fieldset } from '../fieldset/fieldset.js';
import { Radio } from './radio.js';

const meta = {
  title: 'Components/Radio',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-radio',
  component: Fieldset,
  subcomponents: { Radio, Choice },
  argTypes: { orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] } },
  args: {
    legend: 'Appointment type',
    hint: 'Video visits need a camera and a quiet room.',
    error: '',
    orientation: 'vertical',
  },
  render: (args) => (
    <Fieldset {...args}>
      <Choice>
        <Radio name="visit" value="clinic" defaultChecked /> In the clinic
      </Choice>
      <Choice>
        <Radio name="visit" value="video" /> Video visit
      </Choice>
      <Choice>
        <Radio name="visit" value="phone" /> Phone call
      </Choice>
      <Choice>
        <Radio name="visit" value="home" disabled /> Home visit (unavailable)
      </Choice>
    </Fieldset>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Native radios grouped by `name` in a `Fieldset`, which renders the legend, hint and error ' +
          'and describes the group with them. Arrow keys and the single tab stop come from the browser.',
      },
    },
  },
} satisfies Meta<typeof Fieldset>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole('group', { name: 'Appointment type' });
    await expect(group).toHaveAccessibleDescription('Video visits need a camera and a quiet room.');
    canvas.getByRole('radio', { name: 'In the clinic' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Video visit' })).toBeChecked();
  },
};

export const Horizontal: Story = { args: { orientation: 'horizontal', hint: '' } };

export const WithError: Story = { args: { error: 'Choose how you want to meet the doctor' } };

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
