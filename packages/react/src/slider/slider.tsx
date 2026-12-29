'use client';
import type { ComponentProps } from 'react';
import { assignRef } from '../assign-ref.js';
import { cx } from '../cx.js';

export type SliderProps = Omit<ComponentProps<'input'>, 'type'>;

/** Sets the filled part of the track from the input's value, min and max. */
function syncFill(input: HTMLInputElement): void {
  const { min, max, valueAsNumber } = input;
  const low = min === '' ? 0 : Number(min);
  const high = max === '' ? 100 : Number(max);
  const ratio = high > low ? (valueAsNumber - low) / (high - low) : 0;
  input.style.setProperty('--_fill', `${String(Math.min(Math.max(ratio, 0), 1) * 100)}%`);
}

/**
 * A native range input. Value, `min`, `max`, `step`, keyboard and form behavior stay native, so
 * it works controlled, uncontrolled and with any form library.
 *
 * ```tsx
 * <label htmlFor="risk">Risk tolerance</label>
 * <Slider id="risk" min={0} max={10} value={risk} onChange={(e) => setRisk(e.target.valueAsNumber)} />
 * ```
 *
 * The filled part of the track follows the value, including values set from code: it is set
 * after each render and on each input, never in the server markup.
 */
export function Slider({ className, ref, onInput, ...rest }: SliderProps) {
  // A new callback each render, so React calls it again and the fill follows a new value prop.
  const setRef = (node: HTMLInputElement | null) => {
    if (node) syncFill(node);
    return assignRef(ref, node);
  };
  return (
    <input
      {...rest}
      ref={setRef}
      type="range"
      className={cx('tes-slider', className)}
      onInput={(event) => {
        syncFill(event.currentTarget);
        onInput?.(event);
      }}
    />
  );
}
