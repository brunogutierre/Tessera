// Builds the ng-add schematic into the Angular package (dist/brunogutierre/tessera/schematics):
// TypeScript to CommonJS, plus the JSON files the Angular CLI reads. The Angular package is an ES
// module package, so a nested package.json marks this folder as CommonJS, which the CLI requires.
// Usage: node scripts/build-schematics.mjs [outDir]
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const source = resolve('projects/brunogutierre/tessera/schematics');
const out = resolve(process.argv[2] ?? 'dist/brunogutierre/tessera/schematics');

const tsc = spawnSync(
  resolve('node_modules/.bin/tsc'),
  ['-p', join(source, 'tsconfig.json'), '--outDir', out],
  { stdio: 'inherit' },
);
if (tsc.status !== 0) process.exit(tsc.status ?? 1);

for (const file of ['collection.json', 'ng-add/schema.json']) {
  mkdirSync(dirname(join(out, file)), { recursive: true });
  cpSync(join(source, file), join(out, file));
}
writeFileSync(join(out, 'package.json'), `${JSON.stringify({ type: 'commonjs' }, null, 2)}\n`);
console.log(`Schematics built in ${out}`);
