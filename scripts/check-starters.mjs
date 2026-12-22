// Builds every StackBlitz starter against this repository's packages, so a starter never drifts
// from the code it demonstrates.
//
//   node scripts/check-starters.mjs [angular|react|tailwind ...]
//
// Builds the four packages, packs them, copies each starter to a temporary folder, points its
// Tessera dependencies at the packed tarballs (the starters name the published ranges) and runs
// `npm install` and `npm run build` there.
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const all = readdirSync(join(root, 'starters'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const chosen = process.argv.slice(2).length > 0 ? process.argv.slice(2) : all;

const run = (cmd, args, cwd) => {
  console.log(`$ ${cmd} ${args.join(' ')}  (${cwd})`);
  execFileSync(cmd, args, { cwd, stdio: 'inherit' });
};

const work = mkdtempSync(join(tmpdir(), 'tessera-starters-'));
const packs = join(work, 'packs');
mkdirSync(packs);
try {
  // The packages, as npm would publish them.
  run('npm', ['run', 'build'], root);
  for (const pkg of ['tokens', 'styles', 'react']) {
    run('npm', ['run', 'build', '-w', `packages/${pkg}`], root);
  }
  run('npm', ['pack', '--pack-destination', packs], join(root, 'dist/brunogutierre/tessera'));
  for (const pkg of ['tokens', 'styles', 'react']) {
    run('npm', ['pack', '--pack-destination', packs], join(root, 'packages', pkg));
  }
  const tarballs = new Map(
    readdirSync(packs).map((file) => [
      `@brunogutierre/${file.replace(/^brunogutierre-/, '').replace(/-\d+\.\d+\.\d+.*\.tgz$/, '')}`,
      join(packs, file),
    ]),
  );

  for (const name of chosen) {
    const dir = join(work, name);
    cpSync(join(root, 'starters', name), dir, { recursive: true });
    const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    for (const [dep, tarball] of tarballs) {
      if (manifest.dependencies?.[dep]) manifest.dependencies[dep] = `file:${tarball}`;
    }
    writeFileSync(join(dir, 'package.json'), JSON.stringify(manifest, null, 2));
    run('npm', ['install', '--no-audit', '--no-fund'], dir);
    run('npm', ['run', 'build'], dir);
    console.log(`✔ starter builds: ${name}`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
