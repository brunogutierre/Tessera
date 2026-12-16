// Fails when the parts table in extending.mdx and the component templates disagree, so the public
// styling API cannot change without the docs (and a breaking-change note) changing too.
// Every component loads its CSS from @brunogutierre/tessera-styles without encapsulation, and gives
// every part its element class, named after its stylesheet: `data-tes-part="label"` in button.css's
// component carries `tes-button__label`. Element classes on a nested Tessera component must outrank
// that component's own rules (contract rule 6).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = 'projects/brunogutierre/tessera/src';
const doc = readFileSync(join(root, 'docs/extending.mdx'), 'utf8');
const names = (cell) => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]).sort();

const stylesheets = 'packages/styles/src/components';
/** Selectors of a stylesheet, each list split at its top-level commas. */
function selectors(block) {
  const css = readFileSync(join(stylesheets, `${block}.css`), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );
  return [...css.matchAll(/([^{};]+)\{/g)]
    .map((m) => m[1].trim())
    .filter((prelude) => !prelude.startsWith('@'))
    .flatMap((list) => {
      const out = [''];
      let depth = 0;
      for (const ch of list) {
        if (ch === '(') depth++;
        if (ch === ')') depth--;
        if (ch === ',' && depth === 0) out.push('');
        else out[out.length - 1] += ch;
      }
      return out.map((s) => s.trim());
    });
}
/** Classes, attributes and pseudo-classes: two or more outrank a component's own base rule. */
const weight = (selector) =>
  (selector.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[a-z-]+/g) ?? []).filter(
    (t) => !/^:(is|where)$/.test(t),
  ).length;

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
      if (/styleUrls?:|\bstyles:/.test(chunk) && !block)
        errors.push(`${dir.name}/${file}: component styles belong in ${stylesheets}`);
      if (!block) continue;
      if (!/encapsulation: ViewEncapsulation\.None/.test(chunk))
        errors.push(`${dir.name}/${file}: shared stylesheets need ViewEncapsulation.None`);
      const url = /templateUrl: '\.\/([^']+)'/.exec(chunk)?.[1];
      const template = chunk + (url ? readFileSync(join(root, 'lib', dir.name, url), 'utf8') : '');
      for (const [tag, part] of template.matchAll(/<[a-z][^>]*data-tes-part="([^"]+)"[^>]*>/g)) {
        if (!new RegExp(`class="[^"]*\\btes-${block}__${part}\\b`).test(tag))
          errors.push(`${dir.name}: the "${part}" part needs the class tes-${block}__${part}`);
      }
      // Contract rule 6: an element class on a nested Tessera component must outrank that
      // component's own rules, which load in no fixed order.
      for (const [tag] of template.matchAll(/<[a-z][^>]*>/g)) {
        const child = [...tag.matchAll(/^<tes-([a-z-]+)|\s(?:tes-)([a-z-]+)(?=[\s/>])/g)]
          .map((m) => m[1] ?? m[2])
          .find((name) => existsSync(join(stylesheets, `${name}.css`)));
        if (!child) continue;
        const classes = /\bclass="([^"]*)"/.exec(tag)?.[1].split(/\s+/) ?? [];
        for (const element of classes.filter((c) => c.startsWith(`tes-${block}__`))) {
          const own = new RegExp(`\\.${element}(?![\\w-])`);
          for (const selector of selectors(block).filter((s) => own.test(s)))
            if (weight(selector) < 2)
              errors.push(
                `${block}.css: "${selector}" styles nested tes-${child}; use .${element}.tes-${child}`,
              );
        }
      }
    }
  }
  for (const css of readdirSync(join(root, 'lib', dir.name)).filter((f) => f.endsWith('.css')))
    errors.push(`${dir.name}/${css}: component styles belong in ${stylesheets}`);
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
