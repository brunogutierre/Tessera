'use client';
import { useId, useRef, useState, useSyncExternalStore } from 'react';
import type { FocusEvent, KeyboardEvent } from 'react';
import { cx } from '../cx.js';
import { useFormField } from '../form-field/form-field.js';
import { Icon } from '../icon/icon.js';
import type { SelectOption } from '../select/select.js';

interface ListboxBaseProps {
  options: readonly SelectOption[];
  disabled?: boolean;
  /** Marks the list required (also read from a surrounding FormField). */
  required?: boolean;
  /** Marks the list invalid outside a FormField (or in addition to its error). */
  invalid?: boolean;
  /** Accessible name when the listbox is not inside a FormField. */
  label?: string;
  /** The list's id. From the surrounding FormField, or generated, when omitted. */
  id?: string;
  className?: string;
  'aria-describedby'?: string;
  /** Called when focus leaves the whole list (not while it moves between options). */
  onBlur?: () => void;
}

export interface SingleListboxProps extends ListboxBaseProps {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
}

export interface MultipleListboxProps extends ListboxBaseProps {
  /** Allows several values: Space or Enter toggles the focused option. */
  multiple: true;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (value: string[]) => void;
}

export type ListboxProps = SingleListboxProps | MultipleListboxProps;

/** Nothing changes after hydration, so there is nothing to subscribe to. */
const noSubscription = () => () => undefined;

/** False while rendering on the server and hydrating, true once running in the browser. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}

/** How long typed letters add up to one search, as in the Angular listbox. */
const TYPEAHEAD_MS = 500;

/**
 * The option index `key` moves focus to, from `from` among `count` options, or null when it
 * does not move. Disabled options stay focusable (announced as disabled), as in Angular.
 */
export function listboxNext(key: string, from: number, count: number): number | null {
  if (count === 0) return null;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (key === 'ArrowDown') return (from + 1) % count;
  if (key === 'ArrowUp') return (from - 1 + count) % count;
  return null;
}

/** The next option after `from` whose label starts with `text`, wrapping; null if none does. */
export function listboxSearch(
  labels: readonly string[],
  from: number,
  text: string,
): number | null {
  const query = text.toLocaleLowerCase();
  for (let step = 1; step <= labels.length; step++) {
    const index = (from + step) % labels.length;
    if (labels[index]?.toLocaleLowerCase().startsWith(query)) return index;
  }
  return null;
}

/**
 * An always-visible list to pick one or several options from.
 *
 * ```tsx
 * <FormField label="Visible columns">
 *   <Listbox options={columns} multiple value={visible} onChange={setVisible} />
 * </FormField>
 * ```
 *
 * One tab stop. Arrow keys, Home, End and typeahead move between options. With a single
 * selection the choice follows focus. With `multiple`, Space or Enter toggles the focused option,
 * Shift with an arrow selects as it moves and Ctrl+A (⌘A) toggles all. Disabled options stay
 * focusable but cannot be chosen. The markup matches the Angular `tes-listbox`.
 */
export function Listbox(props: ListboxProps) {
  const { options, disabled = false, label, className, onBlur } = props;
  const field = useFormField();
  const generated = useId();
  const id = props.id ?? field?.id ?? generated;
  const required = props.required ?? field?.required ?? false;
  const invalid = (field?.invalid ?? false) || (props.invalid ?? false);
  const describedBy = [props['aria-describedby'], ...(field?.describedBy ?? [])].filter(Boolean);

  const toArray = (value: string | readonly string[] | null | undefined): string[] =>
    value == null ? [] : typeof value === 'string' ? [value] : [...value];
  const [own, setOwn] = useState<string[]>(() => toArray(props.defaultValue));
  const known = new Set(options.map((option) => option.value));
  const selected = (props.value === undefined ? own : toArray(props.value)).filter((value) =>
    known.has(value),
  );

  // The option that holds the tab stop. Before hydration none does, as in Angular's server
  // markup; then the first selected option (or the first option) until another is focused.
  const [focused, setFocused] = useState<number | null>(null);
  const hydrated = useHydrated();
  const firstSelected = options.findIndex((option) => selected.includes(option.value));
  const active =
    focused !== null && focused < options.length
      ? focused
      : hydrated && options.length > 0
        ? Math.max(firstSelected, 0)
        : null;
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: '', at: -Infinity });

  function commit(next: string[]) {
    setOwn(next);
    if (props.multiple) props.onChange?.(next);
    else props.onChange?.(next.at(-1) ?? null);
  }

  function choose(index: number, mode: 'one' | 'toggle' | 'add') {
    const option = options[index];
    if (!option || option.disabled || disabled) return;
    if (mode === 'one') {
      if (selected.length !== 1 || selected[0] !== option.value) commit([option.value]);
    } else if (selected.includes(option.value)) {
      if (mode === 'toggle') commit(selected.filter((value) => value !== option.value));
    } else {
      commit([...selected, option.value]);
    }
  }

  function focus(index: number) {
    setFocused(index);
    list.current?.querySelectorAll<HTMLElement>('[role="option"]')[index]?.focus();
  }

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled || event.altKey) return;
    const from = active ?? 0;
    const multiple = props.multiple === true;
    const mod = event.ctrlKey || event.metaKey;

    if (multiple && mod && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      const enabled = options.filter((option) => !option.disabled).map((option) => option.value);
      commit(enabled.every((value) => selected.includes(value)) ? [] : enabled);
      return;
    }
    if (multiple && (event.key === ' ' || event.key === 'Enter') && !typed.current.text) {
      event.preventDefault();
      choose(from, 'toggle');
      return;
    }

    let next = listboxNext(event.key, from, options.length);
    if (next === null && event.key.length === 1 && !mod && event.key !== ' ') {
      const now = event.timeStamp;
      const text =
        now - typed.current.at < TYPEAHEAD_MS ? typed.current.text + event.key : event.key;
      typed.current = { text, at: now };
      // A repeated first letter keeps cycling from the next option.
      const start = text.length > 1 ? from - 1 : from;
      next = listboxSearch(
        options.map((option) => option.label),
        start,
        text,
      );
      if (next === null) return;
    }
    if (next === null) return;
    event.preventDefault();
    focus(next);
    if (!multiple && !mod) choose(next, 'one');
    else if (multiple && event.shiftKey) choose(next, 'add');
  }

  return (
    <div className={cx('tes-listbox', className)}>
      <div
        ref={list}
        id={id}
        role="listbox"
        tabIndex={-1}
        className="tes-listbox__list"
        data-tes-part="list"
        aria-label={field ? undefined : label}
        aria-labelledby={field?.labelId}
        aria-describedby={describedBy.length > 0 ? describedBy.join(' ') : undefined}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        aria-multiselectable={props.multiple === true ? 'true' : 'false'}
        aria-orientation="vertical"
        aria-disabled={disabled ? 'true' : 'false'}
        aria-readonly="false"
        onKeyDown={keyDown}
        onBlur={(event: FocusEvent<HTMLDivElement>) => {
          if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.();
        }}
      >
        {options.map((option, index) => (
          // The list handles the keys for all its options, as a listbox should.
          // eslint-disable-next-line jsx-a11y-x/click-events-have-key-events
          <div
            key={option.value}
            id={`${id}-option-${String(index)}`}
            role="option"
            tabIndex={index === active && !disabled ? 0 : -1}
            className="tes-listbox__option"
            data-tes-part="option"
            data-active={index === active ? 'true' : 'false'}
            aria-selected={selected.includes(option.value) ? 'true' : 'false'}
            aria-disabled={option.disabled || disabled ? 'true' : 'false'}
            onFocus={() => setFocused(index)}
            onClick={() => {
              focus(index);
              choose(index, props.multiple === true ? 'toggle' : 'one');
            }}
          >
            <Icon name="check" className="tes-listbox__check" data-tes-part="check" />
            <span>{option.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
