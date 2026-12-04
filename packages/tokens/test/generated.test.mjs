// Tessera ships this package's CSS unchanged: `npm run tokens:sync` copies it into the
// component library's styles, and these tests fail when the committed copy is out of date.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { readStyles } from './helpers.mjs';

const dist = (path) => readFile(new URL(`../dist/css/${path}`, import.meta.url), 'utf8');

const SHIPPED = {
  'primitives.css': 'tokens/primitives.css',
  'modes.css': 'themes/modes.css',
  'themes/enterprise.css': 'themes/enterprise.css',
  'themes/fintech.css': 'themes/fintech.css',
  'themes/care.css': 'themes/care.css',
};

for (const [from, to] of Object.entries(SHIPPED)) {
  test(`Tessera's ${to} is the generated ${from}`, async () => {
    assert.equal(await readStyles(to), await dist(from), 'run npm run tokens:sync');
  });
}

test('the default theme also matches :root', async () => {
  assert.match(
    await dist('themes/enterprise.css'),
    /:where\(:root\),\s*\[data-tes-theme='enterprise'\]/,
  );
});
