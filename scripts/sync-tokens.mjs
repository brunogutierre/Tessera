// Copies the CSS that @brunogutierre/tessera-tokens generates into Tessera's styles, so the
// component library ships the token output and never a hand-written copy of it.
// With --check it only compares, and fails when the committed files are out of date.
import { readFile, writeFile } from 'node:fs/promises';

const FILES = {
  'primitives.css': 'tokens/primitives.css',
  'modes.css': 'themes/modes.css',
  'themes/enterprise.css': 'themes/enterprise.css',
  'themes/fintech.css': 'themes/fintech.css',
  'themes/care.css': 'themes/care.css',
};
const DIST = new URL('../packages/tokens/dist/css/', import.meta.url);
const STYLES = new URL('../projects/brunogutierre/tessera/styles/', import.meta.url);
const check = process.argv.includes('--check');

const stale = [];
for (const [from, to] of Object.entries(FILES)) {
  const generated = await readFile(new URL(from, DIST), 'utf8');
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
