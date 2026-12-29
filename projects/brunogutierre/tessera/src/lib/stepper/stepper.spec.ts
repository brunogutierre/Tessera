import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';
import { provideTessera } from '../core/theme';
import { TesStepper, tesStepState } from './stepper';
import type { TesStep } from './stepper';

@Component({
  imports: [TesStepper],
  template: `
    <tes-stepper
      label="Booking"
      [steps]="steps()"
      [current]="current()"
      [navigable]="navigable()"
      [orientation]="orientation()"
      (stepSelected)="current.set($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly steps = signal<TesStep[]>([
    { label: 'Reason' },
    { label: 'Clinician' },
    { label: 'Date and time' },
    { label: 'Confirm' },
  ]);
  readonly current = signal(2);
  readonly navigable = signal(true);
  readonly orientation = signal<'horizontal' | 'vertical'>('horizontal');
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const items = () => [...el.querySelectorAll<HTMLElement>('[data-tes-part="item"]')];
  return { fixture, host: fixture.componentInstance, el, items };
}

describe('tesStepState', () => {
  it('orders complete, current and upcoming around the current index; invalid wins', () => {
    expect(tesStepState({ label: 'a' }, 0, 1)).toBe('complete');
    expect(tesStepState({ label: 'a' }, 1, 1)).toBe('current');
    expect(tesStepState({ label: 'a' }, 2, 1)).toBe('upcoming');
    expect(tesStepState({ label: 'a', invalid: true }, 0, 1)).toBe('invalid');
  });
});

describe('TesStepper', () => {
  it('renders a named nav with an ordered list of steps in their states', async () => {
    const { el, items } = await render();
    expect(el.querySelector('nav')!.getAttribute('aria-label')).toBe('Booking');
    expect(el.querySelector('nav > ol')).not.toBeNull();
    expect(items().map((item) => item.dataset['state'])).toEqual([
      'complete',
      'complete',
      'current',
      'upcoming',
    ]);
  });

  it('marks only the current step with aria-current="step"', async () => {
    const { el } = await render();
    const current = [...el.querySelectorAll('[aria-current]')];
    expect(current).toHaveLength(1);
    expect(current[0]!.getAttribute('aria-current')).toBe('step');
    expect(current[0]!.textContent).toContain('Date and time');
  });

  it('announces completed and invalid steps in text, not only with the icon', async () => {
    const { fixture, host, items } = await render();
    expect(items()[0]!.textContent.replace(/\s+/g, ' ').trim()).toBe('Reason, completed');

    host.steps.update((steps) => steps.map((s, i) => (i === 1 ? { ...s, invalid: true } : s)));
    await fixture.whenStable();
    expect(items()[1]!.dataset['state']).toBe('invalid');
    expect(items()[1]!.textContent).toContain(', has errors');
    expect(items()[2]!.querySelector('[data-tes-part="indicator"]')!.textContent.trim()).toBe('3');
  });

  it('makes earlier steps buttons when navigable, and goes back with them', async () => {
    const { el, fixture, host, items } = await render();
    const buttons = () => [...el.querySelectorAll('button')];
    expect(buttons().map((b) => b.textContent.replace(/\s+/g, ' ').trim())).toEqual([
      'Reason, completed',
      'Clinician, completed',
    ]);
    expect(buttons()[0]!.type).toBe('button');

    buttons()[1]!.focus();
    await userEvent.keyboard('{Enter}');
    await fixture.whenStable();
    expect(host.current()).toBe(1);
    expect(items()[1]!.dataset['state']).toBe('current');
    expect(buttons()).toHaveLength(1);

    host.navigable.set(false);
    await fixture.whenStable();
    expect(buttons()).toHaveLength(0);
  });

  it('uses the translated labels and reflects the orientation', async () => {
    TestBed.configureTestingModule({
      providers: [provideTessera({ labels: { stepComplete: 'terminée', steps: 'Étapes' } })],
    });
    const { el, fixture, host, items } = await render();
    expect(items()[0]!.textContent).toContain(', terminée');

    expect(el.querySelector('tes-stepper')!.getAttribute('data-orientation')).toBe('horizontal');
    host.orientation.set('vertical');
    await fixture.whenStable();
    expect(el.querySelector('tes-stepper')!.getAttribute('data-orientation')).toBe('vertical');
  });
});
