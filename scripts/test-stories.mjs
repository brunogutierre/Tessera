// Runs the story tests once per theme and mode, one after the other: six parallel Vite servers
// and browsers need more memory than a laptop or a CI runner comfortably has.
// Usage: node scripts/test-stories.mjs [--project angular|react] [theme-mode[-rtl|-forced] ...]
//        [-- vitest args]
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

// Plus one right-to-left run and one forced-colors run (Windows High Contrast), on Enterprise.
const ALL = [
  ...['enterprise', 'fintech', 'care'].flatMap((t) => [`${t}-light`, `${t}-dark`]),
  'enterprise-light-rtl',
  'enterprise-light-forced',
];
// Each Storybook has its own story test config: the Angular one at the root, React's in its package.
const PROJECTS = {
  angular: { cwd: '.', config: 'vitest.storybook.config.mts' },
  react: { cwd: 'packages/react', config: 'vitest.storybook.config.mts' },
};
const separator = process.argv.indexOf('--');
const args = process.argv.slice(2, separator === -1 ? undefined : separator);
const projectFlag = args.indexOf('--project');
const projectName = projectFlag === -1 ? 'angular' : args.splice(projectFlag, 2)[1];
const project = PROJECTS[projectName];
if (!project) {
  console.error(
    `✖ Unknown project "${projectName}": expected ${Object.keys(PROJECTS).join(' or ')}`,
  );
  process.exit(1);
}
const selected = args;
const vitestArgs = separator === -1 ? [] : process.argv.slice(separator + 1);
const combos = selected.length > 0 ? selected : ALL;

const failed = combos.filter((combo) => {
  const match = /^([a-z]+)-(light|dark)(?:-(rtl|forced))?$/.exec(combo);
  if (!match) {
    console.error(`✖ Unknown combo "${combo}": expected <theme>-<light|dark>[-rtl|-forced]`);
    return true;
  }
  const [, theme, mode, variant] = match;
  console.log(`\n▶ ${projectName} stories: ${combo}`);
  const result = spawnSync(
    resolve('node_modules/.bin/vitest'),
    ['run', '--config', project.config, ...vitestArgs],
    {
      cwd: project.cwd,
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
  console.error(`\n✖ ${projectName} story tests failed for: ${failed.join(', ')}`);
  process.exit(1);
}
console.log(`\n✔ ${projectName} story tests passed for: ${combos.join(', ')}`);
