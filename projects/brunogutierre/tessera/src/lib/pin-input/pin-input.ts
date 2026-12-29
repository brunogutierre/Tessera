import {
  ChangeDetectionStrategy,
  Component,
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

/** Which characters a PIN input accepts. */
export type TesPinType = 'numeric' | 'alphanumeric';

const NOT_ALLOWED: Record<TesPinType, RegExp> = {
  numeric: /[^0-9]/g,
  alphanumeric: /[^0-9A-Za-z]/g,
};

/** The characters of `text` a PIN of `type` accepts, cut to `length`. */
export function tesPinClean(text: string, type: TesPinType, length: number): string {
  return text.replace(NOT_ALLOWED[type], '').slice(0, length);
}

/** One drawn slot: its character (or a dot when masked), and whether it holds the caret. */
interface Slot {
  char: string;
  filled: boolean;
  active: boolean;
}

/**
 * A one-time code, such as the 6 digits sent by text message, shown as one box per character.
 *
 * ```html
 * <tes-form-field label="Verification code" hint="We sent it to •••• 0142">
 *   <tes-pin-input [formField]="signIn.code" (completed)="verify($event)" />
 * </tes-form-field>
 * ```
 *
 * One real `<input autocomplete="one-time-code">` lies over the boxes, so paste, SMS autofill,
 * undo and screen readers work as with any text field, with one tab stop and one name. Typed
 * characters the type does not accept are dropped. `completed` fires when the last box is filled.
 * A Signal Forms `FormValueControl` of a string; its native `required` and `pattern` validate it.
 */
@Component({
  selector: 'tes-pin-input',
  imports: [TesInput],
  template: `
    <input
      tes-input
      class="tes-pin-input__input"
      data-tes-part="input"
      type="text"
      autocomplete="one-time-code"
      spellcheck="false"
      dir="ltr"
      [attr.inputmode]="type() === 'numeric' ? 'numeric' : 'text'"
      [attr.pattern]="nativePattern()"
      [attr.aria-label]="field ? null : (label() ?? null)"
      [value]="value()"
      [disabled]="disabled()"
      [required]="required()"
      [invalid]="invalid()"
      (input)="onInput($event)"
      (focus)="onCaret($event)"
      (click)="onCaret($event)"
      (keyup)="onCaret($event)"
      (select)="onCaret($event)"
      (blur)="onBlur()"
    />
    <div class="tes-pin-input__slots" data-tes-part="slots" aria-hidden="true">
      @for (slot of slots(); track $index) {
        <span
          class="tes-pin-input__slot"
          data-tes-part="slot"
          [attr.data-filled]="slot.filled || null"
          [attr.data-active]="slot.active || null"
          >{{ slot.char }}</span
        >
      }
    </div>
  `,
  styleUrl: '../../../../../../packages/styles/src/components/pin-input.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tes-pin-input' },
})
export class TesPinInput implements FormValueControl<string> {
  protected readonly field = inject(TesFormField, { optional: true });

  readonly value = model('');
  /** Number of characters. */
  readonly length = input(6, { transform: numberAttribute });
  /** Digits only (the numeric keyboard on phones), or letters and digits. */
  readonly type = input<TesPinType>('numeric');
  /** Shows dots instead of the characters, for a PIN rather than a one-time code. */
  readonly mask = input(false, { transform: booleanAttribute });
  /** Accessible name when the PIN input is not inside a `tes-form-field`. */
  readonly label = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  /** The code, when its last character is typed or pasted. */
  readonly completed = output<string>();
  readonly touch = output();

  readonly #caret = signal<number | null>(null);

  protected readonly nativePattern = computed(
    () => `${this.type() === 'numeric' ? '[0-9]' : '[0-9A-Za-z]'}{${String(this.length())}}`,
  );

  protected readonly slots = computed<Slot[]>(() => {
    const value = this.value();
    const length = this.length();
    const caret = this.#caret();
    const active = caret === null ? -1 : Math.min(caret, length - 1);
    return Array.from({ length }, (_, index) => {
      const char = value[index] ?? '';
      return {
        char: char && this.mask() ? '•' : char,
        filled: char !== '',
        active: index === active,
      };
    });
  });

  protected onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const clean = tesPinClean(input.value, this.type(), this.length());
    // A character typed into a full code is dropped: nothing changed, nothing to report.
    const changed = clean !== this.value();
    if (clean !== input.value) input.value = clean;
    this.value.set(clean);
    this.#caret.set(input.selectionStart ?? clean.length);
    if (changed && clean.length === this.length()) this.completed.emit(clean);
  }

  protected onCaret(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.#caret.set(input.selectionStart ?? input.value.length);
  }

  protected onBlur(): void {
    this.#caret.set(null);
    this.touch.emit();
  }
}
