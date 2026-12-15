import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { storybookAngularVitest } from '@storybook/angular-vite/vitest';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const theme = process.env['TES_THEME'] ?? 'enterprise';
const mode = process.env['TES_MODE'] ?? 'light';
const dir = process.env['TES_DIR'] === 'rtl' ? 'rtl' : 'ltr';
const forcedColors = process.env['TES_FORCED_COLORS'] === 'active' ? 'active' : 'none';
const variant = dir === 'rtl' ? '-rtl' : forcedColors === 'active' ? '-forced' : '';

/**
 * Runs every story as a browser test: it must render, its play function must pass and axe must
 * report no WCAG violations. `scripts/test-stories.mjs` runs it once per theme and mode
 * (TES_THEME, TES_MODE), plus a right-to-left run (TES_DIR) and a forced-colors run
 * (TES_FORCED_COLORS); `__TES_GLOBALS__` passes them to preview.ts.
 *
 * Kept out of `vitest.config.*` on purpose so `ng test` never loads it.
 */
export default defineConfig({
  plugins: [
    storybookAngularVitest({ zoneless: true, tsConfig: '.storybook/tsconfig.json' }),
    storybookTest({ configDir: path.join(dirname, '.storybook') }),
  ],
  define: {
    __TES_GLOBALS__: JSON.stringify({ theme, mode, dir, forcedColors: forcedColors === 'active' }),
  },
  // Pre-bundle every entry point stories import, so Vite never discovers one mid-run and reloads.
  optimizeDeps: {
    include: [
      '@angular/forms',
      '@angular/forms/signals',
      '@angular/cdk/a11y',
      '@angular/cdk/bidi',
      '@angular/cdk/overlay',
      '@angular/cdk/portal',
      '@angular/cdk/dialog',
      '@angular/aria/menu',
      '@angular/aria/listbox',
      '@angular/aria/combobox',
      '@angular/aria/tabs',
      '@angular/aria/accordion',
      '@angular/aria/toolbar',
      '@angular/aria/tree',
      'storybook/test',
    ],
  },
  test: {
    name: `${theme}-${mode}${variant}`,
    // One story file at a time: parallel iframes crash Chromium on machines short of memory.
    fileParallelism: false,
    browser: {
      enabled: true,
      headless: true,
      // Reduced motion: axe never measures colors halfway through a transition or an enter animation.
      // Forced colors emulates Windows High Contrast, where the system palette replaces the tokens.
      provider: playwright({ contextOptions: { reducedMotion: 'reduce', forcedColors } }),
      instances: [{ browser: 'chromium' }],
    },
  },
});
