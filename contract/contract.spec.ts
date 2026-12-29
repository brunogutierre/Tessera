import '@angular/compiler';
import '@angular/platform-server/init';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import type { Type } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import * as ng from '@brunogutierre/tessera';
import * as react from '@brunogutierre/tessera-react';
import { Fragment, createElement as h } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { angularMarkup, reactMarkup } from './normalize';

/**
 * For the same inputs, the Angular and React components render the same contract markup: tags,
 * classes, data and ARIA attributes, roles and text. Both read one stylesheet from
 * `@brunogutierre/tessera-styles`, so any difference here is a styling or accessibility bug in
 * one of them. Framework details (Angular comments and hydration attributes, React's ids, host
 * element names) are normalized away in normalize.ts.
 */

interface ContractCase {
  imports: Type<unknown>[];
  angular: string;
  react: ReactElement;
  /**
   * A known, documented server-render difference: this text in the Angular markup is replaced
   * before comparing. Only for Angular behavior that needs the browser (see `reason`).
   */
  angularGap?: { replace: string; with: string; reason: string };
}

const CASES: Record<string, ContractCase> = {
  'badge, defaults': {
    imports: [ng.TesBadge],
    angular: `<tes-badge>Paid</tes-badge>`,
    react: h(react.Badge, null, 'Paid'),
  },
  'badge, solid danger': {
    imports: [ng.TesBadge],
    angular: `<tes-badge tone="danger" variant="solid">3</tes-badge>`,
    react: h(react.Badge, { tone: 'danger', variant: 'solid' }, '3'),
  },
  'icon, decorative': {
    imports: [ng.TesIcon],
    angular: `<tes-icon name="search" />`,
    react: h(react.Icon, { name: 'search' }),
  },
  'icon, labelled and directional': {
    imports: [ng.TesIcon],
    angular: `<tes-icon name="chevron-left" label="Back" />`,
    react: h(react.Icon, { name: 'chevron-left', label: 'Back' }),
  },
  'spinner, defaults': {
    imports: [ng.TesSpinner],
    angular: `<tes-spinner />`,
    react: h(react.Spinner),
  },
  'spinner, small with a label': {
    imports: [ng.TesSpinner],
    angular: `<tes-spinner size="sm" label="Saving" />`,
    react: h(react.Spinner, { size: 'sm', label: 'Saving' }),
  },
  'spinner, decorative': {
    imports: [ng.TesSpinner],
    angular: `<tes-spinner decorative />`,
    react: h(react.Spinner, { decorative: true }),
  },
  'avatar, initials': {
    imports: [ng.TesAvatar],
    angular: `<tes-avatar name="Émile de la Zola" size="lg" />`,
    react: h(react.Avatar, { name: 'Émile de la Zola', size: 'lg' }),
  },
  'avatar, picture': {
    imports: [ng.TesAvatar],
    angular: `<tes-avatar name="Ana Souza" src="/ana.jpg" />`,
    react: h(react.Avatar, { name: 'Ana Souza', src: '/ana.jpg' }),
  },
  'avatar, decorative': {
    imports: [ng.TesAvatar],
    angular: `<tes-avatar name="Ana Souza" size="sm" decorative />`,
    react: h(react.Avatar, { name: 'Ana Souza', size: 'sm', decorative: true }),
  },
  'skeleton, three lines': {
    imports: [ng.TesSkeleton],
    angular: `<tes-skeleton lines="3" />`,
    react: h(react.Skeleton, { lines: 3 }),
  },
  'skeleton, circle': {
    imports: [ng.TesSkeleton],
    angular: `<tes-skeleton shape="circle" width="3rem" />`,
    react: h(react.Skeleton, { shape: 'circle', width: '3rem' }),
  },
  'skeleton, rectangle': {
    imports: [ng.TesSkeleton],
    angular: `<tes-skeleton shape="rect" width="50%" height="7rem" lines="4" />`,
    react: h(react.Skeleton, { shape: 'rect', width: '50%', height: '7rem', lines: 4 }),
  },
  'button, defaults': {
    imports: [ng.TesButton],
    angular: `<button tes-button type="submit">Save</button>`,
    react: h(react.Button, { type: 'submit' }, 'Save'),
  },
  'button, primary, large, disabled': {
    imports: [ng.TesButton],
    angular: `<button tes-button variant="primary" size="lg" disabled>Save</button>`,
    react: h(react.Button, { variant: 'primary', size: 'lg', disabled: true }, 'Save'),
  },
  'button, loading': {
    imports: [ng.TesButton],
    angular: `<button tes-button variant="danger" loading>Delete</button>`,
    react: h(react.Button, { variant: 'danger', loading: true }, 'Delete'),
  },
  'button, soft disabled': {
    imports: [ng.TesButton],
    angular: `<button tes-button softDisabled>Next</button>`,
    react: h(react.Button, { softDisabled: true }, 'Next'),
  },
  'button, icon only': {
    imports: [ng.TesButton, ng.TesIcon],
    angular: `<button tes-button iconOnly size="sm" aria-label="Edit"><tes-icon name="pencil" /></button>`,
    react: h(
      react.Button,
      { iconOnly: true, size: 'sm', 'aria-label': 'Edit' },
      h(react.Icon, { name: 'pencil' }),
    ),
  },
  'button link': {
    imports: [ng.TesButton, ng.TesIcon],
    angular: `<a tes-button variant="ghost" href="/help"><tes-icon name="info" />Help</a>`,
    react: h(
      react.ButtonLink,
      { variant: 'ghost', href: '/help' },
      h(react.Icon, { name: 'info' }),
      'Help',
    ),
  },
  tag: {
    imports: [ng.TesTag],
    angular: `<tes-tag>Invoices</tes-tag>`,
    react: h(react.Tag, null, 'Invoices'),
  },
  'pin input, standalone with a partial value': {
    imports: [ng.TesPinInput],
    angular: `<tes-pin-input label="Verification code" value="12" [length]="4" />`,
    react: h(react.PinInput, { label: 'Verification code', defaultValue: '12', length: 4 }),
  },
  'pin input, masked in a form field with an error': {
    imports: [ng.TesFormField, ng.TesPinInput],
    // Bound, not static: Angular would also copy a static `type` onto the <tes-pin-input> host.
    angular: `<tes-form-field label="Card PIN" error="Wrong PIN">
        <tes-pin-input [type]="'alphanumeric'" mask value="a1" [length]="4" />
      </tes-form-field>`,
    react: h(
      react.FormField,
      { label: 'Card PIN', error: 'Wrong PIN' },
      h(react.PinInput, { type: 'alphanumeric', mask: true, defaultValue: 'a1', length: 4 }),
    ),
  },
  'number field, standalone currency in Canadian French': {
    imports: [ng.TesNumberField],
    angular: `<tes-number-field label="Montant" locale="fr-CA" [value]="1234.5"
        [format]="{ style: 'currency', currency: 'CAD' }" />`,
    react: h(react.NumberField, {
      label: 'Montant',
      locale: 'fr-CA',
      defaultValue: 1234.5,
      format: { style: 'currency', currency: 'CAD' },
    }),
  },
  'number field, read-only whole number in a form field with an error': {
    imports: [ng.TesFormField, ng.TesNumberField],
    // Bound, not static: Angular would also copy a static `readonly` onto the host.
    angular: `<tes-form-field label="Quantity" error="Too many">
        <tes-number-field locale="en-CA" [value]="12" [format]="{ maximumFractionDigits: 0 }" [readonly]="true" />
      </tes-form-field>`,
    react: h(
      react.FormField,
      { label: 'Quantity', error: 'Too many' },
      h(react.NumberField, {
        locale: 'en-CA',
        defaultValue: 12,
        format: { maximumFractionDigits: 0 },
        readOnly: true,
      }),
    ),
  },
  'stepper, complete, current and upcoming steps': {
    imports: [ng.TesStepper],
    angular: `<tes-stepper label="Booking" [steps]="[{ label: 'Reason' }, { label: 'Date' }, { label: 'Confirm' }]" [current]="1" />`,
    react: h(react.Stepper, {
      label: 'Booking',
      steps: [{ label: 'Reason' }, { label: 'Date' }, { label: 'Confirm' }],
      current: 1,
    }),
  },
  'stepper, navigable and vertical, with an invalid step': {
    imports: [ng.TesStepper],
    angular: `<tes-stepper orientation="vertical" navigable [steps]="[{ label: 'Reason' }, { label: 'Clinician', invalid: true }, { label: 'Confirm' }]" [current]="2" />`,
    react: h(react.Stepper, {
      orientation: 'vertical',
      onStepSelect: () => undefined,
      steps: [{ label: 'Reason' }, { label: 'Clinician', invalid: true }, { label: 'Confirm' }],
      current: 2,
    }),
  },
  'tag group, multiple selection and removable, with a description and an error': {
    imports: [ng.TesTagGroup],
    angular: `<tes-tag-group label="Filters" description="Apply to every page" error="Too many"
        selectionMode="multiple" removable [selected]="['b']"
        [items]="[{ value: 'a', label: 'Overdue' }, { value: 'b', label: 'EMEA' }, { value: 'c', label: 'Archived', disabled: true }]" />`,
    react: h(react.TagGroup, {
      label: 'Filters',
      description: 'Apply to every page',
      error: 'Too many',
      selectionMode: 'multiple',
      onRemove: () => undefined,
      selected: ['b'],
      items: [
        { value: 'a', label: 'Overdue' },
        { value: 'b', label: 'EMEA' },
        { value: 'c', label: 'Archived', disabled: true },
      ],
    }),
  },
  'tag group, not selectable': {
    imports: [ng.TesTagGroup],
    angular: `<tes-tag-group label="Keywords" [items]="[{ value: 'a', label: 'Invoices' }]" />`,
    react: h(react.TagGroup, { label: 'Keywords', items: [{ value: 'a', label: 'Invoices' }] }),
  },
  'tag group, empty': {
    imports: [ng.TesTagGroup],
    angular: `<tes-tag-group label="Keywords" [items]="[]" />`,
    react: h(react.TagGroup, { label: 'Keywords', items: [] }),
  },
  'tag, removable and disabled': {
    imports: [ng.TesTag],
    // Bound, not static: Angular would also copy a static `disabled` onto the <tes-tag> host.
    angular: `<tes-tag [removable]="true" [disabled]="true">Invoices</tes-tag>`,
    react: h(react.Tag, { onRemove: () => undefined, disabled: true }, 'Invoices'),
    angularGap: {
      replace: 'aria-label="Remove "',
      with: 'aria-label="Remove Invoices"',
      reason: 'TesTag reads its projected text after render, which never runs on the server.',
    },
  },
  'card, body only': {
    imports: [ng.TesCard],
    angular: `<tes-card><p>Revenue grew 4%.</p></tes-card>`,
    react: h(react.Card, null, h('p', null, 'Revenue grew 4%.')),
  },
  'card, section with header and footer': {
    imports: [ng.TesCard, ng.TesButton],
    angular: `<section tes-card variant="elevated" aria-label="Revenue">
      <h3 tesCardHeader>Monthly revenue</h3>
      <p>Revenue grew 4%.</p>
      <div tesCardFooter><button tes-button>Details</button></div>
    </section>`,
    react: h(
      react.Card,
      {
        as: 'section',
        variant: 'elevated',
        'aria-label': 'Revenue',
        header: h('h3', null, 'Monthly revenue'),
        // Angular needs a [tesCardFooter] element to project; the React footer is already a row.
        footer: h('div', null, h(react.Button, null, 'Details')),
      },
      h('p', null, 'Revenue grew 4%.'),
    ),
  },
  'alert, defaults': {
    imports: [ng.TesAlert],
    angular: `<tes-alert>Exports run overnight.</tes-alert>`,
    react: h(react.Alert, null, 'Exports run overnight.'),
  },
  'alert, warning with heading, live and dismissible': {
    imports: [ng.TesAlert],
    angular: `<tes-alert tone="warning" heading="Payment overdue" live="assertive" dismissible>Pay now.</tes-alert>`,
    react: h(
      react.Alert,
      {
        tone: 'warning',
        heading: 'Payment overdue',
        live: 'assertive',
        onDismiss: () => undefined,
      },
      'Pay now.',
    ),
  },
  'alert, polite success': {
    imports: [ng.TesAlert],
    angular: `<tes-alert tone="success" live="polite">Saved.</tes-alert>`,
    react: h(react.Alert, { tone: 'success', live: 'polite' }, 'Saved.'),
  },
  'form field, label and input': {
    imports: [ng.TesFormField, ng.TesInput],
    angular: `<tes-form-field label="Name"><input tes-input name="name" /></tes-form-field>`,
    react: h(react.FormField, { label: 'Name' }, h(react.Input, { name: 'name' })),
  },
  'form field, hint, error and an own description': {
    imports: [ng.TesFormField, ng.TesInput],
    angular: `<p id="policy">Policy</p>
      <tes-form-field label="Email" hint="For receipts" error="Enter a valid email">
        <input tes-input type="email" size="lg" aria-describedby="policy" />
      </tes-form-field>`,
    react: h(
      Fragment,
      null,
      h('p', { id: 'policy' }, 'Policy'),
      h(
        react.FormField,
        { label: 'Email', hint: 'For receipts', error: 'Enter a valid email' },
        h(react.Input, { type: 'email', size: 'lg', 'aria-describedby': 'policy' }),
      ),
    ),
  },
  'form field, optional, with a textarea': {
    imports: [ng.TesFormField, ng.TesInput],
    angular: `<tes-form-field label="Notes" optional><textarea tes-input rows="3"></textarea></tes-form-field>`,
    react: h(react.FormField, { label: 'Notes', optional: true }, h(react.Textarea, { rows: 3 })),
  },
  'form field, required': {
    imports: [ng.TesFormField, ng.TesInput],
    angular: `<tes-form-field label="Company"><input tes-input required /></tes-form-field>`,
    react: h(react.FormField, { label: 'Company', required: true }, h(react.Input)),
    angularGap: {
      replace: '"Company"\n',
      with: '"Company"\n    <span aria-hidden="true" class="tes-form-field__marker" data-tes-part="marker">\n      "*"\n',
      reason:
        'TesInput reads `required` from the DOM after render, so the server never draws the asterisk.',
    },
  },
  'input, standalone and invalid': {
    imports: [ng.TesInput],
    angular: `<input tes-input id="amount" size="sm" invalid />`,
    react: h(react.Input, { id: 'amount', size: 'sm', invalid: true }),
  },
  'checkbox in a choice': {
    imports: [ng.TesCheckbox, ng.TesChoice],
    angular: `<label tes-choice><input type="checkbox" tes-checkbox name="copy" checked /> Email me a copy</label>`,
    react: h(
      react.Choice,
      null,
      h(react.Checkbox, { name: 'copy', defaultChecked: true }),
      ' Email me a copy',
    ),
  },
  'checkbox, invalid and disabled': {
    imports: [ng.TesCheckbox],
    angular: `<input type="checkbox" tes-checkbox aria-invalid="true" disabled />`,
    react: h(react.Checkbox, { 'aria-invalid': true, disabled: true }),
  },
  'toolbar with a disabled item and a separator': {
    imports: [ng.TesToolbar, ng.TesToolbarItem, ng.TesToolbarSeparator, ng.TesButton],
    angular: `<tes-toolbar aria-label="Invoice actions">
        <button tes-button tesToolbarItem>Approve</button>
        <button tes-button tesToolbarItem [disabled]="true">Reject</button>
        <tes-toolbar-separator />
        <button tes-button tesToolbarItem>Print</button>
      </tes-toolbar>`,
    react: h(
      react.Toolbar,
      { 'aria-label': 'Invoice actions' },
      h(react.ToolbarItem, { children: h(react.Button, null, 'Approve') }),
      h(react.ToolbarItem, { disabled: true, children: h(react.Button, null, 'Reject') }),
      h(react.ToolbarSeparator),
      h(react.ToolbarItem, { children: h(react.Button, null, 'Print') }),
    ),
  },
  'toolbar, vertical': {
    imports: [ng.TesToolbar, ng.TesToolbarItem, ng.TesToolbarSeparator, ng.TesButton],
    // Bound, not static: Angular would also copy a static `orientation` onto the host.
    angular: `<tes-toolbar aria-label="Zoom" [orientation]="'vertical'">
        <button tes-button tesToolbarItem>In</button>
        <tes-toolbar-separator />
        <button tes-button tesToolbarItem>Out</button>
      </tes-toolbar>`,
    react: h(
      react.Toolbar,
      { 'aria-label': 'Zoom', orientation: 'vertical' },
      h(react.ToolbarItem, { children: h(react.Button, null, 'In') }),
      h(react.ToolbarSeparator),
      h(react.ToolbarItem, { children: h(react.Button, null, 'Out') }),
    ),
  },
  'listbox, single with a disabled option': {
    imports: [ng.TesListbox],
    angular: `<tes-listbox label="Sort by" value="c"
        [options]="[{ value: 'a', label: 'Amount' }, { value: 'b', label: 'Date', disabled: true }, { value: 'c', label: 'Payee' }]" />`,
    react: h(react.Listbox, {
      label: 'Sort by',
      defaultValue: 'c',
      options: [
        { value: 'a', label: 'Amount' },
        { value: 'b', label: 'Date', disabled: true },
        { value: 'c', label: 'Payee' },
      ],
    }),
  },
  'listbox, multiple and required in a form field with an error': {
    imports: [ng.TesFormField, ng.TesListbox],
    // React reads `required` from the FormField; Angular's control tells its field.
    angular: `<tes-form-field label="Columns" hint="Pick some" error="Pick one">
        <tes-listbox multiple required [value]="['a', 'c']"
          [options]="[{ value: 'a', label: 'Amount' }, { value: 'c', label: 'Payee' }]" />
      </tes-form-field>`,
    react: h(
      react.FormField,
      { label: 'Columns', hint: 'Pick some', error: 'Pick one', required: true },
      h(react.Listbox, {
        multiple: true,
        defaultValue: ['a', 'c'],
        options: [
          { value: 'a', label: 'Amount' },
          { value: 'c', label: 'Payee' },
        ],
      }),
    ),
  },
  'tree, collapsed, with icons and a disabled node': {
    imports: [ng.TesTree],
    angular: `<tes-tree label="Documents" [value]="['notes']" [nodes]="[
        { value: 'contracts', label: 'Contracts', icon: 'folder', children: [{ value: 'nda', label: 'NDA.pdf' }] },
        { value: 'old', label: 'Archive', disabled: true },
        { value: 'notes', label: 'Notes.txt', icon: 'file' },
      ]" />`,
    react: h(react.Tree, {
      label: 'Documents',
      defaultValue: ['notes'],
      nodes: [
        {
          value: 'contracts',
          label: 'Contracts',
          icon: 'folder',
          children: [{ value: 'nda', label: 'NDA.pdf' }],
        },
        { value: 'old', label: 'Archive', disabled: true },
        { value: 'notes', label: 'Notes.txt', icon: 'file' },
      ],
    }),
  },
  'tree, multiple': {
    imports: [ng.TesTree],
    angular: `<tes-tree label="Tags" multiple [nodes]="[{ value: 'a', label: 'Urgent' }, { value: 'b', label: 'Later' }]" />`,
    react: h(react.Tree, {
      label: 'Tags',
      multiple: true,
      nodes: [
        { value: 'a', label: 'Urgent' },
        { value: 'b', label: 'Later' },
      ],
    }),
  },
  'calendar with a value, today and a minimum': {
    imports: [ng.TesCalendar],
    angular: `<tes-calendar value="2026-11-10" today="2026-11-03" min="2026-11-05" />`,
    react: h(react.Calendar, {
      defaultValue: '2026-11-10',
      today: '2026-11-03',
      min: '2026-11-05',
    }),
  },
  'calendar, empty, in another month': {
    imports: [ng.TesCalendar],
    angular: `<tes-calendar today="2027-02-16" />`,
    react: h(react.Calendar, { today: '2027-02-16' }),
  },
  'date picker, standalone with a value': {
    imports: [ng.TesDatePicker],
    angular: `<tes-date-picker label="Start" value="2026-11-10" />`,
    react: h(react.DatePicker, { label: 'Start', defaultValue: '2026-11-10' }),
  },
  'date picker, empty and required in a form field with an error': {
    imports: [ng.TesFormField, ng.TesDatePicker],
    angular: `<tes-form-field label="Due date" hint="Within 30 days" error="Pick a date">
        <tes-date-picker required />
      </tes-form-field>`,
    react: h(
      react.FormField,
      { label: 'Due date', hint: 'Within 30 days', error: 'Pick a date', required: true },
      h(react.DatePicker),
    ),
    angularGap: {
      replace: '"Due date"\n',
      with: '"Due date"\n    <span aria-hidden="true" class="tes-form-field__marker" data-tes-part="marker">\n      "*"\n',
      reason:
        "The date picker's TesInput reads `required` from the DOM after render, so the server never draws the asterisk.",
    },
  },
  'autocomplete, standalone with a value': {
    imports: [ng.TesAutocomplete],
    angular: `<tes-autocomplete label="City" placeholder="Start typing" value="mtl"
        [options]="[{ value: 'mtl', label: 'Montréal' }, { value: 'qc', label: 'Québec' }]" />`,
    react: h(react.Autocomplete, {
      label: 'City',
      placeholder: 'Start typing',
      defaultValue: 'mtl',
      options: [
        { value: 'mtl', label: 'Montréal' },
        { value: 'qc', label: 'Québec' },
      ],
    }),
  },
  'autocomplete in a form field with an error': {
    imports: [ng.TesFormField, ng.TesAutocomplete],
    angular: `<tes-form-field label="Destination" hint="A Canadian city" error="Pick a city">
        <tes-autocomplete [options]="[{ value: 'mtl', label: 'Montréal' }]" />
      </tes-form-field>`,
    react: h(
      react.FormField,
      { label: 'Destination', hint: 'A Canadian city', error: 'Pick a city' },
      h(react.Autocomplete, { options: [{ value: 'mtl', label: 'Montréal' }] }),
    ),
  },
  slider: {
    imports: [ng.TesSlider],
    angular: `<input type="range" tes-slider aria-label="Risk tolerance" min="0" max="10" value="6" />`,
    react: h(react.Slider, { 'aria-label': 'Risk tolerance', min: 0, max: 10, defaultValue: 6 }),
  },
  'slider, disabled': {
    imports: [ng.TesSlider],
    angular: `<input type="range" tes-slider aria-label="Volume" disabled />`,
    react: h(react.Slider, { 'aria-label': 'Volume', disabled: true }),
  },
  'switch in a choice': {
    imports: [ng.TesSwitch, ng.TesChoice],
    angular: `<label tes-choice><input type="checkbox" tes-switch /> Price alerts</label>`,
    react: h(react.Choice, null, h(react.Switch), ' Price alerts'),
  },
  'fieldset of radios, with hint and error': {
    imports: [ng.TesFieldset, ng.TesRadio, ng.TesChoice],
    angular: `<fieldset tes-fieldset legend="Visit" hint="Video needs a camera" error="Choose a visit" orientation="horizontal">
        <label tes-choice><input type="radio" tes-radio name="visit" value="clinic" /> Clinic</label>
        <label tes-choice><input type="radio" tes-radio name="visit" value="video" disabled /> Video</label>
      </fieldset>`,
    react: h(
      react.Fieldset,
      {
        legend: 'Visit',
        hint: 'Video needs a camera',
        error: 'Choose a visit',
        orientation: 'horizontal',
      },
      h(react.Choice, null, h(react.Radio, { name: 'visit', value: 'clinic' }), ' Clinic'),
      h(
        react.Choice,
        null,
        h(react.Radio, { name: 'visit', value: 'video', disabled: true }),
        ' Video',
      ),
    ),
  },
  'fieldset, own description only': {
    imports: [ng.TesFieldset, ng.TesCheckbox, ng.TesChoice],
    angular: `<p id="terms">Terms</p><fieldset tes-fieldset legend="Consent" aria-describedby="terms">
        <label tes-choice><input type="checkbox" tes-checkbox /> I agree</label>
      </fieldset>`,
    react: h(
      Fragment,
      null,
      h('p', { id: 'terms' }, 'Terms'),
      h(
        react.Fieldset,
        { legend: 'Consent', 'aria-describedby': 'terms' },
        h(react.Choice, null, h(react.Checkbox), ' I agree'),
      ),
    ),
  },
  'tabs, second selected and one disabled': {
    imports: [ng.TesTabs, ng.TesTabPanel],
    angular: `<tes-tabs label="Patient record" selected="history">
        <tes-tab-panel value="summary" label="Summary"><p>Next visit 12 Dec.</p></tes-tab-panel>
        <tes-tab-panel value="history" label="History"><p>Annual check-up.</p></tes-tab-panel>
        <tes-tab-panel value="billing" label="Billing" disabled><p>Billing team only.</p></tes-tab-panel>
      </tes-tabs>`,
    react: h(
      react.Tabs,
      { label: 'Patient record', selected: 'history' },
      h(react.TabPanel, { value: 'summary', label: 'Summary' }, h('p', null, 'Next visit 12 Dec.')),
      h(react.TabPanel, { value: 'history', label: 'History' }, h('p', null, 'Annual check-up.')),
      h(
        react.TabPanel,
        { value: 'billing', label: 'Billing', disabled: true },
        h('p', null, 'Billing team only.'),
      ),
    ),
    angularGap: {
      replace: 'class="tes-tab-panel" disabled id=',
      with: 'class="tes-tab-panel" id=',
      reason: 'the static disabled input stays on the Angular host element; it has no effect',
    },
  },
  'paginator, middle page with one page size': {
    imports: [ng.TesPaginator],
    angular: `<tes-paginator [length]="87" [pageIndex]="1" [pageSize]="10" [pageSizes]="[10]" />`,
    react: h(react.Paginator, {
      length: 87,
      pageIndex: 1,
      pageSize: 10,
      pageSizes: [10],
      onPageIndexChange: () => undefined,
    }),
  },
  'stat, rising and good': {
    imports: [ng.TesStat],
    angular: `<tes-stat label="Revenue" value="$1.24M" [delta]="0.125" deltaLabel="vs last month" />`,
    react: h(react.Stat, {
      label: 'Revenue',
      value: '$1.24M',
      delta: 0.125,
      deltaLabel: 'vs last month',
    }),
  },
  'stat, falling and good': {
    imports: [ng.TesStat],
    angular: `<tes-stat label="Churn" value="2.1%" [delta]="-0.004" positive="down" />`,
    react: h(react.Stat, { label: 'Churn', value: '2.1%', delta: -0.004, positive: 'down' }),
  },
  'stat, flat': {
    imports: [ng.TesStat],
    angular: `<tes-stat label="Accounts" value="18,204" [delta]="0" />`,
    react: h(react.Stat, { label: 'Accounts', value: '18,204', delta: 0 }),
  },
  'stat, no change': {
    imports: [ng.TesStat],
    angular: `<tes-stat label="Accounts" value="18,204" />`,
    react: h(react.Stat, { label: 'Accounts', value: '18,204' }),
  },
  'progress, with value': {
    imports: [ng.TesProgress],
    angular: `<tes-progress label="Upload" [value]="30" [max]="40" tone="success" size="sm" showValue />`,
    react: h(react.Progress, {
      label: 'Upload',
      value: 30,
      max: 40,
      tone: 'success',
      size: 'sm',
      showValue: true,
    }),
  },
  'progress, indeterminate': {
    imports: [ng.TesProgress],
    angular: `<tes-progress label="Preparing report" showValue />`,
    react: h(react.Progress, { label: 'Preparing report', showValue: true }),
  },
  'progress, labelled by': {
    imports: [ng.TesProgress],
    angular: `<tes-progress aria-labelledby="upload-label" [value]="120" />`,
    react: h(react.Progress, { 'aria-labelledby': 'upload-label', value: 120 }),
  },
  'progress, static aria-label': {
    imports: [ng.TesProgress],
    angular: `<tes-progress aria-label="Quota" [value]="5" />`,
    react: h(react.Progress, { 'aria-label': 'Quota', value: 5 }),
  },
  breadcrumbs: {
    imports: [ng.TesBreadcrumbs],
    angular: `<tes-breadcrumbs><li><a href="/">Home</a></li><li aria-current="page">Invoices</li></tes-breadcrumbs>`,
    react: h(
      react.Breadcrumbs,
      null,
      h('li', null, h('a', { href: '/' }, 'Home')),
      h('li', { 'aria-current': 'page' }, 'Invoices'),
    ),
  },
  'accordion, collapsed, a level and a disabled item': {
    imports: [ng.TesAccordion, ng.TesAccordionItem],
    angular: `<tes-accordion multiple>
      <tes-accordion-item heading="Fees">Flat.</tes-accordion-item>
      <tes-accordion-item heading="Settlement" [level]="4">Same day.</tes-accordion-item>
      <tes-accordion-item heading="Manager" [disabled]="true">Enterprise.</tes-accordion-item>
    </tes-accordion>`,
    react: h(
      react.Accordion,
      { multiple: true },
      h(react.AccordionItem, { heading: 'Fees' }, 'Flat.'),
      h(react.AccordionItem, { heading: 'Settlement', level: 4 }, 'Same day.'),
      h(react.AccordionItem, { heading: 'Manager', disabled: true }, 'Enterprise.'),
    ),
  },
  'accordion, expanded': {
    imports: [ng.TesAccordion, ng.TesAccordionItem],
    angular: `<tes-accordion><tes-accordion-item heading="Fees" [expanded]="true">Flat.</tes-accordion-item></tes-accordion>`,
    react: h(
      react.Accordion,
      null,
      h(react.AccordionItem, { heading: 'Fees', defaultExpanded: true }, 'Flat.'),
    ),
    angularGap: {
      replace: 'id="id-1" role="region">',
      with: [
        'id="id-1" role="region">',
        '      <div class="tes-accordion-item__content" data-tes-part="content">',
        '        "Flat."',
      ].join('\n'),
      reason:
        '@angular/aria renders the content of an expanded panel (ngAccordionContent) only in the browser',
    },
  },
  'menu, closed with an icon': {
    imports: [ng.TesMenu],
    angular: `<tes-menu label="Actions" icon="download" [items]="[]" />`,
    react: h(react.Menu, { label: 'Actions', icon: 'download', items: [] }),
    angularGap: {
      replace: 'aria-disabled="false" aria-expanded',
      with: 'aria-expanded',
      reason:
        '@angular/aria writes aria-disabled="false" on an enabled menu trigger; it has no effect',
    },
  },
  'menu, icon only': {
    imports: [ng.TesMenu],
    angular: `<tes-menu label="More actions" icon="ellipsis" iconOnly variant="ghost" [items]="[]" />`,
    react: h(react.Menu, {
      label: 'More actions',
      icon: 'ellipsis',
      iconOnly: true,
      variant: 'ghost',
      items: [],
    }),
    angularGap: {
      replace: 'aria-disabled="false" aria-expanded',
      with: 'aria-expanded',
      reason:
        '@angular/aria writes aria-disabled="false" on an enabled menu trigger; it has no effect',
    },
  },
};

async function renderAngular(c: ContractCase): Promise<string> {
  const { imports, angular } = c;
  @Component({ selector: 'tes-contract-root', imports, template: angular })
  class Root {}
  const html = await renderApplication(
    (context) =>
      bootstrapApplication(
        Root,
        {
          providers: [
            provideZonelessChangeDetection(),
            provideServerRendering(),
            ng.provideTessera(),
          ],
        },
        context,
      ),
    {
      document: '<html><head></head><body><tes-contract-root></tes-contract-root></body></html>',
      url: '/',
    },
  );
  const markup = angularMarkup(html);
  if (!c.angularGap) return markup;
  expect(markup, 'the gap is still there').toContain(c.angularGap.replace);
  return markup.replace(c.angularGap.replace, c.angularGap.with);
}

function renderReact({ react: element }: ContractCase): string {
  return reactMarkup(renderToStaticMarkup(h(react.TesseraProvider, null, element)));
}

describe('Angular and React render the same contract markup', () => {
  it.each(Object.entries(CASES))('%s', async (_name, c) => {
    const angular = await renderAngular(c);
    expect(angular).not.toBe('');
    expect(renderReact(c)).toBe(angular);
  });
});

/** Label values, with each label function replaced by what it returns for sample arguments. */
function sampled(labels: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(labels).map(([key, value]) => [
      key,
      typeof value === 'function'
        ? (value as (...args: unknown[]) => unknown)('Alpha', 2, 7)
        : value,
    ]),
  );
}

describe('Angular and React share their defaults', () => {
  it('icons', () => {
    expect(react.ICONS).toEqual(ng.TES_ICONS);
  });

  it('labels', () => {
    expect(sampled(react.DEFAULT_LABELS)).toEqual(sampled(ng.DEFAULT_LABELS));
  });
});

/**
 * The tag group's keyboard rules are written in each package (no shared runtime code between
 * them); one table of cases checks that both implementations agree.
 */
describe('Angular and React move focus in a tag group the same way', () => {
  const none = [false, false, false, false];
  const someDisabled = [true, false, true, false];
  const next: [
    key: string,
    from: number,
    disabled: boolean[],
    rtl: boolean,
    expected: number | null,
  ][] = [
    ['ArrowRight', 1, none, false, 2],
    ['ArrowLeft', 1, none, false, 0],
    ['ArrowRight', 1, none, true, 0],
    ['ArrowLeft', 1, none, true, 2],
    ['ArrowDown', 1, none, true, 2],
    ['ArrowUp', 1, none, true, 0],
    ['ArrowRight', 3, none, false, null],
    ['ArrowLeft', 0, none, false, null],
    ['a', 1, none, false, null],
    ['ArrowRight', 1, someDisabled, false, 3],
    ['ArrowLeft', 1, someDisabled, false, null],
    ['Home', 3, someDisabled, false, 1],
    ['End', 1, [false, false, true], false, 1],
  ];
  it.each(next)('%s from %i (rtl: %s)', (key, from, disabled, rtl, expected) => {
    expect(ng.tesTagGroupNext(key, from, disabled, rtl)).toBe(expected);
    expect(react.tagGroupNext(key, from, disabled, rtl)).toBe(expected);
  });

  const afterRemove: [removed: number, remaining: boolean[], expected: number][] = [
    [1, [false, false, false], 1], // a middle tag: the one now in its place
    [3, [false, false, false], 2], // the last tag: the one before
    [0, [], -1], // the only tag: the "No tags" text
    [1, [false, true, true], 0], // only disabled tags after it
  ];
  it.each(afterRemove)('after removing %i', (removed, remaining, expected) => {
    expect(ng.tesTagGroupAfterRemove(removed, remaining)).toBe(expected);
    expect(react.tagGroupAfterRemove(removed, remaining)).toBe(expected);
  });
});

/**
 * Each package has its own copy of the number parser (they share no runtime code); one table of
 * cases checks that both copies read and step numbers the same way.
 */
describe('Angular and React read numbers the same way', () => {
  const cad = { style: 'currency', currency: 'CAD' } as const;
  const percent = { style: 'percent', maximumFractionDigits: 2 } as const;
  const kg = { style: 'unit', unit: 'kilogram' } as const;
  const parse: [
    text: string,
    locale: string,
    format: ng.TesNumberFormat,
    expected: number | null,
  ][] = [
    ['1,234.5', 'en-CA', {}, 1234.5],
    ['$1,234.50', 'en-CA', cad, 1234.5],
    ['CAD 1234.5', 'en-CA', cad, 1234.5],
    ['-12', 'en-CA', {}, -12],
    ['1\u00a0234,50\u00a0$', 'fr-CA', cad, 1234.5],
    ['1 234,5', 'fr-CA', {}, 1234.5],
    ['1\u202f234.5', 'fr-CA', {}, 1234.5],
    ['1.234,5', 'de-DE', {}, 1234.5],
    ['4.25%', 'en-CA', percent, 0.0425],
    ['4,25 %', 'fr-CA', percent, 0.0425],
    ['72.5 kg', 'en-CA', kg, 72.5],
    ['1.005', 'en-CA', cad, 1.01],
    ['', 'en-CA', {}, null],
    ['12abc', 'en-CA', {}, NaN],
    ['-', 'en-CA', {}, NaN],
  ];
  it.each(parse)('reads %j in %s', (text, locale, format, expected) => {
    expect(ng.tesParseNumber(text, locale, format)).toBe(expected);
    expect(react.parseNumber(text, locale, format)).toBe(expected);
  });

  const format: [value: number | null, locale: string, format: ng.TesNumberFormat][] = [
    [1234.5, 'en-CA', cad],
    [1234.5, 'fr-CA', cad],
    [0.0425, 'fr-CA', percent],
    [72.5, 'en-CA', kg],
    [null, 'en-CA', {}],
  ];
  it.each(format)('writes %s in %s', (value, locale, options) => {
    const written = ng.tesFormatNumber(value, locale, options);
    expect(react.formatNumber(value, locale, options)).toBe(written);
    expect(ng.tesParseNumber(written, locale, options)).toBe(value);
  });

  const step: [
    value: number | null,
    count: number,
    step: number,
    min: number | undefined,
    max: number | undefined,
    expected: number,
  ][] = [
    [1, 1, 1, undefined, undefined, 2],
    [null, 1, 1, undefined, undefined, 1],
    [null, -1, 1, 5, undefined, 5],
    [0.1, 2, 0.1, undefined, undefined, 0.3],
    [0.25, 1, 0.01, 0, 1, 0.26],
    [99, 10, 1, 0, 100, 100],
  ];
  it.each(step)('steps %s by %i×%s', (value, count, size, min, max, expected) => {
    expect(ng.tesStepNumber(value, count, size, min, max)).toBe(expected);
    expect(react.stepNumber(value, count, size, min, max)).toBe(expected);
  });
});
