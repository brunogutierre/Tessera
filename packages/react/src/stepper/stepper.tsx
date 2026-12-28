'use client';
import type { ComponentPropsWithoutRef } from 'react';
import { cx } from '../cx.js';
import { Icon } from '../icon/icon.js';
import { useLabels } from '../provider.js';

/** One step of a `Stepper`. */
export interface Step {
  label: string;
  /** The step has errors the user must fix. Shown with a warning icon and announced. */
  invalid?: boolean;
}

/** How a step is drawn: before, at or after the current one, or with errors. */
export type StepState = 'complete' | 'current' | 'upcoming' | 'invalid';

/** The state of the step at `index` when `current` is the active one. */
export function stepState(step: Step, index: number, current: number): StepState {
  if (step.invalid) return 'invalid';
  if (index < current) return 'complete';
  return index === current ? 'current' : 'upcoming';
}

export interface StepperProps extends ComponentPropsWithoutRef<'div'> {
  steps: readonly Step[];
  /** Index of the current step, from 0. */
  current?: number;
  /** Accessible name of the navigation, such as "Booking". Defaults to the `steps` label. */
  label?: string;
  /** Horizontal steps stack vertically on their own when the container is narrow. */
  orientation?: 'horizontal' | 'vertical';
  /** Called with a step's index when an earlier step is pressed. Its presence makes them buttons. */
  onStepSelect?: (index: number) => void;
}

/**
 * Where the user is in a multi-step flow, such as a booking or a checkout. The app owns the flow
 * (one form per step); the stepper shows the steps and, with `onStepSelect`, lets the user go back
 * to an earlier one.
 *
 * ```tsx
 * <Stepper label="Booking" steps={steps} current={step} onStepSelect={setStep} />
 * ```
 *
 * Renders `nav > ol`: the current step has `aria-current="step"`, completed and invalid steps say
 * so in visually hidden text, so the state never rests on color or icon alone. Later steps are
 * plain text, not disabled buttons. When the step changes, move focus to the new step's heading.
 */
export function Stepper({
  steps,
  current = 0,
  label,
  orientation = 'horizontal',
  onStepSelect,
  className,
  ...rest
}: StepperProps) {
  const labels = useLabels();
  return (
    <div {...rest} className={cx('tes-stepper', className)} data-orientation={orientation}>
      <nav aria-label={label ?? labels.steps}>
        <ol className="tes-stepper__list" data-tes-part="list">
          {steps.map((step, index) => {
            const state = stepState(step, index, current);
            const content = (
              <>
                <span
                  className="tes-stepper__indicator"
                  data-tes-part="indicator"
                  aria-hidden="true"
                >
                  {state === 'complete' ? (
                    <Icon name="check" />
                  ) : state === 'invalid' ? (
                    <Icon name="triangle-alert" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="tes-stepper__label" data-tes-part="label">
                  {step.label}
                </span>
                {(state === 'complete' || state === 'invalid') && (
                  <span className="tes-stepper__status tes-visually-hidden" data-tes-part="status">
                    , {state === 'complete' ? labels.stepComplete : labels.stepInvalid}
                  </span>
                )}
              </>
            );
            return (
              <li
                // Steps are positional: their labels may repeat, their order never changes.
                key={index}
                className="tes-stepper__item"
                data-tes-part="item"
                data-state={state}
              >
                {onStepSelect && index < current ? (
                  <button
                    type="button"
                    className="tes-stepper__step"
                    data-tes-part="step"
                    onClick={() => onStepSelect(index)}
                  >
                    {content}
                  </button>
                ) : (
                  <span
                    className="tes-stepper__step"
                    data-tes-part="step"
                    aria-current={index === current ? 'step' : undefined}
                  >
                    {content}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
