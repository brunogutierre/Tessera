import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';
import { provideTessera } from '../core/theme';
import { TesTagGroup, tesTagGroupAfterRemove, tesTagGroupNext } from './tag-group';
import type { TesTagItem, TesTagSelectionMode } from './tag-group';

// The same cases run against the React helpers (packages/react/src/tag-group/tag-group.test.ts).
describe('tesTagGroupNext', () => {
  const none = [false, false, false, false];
  it('moves forward and back in reading order, flipped in right-to-left', () => {
    expect(tesTagGroupNext('ArrowRight', 1, none, false)).toBe(2);
    expect(tesTagGroupNext('ArrowLeft', 1, none, false)).toBe(0);
    expect(tesTagGroupNext('ArrowRight', 1, none, true)).toBe(0);
    expect(tesTagGroupNext('ArrowLeft', 1, none, true)).toBe(2);
    expect(tesTagGroupNext('ArrowDown', 1, none, true)).toBe(2);
    expect(tesTagGroupNext('ArrowUp', 1, none, true)).toBe(0);
  });
  it('stops at the ends and ignores other keys', () => {
    expect(tesTagGroupNext('ArrowRight', 3, none, false)).toBeNull();
    expect(tesTagGroupNext('ArrowLeft', 0, none, false)).toBeNull();
    expect(tesTagGroupNext('a', 1, none, false)).toBeNull();
  });
  it('skips disabled tags, also for Home and End', () => {
    const disabled = [true, false, true, false];
    expect(tesTagGroupNext('ArrowRight', 1, disabled, false)).toBe(3);
    expect(tesTagGroupNext('ArrowLeft', 1, disabled, false)).toBeNull();
    expect(tesTagGroupNext('Home', 3, disabled, false)).toBe(1);
    expect(tesTagGroupNext('End', 1, [false, false, true], false)).toBe(1);
  });
});

describe('tesTagGroupAfterRemove', () => {
  it('focuses the tag now in the removed place, else the one before, else nothing', () => {
    expect(tesTagGroupAfterRemove(1, [false, false, false])).toBe(1); // a middle tag
    expect(tesTagGroupAfterRemove(3, [false, false, false])).toBe(2); // the last tag
    expect(tesTagGroupAfterRemove(0, [])).toBe(-1); // the only tag
    expect(tesTagGroupAfterRemove(1, [false, true, true])).toBe(0); // only disabled after it
  });
});

@Component({
  imports: [TesTagGroup],
  template: `
    <tes-tag-group
      label="Filters"
      description="Filters apply to every page"
      [error]="error()"
      [items]="items()"
      [selectionMode]="mode()"
      [(selected)]="selected"
      [removable]="removable()"
      (removed)="drop($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly items = signal<TesTagItem[]>([
    { value: 'overdue', label: 'Overdue' },
    { value: 'emea', label: 'EMEA' },
    { value: 'archived', label: 'Archived', disabled: true },
    { value: 'large', label: 'Large' },
  ]);
  readonly mode = signal<TesTagSelectionMode>('none');
  readonly selected = signal<readonly string[]>([]);
  readonly removable = signal(true);
  readonly error = signal<string | null>(null);
  drop(value: string): void {
    this.items.update((items) => items.filter((item) => item.value !== value));
  }
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const rows = () => [...el.querySelectorAll<HTMLElement>('[role="row"]')];
  return { fixture, host: fixture.componentInstance, el, rows };
}

describe('TesTagGroup', () => {
  it('is a labelled, described grid of rows with one cell each', async () => {
    const { el, rows, fixture, host } = await render();
    const grid = el.querySelector('[role="grid"]')!;
    const label = el.querySelector('[data-tes-part="label"]')!;
    expect(grid.getAttribute('aria-labelledby')).toBe(label.id);
    expect(label.textContent).toBe('Filters');
    const description = el.querySelector('[data-tes-part="description"]')!;
    expect(grid.getAttribute('aria-describedby')).toBe(description.id);
    expect(rows()).toHaveLength(4);
    expect(rows()[0]!.querySelectorAll('[role="gridcell"]')).toHaveLength(1);
    expect(rows()[2]!.getAttribute('aria-disabled')).toBe('true');

    host.error.set('Pick at most 3 filters');
    await fixture.whenStable();
    expect(grid.getAttribute('aria-describedby')!.split(' ')).toHaveLength(2);
  });

  it('has one tab stop and moves with the arrow keys, skipping disabled tags', async () => {
    const { rows } = await render();
    expect(rows().map((row) => row.tabIndex)).toEqual([0, -1, -1, -1]);
    await userEvent.tab();
    expect(document.activeElement).toBe(rows()[0]);
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(document.activeElement).toBe(rows()[3]);
    expect(rows().map((row) => row.tabIndex)).toEqual([-1, -1, -1, 0]);
    await userEvent.keyboard('{Home}');
    expect(document.activeElement).toBe(rows()[0]);
  });

  it('flips left and right in right-to-left', async () => {
    document.documentElement.dir = 'rtl';
    try {
      TestBed.configureTestingModule({});
      const { rows } = await render();
      rows()[0]!.focus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(document.activeElement).toBe(rows()[1]);
    } finally {
      document.documentElement.dir = 'ltr';
    }
  });

  it('removes with Delete and focuses the next tag, then "No tags" when none are left', async () => {
    const { el, fixture, host, rows } = await render();
    rows()[1]!.focus();
    await userEvent.keyboard('{Delete}');
    await fixture.whenStable();
    expect(host.items().map((item) => item.value)).toEqual(['overdue', 'archived', 'large']);
    // The disabled tag is skipped: focus goes to "Large".
    expect(document.activeElement).toBe(rows()[2]);

    host.items.set([{ value: 'x', label: 'Only' }]);
    await fixture.whenStable();
    rows()[0]!.focus();
    await userEvent.keyboard('{Backspace}');
    await fixture.whenStable();
    expect(el.querySelector('[role="grid"]')).toBeNull();
    expect(document.activeElement).toBe(el.querySelector('[data-tes-part="empty"]'));
    expect(document.activeElement!.textContent.trim()).toBe('No tags');
  });

  it('names remove buttons from the tag and keeps them out of the tab order', async () => {
    TestBed.configureTestingModule({
      providers: [provideTessera({ labels: { remove: (item) => `Retirer ${item}` } })],
    });
    const { el, fixture, host } = await render();
    const buttons = [...el.querySelectorAll('button')];
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toContain('Retirer EMEA');
    expect(buttons.every((b) => b.tabIndex === -1)).toBe(true);
    buttons[0]!.click();
    await fixture.whenStable();
    expect(host.items()).toHaveLength(3);
  });

  it('selects one or many with click, Space and Enter, never a disabled tag', async () => {
    const { fixture, host, rows } = await render();
    expect(rows()[0]!.hasAttribute('aria-selected')).toBe(false);

    host.mode.set('multiple');
    await fixture.whenStable();
    expect(rows()[0]!.getAttribute('aria-selected')).toBe('false');
    rows()[0]!.click();
    rows()[1]!.focus();
    await userEvent.keyboard(' ');
    rows()[2]!.click();
    await fixture.whenStable();
    expect(host.selected()).toEqual(['overdue', 'emea']);
    expect(rows()[1]!.getAttribute('aria-selected')).toBe('true');
    expect(rows()[1]!.querySelector('[data-tes-part="check"]')).not.toBeNull();

    host.mode.set('single');
    host.selected.set([]);
    await fixture.whenStable();
    rows()[0]!.focus();
    await userEvent.keyboard('{Enter}');
    rows()[3]!.click();
    await fixture.whenStable();
    expect(host.selected()).toEqual(['large']);
  });
});
