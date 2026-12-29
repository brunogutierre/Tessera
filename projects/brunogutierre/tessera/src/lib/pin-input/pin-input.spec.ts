import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';
import { TesFormField } from '../form-field/form-field';
import { TesPinInput, tesPinClean } from './pin-input';
import type { TesPinType } from './pin-input';

@Component({
  imports: [TesPinInput, TesFormField],
  template: `
    <tes-form-field label="Verification code" hint="Sent to •••• 0142" [error]="error()">
      <tes-pin-input
        [(value)]="code"
        [type]="type()"
        [mask]="mask()"
        [length]="length()"
        required
        (completed)="completions.push($event)"
      />
    </tes-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly code = signal('');
  readonly type = signal<TesPinType>('numeric');
  readonly mask = signal(false);
  readonly length = signal(6);
  readonly error = signal<string | null>(null);
  readonly completions: string[] = [];
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector('input')!;
  const slots = () =>
    [...el.querySelectorAll<HTMLElement>('[data-tes-part="slot"]')].map((slot) => ({
      text: slot.textContent.trim(),
      filled: slot.hasAttribute('data-filled'),
      active: slot.hasAttribute('data-active'),
    }));
  return { fixture, host: fixture.componentInstance, el, input, slots };
}

describe('tesPinClean', () => {
  it('keeps the accepted characters, cut to the length', () => {
    expect(tesPinClean('12a-34 5678', 'numeric', 6)).toBe('123456');
    expect(tesPinClean('ab-12 cd', 'alphanumeric', 5)).toBe('ab12c');
  });
});

describe('TesPinInput', () => {
  it('is one native text field for one-time codes, with the slots hidden', async () => {
    const { el, input } = await render();
    expect(el.querySelectorAll('input')).toHaveLength(1);
    expect(input.getAttribute('autocomplete')).toBe('one-time-code');
    expect(input.getAttribute('inputmode')).toBe('numeric');
    // No native maxlength: it would cut a pasted "987 654" before the space is dropped.
    expect(input.hasAttribute('maxlength')).toBe(false);
    expect(input.getAttribute('pattern')).toBe('[0-9]{6}');
    expect(input.getAttribute('dir')).toBe('ltr');
    expect(input.required).toBe(true);
    expect(el.querySelector('[data-tes-part="slots"]')!.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelectorAll('[data-tes-part="slot"]')).toHaveLength(6);
  });

  it('is labelled and described by its form field', async () => {
    const { el, input, fixture, host } = await render();
    const label = el.querySelector('label')!;
    expect(label.htmlFor).toBe(input.id);
    expect(input.getAttribute('aria-describedby')).toBeTruthy();

    host.error.set('The code has 6 digits');
    await fixture.whenStable();
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('fills a slot per typed digit, drops other characters and reports completion', async () => {
    const { input, fixture, host, slots } = await render();
    await userEvent.click(input);
    await userEvent.keyboard('12a3');
    await fixture.whenStable();
    expect(host.code()).toBe('123');
    expect(slots().map((s) => s.text)).toEqual(['1', '2', '3', '', '', '']);
    expect(slots().findIndex((s) => s.active)).toBe(3);
    expect(host.completions).toEqual([]);

    await userEvent.keyboard('4567');
    await fixture.whenStable();
    expect(host.code()).toBe('123456');
    expect(host.completions).toEqual(['123456']);
    // A full code keeps the caret on the last slot.
    expect(slots().findIndex((s) => s.active)).toBe(5);
  });

  it('takes a pasted or autofilled code in one go', async () => {
    const { input, fixture, host } = await render();
    input.focus();
    input.value = '987 654';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(input.value).toBe('987654');
    expect(host.completions).toEqual(['987654']);
  });

  it('accepts letters when alphanumeric and draws dots when masked', async () => {
    const { input, fixture, host, slots } = await render();
    host.type.set('alphanumeric');
    host.mask.set(true);
    host.length.set(4);
    await fixture.whenStable();
    expect(input.getAttribute('inputmode')).toBe('text');

    await userEvent.click(input);
    await userEvent.keyboard('a1');
    await fixture.whenStable();
    expect(host.code()).toBe('a1');
    expect(slots().map((s) => s.text)).toEqual(['•', '•', '', '']);
  });

  it('shows the value set from outside and no caret once focus leaves', async () => {
    const { input, fixture, host, slots } = await render();
    host.code.set('42');
    await fixture.whenStable();
    expect(input.value).toBe('42');
    expect(slots().filter((s) => s.filled)).toHaveLength(2);

    await userEvent.click(input);
    expect(slots().some((s) => s.active)).toBe(true);
    input.blur();
    await fixture.whenStable();
    expect(slots().some((s) => s.active)).toBe(false);
  });
});
