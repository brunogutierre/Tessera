import { parse, parseFragment } from 'parse5';
import type { DefaultTreeAdapterMap } from 'parse5';

type Node = DefaultTreeAdapterMap['node'];
type Element = DefaultTreeAdapterMap['element'];
type ParentNode = DefaultTreeAdapterMap['parentNode'];

/**
 * The element each Angular host renders as in React: `<tes-badge>` is a custom element in
 * Angular and a `<span>` in React. Attribute selectors (`button[tes-button]`) need no entry.
 */
export const HOST_TAGS: Record<string, string> = {
  'tes-accordion': 'div',
  'tes-accordion-item': 'div',
  'tes-alert': 'div',
  'tes-autocomplete': 'div',
  'tes-avatar': 'span',
  'tes-badge': 'span',
  'tes-breadcrumbs': 'div',
  'tes-calendar': 'div',
  'tes-card': 'div',
  'tes-date-picker': 'div',
  'tes-form-field': 'div',
  'tes-icon': 'span',
  'tes-listbox': 'div',
  'tes-menu': 'div',
  'tes-number-field': 'div',
  'tes-paginator': 'div',
  'tes-pin-input': 'div',
  'tes-progress': 'div',
  'tes-skeleton': 'span',
  'tes-spinner': 'span',
  'tes-stat': 'div',
  'tes-stepper': 'div',
  'tes-tag': 'span',
  'tes-toolbar': 'div',
  'tes-toolbar-separator': 'div',
  'tes-tree': 'div',
  'tes-tag-group': 'div',
  'tes-tab-panel': 'div',
  'tes-tabs': 'div',
};

/**
 * Attributes in the styling and accessibility contract. Anything else is framework detail,
 * including React Aria's bookkeeping (`data-key`, `data-collection`, `data-react-aria-*`).
 */
const KEEP =
  /^(class|id|role|type|disabled|readonly|inputmode|for|href|alt|tabindex|hidden|data-(?!ng|key$|collection$|react-aria).+|aria-.+|style)$/;
/** Attributes whose value names other elements by id. */
const ID_REFS = new Set([
  'for',
  'aria-describedby',
  'aria-labelledby',
  'aria-controls',
  'aria-owns',
]);
/** Attributes whose presence is the whole value (`disabled=""` and `disabled="disabled"` agree). */
const BOOLEAN = new Set(['disabled', 'hidden']);

/** The contract-relevant markup of the children of `<tes-contract-root>` in an Angular document. */
export function angularMarkup(documentHtml: string): string {
  const root = find(parse(documentHtml), 'tes-contract-root');
  if (!root) throw new Error('The rendered document has no <tes-contract-root>.');
  return serialize(root);
}

/** The contract-relevant markup of a React fragment. */
export function reactMarkup(html: string): string {
  return serialize(parseFragment(html));
}

function find(node: ParentNode, tag: string): Element | undefined {
  for (const child of node.childNodes) {
    if (!('tagName' in child)) continue;
    if (child.tagName === tag) return child;
    const found = find(child, tag);
    if (found) return found;
  }
  return undefined;
}

/**
 * One element per line, indented, with the kept attributes in name order, class names sorted,
 * ids replaced by `id-1`, `id-2`… in document order and whitespace collapsed. Comments and
 * React's preload hints vanish.
 */
function serialize(parent: ParentNode): string {
  const ids = new Map<string, string>();
  const idFor = (value: string) => {
    if (!ids.has(value)) ids.set(value, `id-${ids.size + 1}`);
    return ids.get(value) as string;
  };
  const lines: string[] = [];
  const walk = (nodes: Node[], depth: number) => {
    const pad = '  '.repeat(depth);
    let text = '';
    const flush = () => {
      const value = text.replace(/\s+/g, ' ').trim();
      if (value) lines.push(`${pad}"${value}"`);
      text = '';
    };
    for (const node of nodes) {
      if (node.nodeName === '#text') {
        text += (node as DefaultTreeAdapterMap['textNode']).value;
        continue;
      }
      if (!('tagName' in node) || isResourceHint(node)) continue;
      flush();
      const tag = HOST_TAGS[node.tagName] ?? node.tagName;
      const attrs = node.attrs
        .filter((attr) => KEEP.test(attr.name))
        // Sorted before ids are numbered, so attribute order never changes the numbering.
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(({ name, value }) => [name, normalizeValue(name, value, idFor)] as const)
        .filter(([, value]) => value !== null)
        .map(([name, value]) => (value === '' ? ` ${name}` : ` ${name}="${value}"`))
        .join('');
      lines.push(`${pad}<${tag}${attrs}>`);
      const content =
        node.tagName === 'template' ? (node as Element & { content: ParentNode }).content : node;
      walk(content.childNodes, depth + 1);
    }
    flush();
  };
  walk(parent.childNodes, 0);
  return lines.join('\n');
}

/** React 19 hoists a `<link rel="preload">` for each image it renders; browsers move it to <head>. */
function isResourceHint(element: Element): boolean {
  return (
    element.tagName === 'link' &&
    element.attrs.some((attr) => attr.name === 'rel' && attr.value === 'preload')
  );
}

function normalizeValue(name: string, value: string, idFor: (id: string) => string): string | null {
  if (BOOLEAN.has(name)) return '';
  if (name === 'class') return value.split(/\s+/).filter(Boolean).sort().join(' ') || null;
  if (name === 'id') return idFor(value);
  if (ID_REFS.has(name)) return value.split(/\s+/).filter(Boolean).map(idFor).join(' ');
  // Only custom properties are contract (`--tes-progress-value`); other inline styles are not.
  if (name === 'style') {
    const custom = value
      .split(';')
      .map((rule) => rule.trim().replace(/\s*:\s*/, ':'))
      .filter((rule) => rule.startsWith('--'))
      .sort();
    return custom.length > 0 ? custom.join(';') : null;
  }
  return value;
}
