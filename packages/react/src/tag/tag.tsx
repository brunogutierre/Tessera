'use client';
import { Children, isValidElement } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../cx.js';
import { Icon } from '../icon/icon.js';
import { useLabels } from '../provider.js';

export interface TagProps extends ComponentProps<'span'> {
  /** Called when the remove button is pressed. Its presence shows the button. */
  onRemove?: () => void;
  disabled?: boolean;
  /**
   * The remove button's accessible name. Defaults to the `remove` label with the tag's text
   * ("Remove Invoices"); set it when the children hold no text.
   */
  removeLabel?: string;
}

/** The text a screen reader would read from `children`, without rendering them. */
function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') return String(child);
      if (isValidElement<{ children?: ReactNode }>(child)) return textOf(child.props.children);
      return '';
    })
    .join('');
}

/**
 * A keyword or filter chip, removable when it has `onRemove`.
 *
 * ```tsx
 * <Tag>Invoices</Tag>
 * <Tag onRemove={() => drop(filter)}>{filter}</Tag>
 * ```
 */
export function Tag({
  onRemove,
  disabled = false,
  removeLabel,
  className,
  children,
  ...rest
}: TagProps) {
  const labels = useLabels();
  return (
    <span {...rest} className={cx('tes-tag', className)} data-disabled={disabled || undefined}>
      <span className="tes-tag__label" data-tes-part="label">
        {children}
      </span>
      {onRemove && (
        <button
          type="button"
          className="tes-tag__remove"
          data-tes-part="remove"
          aria-label={removeLabel ?? labels.remove(textOf(children).trim())}
          disabled={disabled}
          onClick={onRemove}
        >
          <Icon name="x" />
        </button>
      )}
    </span>
  );
}
