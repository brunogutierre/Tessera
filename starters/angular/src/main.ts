import { Component, inject, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  TesAlert,
  TesButton,
  TesCard,
  TesFormField,
  TesInput,
  TesSelect,
  TesToaster,
  TesseraTheme,
  provideTessera,
} from '@brunogutierre/tessera';
import type { TesMode, TesThemeName } from '@brunogutierre/tessera';

const title = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

@Component({
  selector: 'app-root',
  imports: [TesAlert, TesButton, TesCard, TesFormField, TesInput, TesSelect],
  template: `
    <main>
      <h1>Send an invoice</h1>

      <div class="toolbar">
        <tes-form-field label="Theme">
          <tes-select [options]="themes" [value]="theme.theme()" (valueChange)="setTheme($event)" />
        </tes-form-field>
        <tes-form-field label="Mode">
          <tes-select [options]="modes" [value]="theme.mode()" (valueChange)="setMode($event)" />
        </tes-form-field>
      </div>

      <tes-alert tone="warning" heading="Invoice INV-2026-0184 is overdue">
        Acme Corp was due to pay on 30 November.
      </tes-alert>

      <section tes-card>
        <form novalidate (submit)="send($event)">
          <tes-form-field
            label="Customer email"
            hint="The invoice is sent as a PDF."
            [error]="error()"
          >
            <input tes-input type="email" [value]="email()" (input)="email.set(value($event))" />
          </tes-form-field>
          <button tes-button variant="primary" type="submit">Send invoice</button>
        </form>
      </section>
    </main>
  `,
})
class App {
  protected readonly theme = inject(TesseraTheme);
  readonly #toaster = inject(TesToaster);

  protected readonly themes = this.theme.themes.map((name) => ({
    value: name,
    label: title(name),
  }));
  protected readonly modes = (['light', 'dark', 'system'] as const).map((mode) => ({
    value: mode,
    label: title(mode),
  }));
  protected readonly email = signal('billing@acme.example');
  protected readonly error = signal('');

  protected value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected setTheme(value: unknown): void {
    if (typeof value === 'string') this.theme.theme.set(value as TesThemeName);
  }

  protected setMode(value: unknown): void {
    if (typeof value === 'string') this.theme.mode.set(value as TesMode);
  }

  protected send(event: Event): void {
    event.preventDefault();
    if (!this.email().includes('@')) {
      this.error.set('Enter an email address, such as billing@acme.example.');
      return;
    }
    this.error.set('');
    this.#toaster.show({ message: `Invoice sent to ${this.email()}.`, tone: 'success' });
  }
}

void bootstrapApplication(App, { providers: [provideTessera()] });
