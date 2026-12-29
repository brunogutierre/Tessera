'use client';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useLocale } from 'react-aria';
import { Button } from '../button/button.js';
import { cx } from '../cx.js';
import {
  addDays,
  addMonths,
  firstDayOfWeek,
  formatDate,
  monthWeeks,
  todayIso,
  weekday,
} from '../date.js';
import type { IsoDate } from '../date.js';
import { Icon } from '../icon/icon.js';
import { useLabels } from '../provider.js';

export interface CalendarProps {
  /** The picked date, `YYYY-MM-DD`. */
  value?: IsoDate | null;
  defaultValue?: IsoDate | null;
  /** Called with the picked date, also when it is already the value. */
  onChange?: (value: IsoDate) => void;
  /** Earliest and latest selectable dates. */
  min?: IsoDate | null;
  max?: IsoDate | null;
  /** The date marked as today; defaults to the current date. */
  today?: IsoDate;
  /** Month and weekday names and the first day of the week; the provider locale by default. */
  locale?: string;
  className?: string;
}

function clamp(iso: IsoDate, min?: IsoDate | null, max?: IsoDate | null): IsoDate {
  if (min && iso < min) return min;
  if (max && iso > max) return max;
  return iso;
}

/** The date `key` moves the active day to, or null when the key does nothing in the grid. */
export function calendarMove(
  key: string,
  shift: boolean,
  active: IsoDate,
  locale: string,
  rtl: boolean,
): IsoDate | null {
  const forward = rtl ? -1 : 1;
  const column = (weekday(active) - firstDayOfWeek(locale) + 7) % 7;
  switch (key) {
    case 'ArrowRight':
      return addDays(active, forward);
    case 'ArrowLeft':
      return addDays(active, -forward);
    case 'ArrowDown':
      return addDays(active, 7);
    case 'ArrowUp':
      return addDays(active, -7);
    case 'Home':
      return addDays(active, -column);
    case 'End':
      return addDays(active, 6 - column);
    case 'PageDown':
      return addMonths(active, shift ? 12 : 1);
    case 'PageUp':
      return addMonths(active, shift ? -12 : -1);
    default:
      return null;
  }
}

/**
 * A month grid to pick one date (`YYYY-MM-DD`).
 *
 * ```tsx
 * <Calendar value={date} onChange={setDate} min="2026-01-01" />
 * ```
 *
 * Keyboard follows the APG date grid: the arrow keys move by day and week (flipped in
 * right-to-left text), Home and End go to the start and end of the week, Page Up and Page Down
 * change the month, with Shift the year; Enter or Space picks. One day holds the tab stop. The
 * markup matches the Angular `tes-calendar`.
 */
export function Calendar({
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  today: todayProp,
  locale: localeProp,
  className,
}: CalendarProps) {
  const labels = useLabels();
  const { locale: providerLocale, direction } = useLocale();
  const locale = localeProp ?? providerLocale;
  const today = todayProp ?? todayIso();
  const headingId = useId();
  const root = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const [own, setOwn] = useState(defaultValue);
  const current = value === undefined ? own : value;
  // The day that holds the tab stop; its month is the one shown. It follows the value until the
  // person moves, and again whenever the value changes.
  const [moving, setMoving] = useState<IsoDate | null>(null);
  const [shownFor, setShownFor] = useState(current);
  if (shownFor !== current) {
    setShownFor(current);
    setMoving(null);
  }
  const active = clamp(moving ?? current ?? today, min, max);

  useLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    root.current?.querySelector<HTMLElement>(`[data-date="${active}"]`)?.focus();
  });

  const first = firstDayOfWeek(locale);
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const day = addDays('2024-01-07', first + i); // a Sunday
    return {
      short: formatDate(day, locale, { weekday: 'short' }),
      long: formatDate(day, locale, { weekday: 'long' }),
    };
  });
  const weeks = monthWeeks(active.slice(0, 7), first);

  function pick(iso: IsoDate) {
    setMoving(iso);
    setOwn(iso);
    onChange?.(iso);
  }

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!(event.target as HTMLElement).classList.contains('tes-calendar__day')) return;
    const next = calendarMove(event.key, event.shiftKey, active, locale, direction === 'rtl');
    if (next === null) return;
    event.preventDefault();
    const clamped = clamp(next, min, max);
    if (clamped === active) return;
    moved.current = true;
    setMoving(clamped);
  }

  return (
    // The days are the interactive elements; the calendar only routes their arrow keys.
    // eslint-disable-next-line jsx-a11y-x/no-static-element-interactions
    <div ref={root} className={cx('tes-calendar', className)} onKeyDown={keyDown}>
      <div className="tes-calendar__header" data-tes-part="header">
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          type="button"
          aria-label={labels.previousMonth}
          onClick={() => setMoving(clamp(addMonths(active, -1), min, max))}
        >
          <Icon name="chevron-left" />
        </Button>
        <div
          className="tes-calendar__title"
          data-tes-part="title"
          id={headingId}
          aria-live="polite"
        >
          {formatDate(active, locale, { month: 'long', year: 'numeric' })}
        </div>
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          type="button"
          aria-label={labels.nextMonth}
          onClick={() => setMoving(clamp(addMonths(active, 1), min, max))}
        >
          <Icon name="chevron-right" />
        </Button>
      </div>
      <table
        className="tes-calendar__grid"
        data-tes-part="grid"
        role="grid"
        aria-labelledby={headingId}
      >
        <thead>
          <tr>
            {weekdays.map((day) => (
              <th key={day.long} scope="col" abbr={day.long}>
                {day.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, row) => (
            // Weeks are positions in the month, not items: the index is their identity.
            <tr key={row}>
              {week.map((iso, column) => (
                <td
                  key={column}
                  role="gridcell"
                  aria-selected={iso === null ? undefined : iso === current}
                >
                  {iso !== null && (
                    <button
                      type="button"
                      className="tes-calendar__day"
                      data-tes-part="day"
                      data-date={iso}
                      tabIndex={iso === active ? 0 : -1}
                      aria-label={formatDate(iso, locale, { dateStyle: 'full' })}
                      aria-current={iso === today ? 'date' : undefined}
                      disabled={(!!min && iso < min) || (!!max && iso > max)}
                      onClick={() => pick(iso)}
                    >
                      {Number(iso.slice(8))}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
