import '@angular/compiler';
import '@angular/platform-server/init';
import { Component, inject, provideZonelessChangeDetection } from '@angular/core';
import type { Type } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import {
  TesAccordion,
  TesAccordionItem,
  TesAlert,
  TesAutocomplete,
  TesAvatar,
  TesBadge,
  TesBreadcrumbs,
  TesButton,
  TesCalendar,
  TesCard,
  TesCheckbox,
  TesChoice,
  TesDatePicker,
  TesDialogLayout,
  TesFieldset,
  TesFormField,
  TesIcon,
  TesInput,
  TesListbox,
  TesMenu,
  TesPaginator,
  TesProgress,
  TesRadio,
  TesSelect,
  TesSkeleton,
  TesSlider,
  TesSortHeader,
  TesSpinner,
  TesStat,
  TesSwitch,
  TesTabPanel,
  TesTable,
  TesTabs,
  TesNumberField,
  TesPinInput,
  TesStepper,
  TesTag,
  TesTagGroup,
  TesThemeScope,
  TesToaster,
  TesToolbar,
  TesToolbarItem,
  TesToolbarSeparator,
  TesTooltip,
  TesTree,
  provideTessera,
} from '@brunogutierre/tessera';

/**
 * Every component renders on the server: no browser globals at construction or first render, the
 * host class (the styling contract) is in the HTML, and the component's styles are inlined.
 */

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

interface Case {
  /** Text the HTML must contain: the host class, the styling contract. */
  host: string;
  imports: Type<unknown>[];
  template: string;
  /** Runs while the root component is created, like an app calling a service at startup. */
  init?: () => void;
  /** Directives without a stylesheet. */
  noStyles?: true;
}

const CASES: Record<string, Case> = {
  accordion: {
    host: 'tes-accordion',
    imports: [TesAccordion, TesAccordionItem],
    template: `<tes-accordion><tes-accordion-item heading="Fees">Text</tes-accordion-item></tes-accordion>`,
  },
  alert: {
    host: 'tes-alert',
    imports: [TesAlert],
    template: `<tes-alert tone="warning">Overdue</tes-alert>`,
  },
  autocomplete: {
    host: 'tes-autocomplete',
    imports: [TesAutocomplete],
    template: `<tes-autocomplete aria-label="Instrument" [options]="options" />`,
  },
  avatar: { host: 'tes-avatar', imports: [TesAvatar], template: `<tes-avatar name="Ana Souza" />` },
  badge: {
    host: 'tes-badge',
    imports: [TesBadge],
    template: `<tes-badge tone="success">Paid</tes-badge>`,
  },
  breadcrumbs: {
    host: 'tes-breadcrumbs',
    imports: [TesBreadcrumbs],
    template: `<tes-breadcrumbs><li><a href="/">Home</a></li><li>Invoices</li></tes-breadcrumbs>`,
  },
  button: {
    host: 'tes-button',
    imports: [TesButton],
    template: `<button tes-button>Save</button>`,
  },
  calendar: {
    host: 'tes-calendar',
    imports: [TesCalendar],
    template: `<tes-calendar aria-label="Due date" />`,
  },
  card: { host: 'tes-card', imports: [TesCard], template: `<tes-card>Invoice</tes-card>` },
  checkbox: {
    host: 'tes-checkbox',
    imports: [TesCheckbox],
    template: `<input type="checkbox" tes-checkbox aria-label="Email me" />`,
  },
  choice: {
    host: 'tes-choice',
    imports: [TesChoice, TesCheckbox],
    template: `<label tes-choice><input type="checkbox" tes-checkbox /> Email me</label>`,
  },
  'date-picker': {
    host: 'tes-date-picker',
    imports: [TesDatePicker],
    template: `<tes-date-picker aria-label="Due date" />`,
  },
  dialog: {
    host: 'tes-dialog',
    imports: [TesDialogLayout],
    template: `<tes-dialog heading="Edit customer">Form</tes-dialog>`,
  },
  fieldset: {
    host: 'tes-fieldset',
    imports: [TesFieldset, TesRadio],
    template: `<fieldset tes-fieldset legend="Type"><input type="radio" tes-radio name="t" aria-label="A" /></fieldset>`,
  },
  'form-field': {
    host: 'tes-form-field',
    imports: [TesFormField, TesInput],
    template: `<tes-form-field label="Email" hint="Receipts"><input tes-input /></tes-form-field>`,
  },
  icon: { host: 'tes-icon', imports: [TesIcon], template: `<tes-icon name="download" />` },
  input: {
    host: 'tes-input',
    imports: [TesInput],
    template: `<textarea tes-input aria-label="Notes"></textarea>`,
  },
  listbox: {
    host: 'tes-listbox',
    imports: [TesListbox],
    template: `<tes-listbox aria-label="Columns" [options]="options" />`,
  },
  menu: {
    host: 'tes-menu',
    imports: [TesMenu],
    template: `<tes-menu label="Actions" [items]="[{ value: 'edit', label: 'Edit' }]" />`,
  },
  paginator: {
    host: 'tes-paginator',
    imports: [TesPaginator],
    template: `<tes-paginator [length]="23" />`,
  },
  progress: {
    host: 'tes-progress',
    imports: [TesProgress],
    template: `<tes-progress label="Upload" [value]="64" />`,
  },
  radio: {
    host: 'tes-radio',
    imports: [TesRadio],
    template: `<input type="radio" tes-radio name="r" aria-label="Clinic" />`,
  },
  select: {
    host: 'tes-select',
    imports: [TesSelect],
    template: `<tes-select aria-label="Specialty" [options]="options" />`,
  },
  skeleton: {
    host: 'tes-skeleton',
    imports: [TesSkeleton],
    template: `<tes-skeleton [lines]="2" />`,
  },
  slider: {
    host: 'tes-slider',
    imports: [TesSlider],
    template: `<input type="range" tes-slider aria-label="Risk" value="7" max="10" />`,
  },
  spinner: { host: 'tes-spinner', imports: [TesSpinner], template: `<tes-spinner />` },
  stat: {
    host: 'tes-stat',
    imports: [TesStat],
    template: `<tes-stat label="Revenue" value="$1.24M" />`,
  },
  switch: {
    host: 'tes-switch',
    imports: [TesSwitch],
    template: `<input type="checkbox" tes-switch aria-label="Alerts" />`,
  },
  table: {
    host: 'tes-table',
    imports: [TesTable, TesSortHeader],
    template: `<table tes-table><thead><tr><th tes-sort-header="amount">Amount</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>`,
  },
  tabs: {
    host: 'tes-tabs',
    imports: [TesTabs, TesTabPanel],
    template: `<tes-tabs><tes-tab-panel label="Summary">One</tes-tab-panel><tes-tab-panel label="History">Two</tes-tab-panel></tes-tabs>`,
  },
  'number-field': {
    host: 'tes-number-field',
    imports: [TesNumberField],
    template: `<tes-number-field label="Amount" [value]="1234.5" [format]="{ style: 'currency', currency: 'CAD' }" />`,
  },
  'pin-input': {
    host: 'tes-pin-input',
    imports: [TesPinInput],
    template: `<tes-pin-input label="Verification code" value="12" />`,
  },
  stepper: {
    host: 'tes-stepper',
    imports: [TesStepper],
    template: `<tes-stepper [steps]="[{ label: 'Reason' }, { label: 'Confirm' }]" [current]="1" />`,
  },
  'tag-group': {
    host: 'tes-tag-group',
    imports: [TesTagGroup],
    template: `<tes-tag-group label="Filters" selectionMode="multiple" removable [items]="[{ value: 'a', label: 'Overdue' }]" [selected]="['a']" />`,
  },
  tag: { host: 'tes-tag', imports: [TesTag], template: `<tes-tag>Invoices</tes-tag>` },
  'theme-scope': {
    host: 'data-tes-theme="fintech"',
    imports: [TesThemeScope],
    template: `<section tesTheme="fintech">Dashboard</section>`,
    noStyles: true,
  },
  toast: {
    host: 'tes-toast-stack',
    imports: [],
    template: `<p>Invoices</p>`,
    init: () => inject(TesToaster).show({ message: 'Invoice sent', tone: 'success' }),
  },
  toolbar: {
    host: 'tes-toolbar',
    imports: [TesToolbar, TesToolbarItem, TesToolbarSeparator, TesButton],
    template: `<tes-toolbar aria-label="Invoice"><button tes-button tesToolbarItem>Approve</button><tes-toolbar-separator /></tes-toolbar>`,
  },
  tooltip: {
    host: 'aria-describedby',
    imports: [TesTooltip, TesButton],
    template: `<button tes-button tesTooltip="Export as CSV">Export</button>`,
  },
  tree: {
    host: 'tes-tree',
    imports: [TesTree],
    template: `<tes-tree label="Folders" [nodes]="[{ value: 'ops', label: 'Operations', children: [{ value: 'ap', label: 'Payable' }] }]" />`,
  },
};

async function render(c: Case): Promise<string> {
  @Component({ selector: 'tes-ssr-root', imports: c.imports, template: c.template })
  class Root {
    protected readonly options = OPTIONS;
    constructor() {
      c.init?.();
    }
  }
  return renderApplication(
    (context) =>
      bootstrapApplication(
        Root,
        {
          providers: [provideZonelessChangeDetection(), provideServerRendering(), provideTessera()],
        },
        context,
      ),
    { document: '<html><head></head><body><tes-ssr-root></tes-ssr-root></body></html>', url: '/' },
  );
}

describe('server rendering', () => {
  it.each(Object.entries(CASES))('renders %s', async (_name, c) => {
    const html = await render(c);
    expect(html).toContain(c.host);
    if (!c.noStyles) expect(html).toMatch(/<style[^>]*>[^<]*@layer tessera\.components/);
  });
});
