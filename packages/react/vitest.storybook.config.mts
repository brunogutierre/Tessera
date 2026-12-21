import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const theme = process.env['TES_THEME'] ?? 'enterprise';
const mode = process.env['TES_MODE'] ?? 'light';
const dir = process.env['TES_DIR'] === 'rtl' ? 'rtl' : 'ltr';
const forcedColors = process.env['TES_FORCED_COLORS'] === 'active' ? 'active' : 'none';
const variant = dir === 'rtl' ? '-rtl' : forcedColors === 'active' ? '-forced' : '';

/**
 * Runs every React story as a browser test, exactly like the Angular stories: it must render,
 * its play function must pass and axe must report no WCAG violations, once per theme, mode,
 * direction and forced-colors setting (see scripts/test-stories.mjs --project react).
 */
export default defineConfig({
  plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
  define: {
    __TES_GLOBALS__: JSON.stringify({ theme, mode, dir, forcedColors: forcedColors === 'active' }),
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'storybook/test'],
  },
  test: {
    name: `react-${theme}-${mode}${variant}`,
    fileParallelism: false,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({ contextOptions: { reducedMotion: 'reduce', forcedColors } }),
      instances: [{ browser: 'chromium' }],
    },
  },
});
