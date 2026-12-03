// Until Tessera consumes generated tokens, the DTCG primitives must match the hand-written CSS.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = async (path) => readFile(new URL(path, import.meta.url), 'utf8');
const css = (
  await read('../../../projects/brunogutierre/tessera/styles/tokens/primitives.css')
).split('@media')[0];
const declared = new Map(
  [...css.matchAll(/--tes-([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]),
);

/** Flattens a DTCG group into [path, token] pairs, skipping $-prefixed properties. */
function* tokens(group, path = []) {
  for (const [key, value] of Object.entries(group)) {
    if (key.startsWith('$')) continue;
    if ('$value' in value) yield [[...path, key], value];
    else yield* tokens(value, [...path, key]);
  }
}

const percent = (n) => `${String(Math.round(n * 1000) / 10)}%`;
const FORMAT = {
  color: ({ components: [l, c, h] }) => `oklch(${percent(l)} ${String(c)} ${String(h)})`,
  dimension: ({ value, unit }) => `${String(value)}${unit}`,
  duration: ({ value, unit }) => `${String(value)}${unit}`,
};

for (const [file, type] of [
  ['color', 'color'],
  ['size', 'dimension'],
  ['time', 'duration'],
]) {
  test(`${file} primitives match primitives.css`, async () => {
    const source = JSON.parse(await read(`../src/primitives/${file}.tokens.json`));
    const pairs = [...tokens(source)];
    assert.ok(pairs.length > 5);
    for (const [path, token] of pairs) {
      const name = path.join('-');
      assert.equal(FORMAT[type](token.$value), declared.get(name), name);
    }
    const prefix = `${file === 'color' ? 'palette' : file}-`;
    const inCss = [...declared.keys()].filter((name) => name.startsWith(prefix));
    assert.equal(pairs.length, inCss.length, `every --tes-${prefix}* is in the DTCG source`);
  });
}
