import type { ComponentProps } from 'react';
import { cx } from '../cx.js';

export type RadioProps = Omit<ComponentProps<'input'>, 'type'>;

/**
 * A native radio button. Group radios by `name` inside a Fieldset: the arrow keys and the single
 * tab stop come from the browser.
 *
 * ```tsx
 * <Fieldset legend="Delivery">
 *   <Choice><Radio name="delivery" value="standard" /> Standard</Choice>
 *   <Choice><Radio name="delivery" value="express" /> Express</Choice>
 * </Fieldset>
 * ```
 */
export function Radio({ className, ...rest }: RadioProps) {
  return <input {...rest} type="radio" className={cx('tes-radio', className)} />;
}
