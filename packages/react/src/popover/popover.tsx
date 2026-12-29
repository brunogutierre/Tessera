'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { DismissButton, Overlay, usePopover } from 'react-aria';
import type { OverlayTriggerState } from 'react-stately';

/** Space between the trigger and the panel, as in the Angular dropdown positions. */
const OFFSET = 4;

interface PopoverProps {
  state: OverlayTriggerState;
  triggerRef: RefObject<HTMLElement | null>;
  /** Makes the popover as wide as its trigger (a select's list). */
  matchWidth?: boolean;
  /** The panel element, for hooks that need it too (a combobox's). Created when omitted. */
  popoverRef?: RefObject<HTMLDivElement | null>;
  /**
   * Leaves the page usable while open: no underlay and nothing hidden, so typing continues in a
   * combobox's input.
   */
  nonModal?: boolean;
  children: ReactNode;
}

/**
 * The container of a dropdown panel (Select's list, Menu's actions): in a portal, below the
 * trigger at its start edge, or above it when there is no room. Pressing outside, Escape and the
 * hidden dismiss buttons close it; the page behind is hidden from assistive technology while open.
 * Internal: the panel inside carries the Tessera class and the look.
 */
export function Popover({
  state,
  triggerRef,
  matchWidth = false,
  popoverRef: externalRef,
  nonModal = false,
  children,
}: PopoverProps) {
  const ownRef = useRef<HTMLDivElement>(null);
  const popoverRef = externalRef ?? ownRef;
  const { popoverProps, underlayProps } = usePopover(
    { triggerRef, popoverRef, placement: 'bottom start', offset: OFFSET, isNonModal: nonModal },
    state,
  );
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => {
    if (matchWidth) setWidth(triggerRef.current?.offsetWidth);
  }, [matchWidth, triggerRef]);
  return (
    <Overlay>
      {!nonModal && <div {...underlayProps} style={{ position: 'fixed', inset: 0 }} />}
      <div {...popoverProps} ref={popoverRef} style={{ ...popoverProps.style, width }}>
        {!nonModal && <DismissButton onDismiss={state.close} />}
        {children}
        <DismissButton onDismiss={state.close} />
      </div>
    </Overlay>
  );
}
