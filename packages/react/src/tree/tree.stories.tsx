import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Tree } from './tree.js';
import type { TreeNode } from './tree.js';

const ORG: TreeNode[] = [
  {
    value: 'ops',
    label: 'Operations',
    icon: 'folder',
    expanded: true,
    children: [
      { value: 'ops-ap', label: 'Accounts payable', icon: 'file' },
      { value: 'ops-ar', label: 'Accounts receivable', icon: 'file' },
      {
        value: 'ops-treasury',
        label: 'Treasury',
        icon: 'folder',
        children: [
          { value: 'ops-fx', label: 'FX hedging', icon: 'file' },
          { value: 'ops-cash', label: 'Cash pooling', icon: 'file', disabled: true },
        ],
      },
    ],
  },
  {
    value: 'people',
    label: 'People',
    icon: 'folder',
    children: [
      { value: 'people-payroll', label: 'Payroll', icon: 'file' },
      { value: 'people-benefits', label: 'Benefits', icon: 'heart' },
    ],
  },
  { value: 'policies', label: 'Policies', icon: 'file' },
];

const meta = {
  title: 'Components/Tree',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-tree',
  component: Tree,
  args: { label: 'Cost centers', nodes: ORG, multiple: false, defaultValue: ['ops-ar'] },
  render: (args) => (
    <div style={{ maxInlineSize: '22rem' }}>
      <Tree {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'A hierarchical list built from `TreeNode` data. Up and Down move, Right expands or enters, ' +
          'Left collapses or goes to the parent (flipped in RTL), Home, End and typeahead; Enter or ' +
          'Space selects. Selected rows show a start bar plus a tinted background.',
      },
    },
  },
} satisfies Meta<typeof Tree>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const item = (name: string) => canvas.getByRole('treeitem', { name });
    await expect(item('Accounts receivable')).toHaveAttribute('tabindex', '0');
    await expect(item('Operations')).toHaveAttribute('aria-level', '1');
    await expect(item('Accounts payable')).toHaveAttribute('aria-level', '2');
    await expect(item('Accounts payable')).toHaveAttribute('aria-setsize', '3');

    await userEvent.click(item('People'));
    await expect(item('People')).toHaveAttribute('aria-selected', 'true');
    await expect(item('People')).toHaveAttribute('aria-expanded', 'true');

    const into = document.dir === 'rtl' ? '{ArrowLeft}' : '{ArrowRight}';
    const out = document.dir === 'rtl' ? '{ArrowRight}' : '{ArrowLeft}';
    await userEvent.keyboard(into);
    await expect(item('Payroll')).toHaveFocus();
    await userEvent.keyboard(out);
    await expect(item('People')).toHaveFocus();
    await userEvent.keyboard(out);
    await expect(item('People')).toHaveAttribute('aria-expanded', 'false');

    await userEvent.keyboard('{Home}');
    await expect(item('Operations')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await expect(item('Treasury')).toHaveFocus();
    await userEvent.keyboard(`${into}${into}{ArrowDown}`);
    // Cash pooling is disabled and skipped.
    await expect(item('People')).toHaveFocus();

    await userEvent.keyboard('{Home}{Enter}');
    await expect(item('Operations')).toHaveAttribute('aria-selected', 'true');
    await expect(item('People')).toHaveAttribute('aria-selected', 'false');
  },
};

export const Multiple: Story = {
  args: { multiple: true },
  play: async ({ canvas, userEvent }) => {
    const item = (name: string) => canvas.getByRole('treeitem', { name });
    item('Accounts receivable').focus();
    await userEvent.keyboard('{ArrowUp} ');
    await expect(item('Accounts payable')).toHaveAttribute('aria-selected', 'true');
    await expect(item('Accounts receivable')).toHaveAttribute('aria-selected', 'true');
  },
};

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
