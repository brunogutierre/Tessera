import { defineConfig } from 'vitest/config';

/**
 * The ng-add schematic, run by the Angular DevKit's test runner against a fresh workspace in
 * memory. `npm run test:schematics` builds the schematic into tmp/schematics first, since the
 * runner loads it as the Angular CLI would.
 */
export default defineConfig({
  test: {
    name: 'schematics',
    environment: 'node',
    globals: true,
    include: ['projects/brunogutierre/tessera/schematics/**/*.spec.ts'],
    testTimeout: 30_000,
  },
});
