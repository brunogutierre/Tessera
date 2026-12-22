'use client';
import { Children, isValidElement, useId, useRef } from 'react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { mergeProps, useTab, useTabList, useTabPanel } from 'react-aria';
import { Item, useTabListState } from 'react-stately';
import type { Key, TabListState } from 'react-stately';
import { cx } from '../cx.js';

export interface TabPanelProps extends Omit<ComponentProps<'div'>, 'role'> {
  /** Links the panel to its tab. */
  value: string;
  /** The tab's text. */
  label: string;
  /** The tab can be focused but not selected. */
  disabled?: boolean;
  children?: ReactNode;
}

/**
 * One panel of a `Tabs`. Its `label` becomes the tab; `value` links the two. Only `Tabs` renders
 * it: hidden panels are `inert` and not displayed, but stay mounted, so form state inside them
 * survives a tab switch.
 */
// Rendered by Tabs, which needs every panel's props to build the tab list.
export const TabPanel: (props: TabPanelProps) => ReactNode = () => null;

export interface TabsProps extends Omit<ComponentProps<'div'>, 'onChange'> {
  /** Value of the selected panel (controlled). */
  selected?: string;
  /** Value of the panel selected first (uncontrolled). Defaults to the first enabled one. */
  defaultSelected?: string;
  onSelectedChange?: (value: string) => void;
  /** Accessible name of the tab list, when the page has no visible heading for it. */
  label?: string;
  children?: ReactNode;
}

/**
 * Tabs: one visible panel at a time, chosen from a tab list.
 *
 * ```tsx
 * <Tabs label="Account" defaultSelected="overview">
 *   <TabPanel value="overview" label="Overview">…</TabPanel>
 *   <TabPanel value="invoices" label="Invoices">…</TabPanel>
 * </Tabs>
 * ```
 *
 * Keyboard and ARIA from React Aria's tab hooks: one tab stop, arrow keys (flipped in RTL), Home
 * and End; the selection follows focus. The hooks leave the markup to us, so it matches the
 * Angular component element for element.
 */
export function Tabs({
  selected,
  defaultSelected,
  onSelectedChange,
  label,
  className,
  children,
  ...rest
}: TabsProps) {
  const panels = Children.toArray(children).filter(
    (child): child is ReactElement<TabPanelProps> =>
      isValidElement(child) && child.type === TabPanel,
  );
  const items = panels.map((panel) => panel.props);
  const firstEnabled = items.find((item) => !item.disabled)?.value;

  const state = useTabListState<TabPanelProps>({
    items,
    children: (item) => <Item key={item.value}>{item.label}</Item>,
    disabledKeys: items.filter((item) => item.disabled).map((item) => item.value),
    selectedKey: selected,
    defaultSelectedKey: defaultSelected ?? firstEnabled,
    onSelectionChange: (key) => onSelectedChange?.(String(key)),
  });

  const listRef = useRef<HTMLDivElement>(null);
  const { tabListProps } = useTabList(
    { 'aria-label': label, orientation: 'horizontal' },
    state,
    listRef,
  );

  // Our own ids, so hidden panels (which React Aria does not render) are still labelled.
  const base = useId();
  const tabId = (value: Key) => `${base}-tab-${String(value)}`;
  const panelId = (value: Key) => `${base}-panel-${String(value)}`;

  return (
    <div {...rest} className={cx('tes-tabs', className)}>
      <div
        {...tabListProps}
        ref={listRef}
        // Focus lives on the tabs; the list itself is never a tab stop (as in Angular Aria).
        id={undefined}
        tabIndex={-1}
        aria-disabled={false}
        className="tes-tabs__list"
        data-tes-part="list"
      >
        {[...state.collection].map((item) => (
          <Tab
            key={item.key}
            itemKey={item.key}
            state={state}
            id={tabId(item.key)}
            controls={panelId(item.key)}
          >
            {item.rendered}
          </Tab>
        ))}
      </div>
      {panels.map((panel) => (
        <Panel
          key={panel.props.value}
          panel={panel.props}
          state={state}
          id={panelId(panel.props.value)}
          labelledBy={tabId(panel.props.value)}
        />
      ))}
    </div>
  );
}

interface TabProps {
  itemKey: Key;
  state: TabListState<TabPanelProps>;
  id: string;
  controls: string;
  children: ReactNode;
}

function Tab({ itemKey, state, id, controls, children }: TabProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const { tabProps, isDisabled } = useTab({ key: itemKey }, state, ref);
  const { focusedKey, isFocused } = state.selectionManager;
  return (
    <button
      {...tabProps}
      ref={ref}
      type="button"
      id={id}
      aria-controls={controls}
      aria-disabled={isDisabled}
      // A disabled tab can be focused by pointer, like in Angular; arrow keys skip it.
      tabIndex={isDisabled ? -1 : tabProps.tabIndex}
      data-active={isFocused && focusedKey === itemKey}
      className="tes-tabs__tab"
      data-tes-part="tab"
    >
      {children}
    </button>
  );
}

interface PanelProps {
  panel: TabPanelProps;
  state: TabListState<TabPanelProps>;
  id: string;
  labelledBy: string;
}

/**
 * Every panel stays the same element across tab switches (React would remount it, and lose the
 * state inside, if the selected and hidden panels were different components).
 */
function Panel({ panel, state, id, labelledBy }: PanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  // React Aria describes the selected panel; tabIndex 0 only when it has no tabbable content.
  const { tabPanelProps } = useTabPanel({}, state, ref);
  const { value, label: _label, disabled: _disabled, className, ...rest } = panel;
  const selected = value === state.selectedKey;
  return (
    <div
      {...mergeProps(rest, tabPanelProps)}
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      tabIndex={selected ? tabPanelProps.tabIndex : -1}
      inert={!selected}
      className={cx('tes-tab-panel', className)}
    />
  );
}
