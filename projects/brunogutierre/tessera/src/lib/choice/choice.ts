import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * A label that wraps a checkbox, radio or switch with its text. The whole label is the click
 * target, and it dims when the control inside is disabled.
 *
 * ```html
 * <label tes-choice><input type="checkbox" tes-checkbox /> Remember this device</label>
 * ```
 */
@Component({
  selector: 'label[tes-choice]',
  template: '<ng-content />',
  styleUrl: '../../../../../../packages/styles/src/components/choice.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tes-choice' },
})
export class TesChoice {}
