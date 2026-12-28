import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';
import { TesFormField } from '../form-field/form-field';
import { TesNumberField } from './number-field';
import type { TesNumberFormat } from './number-format';

@Component({
  imports: [TesNumberField, TesFormField],
  template: `
    <tes-form-field label="Amount" [error]="error()">
      <tes-number-field
        [(value)]="amount"
        [format]="format()"
        [locale]="locale()"
        [min]="0"
        [max]="5000"
        [readonly]="readonly()"
        (touch)="touches = touches + 1"
      />
    </tes-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly amount = signal<number | null>(1234.5);
  readonly format = signal<TesNumberFormat>({ style: 'currency', currency: 'CAD' });
  readonly locale = signal('en-CA');
  readonly readonly = signal(false);
  readonly error = signal<string | null>(null);
  touches = 0;
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector('input')!;
  return { fixture, host: fixture.componentInstance, el, input };
}

async function retype(input: HTMLInputElement, text: string) {
  await userEvent.clear(input);
  if (text) await userEvent.type(input, text);
}

describe('TesNumberField', () => {
  it('is one text field that shows the value formatted', async () => {
    const { el, input } = await render();
    expect(el.querySelectorAll('input')).toHaveLength(1);
    expect(input.type).toBe('text');
    expect(input.getAttribute('inputmode')).toBe('decimal');
    expect(input.getAttribute('autocomplete')).toBe('off');
    expect(input.value).toBe('$1,234.50');
  });

  it('is labelled and described by its form field', async () => {
    const { el, input, fixture, host } = await render();
    expect(el.querySelector('label')!.htmlFor).toBe(input.id);
    expect(input.hasAttribute('aria-label')).toBe(false);
    host.error.set('Up to $5,000');
    await fixture.whenStable();
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('keeps the text as typed until blur, then reads and formats it', async () => {
    const { input, fixture, host } = await render();
    await retype(input, '2000.5');
    expect(input.value).toBe('2000.5');
    expect(host.amount()).toBe(1234.5);

    input.blur();
    await fixture.whenStable();
    expect(host.amount()).toBe(2000.5);
    expect(input.value).toBe('$2,000.50');
    expect(host.touches).toBe(1);
  });

  it('reads on Enter, clamps to min and max, and empties to null', async () => {
    const { input, fixture, host } = await render();
    await retype(input, '9999{Enter}');
    await fixture.whenStable();
    expect(host.amount()).toBe(5000);
    expect(input.value).toBe('$5,000.00');

    await retype(input, '{Enter}');
    await fixture.whenStable();
    expect(host.amount()).toBeNull();
    expect(input.value).toBe('');
  });

  it('returns to the last value when the text is not a number', async () => {
    const { input, fixture, host } = await render();
    await retype(input, '12abc');
    input.blur();
    await fixture.whenStable();
    expect(host.amount()).toBe(1234.5);
    expect(input.value).toBe('$1,234.50');
  });

  it('reads and writes Canadian French', async () => {
    const { input, fixture, host } = await render();
    host.locale.set('fr-CA');
    await fixture.whenStable();
    expect(input.value).toBe('1\u00a0234,50\u00a0$');

    await retype(input, '1 500,25 $');
    input.blur();
    await fixture.whenStable();
    expect(host.amount()).toBe(1500.25);
    expect(input.value).toBe('1\u00a0500,25\u00a0$');
  });

  it('steps with the arrow and page keys, and jumps with Home and End', async () => {
    const { input, fixture, host } = await render();
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowUp}');
    expect(host.amount()).toBe(1235.5);
    await userEvent.keyboard('{PageDown}');
    expect(host.amount()).toBe(1225.5);
    await userEvent.keyboard('{End}');
    expect(host.amount()).toBe(5000);
    await userEvent.keyboard('{ArrowUp}');
    expect(host.amount()).toBe(5000);
    await userEvent.keyboard('{Home}');
    await fixture.whenStable();
    expect(host.amount()).toBe(0);
    expect(input.value).toBe('$0.00');
  });

  it('steps from the typed text', async () => {
    const { input, host } = await render();
    await retype(input, '10');
    await userEvent.keyboard('{ArrowDown}');
    expect(host.amount()).toBe(9);
  });

  it('steps percentages by one percent', async () => {
    const { input, fixture, host } = await render();
    host.format.set({ style: 'percent' });
    host.amount.set(0.25);
    await fixture.whenStable();
    expect(input.value).toBe('25%');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowUp}');
    await fixture.whenStable();
    expect(host.amount()).toBe(0.26);
    expect(input.value).toBe('26%');
  });

  it('does not change a read-only value', async () => {
    const { input, fixture, host } = await render();
    host.readonly.set(true);
    await fixture.whenStable();
    expect(input.readOnly).toBe(true);
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowUp}');
    expect(host.amount()).toBe(1234.5);
  });
});

@Component({
  imports: [TesNumberField],
  template: `<tes-number-field
    label="Quantity"
    [value]="3"
    [format]="{ maximumFractionDigits: 0 }"
  />`,
})
class Standalone {}

describe('TesNumberField without a form field', () => {
  it('takes its name from label and a numeric keypad without decimals', async () => {
    const fixture = TestBed.createComponent(Standalone);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    expect(input.getAttribute('aria-label')).toBe('Quantity');
    expect(input.getAttribute('inputmode')).toBe('numeric');
    expect(input.value).toBe('3');
  });
});
