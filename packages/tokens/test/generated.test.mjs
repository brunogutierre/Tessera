// The generated CSS must declare the same tokens, with the same values in both modes, as the
// hand-written CSS Tessera ships today. The next step replaces that CSS with this output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { cssFor, declarations, readStyles, unquote } from './helpers.mjs';

const dist = (path) => readFile(new URL(`../dist/css/${path}`, import.meta.url), 'utf8');

test('primitives.css declares the same primitives', async () => {
  const generated = await dist('primitives.css');
  const written = await readStyles('tokens/primitives.css');
  assert.deepEqual(declarations(generated), declarations(written));
});

for (const theme of ['enterprise', 'fintech', 'care']) {
  test(`themes/${theme}.css gives the same values in light and dark`, async () => {
    const generated = declarations(await dist(`themes/${theme}.css`));
    const written = declarations(await readStyles(`themes/${theme}.css`));
    // Chart colors are new in the tokens package; Tessera's CSS gets them with the switch-over.
    const existing = [...generated.keys()].filter((name) => !name.startsWith('color-dataviz'));
    assert.deepEqual(existing.sort(), [...written.keys()].sort());
    for (const mode of ['light', 'dark']) {
      for (const [name, value] of written) {
        assert.equal(
          unquote(cssFor(generated.get(name), mode)),
          unquote(cssFor(value, mode)),
          `--tes-${name} (${mode})`,
        );
      }
    }
  });
}

test('the default theme also matches :root', async () => {
  assert.match(
    await dist('themes/enterprise.css'),
    /:where\(:root\),\s*\[data-tes-theme='enterprise'\]/,
  );
});
