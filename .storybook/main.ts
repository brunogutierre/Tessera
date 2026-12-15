import type { StorybookConfig } from '@storybook/angular-vite';
import { Features } from 'lightningcss';
import remarkGfm from 'remark-gfm';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  stories: [
    '../projects/brunogutierre/tessera/src/**/*.mdx',
    '../projects/brunogutierre/tessera/src/**/*.stories.ts',
  ],
  // Logo and favicon for the Storybook UI (manager.ts, manager-head.html).
  staticDirs: [{ from: '../assets/brand', to: '/brand' }],
  addons: [
    {
      name: '@storybook/addon-docs',
      // MDX supports GitHub-flavored Markdown (tables, task lists) only through remark-gfm.
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    '@storybook/addon-a11y',
    '@storybook/addon-vitest',
  ],
  framework: {
    name: '@storybook/angular-vite',
    options: { tsconfig: '.storybook/tsconfig.json' },
  },
  core: { disableTelemetry: true },
  // Vite's default CSS targets include browsers without :dir(), so Lightning CSS rewrites
  // :dir(rtl) as a list of :lang() values, which ignores the dir attribute. Keep :dir() as written.
  viteFinal: (config) =>
    mergeConfig(config, { css: { lightningcss: { exclude: Features.DirSelector } } }),
};

export default config;
