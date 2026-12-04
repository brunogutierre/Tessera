// A minimal implementation of the DTCG Resolver Module 2025.10 for this package's resolver:
// sets and modifiers of file references, merged in resolution order, then aliases resolved.
// Style Dictionary 5 reads DTCG tokens but not resolver documents, hence this step.
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));

/** Merges DTCG groups: later declarations of a token replace earlier ones. */
function merge(target, source) {
  for (const [key, value] of Object.entries(source)) {
    const isGroup = typeof value === 'object' && value !== null && !Array.isArray(value);
    if (isGroup && !('$value' in value) && !key.startsWith('$')) {
      target[key] = merge(target[key] ?? {}, value);
    } else {
      target[key] = value;
    }
  }
  return target;
}

/** Flattens a group into a map of dotted path → { type, value, extensions }, inheriting $type. */
function flatten(group, path = [], inherited = undefined, out = new Map()) {
  const type = group.$type ?? inherited;
  for (const [key, node] of Object.entries(group)) {
    if (key.startsWith('$')) continue;
    const next = [...path, key];
    if ('$value' in node) {
      out.set(next.join('.'), {
        type: node.$type ?? type,
        value: node.$value,
        extensions: node.$extensions,
      });
    } else {
      flatten(node, next, type, out);
    }
  }
  return out;
}

const ALIAS = /^\{([^{}]+)\}$/;

/** Replaces aliases ("{palette.blue.600}") with the values they point to, deeply. */
function resolveAliases(tokens) {
  const resolve = (value, seen) => {
    if (typeof value === 'string') {
      const match = ALIAS.exec(value);
      if (!match) return value;
      const target = tokens.get(match[1]);
      if (!target) throw new Error(`Unknown alias ${value}`);
      if (seen.has(match[1])) throw new Error(`Circular alias ${value}`);
      return resolve(target.value, new Set([...seen, match[1]]));
    }
    if (Array.isArray(value)) return value.map((v) => resolve(v, seen));
    if (typeof value === 'object' && value !== null) {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v, seen)]));
    }
    return value;
  };
  /** The last token of an alias chain: "palette.blue.600" for color.primary in light mode. */
  const end = (path) => {
    const { value } = tokens.get(path);
    const match = typeof value === 'string' ? ALIAS.exec(value) : null;
    return match ? end(match[1]) : path;
  };
  return new Map(
    [...tokens].map(([path, token]) => {
      const last = end(path);
      return [
        path,
        {
          ...token,
          ref: last === path ? undefined : last,
          value: resolve(token.value, new Set([path])),
        },
      ];
    }),
  );
}

/** Loads a resolver document and returns a function from inputs to resolved tokens. */
export async function loadResolver(path) {
  const doc = await readJson(path);
  const base = dirname(path);
  const sources = async (list) => {
    const merged = {};
    for (const source of list)
      merge(merged, '$ref' in source ? await readJson(join(base, source.$ref)) : source);
    return merged;
  };
  const pointer = (ref) => ref.replace(/^#\//, '').split('/');

  return {
    modifiers: Object.fromEntries(
      Object.entries(doc.modifiers ?? {}).map(([name, m]) => [name, Object.keys(m.contexts)]),
    ),
    /** Resolves one permutation, such as { theme: 'care', mode: 'dark' }. */
    async resolve(inputs = {}) {
      return resolveAliases(flatten(await this.tree(inputs)));
    },
    /** The merged DTCG tree of one permutation, aliases kept (for Style Dictionary). */
    async tree(inputs = {}) {
      const tree = {};
      for (const entry of doc.resolutionOrder) {
        const [kind, name] = pointer(entry.$ref);
        if (kind === 'sets') merge(tree, await sources(doc.sets[name].sources));
        else {
          const modifier = doc.modifiers[name];
          const context = inputs[name] ?? modifier.default;
          if (!(context in modifier.contexts)) throw new Error(`Unknown ${name} "${context}"`);
          merge(tree, await sources(modifier.contexts[context]));
        }
      }
      return tree;
    },
  };
}
