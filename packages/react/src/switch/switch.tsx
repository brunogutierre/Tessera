import type { ComponentProps } from 'react';
import { cx } from '../cx.js';

export type SwitchProps = Omit<ComponentProps<'input'>, 'type' | 'role'>;

/**
 * A native checkbox announced as a switch (`role="switch"`). Use it for settings that apply at
 * once; use a Checkbox for choices submitted with a form.
 *
 * ```tsx
 * <Choice><Switch defaultChecked /> Price alerts</Choice>
 * ```
 */
export function Switch({ className, ...rest }: SwitchProps) {
  return <input {...rest} type="checkbox" role="switch" className={cx('tes-switch', className)} />;
}
