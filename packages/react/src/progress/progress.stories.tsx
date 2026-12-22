import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Progress } from './progress.js';

const meta = {
  title: 'Components/Progress',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-progress',
  component: Progress,
  argTypes: {
    tone: { control: 'inline-radio', options: ['primary', 'success', 'warning', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    value: { control: { type: 'range', min: 0, max: 100 } },
  },
  args: {
    label: 'Uploading statements',
    value: 64,
    max: 100,
    tone: 'primary',
    size: 'md',
    showValue: true,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Progress bar with `role="progressbar"`, value range and a localized percentage. Without a value it is ' +
          'indeterminate (a sliding bar, or a pulse with reduced motion).',
      },
    },
  },
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Uploading statements' });
    await expect(bar).toHaveAttribute('aria-valuenow', '64');
    // The percentage follows the TesseraProvider locale: the right-to-left run uses ar-EG digits.
    const shown = bar.querySelector('[data-tes-part="value"]')?.textContent;
    await expect(bar).toHaveAttribute('aria-valuetext', shown);
    if (document.dir !== 'rtl') await expect(bar).toHaveAttribute('aria-valuetext', '64%');
  },
};

export const Indeterminate: Story = { args: { value: undefined, label: 'Preparing report' } };

export const Tones: Story = {
  render: () => (
    <div className="sb-stack" style={{ maxInlineSize: '28rem' }}>
      <Progress label="Storage used" value={42} showValue />
      <Progress label="Goal reached" tone="success" value={100} showValue />
      <Progress label="Budget used" tone="warning" value={86} showValue />
      <Progress label="Quota used" tone="danger" value={97} showValue size="sm" />
    </div>
  ),
};
