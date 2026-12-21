// Copies the CSS that @brunogutierre/tessera-tokens generates, and the shared base styles of
// @brunogutierre/tessera-styles, into Tessera's styles, so the Angular package ships them without a
// runtime dependency and never a hand-written copy of them.
// With --check it only compares, and fails when the committed files are out of date.
import { readFile, writeFile } from 'node:fs/promises';

const DIST = new URL('../packages/tokens/dist/css/', import.meta.url);
const SHARED = new URL('../packages/styles/src/', import.meta.url);
const FILES = [
  [new URL('primitives.css', DIST), 'tokens/primitives.css'],
  [new URL('modes.css', DIST), 'themes/modes.css'],
  [new URL('themes/enterprise.css', DIST), 'themes/enterprise.css'],
  [new URL('themes/fintech.css', DIST), 'themes/fintech.css'],
  [new URL('themes/care.css', DIST), 'themes/care.css'],
  [new URL('base.css', SHARED), 'shared-base.css'],
];
const STYLES = new URL('../projects/brunogutierre/tessera/styles/', import.meta.url);
const check = process.argv.includes('--check');

const stale = [];
for (const [from, to] of FILES) {
  const generated = await readFile(from, 'utf8');
  const target = new URL(to, STYLES);
  const current = await readFile(target, 'utf8').catch(() => '');
  if (generated === current) continue;
  if (check) stale.push(to);
  else await writeFile(target, generated);
}
if (stale.length) {
  console.error(`Out of date: ${stale.join(', ')}. Run npm run tokens:sync.`);
  process.exit(1);
}
