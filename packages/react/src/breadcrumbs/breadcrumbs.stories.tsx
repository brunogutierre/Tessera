import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Breadcrumbs } from './breadcrumbs.js';

const meta = {
  title: 'Components/Breadcrumbs',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-breadcrumbs',
  component: Breadcrumbs,
  render: () => (
    <Breadcrumbs>
      <li>
        <a href="#home">Home</a>
      </li>
      <li>
        <a href="#billing">Billing</a>
      </li>
      <li>
        <a href="#invoices">Invoices</a>
      </li>
      <li aria-current="page">INV-2026-0184</li>
    </Breadcrumbs>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Path to the current page as `nav > ol`, named "Breadcrumb". Write the items as `<li>` with any links ' +
          'and mark the current page with `aria-current="page"`.',
      },
    },
  },
} satisfies Meta<typeof Breadcrumbs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(nav).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
    await expect(canvas.getAllByRole('link')).toHaveLength(3);
  },
};

export const RightToLeft: Story = { globals: { dir: 'rtl' } };
