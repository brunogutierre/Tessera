import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from '../card/card.js';
import { Stat } from './stat.js';

const meta = {
  title: 'Components/Stat',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-stat',
  component: Stat,
  argTypes: {
    positive: { control: 'inline-radio', options: ['up', 'down'] },
    delta: { control: { type: 'number', step: 0.01 } },
  },
  args: {
    label: 'Revenue',
    value: '$1.24M',
    delta: 0.125,
    deltaLabel: 'vs last month',
    positive: 'up',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Key figure with an optional change. `delta` is a ratio formatted for the locale; `positive` says ' +
          'which direction is good (it picks the color), and the direction is also spoken ("increase").',
      },
    },
  },
} satisfies Meta<typeof Stat>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Dashboard: Story = {
  render: () => (
    <div className="sb-grid">
      <Card>
        <Stat label="Revenue" value="$1.24M" delta={0.125} deltaLabel="vs last month" />
      </Card>
      <Card>
        <Stat
          label="Operating costs"
          value="$412K"
          delta={0.031}
          positive="down"
          deltaLabel="vs last month"
        />
      </Card>
      <Card>
        <Stat
          label="Churn"
          value="2.1%"
          delta={-0.004}
          positive="down"
          deltaLabel="vs last month"
        />
      </Card>
      <Card>
        <Stat label="Active accounts" value="18,204" delta={0} deltaLabel="vs last month" />
      </Card>
    </div>
  ),
};
