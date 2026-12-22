'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import {
  DismissButton,
  HiddenSelect,
  Overlay,
  useButton,
  useListBox,
  useOption,
  usePopover,
  useSelect,
} from 'react-aria';
import { Item, useSelectState } from 'react-stately';
import type { Key, SelectState } from 'react-stately';

type Mode = 'single' | 'multiple';
import { cx } from '../cx.js';
import { useFormField } from '../form-field/form-field.js';
import { Icon } from '../icon/icon.js';

/** One choice in a Select. */
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectBaseProps {
  options: readonly SelectOption[];
  /** Shown while nothing is chosen. */
  placeholder?: string;
  disabled?: boolean;
  /** Marks the control required (also read from a surrounding FormField). */
  required?: boolean;
  /** Marks the control invalid outside a FormField (or in addition to its error). */
  invalid?: boolean;
  /** Accessible name when the select is not inside a FormField. */
  label?: string;
  /** Form field name: renders a hidden native select, so the value is submitted with the form. */
  name?: string;
  /** The trigger's id. From the surrounding FormField, or generated, when omitted. */
  id?: string;
  className?: string;
  'aria-describedby'?: string;
  /** Called when focus leaves the select (not while its list is open), to mark a field touched. */
  onBlur?: () => void;
}

export interface SingleSelectProps extends SelectBaseProps {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
}

export interface MultipleSelectProps extends SelectBaseProps {
  /** Allows several values; the list stays open while choosing. */
  multiple: true;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (value: string[]) => void;
}

export type SelectProps = SingleSelectProps | MultipleSelectProps;

/** Space between the trigger and the list, as in the Angular dropdown positions. */
const OFFSET = 4;

/**
 * A select: a field-like button that opens a list of options.
 *
 * ```tsx
 * <FormField label="Country">
 *   <Select options={countries} value={country} onChange={setCountry} placeholder="Choose a country" />
 * </FormField>
 * <Select options={tags} multiple defaultValue={['new']} label="Tags" name="tags" />
 * ```
 *
 * Controlled with `value` and `onChange`, or uncontrolled with `defaultValue`; with `name` it
 * submits with a native form. Behavior from React Aria's select hooks: the trigger is a button and
 * focus moves into the list while it is open (Angular's keeps focus on a combobox and moves an
 * active descendant). Typeahead, Home/End and Escape work in both.
 */
export function Select(props: SelectProps) {
  const {
    options,
    placeholder = '',
    disabled = false,
    invalid = false,
    label,
    name,
    className,
    onBlur,
  } = props;
  const field = useFormField();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const required = props.required ?? field?.required ?? false;
  const disabledKeys = options.filter((o) => o.disabled).map((o) => o.value);

  // One state hook for both modes; the props differ only in the value's shape.
  const stateProps = {
    items: options,
    children: (option: SelectOption) => (
      <Item key={option.value} textValue={option.label}>
        {option.label}
      </Item>
    ),
    disabledKeys,
    isDisabled: disabled,
    isRequired: required,
    onBlur,
  };
  const selectionMode: Mode = props.multiple ? 'multiple' : 'single';
  const onChange = props.onChange as ((value: string | null | string[]) => void) | undefined;
  const state = useSelectState<SelectOption, Mode>({
    ...stateProps,
    selectionMode,
    value: props.value,
    defaultValue: props.defaultValue,
    // Keys come back as strings, since every option value is one.
    onChange: onChange
      ? (value) =>
          onChange(Array.isArray(value) ? value.map(String) : value === null ? null : String(value))
      : undefined,
  });

  const { triggerProps, valueProps, menuProps, hiddenSelectProps } = useSelect(
    {
      ...stateProps,
      selectionMode,
      'aria-label': field ? undefined : label,
      name,
    },
    state,
    triggerRef,
  );
  const { buttonProps } = useButton(triggerProps, triggerRef);

  const chosen = new Set<Key>(state.selectionManager.selectedKeys);
  const text = options
    .filter((o) => chosen.has(o.value))
    .map((o) => o.label)
    .join(', ');
  // The label names the trigger first, then the chosen value.
  const labelledBy = field ? `${field.labelId} ${valueProps.id}` : buttonProps['aria-labelledby'];
  const describedBy = [props['aria-describedby'], ...(field?.describedBy ?? [])].filter(Boolean);

  return (
    <div className={cx('tes-select', className)}>
      {name && <HiddenSelect {...hiddenSelectProps} />}
      <button
        {...buttonProps}
        ref={triggerRef}
        id={props.id ?? field?.id ?? buttonProps.id}
        className="tes-select__trigger"
        data-tes-part="trigger"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy.length > 0 ? describedBy.join(' ') : undefined}
        // A button takes no aria-invalid: the field's error is in its description instead.
        data-invalid={invalid || field?.invalid || undefined}
        aria-disabled={disabled || undefined}
      >
        <span
          {...valueProps}
          className={cx('tes-select__text', !text && 'tes-select__placeholder')}
          data-tes-part="text"
        >
          {text || placeholder}
        </span>
        <Icon name="chevron-down" className="tes-select__chevron" data-tes-part="chevron" />
      </button>
      {state.isOpen && (
        <Popover state={state} triggerRef={triggerRef}>
          <ListBox
            {...menuProps}
            // Named like the trigger: by the field's label, or by `label`.
            aria-labelledby={field?.labelId}
            aria-label={field ? undefined : label}
            state={state}
          />
        </Popover>
      )}
    </div>
  );
}

interface PopoverProps {
  state: SelectState<SelectOption, Mode>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  children: ReactNode;
}

/** The list's container: placed below the trigger (above when there is no room), as wide as it. */
function Popover({ state, triggerRef, children }: PopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const { popoverProps, underlayProps } = usePopover(
    { triggerRef, popoverRef, placement: 'bottom start', offset: OFFSET },
    state,
  );
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => {
    setWidth(triggerRef.current?.offsetWidth);
  }, [triggerRef]);
  return (
    <Overlay>
      <div {...underlayProps} style={{ position: 'fixed', inset: 0 }} />
      <div {...popoverProps} ref={popoverRef} style={{ ...popoverProps.style, width }}>
        <DismissButton onDismiss={state.close} />
        {children}
        <DismissButton onDismiss={state.close} />
      </div>
    </Overlay>
  );
}

type ListBoxProps = Parameters<typeof useListBox>[0] & {
  state: SelectState<SelectOption, Mode>;
};

function ListBox({ state, ...props }: ListBoxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { listBoxProps } = useListBox(props, state, ref);
  return (
    <div {...listBoxProps} ref={ref} className="tes-select__panel" data-tes-part="panel">
      {[...state.collection].map((item) => (
        <Option key={item.key} itemKey={item.key} label={item.textValue} state={state} />
      ))}
    </div>
  );
}

interface OptionProps {
  itemKey: Key;
  label: string;
  state: SelectState<SelectOption, Mode>;
}

function Option({ itemKey, label, state }: OptionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { optionProps, isFocused } = useOption({ key: itemKey }, state, ref);
  return (
    <div
      {...optionProps}
      ref={ref}
      className="tes-select__option"
      data-tes-part="option"
      data-active={isFocused}
    >
      <span className="tes-select__option-label" data-tes-part="option-label">
        {label}
      </span>
      <Icon name="check" className="tes-select__check" data-tes-part="check" />
    </div>
  );
}
