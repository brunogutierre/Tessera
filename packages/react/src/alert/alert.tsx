'use client';
import type { ComponentProps, ReactNode } from 'react';
import { Button } from '../button/button.js';
import { cx } from '../cx.js';
import { Icon } from '../icon/icon.js';
import type { IconName } from '../icon/icons.js';
import type { StatusTone } from '../labels.js';
import { useLabels } from '../provider.js';

export type AlertLive = 'off' | 'polite' | 'assertive';

const TONE_ICONS: Record<StatusTone, IconName> = {
  info: 'info',
  success: 'circle-check',
  warning: 'triangle-alert',
  danger: 'circle-alert',
};

export interface AlertProps extends ComponentProps<'div'> {
  /** Defaults to `info`. */
  tone?: StatusTone;
  heading?: ReactNode;
  /** Announce the alert when it appears: `polite` → role `status`, `assertive` → role `alert`. */
  live?: AlertLive;
  /** Shows a dismiss button that calls it; removing the alert is up to the app. */
  onDismiss?: () => void;
}

/**
 * An inline message about the page or a task.
 *
 * ```tsx
 * <Alert tone="warning" heading="Payment overdue">Invoice INV-0184 was due on 30 Nov.</Alert>
 * <Alert tone="success" live="polite" onDismiss={() => setSaved(false)}>Saved.</Alert>
 * ```
 *
 * The tone is spoken before the content ("Warning: Payment overdue…"), so it never depends on
 * color or icon alone. Use `live` only for alerts that appear in response to something: `polite`
 * (role `status`) for confirmations, `assertive` (role `alert`) for errors that need attention now.
 */
export function Alert({
  tone = 'info',
  heading,
  live = 'off',
  onDismiss,
  className,
  children,
  ...rest
}: AlertProps) {
  const labels = useLabels();
  const toneLabel = <span className="tes-visually-hidden">{labels.tones[tone]}: </span>;
  return (
    <div
      {...rest}
      className={cx('tes-alert', className)}
      data-tone={tone}
      role={live === 'assertive' ? 'alert' : live === 'polite' ? 'status' : undefined}
    >
      <Icon className="tes-alert__icon" data-tes-part="icon" name={TONE_ICONS[tone]} />
      <div className="tes-alert__content" data-tes-part="content">
        {heading ? (
          <p className="tes-alert__heading" data-tes-part="heading">
            {toneLabel}
            {heading}
          </p>
        ) : (
          toneLabel
        )}
        <div className="tes-alert__body" data-tes-part="body">
          {children}
        </div>
      </div>
      {onDismiss && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          iconOnly
          className="tes-alert__dismiss"
          data-tes-part="dismiss"
          aria-label={labels.dismiss}
          onClick={onDismiss}
        >
          <Icon name="x" />
        </Button>
      )}
    </div>
  );
}
