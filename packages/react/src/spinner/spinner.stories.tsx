import type { Meta, StoryObj } from '@storybook/react-vite';
import { Spinner } from './spinner.js';

const meta = {
  title: 'Components/Spinner',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-spinner',
  component: Spinner,
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  args: { size: 'md', decorative: false },
  parameters: {
    docs: {
      description: {
        component:
          'Indeterminate progress. Named "Loading" by default (from the labels); decorative when ' +
          'nearby text already says what is happening.',
      },
    },
  },
} satisfies Meta<typeof Spinner>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="sb-row">
      <Spinner size="sm" label="Loading small" />
      <Spinner label="Loading medium" />
      <Spinner size="lg" label="Loading large" />
    </div>
  ),
};

export const InContext: Story = {
  render: () => (
    <p className="sb-row">
      <Spinner size="sm" decorative />
      Syncing 1,204 transactions…
    </p>
  ),
};
