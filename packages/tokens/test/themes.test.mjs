// Until Tessera consumes generated tokens, every theme × mode resolution of the DTCG source must
// give the same values as the hand-written CSS, with var() and light-dark() resolved.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { loadResolver } from '../lib/resolve.mjs';
import { cssValue } from '../lib/css-value.mjs';

const STYLES = '../../../projects/brunogutierre/tessera/styles/';
const read = (path) => readFile(new URL(STYLES + path, import.meta.url), 'utf8');
const declarations = (css) =>
  new Map(
    [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/--tes-([a-z0-9-]+):\s*([^;]+);/g)].map(
      (m) => [m[1], m[2].replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim()],
    ),
  );

const primitives = declarations((await read('tokens/primitives.css')).split('@media')[0]);

/** Picks one side of light-dark(), then inlines primitives and color-mix with transparent. */
function cssFor(value, mode) {
  let v = value.replace(/light-dark\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/g, (_, inner) => {
    let depth = 0;
    for (let i = 0; i < inner.length; i++) {
      depth += inner[i] === '(' ? 1 : inner[i] === ')' ? -1 : 0;
      if (inner[i] === ',' && depth === 0) {
        return (mode === 'light' ? inner.slice(0, i) : inner.slice(i + 1)).trim();
      }
    }
    throw new Error(value);
  });
  v = v.replace(
    /color-mix\(in oklch, var\(--tes-([a-z0-9-]+)\) (\d+)%, transparent\)/g,
    (_, name, p) => primitives.get(name).replace(')', ` / ${String(Number(p) / 100)})`),
  );
  return v.replace(/var\(--tes-([a-z0-9-]+)\)/g, (_, name) => primitives.get(name));
}

const resolver = await loadResolver(
  fileURLToPath(new URL('../src/tessera.resolver.json', import.meta.url)),
);

for (const theme of resolver.modifiers.theme) {
  const css = declarations(await read(`themes/${theme}.css`));
  for (const mode of resolver.modifiers.mode) {
    test(`${theme} ${mode} matches themes/${theme}.css`, async () => {
      const tokens = await resolver.resolve({ theme, mode });
      for (const [name, value] of css) {
        const token = tokens.get(name.replace('-', '.'));
        assert.ok(token, `--tes-${name} is in the DTCG source`);
        // Quotes around one-word font names are optional in CSS.
        const unquote = (v) => v.replace(/'([\w-]+)'/g, '$1');
        assert.equal(unquote(cssValue(token)), unquote(cssFor(value, mode)), `--tes-${name}`);
      }
    });
  }
}
