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
  children: ReactNode;
}

/**
 * The container of a dropdown panel (Select's list, Menu's actions): in a portal, below the
 * trigger at its start edge, or above it when there is no room. Pressing outside, Escape and the
 * hidden dismiss buttons close it; the page behind is hidden from assistive technology while open.
 * Internal: the panel inside carries the Tessera class and the look.
 */
export function Popover({ state, triggerRef, matchWidth = false, children }: PopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const { popoverProps, underlayProps } = usePopover(
    { triggerRef, popoverRef, placement: 'bottom start', offset: OFFSET },
    state,
  );
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => {
    if (matchWidth) setWidth(triggerRef.current?.offsetWidth);
  }, [matchWidth, triggerRef]);
  return (
    <Overlay>
      <div {...underlayProps} style={{ position: 'fixed', inset: 0 }} />
      <div {...popoverProps} ref={popoverRef} style={{ ...popoverProps.style, width }}>
        <DismissButton onDismiss={state.close} />
        {children}
        <DismissButton onDismiss={state.close} />
      </div>
    </Overlay>
  );
}
