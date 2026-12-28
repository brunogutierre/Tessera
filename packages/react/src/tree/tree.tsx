'use client';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useLocale } from 'react-aria';
import { cx } from '../cx.js';
import { useHydrated } from '../hydrated.js';
import { Icon } from '../icon/icon.js';
import type { IconName } from '../icon/icons.js';

/** One node of a Tree. */
export interface TreeNode {
  value: string;
  label: string;
  children?: readonly TreeNode[];
  icon?: IconName;
  disabled?: boolean;
  /** Initially expanded. */
  expanded?: boolean;
}

export interface TreeProps {
  nodes: readonly TreeNode[];
  /** Accessible name of the tree. */
  label: string;
  /** Selected values (one, or several with `multiple`). */
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (value: string[]) => void;
  multiple?: boolean;
  className?: string;
}

/** A node as shown: its place in the tree and its parent. */
interface Row {
  node: TreeNode;
  level: number;
  parent: string | null;
}

/** The nodes a person can see, in order: the children of expanded nodes only. */
export function treeVisibleRows(
  nodes: readonly TreeNode[],
  expanded: ReadonlySet<string>,
  level = 1,
  parent: string | null = null,
): Row[] {
  return nodes.flatMap((node) => [
    { node, level, parent },
    ...(node.children?.length && expanded.has(node.value)
      ? treeVisibleRows(node.children, expanded, level + 1, node.value)
      : []),
  ]);
}

function initiallyExpanded(nodes: readonly TreeNode[]): Set<string> {
  const values = new Set<string>();
  const walk = (list: readonly TreeNode[]) => {
    for (const node of list) {
      if (node.expanded && node.children?.length) values.add(node.value);
      if (node.children) walk(node.children);
    }
  };
  walk(nodes);
  return values;
}

/** How long typed letters add up to one search, as in the Angular tree. */
const TYPEAHEAD_MS = 500;

/**
 * A hierarchical list (folders, categories, org charts).
 *
 * ```tsx
 * <Tree label="Documents" nodes={folders} value={selected} onChange={setSelected} />
 * ```
 *
 * One tab stop. Up and Down move (wrapping), Right expands a node or enters it, Left collapses
 * it or goes to its parent (flipped in right-to-left text), Home, End and typeahead; Shift+*
 * expands a node's siblings. Enter or Space selects (toggles with `multiple`, where Ctrl+A or ⌘A
 * toggles all). A click selects and expands or collapses. Disabled nodes are skipped. Collapsed
 * children are not rendered. The markup matches the Angular `tes-tree`.
 */
export function Tree({
  nodes,
  label,
  value,
  defaultValue = [],
  onChange,
  multiple = false,
  className,
}: TreeProps) {
  const { direction } = useLocale();
  const baseId = useId();
  const root = useRef<HTMLUListElement>(null);
  const hydrated = useHydrated();
  const [expanded, setExpanded] = useState(() => initiallyExpanded(nodes));
  const [own, setOwn] = useState<readonly string[]>(defaultValue);
  const selected = value ?? own;
  const [focused, setFocused] = useState<string | null>(null);
  const moved = useRef(false);
  const typed = useRef({ text: '', at: -Infinity });

  const rows = treeVisibleRows(nodes, expanded);
  const enabled = rows.filter((row) => !row.node.disabled);
  const itemId = (nodeValue: string) => `${baseId}-${nodeValue}`;

  // The node that holds the tab stop: none before hydration, as in Angular's server markup; then
  // the first selected visible node (or the first visible one) until another is focused.
  const active =
    focused !== null && enabled.some((row) => row.node.value === focused)
      ? focused
      : hydrated
        ? ((enabled.find((row) => selected.includes(row.node.value)) ?? enabled[0])?.node.value ??
          null)
        : null;

  // Focus follows a key press once the rows it may reveal are rendered.
  useLayoutEffect(() => {
    if (!moved.current || active === null) return;
    moved.current = false;
    root.current?.querySelector<HTMLElement>(`[id="${CSS.escape(itemId(active))}"]`)?.focus();
  });

  function move(to: string | undefined) {
    if (to === undefined) return;
    moved.current = true;
    setFocused(to);
  }

  function setOpen(nodeValue: string, open: boolean) {
    setExpanded((current) => {
      const next = new Set(current);
      if (open) next.add(nodeValue);
      else next.delete(nodeValue);
      return next;
    });
  }

  function commit(next: string[]) {
    setOwn(next);
    onChange?.(next);
  }

  function select(nodeValue: string) {
    if (!multiple) {
      if (selected.length !== 1 || selected[0] !== nodeValue) commit([nodeValue]);
    } else if (selected.includes(nodeValue)) {
      commit(selected.filter((v) => v !== nodeValue));
    } else {
      commit([...selected, nodeValue]);
    }
  }

  function keyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (active === null || event.altKey) return;
    const index = enabled.findIndex((row) => row.node.value === active);
    const row = enabled[index];
    if (!row) return;
    const node = row.node;
    const hasChildren = !!node.children?.length;
    const isOpen = expanded.has(node.value);
    const rtl = direction === 'rtl';
    const mod = event.ctrlKey || event.metaKey;
    let handled = true;

    if (event.key === 'ArrowDown') move(enabled[(index + 1) % enabled.length]?.node.value);
    else if (event.key === 'ArrowUp')
      move(enabled[(index - 1 + enabled.length) % enabled.length]?.node.value);
    else if (event.key === 'Home') move(enabled[0]?.node.value);
    else if (event.key === 'End') move(enabled.at(-1)?.node.value);
    else if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
      if (hasChildren && !isOpen) setOpen(node.value, true);
      else if (hasChildren) move(node.children?.find((child) => !child.disabled)?.value);
    } else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
      if (hasChildren && isOpen) setOpen(node.value, false);
      else if (row.parent !== null) move(row.parent);
    } else if (event.key === 'Enter' || (event.key === ' ' && !typed.current.text)) {
      select(node.value);
    } else if (multiple && mod && event.key.toLowerCase() === 'a') {
      const all = enabled.map((r) => r.node.value);
      commit(all.every((v) => selected.includes(v)) ? [] : all);
    } else if (event.key === '*') {
      const siblings = rows.filter((r) => r.parent === row.parent && r.node.children?.length);
      setExpanded((current) => new Set([...current, ...siblings.map((r) => r.node.value)]));
    } else if (event.key.length === 1 && !mod) {
      const now = event.timeStamp;
      const text =
        now - typed.current.at < TYPEAHEAD_MS ? typed.current.text + event.key : event.key;
      typed.current = { text, at: now };
      const query = text.toLocaleLowerCase();
      const start = text.length > 1 ? index - 1 : index;
      const match = Array.from(
        { length: enabled.length },
        (_, step) => enabled[(start + step + 1) % enabled.length],
      ).find((r) => r?.node.label.toLocaleLowerCase().startsWith(query));
      if (match) move(match.node.value);
      else handled = false;
    } else handled = false;

    if (handled) event.preventDefault();
  }

  function renderLevel(list: readonly TreeNode[], level: number) {
    return list.map((node, index) => {
      const hasChildren = !!node.children?.length;
      const isOpen = expanded.has(node.value);
      const isActive = node.value === active;
      return (
        // The tree handles the keys for all its items, as a tree should.
        // eslint-disable-next-line jsx-a11y-x/click-events-have-key-events
        <li
          key={node.value}
          id={itemId(node.value)}
          role="treeitem"
          className="tes-tree__item"
          data-tes-part="item"
          tabIndex={isActive ? 0 : -1}
          data-active={isActive ? 'true' : 'false'}
          aria-label={node.label}
          aria-level={level}
          aria-posinset={index + 1}
          aria-setsize={list.length}
          aria-expanded={hasChildren ? isOpen : undefined}
          aria-selected={selected.includes(node.value)}
          aria-disabled={node.disabled ? 'true' : 'false'}
          onFocus={(event) => {
            event.stopPropagation();
            if (!node.disabled) setFocused(node.value);
          }}
          onClick={(event) => {
            event.stopPropagation();
            if (node.disabled) return;
            move(node.value);
            select(node.value);
            if (hasChildren) setOpen(node.value, !isOpen);
          }}
        >
          <span className="tes-tree__row" data-tes-part="row">
            {hasChildren ? (
              <Icon name="chevron-right" className="tes-tree__twisty" data-tes-part="twisty" />
            ) : (
              <span className="tes-tree__twisty" data-tes-part="twisty" />
            )}
            {node.icon && (
              <Icon name={node.icon} className="tes-tree__node-icon" data-tes-part="node-icon" />
            )}
            <span className="tes-tree__text" data-tes-part="text">
              {node.label}
            </span>
          </span>
          {hasChildren && (
            <ul role="group" className="tes-tree__group" data-tes-part="group">
              {isOpen && renderLevel(node.children ?? [], level + 1)}
            </ul>
          )}
        </li>
      );
    });
  }

  return (
    <div className={cx('tes-tree', className)}>
      <ul
        ref={root}
        id={baseId}
        role="tree"
        tabIndex={-1}
        className="tes-tree__tree"
        data-tes-part="tree"
        aria-label={label}
        aria-multiselectable={multiple}
        aria-orientation="vertical"
        aria-disabled="false"
        onKeyDown={keyDown}
      >
        {renderLevel(nodes, 1)}
      </ul>
    </div>
  );
}
