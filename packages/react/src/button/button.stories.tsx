import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '../icon/icon.js';
import { Button } from './button.js';
import { ButtonLink } from './button-link.js';

const meta = {
  title: 'Components/Button',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-button',
  component: Button,
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'outline', 'ghost', 'danger'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  args: {
    variant: 'primary',
    size: 'md',
    loading: false,
    iconOnly: false,
    children: 'Save changes',
    onClick: fn(),
  },
  parameters: {
    docs: {
      description: {
        component:
          'A native `<button>`, so `type`, `disabled`, forms and ARIA keep working; ButtonLink is ' +
          'the `<a>` version. `loading` keeps the button focusable and blocks clicks.',
      },
    },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save changes' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Variants: Story = {
  render: () => (
    <div className="sb-row">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Delete</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="sb-row">
      <Button variant="primary" size="sm">
        Small
      </Button>
      <Button variant="primary">Medium</Button>
      <Button variant="primary" size="lg">
        Large
      </Button>
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div className="sb-row">
      <Button variant="primary">
        <Icon name="plus" />
        New invoice
      </Button>
      <Button variant="outline">
        <Icon name="download" />
        Export
      </Button>
      <Button variant="ghost">
        Next
        <Icon name="chevron-right" />
      </Button>
    </div>
  ),
};

export const IconOnly: Story = {
  render: () => (
    <div className="sb-row">
      <Button iconOnly size="sm" aria-label="Edit">
        <Icon name="pencil" />
      </Button>
      <Button iconOnly variant="outline" aria-label="Filter">
        <Icon name="filter" />
      </Button>
      <Button iconOnly variant="danger" size="lg" aria-label="Delete">
        <Icon name="trash-2" />
      </Button>
    </div>
  ),
};

export const Loading: Story = {
  args: { loading: true },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Save changes' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="sb-row">
      <Button variant="primary" disabled>
        Primary
      </Button>
      <Button variant="outline" disabled>
        Outline
      </Button>
    </div>
  ),
};

export const AsLink: Story = {
  render: () => (
    <ButtonLink variant="outline" href="#help">
      <Icon name="info" />
      Help center
    </ButtonLink>
  ),
};
