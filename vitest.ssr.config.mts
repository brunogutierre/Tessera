import { fileURLToPath } from 'node:url';
import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vitest/config';

/**
 * Server-render smoke test: every component renders with `@angular/platform-server` in Node, with
 * no browser globals. Kept out of `vitest.config.*` on purpose so `ng test` never loads it.
 */
export default defineConfig({
  plugins: [angular({ tsconfig: 'ssr/tsconfig.json' })],
  resolve: {
    alias: {
      '@brunogutierre/tessera': fileURLToPath(
        new URL('projects/brunogutierre/tessera/src/public-api.ts', import.meta.url),
      ),
    },
  },
  test: {
    name: 'ssr',
    environment: 'node',
    // Vitest replaces CSS with empty strings by default; the test checks that styles are inlined.
    css: true,
    globals: true,
    include: ['ssr/**/*.spec.ts'],
  },
});
