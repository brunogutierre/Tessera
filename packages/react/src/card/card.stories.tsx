import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '../badge/badge.js';
import { Button } from '../button/button.js';
import { Card } from './card.js';

const meta = {
  title: 'Components/Card',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-card',
  component: Card,
  argTypes: { variant: { control: 'inline-radio', options: ['outlined', 'elevated', 'filled'] } },
  args: { variant: 'outlined' },
  render: (args) => (
    <Card
      {...args}
      style={{ maxInlineSize: '22rem' }}
      header={<h3 style={{ margin: 0, fontSize: 'inherit' }}>Invoice INV-2026-0184</h3>}
      footer={
        <>
          <Badge tone="warning">Pending</Badge>
          <span style={{ flex: 1 }} />
          <Button variant="ghost" size="sm">
            View
          </Button>
          <Button variant="primary" size="sm">
            Approve
          </Button>
        </>
      }
    >
      <p style={{ margin: 0 }}>Acme Corp · due 30 Nov 2026</p>
      <p
        style={{
          margin: 0,
          fontSize: 'var(--tes-text-2xl)',
          fontWeight: 'var(--tes-weight-semibold)',
        }}
      >
        $12,480.00
      </p>
    </Card>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Groups related content, with optional `header` and `footer` (a wrapping row of actions); ' +
          'empty regions collapse. `as="section"` or `as="article"` for semantics.',
      },
    },
  },
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="sb-grid">
      <Card variant="outlined">
        <strong>Outlined</strong>
        <p>Default. Border on surface.</p>
      </Card>
      <Card variant="elevated">
        <strong>Elevated</strong>
        <p>Raised surface with shadow.</p>
      </Card>
      <Card variant="filled">
        <strong>Filled</strong>
        <p>Sunken surface, no border.</p>
      </Card>
    </div>
  ),
};
