'use client';
import { useRef } from 'react';
import { useButton, useMenu, useMenuItem, useMenuTrigger } from 'react-aria';
import { Item, useMenuTriggerState, useTreeState } from 'react-stately';
import type { Key, TreeState } from 'react-stately';
import { Button } from '../button/button.js';
import type { ButtonSize, ButtonVariant } from '../button/button.js';
import { Icon } from '../icon/icon.js';
import type { IconName } from '../icon/icons.js';
import { cx } from '../cx.js';
import { Popover } from '../popover/popover.js';

/** One action in a Menu. */
export interface MenuItem {
  value: string;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  /** Destructive action, shown in the danger color. */
  danger?: boolean;
}

/** A menu entry: an action, or a separator line between groups. */
export type MenuEntry = MenuItem | 'separator';

export interface MenuProps {
  /** Text of the menu button, and its accessible name when `iconOnly`. */
  label: string;
  items: readonly MenuEntry[];
  icon?: IconName;
  iconOnly?: boolean;
  /** Defaults to `outline`. */
  variant?: ButtonVariant;
  /** Defaults to `md`. */
  size?: ButtonSize;
  /** Called with the value of the chosen item; the menu then closes. */
  onAction?: (value: string) => void;
  className?: string;
}

/**
 * A menu button: a button that opens a list of actions.
 *
 * ```tsx
 * <Menu label="Actions" items={actions} onAction={run} />
 * ```
 *
 * Behavior from React Aria's menu hooks (menu button pattern): Enter, Space and the arrow keys open
 * it, arrows and typeahead move, Escape and Tab close it and focus returns to the button.
 */
export function Menu({
  label,
  items,
  icon,
  iconOnly = false,
  variant = 'outline',
  size = 'md',
  onAction,
  className,
}: MenuProps) {
  const state = useMenuTriggerState({});
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { menuTriggerProps, menuProps } = useMenuTrigger({}, state, triggerRef);
  const { buttonProps } = useButton(menuTriggerProps, triggerRef);

  return (
    <div className={cx('tes-menu', className)}>
      <Button
        {...buttonProps}
        ref={triggerRef}
        // The menu is named by `label` itself, so the button needs no id (none in Angular either).
        id={undefined}
        variant={variant}
        size={size}
        iconOnly={iconOnly}
        aria-label={iconOnly ? label : undefined}
      >
        {icon && <Icon name={icon} />}
        {!iconOnly && (
          <>
            {label}
            <Icon name="chevron-down" className="tes-menu__chevron" data-tes-part="chevron" />
          </>
        )}
      </Button>
      {state.isOpen && (
        <Popover state={state} triggerRef={triggerRef}>
          <MenuPanel
            {...menuProps}
            // Focus starts on the first item however the menu opened, as in Angular (React Aria
            // focuses the panel itself after a click).
            autoFocus={state.focusStrategy ?? 'first'}
            aria-labelledby={undefined}
            aria-label={label}
            entries={items}
            onAction={(key) => onAction?.(String(key))}
            onClose={state.close}
          />
        </Popover>
      )}
    </div>
  );
}

type MenuPanelProps = Omit<Parameters<typeof useMenu<MenuItem>>[0], 'items' | 'children'> & {
  entries: readonly MenuEntry[];
};

/** The list of actions. Separators sit between the items, outside React Aria's collection. */
function MenuPanel({ entries, ...props }: MenuPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const actions = entries.filter((e): e is MenuItem => e !== 'separator');
  const state = useTreeState<MenuItem>({
    items: actions,
    children: (item) => (
      <Item key={item.value} textValue={item.label}>
        {item.label}
      </Item>
    ),
    disabledKeys: actions.filter((a) => a.disabled).map((a) => a.value),
  });
  const { menuProps } = useMenu(props, state, ref);
  return (
    <div {...menuProps} ref={ref} className="tes-menu__panel" data-tes-part="panel">
      {entries.map((entry, index) =>
        entry === 'separator' ? (
          <div
            key={`separator-${index}`}
            className="tes-menu__separator"
            data-tes-part="separator"
            role="separator"
          />
        ) : (
          <MenuAction key={entry.value} item={entry} itemKey={entry.value} state={state} />
        ),
      )}
    </div>
  );
}

interface MenuActionProps {
  item: MenuItem;
  itemKey: Key;
  state: TreeState<MenuItem>;
}

function MenuAction({ item, itemKey, state }: MenuActionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { menuItemProps, isFocused } = useMenuItem({ key: itemKey }, state, ref);
  return (
    <div
      {...menuItemProps}
      ref={ref}
      className="tes-menu__item"
      data-tes-part="item"
      data-active={isFocused}
      data-danger={item.danger || undefined}
    >
      {item.icon && <Icon name={item.icon} />}
      <span className="tes-menu__item-label" data-tes-part="item-label">
        {item.label}
      </span>
    </div>
  );
}
