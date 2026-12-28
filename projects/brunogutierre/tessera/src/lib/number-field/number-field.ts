import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { TesFormField } from '../form-field/form-field';
import { TesInput } from '../input/input';
import {
  type TesNumberFormat,
  tesClampNumber,
  tesFormatNumber,
  tesParseNumber,
  tesStepNumber,
} from './number-format';

/** `undefined` for an absent or empty attribute, a number otherwise. */
function optionalNumber(value: unknown): number | undefined {
  return value === undefined || value === null || value === '' ? undefined : numberAttribute(value);
}

/** Steps for each key: arrows move one step, Page Up and Page Down ten. */
const STEP_KEYS: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 };

/**
 * A number typed and shown in the page's locale: an amount of money, a percentage or a measure.
 *
 * ```html
 * <tes-form-field label="Amount" hint="Up to $5,000 a day">
 *   <tes-number-field [formField]="transfer.amount" [format]="{ style: 'currency', currency: 'CAD' }" />
 * </tes-form-field>
 * ```
 *
 * While focused it keeps the text as typed; on blur or Enter it reads the text ("1 234,50 $" in
 * Canadian French), clamps it to `min` and `max` and writes it back formatted. Text that is not a
 * number returns to the last value. The arrow keys step by `step`, Page Up and Page Down by ten
 * steps, Home and End go to `min` and `max`. A plain text box for assistive technology, not a
 * spin button: formatted text is edited reliably that way. A Signal Forms `FormValueControl` of a
 * `number | null`.
 */
@Component({
  selector: 'tes-number-field',
  imports: [TesInput],
  template: `
    <input
      tes-input
      class="tes-number-field__input"
      data-tes-part="input"
      type="text"
      autocomplete="off"
      spellcheck="false"
      [attr.inputmode]="inputMode()"
      [attr.aria-label]="field ? null : (label() ?? null)"
      [value]="text()"
      [disabled]="disabled()"
      [readOnly]="readonly()"
      [required]="required()"
      [invalid]="invalid()"
      (input)="onInput($event)"
      (keydown)="onKeydown($event)"
      (blur)="onBlur()"
    />
  `,
  styleUrl: '../../../../../../packages/styles/src/components/number-field.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tes-number-field' },
})
export class TesNumberField implements FormValueControl<number | null> {
  protected readonly field = inject(TesFormField, { optional: true });

  readonly value = model<number | null>(null);
  /** How the number is written: `{ style: 'currency', currency: 'CAD' }`, `{ style: 'percent' }`… */
  readonly format = input<TesNumberFormat>({});
  /** The locale it is read and written in; the app's `LOCALE_ID` by default. */
  readonly locale = input<string>(inject(LOCALE_ID));
  readonly min = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  readonly max = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  /** One arrow-key step, in value units: 0.01 is one percent. 1 by default, 0.01 for percent. */
  readonly step = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  /** Accessible name when the number field is not inside a `tes-form-field`. */
  readonly label = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touch = output();

  /** The text as typed while the field is being edited; null shows the formatted value. */
  readonly #draft = signal<string | null>(null);

  protected readonly text = computed(
    () => this.#draft() ?? tesFormatNumber(this.value(), this.locale(), this.format()),
  );

  /** Phones show a keypad with a decimal key, unless the format has no decimals. */
  protected readonly inputMode = computed(() =>
    this.format().maximumFractionDigits === 0 ? 'numeric' : 'decimal',
  );

  readonly #step = computed(() => this.step() ?? (this.format().style === 'percent' ? 0.01 : 1));

  protected onInput(event: Event): void {
    this.#draft.set((event.target as HTMLInputElement).value);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.readonly()) return;
    if (event.key === 'Enter') {
      this.#commit(); // before the form submits, so it submits the read value
      return;
    }
    const steps = STEP_KEYS[event.key];
    let next: number | undefined;
    if (steps !== undefined) {
      next = tesStepNumber(this.#current(), steps, this.#step(), this.min(), this.max());
    } else if (event.key === 'Home') {
      next = this.min();
    } else if (event.key === 'End') {
      next = this.max();
    }
    if (next === undefined) return;
    event.preventDefault();
    this.#draft.set(null);
    this.value.set(next);
  }

  protected onBlur(): void {
    this.#commit();
    this.touch.emit();
  }

  /** The draft read as a number, or the value when there is no draft or it is not a number. */
  #current(): number | null {
    const draft = this.#draft();
    if (draft === null) return this.value();
    const parsed = tesParseNumber(draft, this.locale(), this.format());
    return Number.isNaN(parsed) ? this.value() : parsed;
  }

  #commit(): void {
    if (this.#draft() === null) return;
    const current = this.#current();
    this.#draft.set(null);
    this.value.set(current === null ? null : tesClampNumber(current, this.min(), this.max()));
  }
}
