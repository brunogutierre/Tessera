// Shared by the parity tests: reads Tessera's hand-written CSS and resolves CSS values to
// primitives for one mode, so two spellings of the same value compare equal.
import { readFile } from 'node:fs/promises';

const STYLES = '../../../projects/brunogutierre/tessera/styles/';
export const readStyles = (path) => readFile(new URL(STYLES + path, import.meta.url), 'utf8');
export const declarations = (css) =>
  new Map(
    [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/--tes-([a-z0-9-]+):\s*([^;]+);/g)].map(
      (m) => [m[1], m[2].replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim()],
    ),
  );

const primitives = declarations((await readStyles('tokens/primitives.css')).split('@media')[0]);

/** Picks one side of light-dark(), then inlines primitives and color-mix with transparent. */
export function cssFor(value, mode) {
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

/** Quotes around one-word font names are optional in CSS. */
export const unquote = (v) => v.replace(/'([\w-]+)'/g, '$1');
