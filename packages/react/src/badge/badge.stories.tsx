import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './badge.js';

const TONES = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;

const meta = {
  title: 'Components/Badge',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-badge',
  component: Badge,
  argTypes: {
    tone: { control: 'select', options: TONES },
    variant: { control: 'inline-radio', options: ['subtle', 'solid'] },
  },
  args: { tone: 'success', variant: 'subtle', children: 'Paid' },
  parameters: {
    docs: {
      description: {
        component:
          'Short status or count label. Six tones, subtle or solid. The text always states the status, ' +
          'so meaning never depends on color alone.',
      },
    },
  },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="sb-stack">
      <div className="sb-row">
        {TONES.map((tone) => (
          <Badge key={tone} tone={tone}>
            {tone}
          </Badge>
        ))}
      </div>
      <div className="sb-row">
        {TONES.map((tone) => (
          <Badge key={tone} tone={tone} variant="solid">
            {tone}
          </Badge>
        ))}
      </div>
    </div>
  ),
};

export const Count: Story = {
  render: () => (
    <p className="sb-row">
      Unread messages{' '}
      <Badge tone="primary" variant="solid">
        12
      </Badge>
    </p>
  ),
};
