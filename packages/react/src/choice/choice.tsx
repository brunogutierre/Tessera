import type { ComponentProps } from 'react';
import { cx } from '../cx.js';

export type ChoiceProps = ComponentProps<'label'>;

/**
 * The label around a Checkbox, Radio or Switch and its text: clicking the text toggles the
 * control, and the control is named by it.
 *
 * ```tsx
 * <Choice><Checkbox /> Email me a copy of each invoice</Choice>
 * ```
 */
export function Choice({ className, ...rest }: ChoiceProps) {
  // The control arrives in `children`, which the rule cannot see.
  // eslint-disable-next-line jsx-a11y-x/label-has-associated-control
  return <label {...rest} className={cx('tes-choice', className)} />;
}
