import type { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import { SchematicsException, chain } from '@angular-devkit/schematics';
import {
  DependencyType,
  addDependency,
  addRootProvider,
  readWorkspace,
  updateWorkspace,
} from '@schematics/angular/utility';

export interface NgAddOptions {
  project?: string;
  theme: 'enterprise' | 'fintech' | 'care';
  mode: 'system' | 'light' | 'dark';
}

/** The stylesheet with the tokens of every theme and the styles of every component. */
export const TESSERA_STYLES = '@brunogutierre/tessera/styles/tessera.css';

/** The peers the components need, at the Angular version the library is built for. */
const PEERS = { '@angular/cdk': '^22.2.0', '@angular/aria': '^22.2.0' };

/**
 * `ng add @brunogutierre/tessera`: the three setup steps of the README, done for the app.
 *
 * 1. Adds the Tessera stylesheet to the app's `styles` in `angular.json`.
 * 2. Sets the first theme and mode on `<html>` in `index.html`, so the first paint is themed.
 * 3. Adds `provideTessera()` to the app's providers (`app.config.ts` or `bootstrapApplication`).
 *
 * It also adds `@angular/cdk` and `@angular/aria` when the app does not have them. Every step is
 * skipped when already done, so running it again changes nothing.
 */
export function ngAdd(options: NgAddOptions): Rule {
  return async (tree: Tree) => {
    const workspace = await readWorkspace(tree);
    const name = options.project ?? onlyApplication([...workspace.projects.keys()], workspace);
    const project = workspace.projects.get(name);
    if (!project) throw new SchematicsException(`Project "${name}" does not exist.`);
    if (project.extensions.projectType !== 'application') {
      throw new SchematicsException(`Tessera is added to an application; "${name}" is a library.`);
    }
    const build = project.targets.get('build');
    const sourceRoot = project.sourceRoot ?? `${project.root}/src`;
    const index = indexPath(build?.options?.index, build?.options?.browser);

    return chain([
      ...Object.entries(PEERS).map(([peer, version]) =>
        hasDependency(tree, peer)
          ? noop
          : addDependency(peer, version, { type: DependencyType.Default }),
      ),
      addStyles(name),
      index ? setThemeOnHtml(index, options) : warn(`No index.html found for "${name}".`),
      callsProvider(tree, sourceRoot)
        ? noop
        : addRootProvider(
            name,
            ({ code, external }) => code`${external('provideTessera', '@brunogutierre/tessera')}()`,
          ),
    ]);
  };
}

function noop(): void {
  // Nothing to do: the step is already done.
}

function warn(message: string): Rule {
  return (_tree: Tree, context: SchematicContext) => {
    context.logger.warn(message);
  };
}

/** The workspace's only application, or an error asking for `--project`. */
function onlyApplication(
  names: string[],
  workspace: Awaited<ReturnType<typeof readWorkspace>>,
): string {
  const apps = names.filter(
    (name) => workspace.projects.get(name)?.extensions.projectType === 'application',
  );
  if (apps.length === 1 && apps[0]) return apps[0];
  throw new SchematicsException(
    `Choose the application with --project (one of: ${apps.join(', ') || 'none'}).`,
  );
}

/** Whether some file of the app already calls `provideTessera(`. */
function callsProvider(tree: Tree, root: string): boolean {
  let found = false;
  tree.getDir(root).visit((path) => {
    if (!found && path.endsWith('.ts') && !path.endsWith('.spec.ts')) {
      found = tree.readText(path).includes('provideTessera(');
    }
  });
  return found;
}

function hasDependency(tree: Tree, name: string): boolean {
  const json = tree.readJson('package.json') as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  return !!(json.dependencies?.[name] ?? json.devDependencies?.[name]);
}

/** `index` is a path, or `{ input }`; the application builder defaults it from `browser`. */
function indexPath(index: unknown, browser: unknown): string | null {
  if (typeof index === 'string') return index;
  if (index && typeof index === 'object' && 'input' in index) return String(index.input);
  if (index === false) return null;
  if (typeof browser === 'string') return browser.replace(/[^/]+$/, 'index.html');
  return null;
}

/** Adds the stylesheet first in `styles` of every build configuration that lists styles. */
function addStyles(projectName: string): Rule {
  return updateWorkspace((workspace) => {
    const project = workspace.projects.get(projectName);
    for (const name of ['build', 'test']) {
      const target = project?.targets.get(name);
      if (!target) continue;
      const options = (target.options ??= {});
      const styles = Array.isArray(options.styles) ? [...options.styles] : [];
      const listed = styles.some((style) =>
        (typeof style === 'string' ? style : (style as { input?: string }).input)?.endsWith(
          'tessera/styles/tessera.css',
        ),
      );
      // First, so the app's own styles come after and override Tessera.
      if (!listed) options.styles = [TESSERA_STYLES, ...styles];
    }
  });
}

/** Adds `data-tes-theme` and `data-tes-mode` to `<html>`, keeping any already there. */
function setThemeOnHtml(path: string, options: NgAddOptions): Rule {
  return (tree: Tree, context: SchematicContext) => {
    const html = tree.readText(path);
    const tag = /<html\b[^>]*>/i.exec(html);
    if (!tag) {
      context.logger.warn(`No <html> tag in ${path}: set data-tes-theme on it yourself.`);
      return;
    }
    let attributes = '';
    if (!/\sdata-tes-theme=/.test(tag[0])) attributes += ` data-tes-theme="${options.theme}"`;
    if (!/\sdata-tes-mode=/.test(tag[0])) attributes += ` data-tes-mode="${options.mode}"`;
    if (!attributes) return;
    const updated = tag[0].replace(/\s*\/?>$/, (end) => `${attributes}${end.trimStart()}`);
    tree.overwrite(path, html.replace(tag[0], updated));
  };
}
