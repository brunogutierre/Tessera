'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import type { FocusEvent, KeyboardEvent, ReactNode, RefObject } from 'react';
import { FocusScope, useDialog, useLocale } from 'react-aria';
import { useOverlayTriggerState } from 'react-stately';
import { Button } from '../button/button.js';
import { Calendar } from '../calendar/calendar.js';
import { cx } from '../cx.js';
import { datePattern, formatDate, parseDate } from '../date.js';
import type { IsoDate } from '../date.js';
import { Icon } from '../icon/icon.js';
import { Input } from '../input/input.js';
import { Popover } from '../popover/popover.js';
import { useLabels } from '../provider.js';

export interface DatePickerProps {
  /** An ISO date (`YYYY-MM-DD`) or null. */
  value?: IsoDate | null;
  defaultValue?: IsoDate | null;
  onChange?: (value: IsoDate | null) => void;
  /** Earliest and latest dates that can be typed or picked. */
  min?: IsoDate;
  max?: IsoDate;
  /** The numeric format typed and shown, and the calendar's names; the provider locale by default. */
  locale?: string;
  /** Accessible name when the date picker is not inside a FormField. */
  label?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  /** The input's id. From the surrounding FormField, or generated, when omitted. */
  id?: string;
  /** Form field name of the input, which submits the typed text. */
  name?: string;
  className?: string;
  /** Called when focus leaves the whole date picker (not while it moves into the calendar). */
  onBlur?: () => void;
}

/**
 * A date field: type the date in the locale's numeric format, or pick it from a calendar.
 *
 * ```tsx
 * <FormField label="Due date">
 *   <DatePicker value={due} onChange={setDue} min="2026-01-01" />
 * </FormField>
 * ```
 *
 * The value is an ISO date (`YYYY-MM-DD`) or null, so it has no time zone and serializes as is.
 * Typed text is read on blur or Enter; text that is not a date, or is out of range, marks the
 * field invalid and clears the value. The calendar opens in a dialog popover with focus on the
 * selected day (APG date picker dialog); Escape closes it and focus returns to the calendar
 * button. The markup matches the Angular `tes-date-picker`.
 */
export function DatePicker({
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  locale: localeProp,
  label,
  disabled = false,
  required,
  invalid = false,
  id,
  name,
  className,
  onBlur,
}: DatePickerProps) {
  const labels = useLabels();
  const { locale: providerLocale } = useLocale();
  const locale = localeProp ?? providerLocale;
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Closing by a pick or Escape returns focus to the calendar button, once the panel is gone.
  const refocus = useRef(false);
  const state = useOverlayTriggerState({
    onOpenChange: (open) => {
      if (!open && panel.current?.contains(document.activeElement)) refocus.current = true;
    },
  });

  useLayoutEffect(() => {
    if (state.isOpen || !refocus.current) return;
    refocus.current = false;
    // After React Aria has restored the page it hid while the dialog was open.
    requestAnimationFrame(() => toggle.current?.focus());
  });

  const [own, setOwn] = useState(defaultValue);
  const current = value === undefined ? own : value;
  const shown = current ? formatDate(current, locale) : '';
  // What the field shows: the typed text while editing or when rejected, else the value.
  const [typed, setTyped] = useState<string | null>(null);
  const [rejected, setRejected] = useState(false);
  const [textFor, setTextFor] = useState(current);
  if (textFor !== current) {
    setTextFor(current);
    setTyped(null);
  }

  function set(next: IsoDate | null) {
    setOwn(next);
    if (next !== current) onChange?.(next);
  }

  function commit() {
    if (typed === null) return;
    const parsed = typed.trim() === '' ? null : parseDate(typed, locale);
    const accepted = parsed !== null && !((!!min && parsed < min) || (!!max && parsed > max));
    set(accepted ? parsed : null);
    setRejected(typed.trim() !== '' && !accepted);
    // An accepted date is shown normalized; rejected text stays for correction.
    setTyped(accepted ? null : typed);
  }

  function pick(date: IsoDate) {
    set(date);
    setTyped(null);
    setRejected(false);
    refocus.current = true;
    state.close();
  }

  const toggleLabel = current
    ? `${labels.chooseDate}, ${formatDate(current, locale, { dateStyle: 'long' })}`
    : labels.chooseDate;

  return (
    <div
      ref={host}
      className={cx('tes-date-picker', className)}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        const next = event.relatedTarget;
        if (!host.current?.contains(next) && !panel.current?.contains(next)) onBlur?.();
      }}
    >
      <div ref={field} className="tes-date-picker__field" data-tes-part="field">
        <Input
          id={id}
          name={name}
          className="tes-date-picker__input"
          data-tes-part="input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={typed ?? shown}
          placeholder={datePattern(locale)}
          disabled={disabled}
          required={required}
          invalid={invalid || rejected}
          aria-label={label}
          onChange={(event) => setTyped(event.target.value)}
          onBlur={commit}
          onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Enter') commit();
          }}
        />
        <Button
          ref={toggle}
          className="tes-date-picker__toggle"
          data-tes-part="toggle"
          variant="ghost"
          size="sm"
          iconOnly
          type="button"
          aria-haspopup="dialog"
          aria-expanded={state.isOpen}
          aria-label={toggleLabel}
          disabled={disabled}
          onClick={state.toggle}
        >
          <Icon name="calendar" />
        </Button>
      </div>
      {state.isOpen && (
        <Popover state={state} triggerRef={field}>
          <Panel ref={panel} label={labels.chooseDate}>
            <Calendar value={current} min={min} max={max} locale={locale} onChange={pick} />
          </Panel>
        </Popover>
      )}
    </div>
  );
}

interface PanelProps {
  ref: RefObject<HTMLDivElement | null>;
  label: string;
  children: ReactNode;
}

/** The dialog around the calendar: focus starts on the day that holds the tab stop. */
function Panel({ ref, label, children }: PanelProps) {
  const { dialogProps } = useDialog({ 'aria-label': label }, ref);
  useLayoutEffect(() => {
    ref.current?.querySelector<HTMLElement>('.tes-calendar__day[tabindex="0"]')?.focus();
  }, [ref]);
  return (
    <FocusScope contain>
      <div
        {...dialogProps}
        ref={ref}
        className="tes-date-picker__panel"
        data-tes-part="panel"
        aria-modal="true"
      >
        {children}
      </div>
    </FocusScope>
  );
}
