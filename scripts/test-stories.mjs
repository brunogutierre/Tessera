// Runs the story tests once per theme and mode, one after the other: six parallel Vite servers
// and browsers need more memory than a laptop or a CI runner comfortably has.
// Usage: node scripts/test-stories.mjs [theme-mode[-rtl|-forced] ...] [-- vitest args]
import { spawnSync } from 'node:child_process';

// Plus one right-to-left run and one forced-colors run (Windows High Contrast), on Enterprise.
const ALL = [
  ...['enterprise', 'fintech', 'care'].flatMap((t) => [`${t}-light`, `${t}-dark`]),
  'enterprise-light-rtl',
  'enterprise-light-forced',
];
const separator = process.argv.indexOf('--');
const selected = process.argv.slice(2, separator === -1 ? undefined : separator);
const vitestArgs = separator === -1 ? [] : process.argv.slice(separator + 1);
const combos = selected.length > 0 ? selected : ALL;

const failed = combos.filter((combo) => {
  const match = /^([a-z]+)-(light|dark)(?:-(rtl|forced))?$/.exec(combo);
  if (!match) {
    console.error(`✖ Unknown combo "${combo}": expected <theme>-<light|dark>[-rtl|-forced]`);
    return true;
  }
  const [, theme, mode, variant] = match;
  console.log(`\n▶ Stories: ${combo}`);
  const result = spawnSync(
    'node_modules/.bin/vitest',
    ['run', '--config', 'vitest.storybook.config.mts', ...vitestArgs],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        TES_THEME: theme,
        TES_MODE: mode,
        TES_DIR: variant === 'rtl' ? 'rtl' : 'ltr',
        TES_FORCED_COLORS: variant === 'forced' ? 'active' : 'none',
      },
    },
  );
  return result.status !== 0;
});

if (failed.length > 0) {
  console.error(`\n✖ Story tests failed for: ${failed.join(', ')}`);
  process.exit(1);
}
console.log(`\n✔ Story tests passed for: ${combos.join(', ')}`);
