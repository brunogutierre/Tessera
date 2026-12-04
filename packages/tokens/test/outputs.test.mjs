// The Tailwind theme compiles with Tailwind CSS v4 into utilities that read Tessera variables,
// and the design-tool files hold every semantic token of each theme and mode.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from 'tailwindcss';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const TAILWIND = dirname(fileURLToPath(import.meta.resolve('tailwindcss/package.json')));

async function load(id, base) {
  const path = id === 'tailwindcss' ? resolve(TAILWIND, 'index.css') : resolve(base, id);
  return { path, base: dirname(path), content: await readFile(path, 'utf8') };
}

test('the Tailwind v4 theme compiles into utilities that read Tessera tokens', async () => {
  const input = `@import 'tailwindcss'; @import './tailwind/theme.css';`;
  const compiler = await compile(input, { base: DIST, loadStylesheet: load });
  const css = compiler.build([
    'bg-primary',
    'text-text-muted',
    'rounded-md',
    'shadow-md',
    'font-sans',
    'p-tes-4',
    'h-control-md',
    'ease-standard',
  ]);
  for (const expected of [
    'background-color: var(--tes-color-primary)',
    'color: var(--tes-color-text-muted)',
    'border-radius: var(--tes-radius-md)',
    'var(--tes-shadow-md)',
    'font-family: var(--tes-font-sans)',
    'padding: var(--tes-space-4)',
    'height: var(--tes-control-height-md)',
    'var(--tes-easing-standard)',
  ]) {
    assert.ok(css.includes(expected), expected);
  }
  // Tailwind's own numeric spacing is untouched.
  assert.ok(compiler.build(['p-4']).includes('calc(var(--spacing) * 4)'));
});

for (const theme of ['enterprise', 'fintech', 'care']) {
  for (const mode of ['light', 'dark']) {
    test(`figma/${theme}.${mode}.tokens.json holds every semantic token`, async () => {
      const file = JSON.parse(await readFile(`${DIST}figma/${theme}.${mode}.tokens.json`, 'utf8'));
      const count = Object.values(file).reduce((n, group) => n + Object.keys(group).length, 0);
      assert.equal(count, 96); // 97 semantic tokens, minus untyped font-variant-numeric
      assert.equal(file.color.primary.$value.colorSpace, 'oklch');
      assert.match(file.shadow.md.$value, /^0 \d+px/);
    });
  }
}
