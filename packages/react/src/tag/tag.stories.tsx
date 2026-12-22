import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { Tag } from './tag.js';

const meta = {
  title: 'Components/Tag',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-tag',
  component: Tag,
  args: { disabled: false, children: 'Invoices' },
  parameters: {
    docs: {
      description: {
        component:
          'Keyword or filter chip. With `onRemove` it shows a remove button, named from the tag ' +
          'text ("Remove Invoices") through the `remove` label.',
      },
    },
  },
} satisfies Meta<typeof Tag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function Filters() {
  const [filters, setFilters] = useState(['Status: Overdue', 'Region: EMEA', 'Amount > 10,000']);
  return (
    <div className="sb-row">
      {filters.map((filter) => (
        <Tag key={filter} onRemove={() => setFilters(filters.filter((f) => f !== filter))}>
          {filter}
        </Tag>
      ))}
    </div>
  );
}

export const RemovableFilters: Story = {
  render: () => <Filters />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Region: EMEA' }));
    await expect(canvas.queryByText('Region: EMEA')).toBeNull();
    await expect(canvas.getAllByRole('button')).toHaveLength(2);
  },
};

export const Disabled: Story = {
  args: { disabled: true, onRemove: () => undefined },
};
