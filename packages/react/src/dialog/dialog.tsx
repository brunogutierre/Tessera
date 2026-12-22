'use client';
import { useRef } from 'react';
import type { ReactNode } from 'react';
import { FocusScope, Overlay, useDialog, useModalOverlay } from 'react-aria';
import { useOverlayTriggerState } from 'react-stately';
import type { OverlayTriggerState } from 'react-stately';
import { Button } from '../button/button.js';
import { Icon } from '../icon/icon.js';
import { useLabels } from '../provider.js';

export type DialogSize = 'sm' | 'md' | 'lg';

export interface DialogProps {
  /** Whether the dialog is shown. */
  open: boolean;
  /** Called with `false` when the dialog asks to close: Escape, the backdrop or the close button. */
  onOpenChange: (open: boolean) => void;
  /** The title, which also names the dialog. */
  heading: string;
  size?: DialogSize;
  /** Slides in from the inline-end edge, full height, instead of a centered modal. */
  drawer?: boolean;
  /** `alertdialog` for urgent confirmations; it cannot be dismissed with Escape or the backdrop. */
  role?: 'dialog' | 'alertdialog';
  /** Escape, the backdrop and the close button dismiss it. Defaults to true for `dialog`. */
  dismissible?: boolean;
  /** Actions, at the bottom: usually buttons that close the dialog. */
  footer?: ReactNode;
  children?: ReactNode;
}

/**
 * A modal dialog or drawer: a titled header with a close button, a scrolling body and an optional
 * footer for actions.
 *
 * ```tsx
 * <Dialog open={open} onOpenChange={setOpen} heading="Delete invoice?" role="alertdialog" size="sm"
 *   footer={<><Button onClick={() => setOpen(false)}>Cancel</Button>…</>}>
 *   <p>This cannot be undone.</p>
 * </Dialog>
 * ```
 *
 * Behavior from React Aria's modal hooks: focus moves into the dialog and is trapped there, returns
 * to the trigger on close, the page behind is hidden from assistive technology and does not scroll.
 * Rendered in a portal, so it follows the page theme, not a `data-tes-theme` scope.
 */
export function Dialog({ open, onOpenChange, ...rest }: DialogProps) {
  const state = useOverlayTriggerState({ isOpen: open, onOpenChange });
  if (!state.isOpen) return null;
  return (
    <Overlay>
      <ModalDialog {...rest} state={state} />
    </Overlay>
  );
}

interface ModalDialogProps extends Omit<DialogProps, 'open' | 'onOpenChange'> {
  state: OverlayTriggerState;
}

function ModalDialog({
  heading,
  size = 'md',
  drawer = false,
  role = 'dialog',
  dismissible = role === 'dialog',
  footer,
  children,
  state,
}: ModalDialogProps) {
  const labels = useLabels();
  const ref = useRef<HTMLDivElement>(null);
  const { modalProps, underlayProps } = useModalOverlay(
    { isDismissable: dismissible, isKeyboardDismissDisabled: !dismissible },
    state,
    ref,
  );
  const { dialogProps, titleProps } = useDialog({ role }, ref);

  return (
    <div {...underlayProps} className="tes-dialog-overlay" data-drawer={drawer || undefined}>
      <div
        {...modalProps}
        {...dialogProps}
        ref={ref}
        // React Aria hides the page behind (aria-hidden); aria-modal also tells assistive
        // technology the dialog is modal, as the Angular CDK dialog does.
        aria-modal="true"
        className="tes-dialog"
        data-size={size}
        data-drawer={drawer || undefined}
      >
        {/* Focus starts on the first control, as with the Angular CDK dialog. */}
        <FocusScope autoFocus>
          <div className="tes-dialog__header" data-tes-part="header">
            <h2 {...titleProps} className="tes-dialog__title" data-tes-part="title">
              {heading}
            </h2>
            {dismissible && (
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                type="button"
                aria-label={labels.close}
                onClick={state.close}
              >
                <Icon name="x" />
              </Button>
            )}
          </div>
          <div className="tes-dialog__body" data-tes-part="body">
            {children}
          </div>
          <div className="tes-dialog__footer" data-tes-part="footer">
            {footer}
          </div>
        </FocusScope>
      </div>
    </div>
  );
}
