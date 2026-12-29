import { InjectionToken } from '@angular/core';
import type { TesStatusTone } from './tones';

/**
 * Every built-in string Tessera renders (screen-reader labels, button names, status text).
 * English by default; override the whole set or part of it with `provideTessera({ labels })`.
 */
export interface TesLabels {
  close: string;
  dismiss: string;
  loading: string;
  noResults: string;
  optional: string;
  breadcrumbs: string;
  notifications: string;
  firstPage: string;
  previousPage: string;
  nextPage: string;
  lastPage: string;
  itemsPerPage: string;
  pagination: string;
  previousMonth: string;
  nextMonth: string;
  /** Name of the button and dialog that open the calendar. */
  chooseDate: string;
  /** Spoken by a sortable column header: "Amount, sort ascending". */
  sortAscending: string;
  sortDescending: string;
  /** Paginator summary, e.g. "11–20 of 87". */
  pageRange: (first: number, last: number, total: number) => string;
  /** Accessible name of a removable tag's remove button. */
  remove: (item: string) => string;
  /** Spoken before an alert's content, so its tone never depends on color or icon alone. */
  tones: Record<TesStatusTone, string>;
  /** Spoken after a stat's change, e.g. "+12.5% increase". */
  increase: string;
  decrease: string;
  /** Accessible name of a stepper's navigation, when the app gives none. */
  steps: string;
  /** Spoken after a step's label: "Reason, completed". */
  stepComplete: string;
  stepInvalid: string;
  /** Shown by an empty tag group, where its tags were. */
  noTags: string;
}

export const DEFAULT_LABELS: TesLabels = {
  close: 'Close',
  dismiss: 'Dismiss',
  loading: 'Loading',
  noResults: 'No results',
  optional: 'optional',
  breadcrumbs: 'Breadcrumb',
  notifications: 'Notifications',
  firstPage: 'First page',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  lastPage: 'Last page',
  itemsPerPage: 'Items per page',
  pagination: 'Pagination',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  chooseDate: 'Choose date',
  sortAscending: 'sorted ascending',
  sortDescending: 'sorted descending',
  pageRange: (first, last, total) =>
    total === 0 ? '0 of 0' : `${String(first)}–${String(last)} of ${String(total)}`,
  remove: (item) => `Remove ${item}`,
  tones: { info: 'Information', success: 'Success', warning: 'Warning', danger: 'Error' },
  increase: 'increase',
  decrease: 'decrease',
  steps: 'Steps',
  stepComplete: 'completed',
  stepInvalid: 'has errors',
  noTags: 'No tags',
};

/** The labels in use. Components inject this token; apps set it through `provideTessera()`. */
export const TES_LABELS = new InjectionToken<TesLabels>('TES_LABELS', {
  providedIn: 'root',
  factory: () => DEFAULT_LABELS,
});
