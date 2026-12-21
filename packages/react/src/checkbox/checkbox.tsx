'use client';
import type { ComponentProps, Ref } from 'react';
import { cx } from '../cx.js';

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  /** The mixed state ("some selected"). Only settable from script, so it is a prop. */
  indeterminate?: boolean;
}

/**
 * A native checkbox: `checked`, `defaultChecked`, `disabled` and validation stay native, so it
 * works controlled, uncontrolled and with any form library. Label it with Choice.
 *
 * ```tsx
 * <Choice><Checkbox name="newsletter" /> Newsletter</Choice>
 * ```
 *
 * The check mark is cut out of the filled box with a CSS mask, so it always shows the surface
 * behind it: light on light themes, dark on dark ones, with no image per theme.
 */
export function Checkbox({ indeterminate = false, className, ref, ...rest }: CheckboxProps) {
  // A new callback each render, so React calls it again and the property follows the prop.
  const setRef = (node: HTMLInputElement | null) => {
    if (node) node.indeterminate = indeterminate;
    return assignRef(ref, node);
  };
  return <input {...rest} ref={setRef} type="checkbox" className={cx('tes-checkbox', className)} />;
}

/** Hands the element to the app's ref too, and returns its cleanup when it has one. */
function assignRef<T>(ref: Ref<T> | undefined, value: T | null): (() => void) | undefined {
  if (typeof ref === 'function') {
    const cleanup = ref(value);
    return typeof cleanup === 'function' ? cleanup : undefined;
  }
  if (ref) ref.current = value;
  return undefined;
}
