import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
  numberAttribute,
  output,
} from '@angular/core';
import { TES_LABELS } from '../core/labels';
import { TesIcon } from '../icon/icon';

/** One step of a `tes-stepper`. */
export interface TesStep {
  label: string;
  /** The step has errors the user must fix. Shown with a warning icon and announced. */
  invalid?: boolean;
}

/** How a step is drawn: before, at or after the current one, or with errors. */
export type TesStepState = 'complete' | 'current' | 'upcoming' | 'invalid';

/** The state of the step at `index` when `current` is the active one. */
export function tesStepState(step: TesStep, index: number, current: number): TesStepState {
  if (step.invalid) return 'invalid';
  if (index < current) return 'complete';
  return index === current ? 'current' : 'upcoming';
}

/**
 * Where the user is in a multi-step flow, such as a booking or a checkout. The app owns the flow
 * (one form per step); the stepper shows the steps and, when `navigable`, lets the user go back to
 * an earlier one.
 *
 * ```html
 * <tes-stepper label="Booking" [steps]="steps" [current]="step()" navigable
 *              (stepSelected)="step.set($event)" />
 * ```
 *
 * Renders `nav > ol`: the current step has `aria-current="step"`, completed and invalid steps say
 * so in visually hidden text (`TES_LABELS.stepComplete`, `stepInvalid`), so the state never rests
 * on color or icon alone. Earlier steps are buttons only when `navigable`; later steps are plain
 * text, not disabled buttons. When the step changes, move focus to the new step's heading.
 */
@Component({
  selector: 'tes-stepper',
  imports: [NgTemplateOutlet, TesIcon],
  template: `
    <nav [attr.aria-label]="label() ?? labels.steps">
      <ol class="tes-stepper__list" data-tes-part="list">
        @for (step of steps(); track $index; let i = $index) {
          @let state = stateOf(step, i);
          <li class="tes-stepper__item" data-tes-part="item" [attr.data-state]="state">
            @if (navigable() && i < current()) {
              <button
                type="button"
                class="tes-stepper__step"
                data-tes-part="step"
                (click)="stepSelected.emit(i)"
              >
                <ng-container
                  [ngTemplateOutlet]="content"
                  [ngTemplateOutletContext]="{ $implicit: step, index: i, state }"
                />
              </button>
            } @else {
              <span
                class="tes-stepper__step"
                data-tes-part="step"
                [attr.aria-current]="i === current() ? 'step' : null"
              >
                <ng-container
                  [ngTemplateOutlet]="content"
                  [ngTemplateOutletContext]="{ $implicit: step, index: i, state }"
                />
              </span>
            }
          </li>
        }
      </ol>
    </nav>

    <ng-template #content let-step let-index="index" let-state="state">
      <span class="tes-stepper__indicator" data-tes-part="indicator" aria-hidden="true">
        @switch (state) {
          @case ('complete') {
            <tes-icon name="check" />
          }
          @case ('invalid') {
            <tes-icon name="triangle-alert" />
          }
          @default {
            {{ index + 1 }}
          }
        }
      </span>
      <span class="tes-stepper__label" data-tes-part="label">{{ step.label }}</span>
      @if (state === 'complete' || state === 'invalid') {
        <span class="tes-stepper__status tes-visually-hidden" data-tes-part="status"
          >, {{ state === 'complete' ? labels.stepComplete : labels.stepInvalid }}</span
        >
      }
    </ng-template>
  `,
  styleUrl: '../../../../../../packages/styles/src/components/stepper.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'tes-stepper',
    '[attr.data-orientation]': 'orientation()',
  },
})
export class TesStepper {
  protected readonly labels = inject(TES_LABELS);

  readonly steps = input.required<readonly TesStep[]>();
  /** Index of the current step, from 0. */
  readonly current = input(0, { transform: numberAttribute });
  /** Accessible name of the navigation, such as "Booking". Defaults to `TES_LABELS.steps`. */
  readonly label = input<string>();
  /** Horizontal steps stack vertically on their own when the container is narrow. */
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  /** Earlier steps become buttons that emit `stepSelected` with their index. */
  readonly navigable = input(false, { transform: booleanAttribute });
  readonly stepSelected = output<number>();

  protected stateOf(step: TesStep, index: number): TesStepState {
    return tesStepState(step, index, this.current());
  }
}
