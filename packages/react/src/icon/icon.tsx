import type { ComponentProps } from 'react';
import { cx } from '../cx.js';
import { ICONS } from './icons.js';
import type { IconName } from './icons.js';

export interface IconProps extends Omit<ComponentProps<'span'>, 'children'> {
  name: IconName;
  /** Accessible name. Without it the icon is decorative. */
  label?: string;
}

/**
 * An inline SVG icon from Tessera's built-in set. Decorative by default (hidden from assistive
 * technology); give it a `label` when the icon alone carries meaning.
 *
 * ```tsx
 * <Icon name="search" />
 * <Icon name="triangle-alert" label="Warning" />
 * ```
 *
 * Size follows the font size (`1.25em`); override with `--tes-icon-size`.
 */
export function Icon({ name, label, className, ...rest }: IconProps) {
  return (
    <span
      {...rest}
      className={cx('tes-icon', className)}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      // Horizontal arrows and chevrons point the other way in right-to-left layouts.
      data-directional={/-(left|right)$/.test(name) || undefined}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {ICONS[name].map((d, index) => (
          <path key={index} d={d} />
        ))}
      </svg>
    </span>
  );
}
