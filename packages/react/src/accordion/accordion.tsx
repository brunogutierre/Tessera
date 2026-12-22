'use client';
import {
  createContext,
  use,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from '../cx.js';
import { Icon } from '../icon/icon.js';

interface AccordionContextValue {
  /** Adds an item's close function while it is expanded; returns the removal. */
  register: (id: string, close: () => void) => () => void;
  /** Called when an item opens: in single mode, the others close. */
  opened: (id: string) => void;
  /** The trigger that last had focus (`data-active`). */
  active: string | null;
  activate: (id: string) => void;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

const TRIGGERS =
  ':scope > .tes-accordion-item > .tes-accordion-item__heading > .tes-accordion-item__trigger';

const KEYS = new Set(['ArrowDown', 'ArrowUp', 'Home', 'End']);

/** Arrow keys, Home and End move between the triggers of the same accordion. */
function navigate(event: KeyboardEvent<HTMLButtonElement>) {
  const root = event.currentTarget.closest('.tes-accordion');
  if (!root || !KEYS.has(event.key)) return;
  const triggers = Array.from(root.querySelectorAll<HTMLElement>(TRIGGERS));
  const index = triggers.indexOf(event.currentTarget);
  const last = triggers.length - 1;
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? last
        : event.key === 'ArrowDown'
          ? Math.min(index + 1, last)
          : Math.max(index - 1, 0);
  event.preventDefault();
  triggers[next]?.focus();
}

export interface AccordionProps extends ComponentPropsWithoutRef<'div'> {
  /** Allows several sections open at once. */
  multiple?: boolean;
}

/**
 * Stacked sections that expand and collapse.
 *
 * ```tsx
 * <Accordion multiple>
 *   <AccordionItem heading="Shipping">…</AccordionItem>
 *   <AccordionItem heading="Returns" defaultExpanded>…</AccordionItem>
 * </Accordion>
 * ```
 *
 * Enter and Space toggle a section; the arrow keys, Home and End move between the headers.
 * Without `multiple`, opening a section closes the others.
 */
export function Accordion({ multiple = false, className, children, ...rest }: AccordionProps) {
  const expanded = useRef(new Map<string, () => void>());
  const [active, setActive] = useState<string | null>(null);
  const value = useMemo<AccordionContextValue>(
    () => ({
      register: (id, close) => {
        expanded.current.set(id, close);
        return () => {
          expanded.current.delete(id);
        };
      },
      opened: (id) => {
        if (multiple) return;
        for (const [key, close] of expanded.current) if (key !== id) close();
      },
      active,
      activate: setActive,
    }),
    [multiple, active],
  );
  return (
    <div {...rest} className={cx('tes-accordion', className)}>
      <AccordionContext value={value}>{children}</AccordionContext>
    </div>
  );
}

export interface AccordionItemProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  heading: string;
  /** Heading level of the section title, to fit the page outline (2–6). Defaults to 3. */
  level?: number;
  /** Controlled expanded state; pair it with `onExpandedChange`. */
  expanded?: boolean;
  /** Initial expanded state when uncontrolled. */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  disabled?: boolean;
  /** The content, rendered only while the section is expanded. */
  children?: ReactNode;
}

/**
 * One section of an `Accordion`: a heading with a button that shows or hides its content.
 * The content is rendered only while expanded.
 */
export function AccordionItem({
  heading,
  level = 3,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  disabled = false,
  className,
  children,
  ...rest
}: AccordionItemProps) {
  const accordion = use(AccordionContext);
  const id = useId();
  const triggerId = `${id}trigger`;
  const panelId = `${id}panel`;
  const [own, setOwn] = useState(defaultExpanded);
  const expanded = expandedProp ?? own;

  const setExpanded = (next: boolean) => {
    setOwn(next);
    onExpandedChange?.(next);
  };
  const close = () => {
    setExpanded(false);
  };
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });
  // While expanded, the accordion can close this section when another one opens.
  const register = accordion?.register;
  useEffect(
    () => (expanded && register ? register(id, () => closeRef.current()) : undefined),
    [expanded, register, id],
  );

  const toggle = () => {
    if (disabled) return;
    setExpanded(!expanded);
    if (!expanded) accordion?.opened(id);
  };

  return (
    <div {...rest} className={cx('tes-accordion-item', className)}>
      <div
        className="tes-accordion-item__heading"
        data-tes-part="heading"
        role="heading"
        aria-level={level}
      >
        {/* eslint-disable-next-line jsx-a11y-x/no-redundant-roles -- @angular/aria writes it; the contract keeps both equal */}
        <button
          type="button"
          role="button"
          id={triggerId}
          className="tes-accordion-item__trigger"
          data-tes-part="trigger"
          data-active={accordion?.active === id}
          tabIndex={0}
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-disabled={disabled}
          onClick={toggle}
          onKeyDown={navigate}
          onFocus={() => accordion?.activate(id)}
        >
          <span className="tes-accordion-item__title" data-tes-part="title">
            {heading}
          </span>
          <Icon
            name="chevron-down"
            className="tes-accordion-item__chevron"
            data-tes-part="chevron"
          />
        </button>
      </div>
      <div
        role="region"
        id={panelId}
        aria-labelledby={triggerId}
        className="tes-accordion-item__panel"
        data-tes-part="panel"
        inert={!expanded}
      >
        {expanded && (
          <div className="tes-accordion-item__content" data-tes-part="content">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
