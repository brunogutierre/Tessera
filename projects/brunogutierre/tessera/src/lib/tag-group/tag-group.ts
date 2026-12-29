import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { uniqueId } from '../core/id';
import { TES_LABELS } from '../core/labels';
import { TesIcon } from '../icon/icon';

/** One tag of a `tes-tag-group`. */
export interface TesTagItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export type TesTagSelectionMode = 'none' | 'single' | 'multiple';

/**
 * Where focus goes for a key pressed on the tag at `from`: the index of the next enabled tag, or
 * `null` when the key moves nowhere. Left and right follow the reading direction; up and down
 * move the same way as forward and back (the tags wrap like text, so rows are not columns).
 */
export function tesTagGroupNext(
  key: string,
  from: number,
  disabled: readonly boolean[],
  rtl: boolean,
): number | null {
  const enabled = (index: number) => index >= 0 && index < disabled.length && !disabled[index];
  const scan = (start: number, step: 1 | -1) => {
    for (let index = start; index >= 0 && index < disabled.length; index += step) {
      if (enabled(index)) return index;
    }
    return null;
  };
  switch (key) {
    case 'ArrowRight':
      return scan(from + (rtl ? -1 : 1), rtl ? -1 : 1);
    case 'ArrowLeft':
      return scan(from + (rtl ? 1 : -1), rtl ? 1 : -1);
    case 'ArrowDown':
      return scan(from + 1, 1);
    case 'ArrowUp':
      return scan(from - 1, -1);
    case 'Home':
      return scan(0, 1);
    case 'End':
      return scan(disabled.length - 1, -1);
    default:
      return null;
  }
}

/**
 * The tag that takes focus after the one at `removed` is gone (`disabled` describes the tags that
 * remain): the enabled tag now in its place or after it, else the one before it, else -1 when no
 * enabled tag remains (focus then moves to the group's "No tags" text).
 */
export function tesTagGroupAfterRemove(removed: number, disabled: readonly boolean[]): number {
  for (let index = removed; index < disabled.length; index++) if (!disabled[index]) return index;
  for (let index = Math.min(removed, disabled.length) - 1; index >= 0; index--) {
    if (!disabled[index]) return index;
  }
  return -1;
}

/**
 * A group of tags the keyboard can reach as one stop: filters, keywords, recipients. Tags can be
 * selectable (one or many) and removable.
 *
 * ```html
 * <tes-tag-group label="Filters" [items]="filters()" selectionMode="multiple"
 *                [(selected)]="active" removable (removed)="drop($event)" />
 * ```
 *
 * A one-row ARIA grid, like React Aria's TagGroup: one tab stop, arrow keys between tags (flipped
 * in right-to-left), Home and End, Space or Enter to select, Delete or Backspace to remove. The
 * group never removes a tag itself: it emits `removed` with its value and moves focus to the next
 * tag once the app's list no longer holds it. Selection is announced through `aria-selected` and
 * shown with a check, not color alone.
 */
@Component({
  selector: 'tes-tag-group',
  imports: [TesIcon],
  template: `
    <span class="tes-tag-group__label" data-tes-part="label" [id]="labelId">{{ label() }}</span>
    @if (items().length > 0) {
      <div
        class="tes-tag-group__list"
        data-tes-part="list"
        role="grid"
        [attr.aria-labelledby]="labelId"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-multiselectable]="selectionMode() === 'multiple' || null"
      >
        @for (item of items(); track item.value; let i = $index) {
          @let isSelected = selectedSet().has(item.value);
          <div
            #row
            class="tes-tag-group__tag"
            data-tes-part="tag"
            role="row"
            [attr.tabindex]="i === tabStop() ? 0 : -1"
            [attr.aria-selected]="selectionMode() === 'none' ? null : isSelected"
            [attr.aria-disabled]="item.disabled || null"
            [attr.data-selected]="isSelected || null"
            [attr.data-disabled]="item.disabled || null"
            (click)="toggle(item)"
            (focus)="active.set(i)"
            (keydown)="onKeydown($event, i)"
          >
            <div class="tes-tag-group__cell" data-tes-part="cell" role="gridcell">
              @if (isSelected) {
                <tes-icon class="tes-tag-group__check" data-tes-part="check" name="check" />
              }
              <span class="tes-tag-group__tag-label" data-tes-part="tag-label">{{
                item.label
              }}</span>
              @if (removable()) {
                <button
                  type="button"
                  class="tes-tag-group__remove"
                  data-tes-part="remove"
                  tabindex="-1"
                  [attr.aria-label]="labels.remove(item.label)"
                  [disabled]="item.disabled"
                  (click)="$event.stopPropagation(); remove(i)"
                >
                  <tes-icon name="x" />
                </button>
              }
            </div>
          </div>
        }
      </div>
    } @else {
      <p class="tes-tag-group__empty" data-tes-part="empty" tabindex="-1" #empty>
        {{ labels.noTags }}
      </p>
    }
    @if (description()) {
      <span class="tes-tag-group__description" data-tes-part="description" [id]="descriptionId">{{
        description()
      }}</span>
    }
    @if (error()) {
      <span class="tes-tag-group__error" data-tes-part="error" [id]="errorId">{{ error() }}</span>
    }
  `,
  styleUrl: '../../../../../../packages/styles/src/components/tag-group.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tes-tag-group' },
})
export class TesTagGroup {
  protected readonly labels = inject(TES_LABELS);
  readonly #direction = inject(Directionality);
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Visible name of the group; it also names the grid. */
  readonly label = input.required<string>();
  readonly items = input.required<readonly TesTagItem[]>();
  /** `none` (default): tags are not selectable. */
  readonly selectionMode = input<TesTagSelectionMode>('none');
  /** Values of the selected tags. */
  readonly selected = model<readonly string[]>([]);
  /** Every enabled tag gets a remove button, and Delete or Backspace emits `removed`. */
  readonly removable = input(false, { transform: booleanAttribute });
  readonly description = input<string>();
  readonly error = input<string | null>();
  /** The value of the tag to remove. Take it out of `items`; focus then moves on by itself. */
  readonly removed = output<string>();

  protected readonly labelId = uniqueId('tes-tag-group-label');
  protected readonly descriptionId = uniqueId('tes-tag-group-description');
  protected readonly errorId = uniqueId('tes-tag-group-error');

  /** Index of the tag that last had focus. */
  protected readonly active = signal(-1);
  /** Index of a removed tag whose neighbor takes focus once the items change. */
  #pendingFocus: number | null = null;

  protected readonly selectedSet = computed(() => new Set(this.selected()));
  protected readonly describedBy = computed(
    () =>
      [this.description() ? this.descriptionId : null, this.error() ? this.errorId : null]
        .filter(Boolean)
        .join(' ') || null,
  );

  /** The one tag in the tab order: the last focused, else the first selected, else the first. */
  protected readonly tabStop = computed(() => {
    const items = this.items();
    const usable = (index: number) =>
      index >= 0 && index < items.length && items[index]?.disabled !== true;
    if (usable(this.active())) return this.active();
    const selected = items.findIndex((item, i) => usable(i) && this.selectedSet().has(item.value));
    return selected >= 0 ? selected : items.findIndex((_, i) => usable(i));
  });

  private readonly empty = viewChild<ElementRef<HTMLElement>>('empty');

  constructor() {
    // After the app removes a tag, focus its neighbor (or the "No tags" text).
    afterRenderEffect({
      read: () => {
        const items = this.items();
        if (this.#pendingFocus === null) return;
        const target = tesTagGroupAfterRemove(
          this.#pendingFocus,
          items.map((item) => !!item.disabled),
        );
        this.#pendingFocus = null;
        if (target < 0) {
          this.empty()?.nativeElement.focus();
        } else {
          this.active.set(target);
          this.#rows()[target]?.focus();
        }
      },
    });
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    const item = this.items()[index];
    if (!item) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.toggle(item);
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      this.remove(index);
      return;
    }
    const next = tesTagGroupNext(
      event.key,
      index,
      this.items().map((tag) => !!tag.disabled),
      this.#direction.value === 'rtl',
    );
    if (next === null) return;
    event.preventDefault();
    this.active.set(next);
    this.#rows()[next]?.focus();
  }

  protected toggle(item: TesTagItem): void {
    const mode = this.selectionMode();
    if (mode === 'none' || item.disabled) return;
    const isSelected = this.selectedSet().has(item.value);
    if (mode === 'single') {
      this.selected.set(isSelected ? [] : [item.value]);
    } else {
      this.selected.update((values) =>
        isSelected ? values.filter((value) => value !== item.value) : [...values, item.value],
      );
    }
  }

  protected remove(index: number): void {
    const item = this.items()[index];
    if (!this.removable() || !item || item.disabled) return;
    this.#pendingFocus = index;
    this.removed.emit(item.value);
  }

  #rows(): HTMLElement[] {
    return [...this.#host.querySelectorAll<HTMLElement>('[data-tes-part="tag"]')];
  }
}
