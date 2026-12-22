import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Avatar } from './avatar.js';

/** An inline SVG portrait placeholder, so stories need no network. */
const PICTURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#94a3b8"/><circle cx="32" cy="26" r="12" fill="#e2e8f0"/><path d="M10 64c2-14 12-20 22-20s20 6 22 20z" fill="#e2e8f0"/></svg>`,
  );

const meta = {
  title: 'Components/Avatar',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-avatar',
  component: Avatar,
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  args: { name: 'Ana Souza', size: 'md', decorative: false },
  parameters: {
    docs: {
      description: {
        component:
          "A person's picture, or their initials when there is none or it fails to load. " +
          'The name is the accessible name, unless the avatar is decorative.',
      },
    },
  },
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithPicture: Story = { args: { src: PICTURE } };

export const BrokenPicture: Story = {
  args: { src: 'data:image/png;base64,broken', name: 'Carlos Lima' },
  play: async ({ canvasElement }) => {
    const avatar = within(canvasElement).getByRole('img', { name: 'Carlos Lima' });
    await expect(await within(avatar).findByText('CL')).toBeInTheDocument();
    await expect(avatar.querySelector('img')).toBeNull();
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="sb-row">
      <Avatar size="sm" name="Ana Souza" />
      <Avatar name="Bruno Gutierre" />
      <Avatar size="lg" name="Carla Dias" />
    </div>
  ),
};

export const WithName: Story = {
  render: () => (
    <div className="sb-row">
      <Avatar name="Dr. Helena Prado" decorative />
      <div>
        <strong>Dr. Helena Prado</strong>
        <br />
        Cardiology
      </div>
    </div>
  ),
};
