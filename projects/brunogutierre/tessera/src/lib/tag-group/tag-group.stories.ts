import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { TesTagGroup } from './tag-group';
import type { TesTagItem } from './tag-group';

const CATEGORIES: TesTagItem[] = [
  { value: 'lab', label: 'Lab results' },
  { value: 'imaging', label: 'Imaging' },
  { value: 'vaccines', label: 'Vaccines' },
  { value: 'archived', label: 'Archived', disabled: true },
  { value: 'letters', label: 'Letters' },
];

const meta: Meta<TesTagGroup> = {
  title: 'Components/Tag group',
  component: TesTagGroup,
  args: { label: 'Categories', items: CATEGORIES, selectionMode: 'multiple', removable: false },
  argTypes: {
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
  },
  render: (args) => ({
    props: { ...args, selected: ['imaging'] },
    template: `<tes-tag-group [label]="label" [items]="items" [selectionMode]="selectionMode"
      [removable]="removable" [(selected)]="selected" />`,
  }),
  parameters: {
    docs: {
      description: {
        component:
          'A group of tags reached as one tab stop: a one-row ARIA grid. Arrow keys move between ' +
          'tags (flipped in right-to-left), Home and End jump, Space or Enter selects, Delete or ' +
          'Backspace removes. The group emits `removed`; the app takes the tag out of `items` and ' +
          'focus moves to the next one.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<TesTagGroup>;

export const Playground: Story = {};

export const RemovableFilters: Story = {
  render: () => ({
    props: {
      filters: [
        { value: 'overdue', label: 'Status: Overdue' },
        { value: 'emea', label: 'Region: EMEA' },
        { value: 'large', label: 'Amount > 10,000' },
      ] as TesTagItem[],
      drop(this: { filters: TesTagItem[] }, value: string) {
        this.filters = this.filters.filter((filter) => filter.value !== value);
      },
    },
    template: `<tes-tag-group label="Active filters" [items]="filters" removable
      (removed)="drop($event)" />`,
  }),
  play: async ({ canvas, userEvent }) => {
    const rows = () => canvas.getAllByRole('row');
    await userEvent.click(rows().at(1) ?? rows()[0]);
    await userEvent.keyboard('{Delete}');
    await expect(canvas.queryByText('Region: EMEA')).toBeNull();
    await expect(rows()[1]).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Status: Overdue' }));
    await expect(rows()).toHaveLength(1);
  },
};

export const SingleSelection: Story = {
  args: { selectionMode: 'single' },
  play: async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole('row');
    await userEvent.click(canvas.getByRole('row', { name: 'Lab results' }));
    await expect(rows[0]).toHaveAttribute('aria-selected', 'true');
    await expect(rows[1]).toHaveAttribute('aria-selected', 'false');
    // Down moves forward in both directions; Right would move back in right-to-left.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown} ');
    await expect(rows[4]).toHaveAttribute('aria-selected', 'true');
    await expect(rows[0]).toHaveAttribute('aria-selected', 'false');
  },
};

export const NotSelectable: Story = {
  args: { selectionMode: 'none' },
};

export const WithDescriptionAndError: Story = {
  render: () => ({
    props: { items: CATEGORIES.slice(0, 3) },
    template: `<tes-tag-group label="Share with" [items]="items" removable
      description="People who can read this record"
      error="Remove at least one person before sharing" />`,
  }),
};

export const Empty: Story = {
  args: { items: [] },
};
