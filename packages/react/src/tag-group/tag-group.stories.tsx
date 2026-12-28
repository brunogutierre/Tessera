import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { TagGroup } from './tag-group.js';
import type { TagItem } from './tag-group.js';

const CATEGORIES: TagItem[] = [
  { value: 'lab', label: 'Lab results' },
  { value: 'imaging', label: 'Imaging' },
  { value: 'vaccines', label: 'Vaccines' },
  { value: 'archived', label: 'Archived', disabled: true },
  { value: 'letters', label: 'Letters' },
];

const meta = {
  title: 'Components/Tag group',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-tag-group',
  component: TagGroup,
  args: {
    label: 'Categories',
    items: CATEGORIES,
    selectionMode: 'multiple',
    defaultSelected: ['imaging'],
  },
  argTypes: {
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A group of tags reached as one tab stop: a one-row ARIA grid. Arrow keys move between ' +
          'tags (flipped in right-to-left), Home and End jump, Space or Enter selects, Delete or ' +
          'Backspace removes. `onRemove` gets the value; take the tag out of `items` and focus ' +
          'moves to the next one.',
      },
    },
  },
} satisfies Meta<typeof TagGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function Filters() {
  const [filters, setFilters] = useState<TagItem[]>([
    { value: 'overdue', label: 'Status: Overdue' },
    { value: 'emea', label: 'Region: EMEA' },
    { value: 'large', label: 'Amount > 10,000' },
  ]);
  return (
    <TagGroup
      label="Active filters"
      items={filters}
      onRemove={(value) => setFilters(filters.filter((filter) => filter.value !== value))}
    />
  );
}

export const RemovableFilters: Story = {
  render: () => <Filters />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('row', { name: 'Region: EMEA' }));
    await userEvent.keyboard('{Delete}');
    await expect(canvas.queryByText('Region: EMEA')).toBeNull();
    await expect(canvas.getByRole('row', { name: /Amount/ })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Status: Overdue' }));
    await expect(canvas.getAllByRole('row')).toHaveLength(1);
  },
};

export const SingleSelection: Story = {
  args: { selectionMode: 'single', defaultSelected: [] },
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole('row', { name: 'Lab results' });
    await userEvent.click(first);
    await expect(first).toHaveAttribute('aria-selected', 'true');
    // Down moves forward in both directions; Right would move back in right-to-left.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown} ');
    await expect(canvas.getByRole('row', { name: 'Letters' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(first).toHaveAttribute('aria-selected', 'false');
  },
};

export const NotSelectable: Story = {
  args: { selectionMode: 'none' },
};

export const WithDescriptionAndError: Story = {
  args: {
    label: 'Share with',
    items: CATEGORIES.slice(0, 3),
    selectionMode: 'none',
    description: 'People who can read this record',
    error: 'Remove at least one person before sharing',
    onRemove: () => undefined,
  },
};

export const Empty: Story = {
  args: { items: [] },
};
