import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { Slider } from './slider.js';

function Sliders() {
  const [risk, setRisk] = useState(6);
  return (
    <div className="sb-stack" style={{ maxInlineSize: '24rem' }}>
      <label htmlFor="risk">Risk tolerance: {risk} of 10</label>
      <Slider
        id="risk"
        min={0}
        max={10}
        value={risk}
        onChange={(e) => setRisk(e.target.valueAsNumber)}
      />
      <label htmlFor="volume">Disabled</label>
      <Slider id="volume" defaultValue={30} disabled />
    </div>
  );
}

const meta = {
  title: 'Components/Slider',
  // Unique across the composed Storybooks: the Angular story of the same title has the plain id.
  id: 'react-components-slider',
  component: Slider,
  render: () => <Sliders />,
  parameters: {
    docs: {
      description: {
        component:
          'Native range input. The filled track follows the value, including values set from code. ' +
          'Value, `min`, `max`, `step` and the keyboard stay native.',
      },
    },
  },
} satisfies Meta<typeof Slider>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const slider = canvas.getByRole<HTMLInputElement>('slider', { name: /Risk tolerance/ });
    await expect(slider.style.getPropertyValue('--_fill')).toBe('60%');
    await expect(
      canvas
        .getByRole<HTMLInputElement>('slider', { name: 'Disabled' })
        .style.getPropertyValue('--_fill'),
    ).toBe('30%');
    // Simulated keyboard events do not move a native range: set the value as the browser would.
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    setValue.call(slider, '7');
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    await expect(await canvas.findByText('Risk tolerance: 7 of 10')).toBeVisible();
    await expect(slider.style.getPropertyValue('--_fill')).toBe('70%');
  },
};
