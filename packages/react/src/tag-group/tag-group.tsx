'use client';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, KeyboardEvent } from 'react';
import { useLocale } from 'react-aria';
import { cx } from '../cx.js';
import { Icon } from '../icon/icon.js';
import { useLabels } from '../provider.js';

/** One tag of a `TagGroup`. */
export interface TagItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export type TagSelectionMode = 'none' | 'single' | 'multiple';

/**
 * Where focus goes for a key pressed on the tag at `from`: the index of the next enabled tag, or
 * `null` when the key moves nowhere. Left and right follow the reading direction; up and down
 * move the same way as forward and back (the tags wrap like text, so rows are not columns).
 */
export function tagGroupNext(
  key: string,
  from: number,
  disabled: readonly boolean[],
  rtl: boolean,
): number | null {
  const scan = (start: number, step: 1 | -1) => {
    for (let index = start; index >= 0 && index < disabled.length; index += step) {
      if (!disabled[index]) return index;
    }
    return null;
  };
  switch (key) {
    case 'ArrowRight':
      return scan(from + (rtl ? -1 : 1), rtl ? -1 : 1);
    case 'ArrowLeft':
      return scan(from + (rtl ? 1 : -1), rtl ? 1 : -1);
    case 'ArrowDown':
      return scan(from + 1, 1);
    case 'ArrowUp':
      return scan(from - 1, -1);
    case 'Home':
      return scan(0, 1);
    case 'End':
      return scan(disabled.length - 1, -1);
    default:
      return null;
  }
}

/**
 * The tag that takes focus after the one at `removed` is gone (`disabled` describes the tags that
 * remain): the enabled tag now in its place or after it, else the one before it, else -1 when no
 * enabled tag remains (focus then moves to the group's "No tags" text).
 */
export function tagGroupAfterRemove(removed: number, disabled: readonly boolean[]): number {
  for (let index = removed; index < disabled.length; index++) if (!disabled[index]) return index;
  for (let index = Math.min(removed, disabled.length) - 1; index >= 0; index--) {
    if (!disabled[index]) return index;
  }
  return -1;
}

export interface TagGroupProps extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange'> {
  /** Visible name of the group; it also names the grid. */
  label: string;
  items: readonly TagItem[];
  /** `none` (default): tags are not selectable. */
  selectionMode?: TagSelectionMode;
  /** Values of the selected tags (controlled). */
  selected?: readonly string[];
  /** Values of the tags selected first (uncontrolled). */
  defaultSelected?: readonly string[];
  onSelectedChange?: (selected: string[]) => void;
  /** Called with a tag's value to remove it. Its presence shows the remove buttons. */
  onRemove?: (value: string) => void;
  description?: string;
  error?: string | null;
}

/**
 * A group of tags the keyboard can reach as one stop: filters, keywords, recipients. Tags can be
 * selectable (one or many) and removable.
 *
 * ```tsx
 * <TagGroup label="Filters" items={filters} selectionMode="multiple"
 *           selected={active} onSelectedChange={setActive} onRemove={drop} />
 * ```
 *
 * A one-row ARIA grid: one tab stop, arrow keys between tags (flipped in right-to-left, from the
 * `TesseraProvider` locale), Home and End, Space or Enter to select, Delete or Backspace to
 * remove. The group never removes a tag itself: `onRemove` gets its value, and focus moves to the
 * next tag once `items` no longer holds it. The markup and keyboard rules are the Angular
 * component's, written once more here rather than taken from React Aria's `useTagGroup`.
 */
export function TagGroup({
  label,
  items,
  selectionMode = 'none',
  selected,
  defaultSelected = [],
  onSelectedChange,
  onRemove,
  description,
  error,
  className,
  ...rest
}: TagGroupProps) {
  const labels = useLabels();
  const { direction } = useLocale();
  const [own, setOwn] = useState<readonly string[]>(defaultSelected);
  const current = selected ?? own;
  const selectedSet = new Set(current);
  const [active, setActive] = useState(-1);
  const pendingFocus = useRef<number | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const describedBy =
    [description ? descriptionId : null, error ? errorId : null].filter(Boolean).join(' ') ||
    undefined;

  const usable = (index: number) => index >= 0 && index < items.length && !items[index]?.disabled;
  const firstSelected = items.findIndex((item, i) => usable(i) && selectedSet.has(item.value));
  const tabStop = usable(active)
    ? active
    : firstSelected >= 0
      ? firstSelected
      : items.findIndex((_, i) => usable(i));

  const rows = () => [
    ...(root.current?.querySelectorAll<HTMLElement>('[data-tes-part="tag"]') ?? []),
  ];

  // After the app removes a tag, focus its neighbor (or the "No tags" text).
  useLayoutEffect(() => {
    if (pendingFocus.current === null) return;
    const target = tagGroupAfterRemove(
      pendingFocus.current,
      items.map((item) => !!item.disabled),
    );
    pendingFocus.current = null;
    if (target < 0) {
      root.current?.querySelector<HTMLElement>('[data-tes-part="empty"]')?.focus();
    } else {
      setActive(target);
      rows()[target]?.focus();
    }
  }, [items]);

  function select(next: string[]) {
    setOwn(next);
    onSelectedChange?.(next);
  }

  function toggle(item: TagItem) {
    if (selectionMode === 'none' || item.disabled) return;
    const isSelected = selectedSet.has(item.value);
    if (selectionMode === 'single') select(isSelected ? [] : [item.value]);
    else
      select(
        isSelected ? current.filter((value) => value !== item.value) : [...current, item.value],
      );
  }

  function remove(index: number) {
    const item = items[index];
    if (!onRemove || !item || item.disabled) return;
    pendingFocus.current = index;
    onRemove(item.value);
  }

  function keydown(event: KeyboardEvent<HTMLDivElement>, index: number) {
    const item = items[index];
    if (!item) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      toggle(item);
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      remove(index);
      return;
    }
    const next = tagGroupNext(
      event.key,
      index,
      items.map((tag) => !!tag.disabled),
      direction === 'rtl',
    );
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    rows()[next]?.focus();
  }

  return (
    <div {...rest} ref={root} className={cx('tes-tag-group', className)}>
      <span className="tes-tag-group__label" data-tes-part="label" id={labelId}>
        {label}
      </span>
      {items.length > 0 ? (
        <div
          className="tes-tag-group__list"
          data-tes-part="list"
          role="grid"
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-multiselectable={selectionMode === 'multiple' || undefined}
        >
          {items.map((item, index) => {
            const isSelected = selectedSet.has(item.value);
            return (
              <div
                key={item.value}
                className="tes-tag-group__tag"
                data-tes-part="tag"
                role="row"
                tabIndex={index === tabStop ? 0 : -1}
                aria-selected={selectionMode === 'none' ? undefined : isSelected}
                aria-disabled={item.disabled || undefined}
                data-selected={isSelected || undefined}
                data-disabled={item.disabled || undefined}
                onClick={() => toggle(item)}
                onFocus={() => setActive(index)}
                onKeyDown={(event) => keydown(event, index)}
              >
                <div className="tes-tag-group__cell" data-tes-part="cell" role="gridcell">
                  {isSelected && (
                    <Icon className="tes-tag-group__check" data-tes-part="check" name="check" />
                  )}
                  <span className="tes-tag-group__tag-label" data-tes-part="tag-label">
                    {item.label}
                  </span>
                  {onRemove && (
                    <button
                      type="button"
                      className="tes-tag-group__remove"
                      data-tes-part="remove"
                      tabIndex={-1}
                      aria-label={labels.remove(item.label)}
                      disabled={item.disabled}
                      onClick={(event) => {
                        event.stopPropagation();
                        remove(index);
                      }}
                    >
                      <Icon name="x" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="tes-tag-group__empty" data-tes-part="empty" tabIndex={-1}>
          {labels.noTags}
        </p>
      )}
      {description && (
        <span className="tes-tag-group__description" data-tes-part="description" id={descriptionId}>
          {description}
        </span>
      )}
      {error && (
        <span className="tes-tag-group__error" data-tes-part="error" id={errorId}>
          {error}
        </span>
      )}
    </div>
  );
}
