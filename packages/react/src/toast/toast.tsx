'use client';
import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useToast, useToastRegion } from 'react-aria';
import { ToastQueue, useToastQueue } from 'react-stately';
import type { QueuedToast, ToastState } from 'react-stately';
import { Button } from '../button/button.js';
import { Icon } from '../icon/icon.js';
import type { IconName } from '../icon/icons.js';
import type { StatusTone } from '../labels.js';
import { useLabels } from '../provider.js';

export interface ToastOptions {
  message: string;
  tone?: StatusTone;
  /** One action, such as "Undo". A toast with an action stays until it is used or dismissed. */
  action?: { label: string; run: () => void };
  /** Milliseconds before it disappears; 0 keeps it until dismissed. Default 5000. */
  duration?: number;
}

/** Handle returned by `toaster.show()`. */
export interface ToastRef {
  dismiss(): void;
}

interface ToastContent {
  message: string;
  tone: StatusTone;
  action?: { label: string; run: () => void };
}

const ICONS: Record<StatusTone, IconName> = {
  info: 'info',
  success: 'circle-check',
  warning: 'triangle-alert',
  danger: 'circle-alert',
};

/** The page's toasts. One queue per page, like Angular's root `TesToaster`. */
const queue = new ToastQueue<ToastContent>();

/**
 * Brief messages about a completed action ("Invoice sent"), shown by `<ToastStack />`.
 *
 * ```tsx
 * toaster.show({ message: 'Invoice sent', tone: 'success', action: { label: 'Undo', run: undo } });
 * ```
 *
 * Callable from anywhere, inside React or not (an event handler, a data layer).
 */
export const toaster = {
  show(options: ToastOptions): ToastRef {
    const duration = options.action ? 0 : (options.duration ?? 5000);
    const key = queue.add(
      { message: options.message, tone: options.tone ?? 'info', action: options.action },
      duration > 0 ? { timeout: duration } : undefined,
    );
    return { dismiss: () => queue.close(key) };
  },
};

/**
 * The stack of toasts, at the inline-end bottom of the page, above everything else (a manual
 * popover in the top layer). Render it once, near the root of the app.
 *
 * Behavior from React Aria's toast hooks: a landmark region (F6 reaches it), every toast is an
 * alert, timers pause while the pointer or keyboard focus is on the stack (WCAG 2.2.1), and focus
 * moves to the next toast when the focused one is dismissed. A toast with an action never times
 * out.
 */
export function ToastStack() {
  const state = useToastQueue(queue);
  if (state.visibleToasts.length === 0 || typeof document === 'undefined') return null;
  return createPortal(<Stack state={state} />, document.body);
}

function Stack({ state }: { state: ToastState<ToastContent> }) {
  const labels = useLabels();
  const hostRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLElement>(null);
  const { regionProps } = useToastRegion({ 'aria-label': labels.notifications }, state, regionRef);
  useLayoutEffect(() => {
    hostRef.current?.showPopover();
  }, []);
  return (
    <div ref={hostRef} popover="manual" className="tes-toast-stack" data-placement="page">
      <section
        {...regionProps}
        ref={regionRef}
        className="tes-toast-stack__stack"
        data-tes-part="stack"
      >
        <div className="tes-toast-stack__list" data-tes-part="list">
          {/* The queue lists the newest first; the stack shows it last, nearest the corner. */}
          {[...state.visibleToasts].reverse().map((toast) => (
            <Toast key={toast.key} toast={toast} state={state} />
          ))}
        </div>
      </section>
    </div>
  );
}

interface ToastProps {
  toast: QueuedToast<ToastContent>;
  state: ToastState<ToastContent>;
}

function Toast({ toast, state }: ToastProps) {
  const labels = useLabels();
  const ref = useRef<HTMLDivElement>(null);
  const { toastProps, contentProps, titleProps } = useToast({ toast }, state, ref);
  const { message, tone, action } = toast.content;
  const close = () => state.close(toast.key);
  return (
    <div
      {...toastProps}
      ref={ref}
      className="tes-toast-stack__toast"
      data-tes-part="toast"
      data-tone={tone}
    >
      <Icon name={ICONS[tone]} className="tes-toast-stack__icon" data-tes-part="icon" />
      <p
        {...contentProps}
        {...titleProps}
        className="tes-toast-stack__message"
        data-tes-part="message"
      >
        <span className="tes-visually-hidden">{labels.tones[tone]}: </span>
        {message}
      </p>
      {action && (
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => {
            action.run();
            close();
          }}
        >
          {action.label}
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        iconOnly
        type="button"
        className="tes-toast-stack__dismiss"
        data-tes-part="dismiss"
        aria-label={labels.dismiss}
        onClick={close}
      >
        <Icon name="x" />
      </Button>
    </div>
  );
}
