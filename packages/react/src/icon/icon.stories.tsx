import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { Icon } from './icon.js';
import { ICONS } from './icons.js';
import type { IconName } from './icons.js';

const NAMES = Object.keys(ICONS) as IconName[];

const meta = {
  title: 'Components/Icon',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-icon',
  component: Icon,
  argTypes: { name: { control: 'select', options: NAMES } },
  args: { name: 'circle-check' },
  parameters: {
    docs: {
      description: {
        component:
          'Inline SVG icons adapted from Lucide. Decorative unless given a `label`; sized by the font ' +
          'size or `--tes-icon-size`. Arrows and chevrons mirror in right-to-left layouts.',
      },
    },
  },
} satisfies Meta<typeof Icon>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Labelled: Story = { args: { name: 'triangle-alert', label: 'Warning' } };

export const Gallery: Story = {
  render: () => (
    <div className="sb-grid" style={{ '--tes-icon-size': '1.5rem' } as CSSProperties}>
      {NAMES.map((name) => (
        <div key={name} className="sb-row">
          <Icon name={name} />
          <code>{name}</code>
        </div>
      ))}
    </div>
  ),
};
