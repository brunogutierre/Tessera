import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { TesDocsThemeBuilder } from './theme-builder';

/**
 * Make Tessera yours: pick a brand hue, chroma, contrast, corner radius and density on top of a
 * built-in theme. The previews are real Tessera components in light and dark mode, every contrast
 * pair the token tests check is measured live, and the result exports as CSS or DTCG tokens.
 */
const meta: Meta<TesDocsThemeBuilder> = {
  title: 'Tools/Theme builder',
  component: TesDocsThemeBuilder,
  tags: ['!autodocs'],
  parameters: { layout: 'padded', controls: { disable: true } },
};
export default meta;
type Story = StoryObj<TesDocsThemeBuilder>;

export const ThemeBuilder: Story = {
  name: 'Theme builder',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Round' }));
    await expect(canvas.getByRole('tab', { name: 'CSS' })).toHaveAttribute('aria-selected', 'true');
    await waitFor(() => expect(canvas.getByText(/--tes-radius-md: 0\.875rem/)).toBeInTheDocument());
    await expect(canvas.getByRole('heading', { name: 'Contrast' })).toBeVisible();
  },
};
