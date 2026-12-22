import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from '../card/card.js';
import { Skeleton } from './skeleton.js';

const meta = {
  title: 'Components/Skeleton',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-skeleton',
  component: Skeleton,
  argTypes: { shape: { control: 'inline-radio', options: ['text', 'rect', 'circle'] } },
  args: { shape: 'text', lines: 3 },
  parameters: {
    docs: {
      description: {
        component:
          'Placeholder shapes for content that is loading. Hidden from assistive technology: mark ' +
          'the region with `aria-busy` instead. The shimmer stops under reduced motion.',
      },
    },
  },
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const CardPlaceholder: Story = {
  render: () => (
    <Card
      as="section"
      style={{ maxInlineSize: '22rem' }}
      aria-busy="true"
      aria-label="Loading patient"
    >
      <div className="sb-row" style={{ flexWrap: 'nowrap' }}>
        <Skeleton shape="circle" width="3rem" />
        <Skeleton lines={2} />
      </div>
      <Skeleton shape="rect" height="7rem" style={{ marginBlockStart: 'var(--tes-space-4)' }} />
    </Card>
  ),
};
