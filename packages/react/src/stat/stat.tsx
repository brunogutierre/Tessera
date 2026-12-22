'use client';
import type { ComponentProps } from 'react';
import { useNumberFormatter } from 'react-aria';
import { cx } from '../cx.js';
import { Icon } from '../icon/icon.js';
import { useLabels } from '../provider.js';

export type StatTrend = 'up' | 'down' | 'flat';

export interface StatProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: string;
  /** The figure, already formatted by the app (currency, units, compact notation). */
  value: string;
  /** Change as a ratio: 0.125 is +12.5%. */
  delta?: number;
  /** Context for the change, such as "vs last month". */
  deltaLabel?: string;
  /** Which direction is good news; costs and churn are `down`. Defaults to `up`. */
  positive?: 'up' | 'down';
}

const DELTA_FORMAT: Intl.NumberFormatOptions = {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
};

/**
 * A key figure with an optional change.
 *
 * ```tsx
 * <Stat label="Revenue" value="$1.24M" delta={0.125} deltaLabel="vs last month" />
 * <Stat label="Churn" value="2.1%" delta={-0.004} positive="down" />
 * ```
 *
 * `delta` is a ratio (0.125 → "+12.5%"), formatted for the locale of `TesseraProvider`.
 * `positive` says which direction is good, which picks the color; the direction itself is also
 * spoken ("increase").
 */
export function Stat({
  label,
  value,
  delta,
  deltaLabel,
  positive = 'up',
  className,
  ...rest
}: StatProps) {
  const labels = useLabels();
  const format = useNumberFormatter(DELTA_FORMAT);
  const change = delta ?? 0;
  const trend: StatTrend = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
  const direction = trend === 'flat' ? null : trend === 'up' ? labels.increase : labels.decrease;
  return (
    <div {...rest} className={cx('tes-stat', className)}>
      <span className="tes-stat__label" data-tes-part="label">
        {label}
      </span>
      <span className="tes-stat__value" data-tes-part="value">
        {value}
      </span>
      {delta !== undefined && (
        <span
          className="tes-stat__delta"
          data-tes-part="delta"
          data-trend={trend}
          data-good={trend === 'flat' ? undefined : String(trend === positive)}
        >
          {trend !== 'flat' && <Icon name={trend === 'up' ? 'trending-up' : 'trending-down'} />}
          {format.format(change)}
          {direction && <span className="tes-visually-hidden"> {direction}</span>}
          {deltaLabel && (
            <span className="tes-stat__context" data-tes-part="context">
              {' '}
              {deltaLabel}
            </span>
          )}
        </span>
      )}
    </div>
  );
}
