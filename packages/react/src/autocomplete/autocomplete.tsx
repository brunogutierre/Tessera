'use client';
import { useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useComboBox, useListBox, useOption } from 'react-aria';
import { Item, useComboBoxState } from 'react-stately';
import type { ComboBoxState, Key } from 'react-stately';
import { cx } from '../cx.js';
import { useFormField } from '../form-field/form-field.js';
import { Input } from '../input/input.js';
import { Popover } from '../popover/popover.js';
import { useLabels } from '../provider.js';
import type { SelectOption } from '../select/select.js';

/** Decides whether an option matches what was typed. */
export type OptionFilter = (option: SelectOption, query: string) => boolean;

/** Case- and accent-insensitive "contains" on the label. */
export const containsFilter: OptionFilter = (option, query) => {
  const normalize = (text: string): string =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase();
  return normalize(option.label).includes(normalize(query.trim()));
};

export interface AutocompleteProps {
  options: readonly SelectOption[];
  /** The chosen option's value, or null while the text matches no choice. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  placeholder?: string;
  /** Which options match the typed text; a case- and accent-insensitive "contains" by default. */
  filter?: OptionFilter;
  disabled?: boolean;
  /** Marks the field required (also read from a surrounding FormField). */
  required?: boolean;
  /** Marks the field invalid outside a FormField (or in addition to its error). */
  invalid?: boolean;
  /** Accessible name when the autocomplete is not inside a FormField. */
  label?: string;
  /** The input's id. From the surrounding FormField, or generated, when omitted. */
  id?: string;
  className?: string;
  onBlur?: () => void;
}

/**
 * A text field that suggests options as you type (an editable combobox with a list popup).
 *
 * ```tsx
 * <FormField label="Destination city">
 *   <Autocomplete options={cities} value={city} onChange={setCity} placeholder="Start typing" />
 * </FormField>
 * ```
 *
 * The value is the chosen option's value, or null while the text matches no choice. Typing that
 * no longer matches the chosen option clears it. Behavior from React Aria's combobox hooks: focus
 * stays in the input while the arrows move through the suggestions (active descendant), Enter
 * chooses and Escape closes, as in the Angular `tes-autocomplete`, whose markup this matches.
 */
export function Autocomplete({
  options,
  value,
  defaultValue = null,
  onChange,
  placeholder = '',
  filter = containsFilter,
  disabled = false,
  required,
  invalid = false,
  label,
  id,
  className,
  onBlur,
}: AutocompleteProps) {
  const labels = useLabels();
  const field = useFormField();
  const inputRef = useRef<HTMLInputElement>(null);
  const listBoxRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [own, setOwn] = useState(defaultValue);
  const current = value === undefined ? own : value;
  const chosenLabel = options.find((option) => option.value === current)?.label ?? '';
  // What is typed in the field; it follows the chosen option's label when the value changes.
  const [query, setQuery] = useState(chosenLabel);
  const [queryFor, setQueryFor] = useState(current);
  if (queryFor !== current) {
    setQueryFor(current);
    setQuery(chosenLabel);
  }
  const suggestions =
    query === chosenLabel ? options : options.filter((option) => filter(option, query));

  function set(next: string | null) {
    setOwn(next);
    setQueryFor(next);
    if (next !== current) onChange?.(next);
  }

  const state = useComboBoxState<SelectOption>({
    items: suggestions,
    children: (option: SelectOption) => (
      <Item key={option.value} textValue={option.label}>
        {option.label}
      </Item>
    ),
    disabledKeys: options.filter((option) => option.disabled).map((option) => option.value),
    inputValue: query,
    onInputChange: (text) => {
      // Typing that no longer matches the chosen option clears the choice.
      if (current !== null && text !== chosenLabel) set(null);
      setQuery(text);
    },
    selectedKey: current,
    onSelectionChange: (key: Key | null) => {
      if (key === null) return;
      const chosen = String(key);
      set(chosen);
      setQuery(options.find((option) => option.value === chosen)?.label ?? '');
    },
    // The suggestions are filtered here, by `filter`.
    defaultFilter: () => true,
    allowsEmptyCollection: true,
    isDisabled: disabled,
  });

  const { inputProps, listBoxProps } = useComboBox(
    {
      inputRef,
      listBoxRef,
      popoverRef,
      'aria-label': field ? undefined : label,
      isDisabled: disabled,
      onBlur: () => onBlur?.(),
    },
    state,
  );

  return (
    <div className={cx('tes-autocomplete', className)}>
      <Input
        {...inputProps}
        // React Aria's numeric `size` attribute; the field keeps its Tessera size.
        size={undefined}
        ref={inputRef}
        id={id ?? field?.id ?? inputProps.id}
        // React Aria labels the input by its own label element; a FormField's label uses `for`.
        aria-labelledby={field ? undefined : inputProps['aria-labelledby']}
        // Only the field's hint and error describe it, as in Angular; React Aria would add its
        // own hidden descriptions.
        aria-describedby={undefined}
        type={undefined}
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={state.isOpen}
        aria-disabled={disabled ? 'true' : 'false'}
        placeholder={placeholder}
        required={required}
        invalid={invalid}
      />
      {state.isOpen && (
        <Popover state={state} triggerRef={inputRef} popoverRef={popoverRef} matchWidth nonModal>
          {/* Pressing in the panel must not take focus from the input. */}
          {/* eslint-disable-next-line jsx-a11y-x/no-static-element-interactions */}
          <div
            className="tes-autocomplete__panel"
            data-tes-part="panel"
            onMouseDown={(event) => event.preventDefault()}
          >
            <List {...listBoxProps} listBoxRef={listBoxRef} state={state} />
            {state.collection.size === 0 && (
              <p className="tes-autocomplete__empty" data-tes-part="empty" role="status">
                {labels.noResults}
              </p>
            )}
          </div>
        </Popover>
      )}
    </div>
  );
}

type ListProps = Parameters<typeof useListBox>[0] & {
  listBoxRef: RefObject<HTMLDivElement | null>;
  state: ComboBoxState<SelectOption>;
};

function List({ listBoxRef, state, ...props }: ListProps) {
  const { listBoxProps } = useListBox(props, state, listBoxRef);
  return (
    <div {...listBoxProps} ref={listBoxRef} className="tes-autocomplete__list" data-tes-part="list">
      {[...state.collection].map((item) => (
        <Option key={item.key} itemKey={item.key} label={item.textValue} state={state} />
      ))}
    </div>
  );
}

interface OptionProps {
  itemKey: Key;
  label: string;
  state: ComboBoxState<SelectOption>;
}

function Option({ itemKey, label, state }: OptionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { optionProps, isFocused } = useOption({ key: itemKey }, state, ref);
  return (
    <div
      {...optionProps}
      ref={ref}
      className="tes-autocomplete__option"
      data-tes-part="option"
      data-active={isFocused}
    >
      {label}
    </div>
  );
}
