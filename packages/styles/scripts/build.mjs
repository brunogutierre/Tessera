// Builds the bundles from the per-component stylesheets in src/components:
//   dist/layers.css      the cascade layer order Tessera's stylesheets rely on
//   dist/components.css  every component stylesheet, in name order, for pages without a bundler
// No preprocessor: the sources are the CSS that ships.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'src/components');
const dist = join(root, 'dist');

/** The order every Tessera stylesheet declares: later layers win over earlier ones. */
export const LAYERS = '@layer tessera.tokens, tessera.themes, tessera.base, tessera.components;\n';

const files = readdirSync(source)
  .filter((file) => file.endsWith('.css'))
  .sort();

mkdirSync(dist, { recursive: true });
writeFileSync(join(dist, 'layers.css'), LAYERS);
writeFileSync(
  join(dist, 'components.css'),
  LAYERS +
    files
      .map((file) => `\n/* ${file} */\n${readFileSync(join(source, file), 'utf8').trim()}\n`)
      .join(''),
);
console.log(`tessera-styles: ${files.length} component stylesheets bundled.`);
