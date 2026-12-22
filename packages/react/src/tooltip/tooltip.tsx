'use client';
import { Children, cloneElement, useId, useRef } from 'react';
import type { ReactElement, Ref } from 'react';
import {
  Overlay,
  mergeProps,
  useObjectRef,
  useOverlayPosition,
  useTooltip,
  useTooltipTrigger,
} from 'react-aria';
import { useTooltipTriggerState } from 'react-stately';

/** Props a tooltip trigger must accept: a focusable element, such as Button. */
interface TriggerProps {
  ref?: Ref<HTMLElement>;
  'aria-describedby'?: string;
}

export interface TooltipProps {
  /** The description. Plain text: never essential or interactive content. */
  text: string;
  /** Delay before showing on hover, in milliseconds. Keyboard focus shows it at once. */
  delay?: number;
  /** One focusable element, such as a Button. */
  children: ReactElement<TriggerProps>;
}

/** Grace period after the pointer leaves, so it can travel onto the tooltip (WCAG 1.4.13). */
const CLOSE_DELAY = 100;

/**
 * A short description shown on hover and keyboard focus.
 *
 * ```tsx
 * <Tooltip text="Export as CSV">
 *   <Button iconOnly aria-label="Export"><Icon name="download" /></Button>
 * </Tooltip>
 * ```
 *
 * Follows WCAG 1.4.13: Escape dismisses it, the pointer can move onto it without it closing, and
 * it stays until the pointer or focus leaves. The text is always the trigger's accessible
 * description (`aria-describedby`), so screen readers get it without the tooltip being visible.
 * Behavior from React Aria's tooltip hooks; placement above the trigger, flipped below when there
 * is no room.
 */
export function Tooltip({ text, delay = 400, children }: TooltipProps) {
  const options = { delay, closeDelay: CLOSE_DELAY };
  const state = useTooltipTriggerState(options);
  const child = Children.only(children);
  // Our ref on the trigger, which also keeps the child's own ref up to date.
  const triggerRef = useObjectRef<HTMLElement>(child.props.ref);
  const overlayRef = useRef<HTMLDivElement>(null);
  const { triggerProps, tooltipProps } = useTooltipTrigger(options, state, triggerRef);
  // Keeps the tooltip open while the pointer is over it. Its role and id are left off: the panel
  // is hidden from assistive technology, and the description below names the trigger instead.
  const {
    tooltipProps: { role: _role, id: _id, ...panelProps },
  } = useTooltip(tooltipProps, state);
  const { overlayProps } = useOverlayPosition({
    targetRef: triggerRef,
    overlayRef,
    placement: 'top',
    offset: 6,
    isOpen: state.isOpen,
  });

  const descriptionId = useId();
  const describedBy = [child.props['aria-describedby'], descriptionId].filter(Boolean).join(' ');

  return (
    <>
      {cloneElement(child, {
        ...mergeProps(child.props, triggerProps),
        ref: triggerRef,
        'aria-describedby': describedBy,
      })}
      <span id={descriptionId} hidden>
        {text}
      </span>
      {state.isOpen && (
        <Overlay>
          <div
            {...mergeProps(panelProps, overlayProps)}
            ref={overlayRef}
            className="tes-tooltip"
            aria-hidden="true"
          >
            {text}
          </div>
        </Overlay>
      )}
    </>
  );
}
