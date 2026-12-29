import { resolve } from 'node:path';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import type { UnitTestTree } from '@angular-devkit/schematics/testing';

const runner = new SchematicTestRunner(
  '@brunogutierre/tessera',
  resolve('tmp/schematics/collection.json'),
);

/** A new standalone application, as `ng new` makes it. */
async function newApp(): Promise<UnitTestTree> {
  const workspace = await runner.runExternalSchematic('@schematics/angular', 'workspace', {
    name: 'workspace',
    newProjectRoot: 'projects',
    version: '22.0.0',
  });
  return runner.runExternalSchematic(
    '@schematics/angular',
    'application',
    { name: 'shop', standalone: true },
    workspace,
  );
}

function angularJson(tree: UnitTestTree) {
  return tree.readJson('angular.json') as {
    projects: Record<string, { architect: Record<string, { options: { styles?: unknown[] } }> }>;
  };
}

describe('ng add @brunogutierre/tessera', () => {
  it('adds the styles, the first theme and provideTessera()', async () => {
    const tree = await runner.runSchematic(
      'ng-add',
      { theme: 'fintech', mode: 'dark' },
      await newApp(),
    );

    const styles = angularJson(tree).projects.shop.architect.build.options.styles;
    expect(styles?.[0]).toBe('@brunogutierre/tessera/styles/tessera.css');
    expect(styles).toContain('projects/shop/src/styles.css');

    expect(tree.readText('projects/shop/src/index.html')).toMatch(
      /<html lang="en" data-tes-theme="fintech" data-tes-mode="dark">/,
    );

    const config = tree.readText('projects/shop/src/app/app.config.ts');
    expect(config).toContain("import { provideTessera } from '@brunogutierre/tessera';");
    expect(config).toMatch(/providers: \[[^\]]*provideTessera\(\)/s);

    const pkg = tree.readJson('package.json') as { dependencies: Record<string, string> };
    expect(pkg.dependencies['@angular/cdk']).toBe('^22.2.0');
    expect(pkg.dependencies['@angular/aria']).toBe('^22.2.0');
  });

  it('changes nothing when run again', async () => {
    const once = await runner.runSchematic(
      'ng-add',
      { theme: 'care', mode: 'system' },
      await newApp(),
    );
    const files = [
      'angular.json',
      'projects/shop/src/index.html',
      'projects/shop/src/app/app.config.ts',
    ];
    const before = files.map((file) => once.readText(file));
    const twice = await runner.runSchematic('ng-add', { theme: 'enterprise', mode: 'light' }, once);
    expect(files.map((file) => twice.readText(file))).toEqual(before);
  });

  it('keeps a theme already set on <html> and versions the app already has', async () => {
    const app = await newApp();
    app.overwrite(
      'projects/shop/src/index.html',
      app
        .readText('projects/shop/src/index.html')
        .replace('<html lang="en">', '<html lang="en" data-tes-theme="care">'),
    );
    const pkg = app.readJson('package.json') as { dependencies: Record<string, string> };
    pkg.dependencies['@angular/cdk'] = '^22.3.0';
    app.overwrite('package.json', JSON.stringify(pkg));

    const tree = await runner.runSchematic('ng-add', { theme: 'fintech', mode: 'light' }, app);
    expect(tree.readText('projects/shop/src/index.html')).toContain(
      '<html lang="en" data-tes-theme="care" data-tes-mode="light">',
    );
    const after = tree.readJson('package.json') as { dependencies: Record<string, string> };
    expect(after.dependencies['@angular/cdk']).toBe('^22.3.0');
  });

  it('refuses a library project', async () => {
    const app = await newApp();
    const withLib = await runner.runExternalSchematic(
      '@schematics/angular',
      'library',
      { name: 'kit' },
      app,
    );
    await expect(runner.runSchematic('ng-add', { project: 'kit' }, withLib)).rejects.toThrow(
      /library/,
    );
  });
});
