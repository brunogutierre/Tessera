import type { StorybookConfig } from '@storybook/react-vite';
import react from '@vitejs/plugin-react';
import { Features } from 'lightningcss';
import { mergeConfig } from 'vite';

/** The React Storybook. It runs next to the Angular one, on port 6007. */
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.tsx'],
  staticDirs: [{ from: '../../../assets/brand', to: '/brand' }],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: { name: '@storybook/react-vite', options: {} },
  core: { disableTelemetry: true },
  // Keep :dir() as written (see the Angular .storybook/main.ts for why).
  viteFinal: (config) =>
    mergeConfig(config, {
      plugins: [react()],
      css: { lightningcss: { exclude: Features.DirSelector } },
    }),
};

export default config;
