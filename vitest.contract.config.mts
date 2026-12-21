import { fileURLToPath } from 'node:url';
import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vitest/config';

/**
 * Cross-framework contract test: the Angular and React components server-render the same
 * markup (tags, classes, data and ARIA attributes) for the same inputs, so one stylesheet in
 * `@brunogutierre/tessera-styles` fits both. React is tested from its built `dist`, as published.
 * Kept out of `vitest.config.*` on purpose so `ng test` never loads it.
 */
export default defineConfig({
  plugins: [angular({ tsconfig: 'contract/tsconfig.json' })],
  resolve: {
    alias: {
      '@brunogutierre/tessera': fileURLToPath(
        new URL('projects/brunogutierre/tessera/src/public-api.ts', import.meta.url),
      ),
    },
  },
  test: {
    name: 'contract',
    environment: 'node',
    globals: true,
    include: ['contract/**/*.spec.ts'],
  },
});
