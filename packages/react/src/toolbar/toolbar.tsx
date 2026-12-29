'use client';
import {
  Children,
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  ComponentProps,
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  ReactNode,
} from 'react';
import { useLocale } from 'react-aria';
import { cx } from '../cx.js';

type Orientation = 'horizontal' | 'vertical';

interface ToolbarContextValue {
  orientation: Orientation;
  active: string | null;
  activate: (id: string) => void;
  register: (id: string) => () => void;
}

const ToolbarContext = createContext<ToolbarContextValue | null>(null);

/**
 * The item `key` moves focus to, from `from` among `count` items, or null when it does not move
 * focus. Disabled items stay focusable (announced as disabled), as in the Angular toolbar.
 */
export function toolbarNext(
  key: string,
  from: number,
  count: number,
  orientation: Orientation,
  rtl: boolean,
  wrap: boolean,
): number | null {
  if (count === 0) return null;
  const forward = orientation === 'vertical' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = orientation === 'vertical' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (key !== forward && key !== back) return null;
  const next = from + (key === forward ? 1 : -1);
  if (next >= 0 && next < count) return next;
  return wrap ? (next + count) % count : null;
}

export interface ToolbarProps extends ComponentProps<'div'> {
  orientation?: Orientation;
  /** Whether the arrow keys go round from the last item to the first. On by default. */
  wrap?: boolean;
  /** Always name the toolbar. */
  'aria-label'?: string;
}

/**
 * A row of controls with a single tab stop.
 *
 * ```tsx
 * <Toolbar aria-label="Invoice actions">
 *   <ToolbarItem><Button>Approve</Button></ToolbarItem>
 *   <ToolbarItem disabled><Button>Reject</Button></ToolbarItem>
 *   <ToolbarSeparator />
 *   <ToolbarItem><Button iconOnly aria-label="Print"><Icon name="file" /></Button></ToolbarItem>
 * </Toolbar>
 * ```
 *
 * Tab enters and leaves the toolbar; the arrow keys (flipped in right-to-left text), Home and End
 * move between items. The markup matches the Angular `tes-toolbar`, so one stylesheet serves both.
 */
export function Toolbar({
  orientation = 'horizontal',
  wrap = true,
  className,
  onKeyDown,
  onFocus,
  children,
  ...rest
}: ToolbarProps) {
  const { direction } = useLocale();
  const root = useRef<HTMLDivElement>(null);
  const ids = useRef(new Set<string>());
  const [active, setActive] = useState<string | null>(null);

  /** The registered items, in document order. */
  const items = useCallback((): HTMLElement[] => {
    const all = root.current?.querySelectorAll<HTMLElement>('[id]') ?? [];
    return [...all].filter((element) => ids.current.has(element.id));
  }, []);

  const register = useCallback(
    (id: string) => {
      ids.current.add(id);
      // The first item takes the tab stop until another is focused.
      setActive((current) => current ?? items()[0]?.id ?? id);
      return () => {
        ids.current.delete(id);
        setActive((current) => (current === id ? (items()[0]?.id ?? null) : current));
      };
    },
    [items],
  );

  const context = useMemo(
    () => ({ orientation, active, activate: setActive, register }),
    [orientation, active, register],
  );

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const list = items();
    const from = list.findIndex((item) => item.id === active);
    const next = toolbarNext(event.key, from, list.length, orientation, direction === 'rtl', wrap);
    if (next === null) return;
    event.preventDefault();
    list[next]?.focus();
  }

  return (
    <div
      {...rest}
      ref={root}
      role="toolbar"
      aria-orientation={orientation}
      aria-disabled="false"
      tabIndex={-1}
      className={cx('tes-toolbar', className)}
      onKeyDown={keyDown}
      onFocus={(event: FocusEvent<HTMLDivElement>) => {
        // Focus on the toolbar itself (a click on its padding) goes to the active item.
        if (event.target === event.currentTarget && active) {
          items()
            .find((item) => item.id === active)
            ?.focus();
        }
        onFocus?.(event);
      }}
    >
      <ToolbarContext value={context}>{children}</ToolbarContext>
    </div>
  );
}

/** The child props the item reads; the control's own handler types vary by element. */
interface ChildProps {
  id?: string;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

export interface ToolbarItemProps {
  /** One control: a Button, a Select trigger, a link… */
  children: ReactElement;
  /** Announced as disabled but still focusable, so people can find it; clicks are ignored. */
  disabled?: boolean;
}

/** Makes its one child an item of the toolbar, so the arrow keys reach it. */
export function ToolbarItem({ children, disabled = false }: ToolbarItemProps) {
  const toolbar = useContext(ToolbarContext);
  const ownId = useId();
  const child = Children.only(children);
  const props = child.props as ChildProps;
  const id = props.id ?? ownId;
  const register = toolbar?.register;
  useLayoutEffect(() => register?.(id), [register, id]);
  const active = toolbar?.active === id;
  return cloneElement(child as ReactElement<Record<string, unknown>>, {
    id,
    tabIndex: active ? 0 : -1,
    'aria-disabled': disabled ? 'true' : 'false',
    'data-active': active ? 'true' : 'false',
    onFocus: (event: FocusEvent<HTMLElement>) => {
      toolbar?.activate(id);
      props.onFocus?.(event);
    },
    onClick: (event: MouseEvent<HTMLElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      props.onClick?.(event);
    },
  });
}

/** A thin divider between groups of toolbar items, across the toolbar's direction. */
export function ToolbarSeparator({ className, ...rest }: ComponentProps<'div'>): ReactNode {
  const toolbar = useContext(ToolbarContext);
  return (
    <div
      {...rest}
      role="separator"
      aria-orientation={toolbar?.orientation === 'vertical' ? 'horizontal' : 'vertical'}
      className={cx('tes-toolbar-separator', className)}
    />
  );
}
