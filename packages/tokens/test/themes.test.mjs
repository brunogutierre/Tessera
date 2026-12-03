// Until Tessera consumes generated tokens, every theme × mode resolution of the DTCG source must
// give the same values as the hand-written CSS, with var() and light-dark() resolved.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadResolver } from '../lib/resolve.mjs';
import { cssValue } from '../lib/css-value.mjs';
import { cssFor, declarations, readStyles, unquote } from './helpers.mjs';

const resolver = await loadResolver(
  fileURLToPath(new URL('../src/tessera.resolver.json', import.meta.url)),
);

for (const theme of resolver.modifiers.theme) {
  const css = declarations(await readStyles(`themes/${theme}.css`));
  for (const mode of resolver.modifiers.mode) {
    test(`${theme} ${mode} matches themes/${theme}.css`, async () => {
      const tokens = await resolver.resolve({ theme, mode });
      for (const [name, value] of css) {
        const token = tokens.get(name.replace('-', '.'));
        assert.ok(token, `--tes-${name} is in the DTCG source`);
        assert.equal(unquote(cssValue(token)), unquote(cssFor(value, mode)), `--tes-${name}`);
      }
    });
  }
}
