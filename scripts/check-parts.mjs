// Fails when the parts table in extending.mdx and the component templates disagree, so the public
// styling API cannot change without the docs (and a breaking-change note) changing too.
// Components already on the shared stylesheets (@brunogutierre/tessera-styles) must also give every
// part its element class, named after its stylesheet: `data-tes-part="label"` in button.css's
// component carries `tes-button__label`.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = 'projects/brunogutierre/tessera/src';
const doc = readFileSync(join(root, 'docs/extending.mdx'), 'utf8');
const names = (cell) => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]).sort();

const documented = new Map();
for (const line of doc.split('\n')) {
  const cells = line.split('|').map((c) => c.trim());
  const dir = /^`([a-z-]+)`$/.exec(cells[1] ?? '')?.[1];
  if (dir && cells.length === 6) documented.set(dir, names(cells[4]));
}

const errors = [];
for (const dir of readdirSync(join(root, 'lib'), { withFileTypes: true })) {
  if (!dir.isDirectory() || dir.name === 'core') continue;
  const source = readdirSync(join(root, 'lib', dir.name))
    .filter((f) => f.endsWith('.html') || (f.endsWith('.ts') && !/\.(spec|stories)\.ts$/.test(f)))
    .map((f) => readFileSync(join(root, 'lib', dir.name, f), 'utf8'))
    .join('\n');
  const parts = [...new Set([...source.matchAll(/data-tes-part="([^"]+)"/g)].map((m) => m[1]))];
  for (const file of readdirSync(join(root, 'lib', dir.name))) {
    if (!file.endsWith('.ts') || /\.(spec|stories)\.ts$/.test(file)) continue;
    const ts = readFileSync(join(root, 'lib', dir.name, file), 'utf8');
    // One chunk per component: its block is named after its stylesheet, not its folder.
    for (const chunk of ts.split('@Component(').slice(1)) {
      const block = /styleUrl: '[./]*packages\/styles\/src\/components\/([a-z-]+)\.css'/.exec(
        chunk,
      )?.[1];
      if (!block) continue;
      const url = /templateUrl: '\.\/([^']+)'/.exec(chunk)?.[1];
      const template = chunk + (url ? readFileSync(join(root, 'lib', dir.name, url), 'utf8') : '');
      for (const [tag, part] of template.matchAll(/<[a-z][^>]*data-tes-part="([^"]+)"[^>]*>/g)) {
        if (!new RegExp(`class="[^"]*\\btes-${block}__${part}\\b`).test(tag))
          errors.push(`${dir.name}: the "${part}" part needs the class tes-${block}__${part}`);
      }
    }
  }
  const expected = documented.get(dir.name);
  if (!expected) errors.push(`${dir.name}: missing from the parts table`);
  else if (parts.sort().join() !== expected.join())
    errors.push(`${dir.name}: templates have [${parts}], docs list [${expected}]`);
}

if (errors.length) {
  console.error(`Styling parts out of sync:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Styling parts match the docs (${documented.size} components).`);
