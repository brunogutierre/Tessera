// The styling contract every component stylesheet follows. Framework-agnostic CSS: no Angular
// selectors, every rule in the components layer, and classes from the `tes-` namespace only.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'src/components');
const files = readdirSync(source).filter((file) => file.endsWith('.css'));
const read = (file) => readFileSync(join(source, file), 'utf8');
/** Splits at the characters `at` matches, outside parentheses: `:is(a, b)` stays whole. */
const splitTop = (text, at) => {
  const parts = [''];
  let depth = 0;
  for (const ch of text) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (depth === 0 && at.test(ch)) parts.push('');
    else parts[parts.length - 1] += ch;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
};
/** CSS without comments and strings, so their text never counts as selectors. */
const code = (css) =>
  css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(["'])(?:\\.|(?!\1).)*\1/g, '""');

test('every stylesheet sits entirely in the tessera.components layer', () => {
  for (const file of files) {
    const css = code(read(file)).trim();
    assert.match(css, /^@layer tessera\.components \{[\s\S]*\}$/, file);
    assert.equal(css.match(/@layer/g)?.length, 1, `${file}: one layer block`);
  }
});

test('no Angular-only selectors', () => {
  for (const file of files) {
    assert.doesNotMatch(code(read(file)), /:host|::ng-deep|_ngcontent|_nghost/, file);
  }
});

test('class names follow tes-<block> and tes-<block>__<element>', () => {
  for (const file of files) {
    const block = `tes-${file.replace(/\.css$/, '')}`;
    // Selector lists only: the text before each `{` that is not an at-rule.
    const selectors = [...code(read(file)).matchAll(/([^{};]+)\{/g)]
      .map((m) => m[1].trim())
      .filter((prelude) => !prelude.startsWith('@'))
      .join(' ');
    for (const [, name] of selectors.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) {
      assert.match(name, /^tes-[a-z0-9-]+(__[a-z0-9-]+)?$/, `${file}: .${name}`);
      if (name.includes('__'))
        assert.ok(name.startsWith(`${block}__`), `${file}: .${name} belongs to ${block}`);
    }
  }
});

test('every selector starts from a tes- class, so nothing leaks into app content', () => {
  for (const file of files) {
    const selectors = [...code(read(file)).matchAll(/([^{};]+)\{/g)]
      .map((m) => m[1].trim())
      .filter(
        (prelude) =>
          !prelude.startsWith('@') &&
          !/^(from|to|[\d.]+%)(\s*,\s*(from|to|[\d.]+%))*$/.test(prelude),
      )
      .flatMap((list) => splitTop(list, /,/));
    for (const selector of selectors) {
      const first = splitTop(selector, /[\s>+~]/)[0] ?? '';
      assert.match(
        first,
        /\.tes-[a-z0-9-]+/,
        `${file}: "${selector}" must start from a tes- class`,
      );
    }
  }
});

test('the bundle holds every stylesheet after the layer order', () => {
  const bundle = readFileSync(join(root, 'dist/components.css'), 'utf8');
  assert.ok(
    bundle.startsWith('@layer tessera.tokens, tessera.themes, tessera.base, tessera.components;'),
  );
  for (const file of files)
    assert.ok(bundle.includes(read(file).trim()), `${file} is in the bundle`);
});

test('base.css sits entirely in the tessera.base layer and names no framework', () => {
  const css = code(readFileSync(join(root, 'src/base.css'), 'utf8')).trim();
  assert.match(css, /^@layer tessera\.base \{[\s\S]*\}$/);
  assert.equal(css.match(/@layer/g)?.length, 1, 'one layer block');
  assert.doesNotMatch(css, /:host|::ng-deep|_ngcontent|_nghost|cdk-|\[tes[A-Z]/);
});
