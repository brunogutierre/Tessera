import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Alert,
  Button,
  Card,
  FormField,
  Input,
  Select,
  toaster,
} from '@brunogutierre/tessera-react';

const title = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const THEMES = ['enterprise', 'fintech', 'care'].map((value) => ({ value, label: title(value) }));
const MODES = ['light', 'dark', 'system'].map((value) => ({ value, label: title(value) }));

/** Themes and modes are attributes on <html>: changing them restyles the page. */
function useHtmlAttribute(name: string, initial: string) {
  const [value, setValue] = useState(() => document.documentElement.getAttribute(name) ?? initial);
  const set = (next: string | null) => {
    if (next === null) return;
    document.documentElement.setAttribute(name, next);
    setValue(next);
  };
  return [value, set] as const;
}

export function App() {
  const [theme, setTheme] = useHtmlAttribute('data-tes-theme', 'enterprise');
  const [mode, setMode] = useHtmlAttribute('data-tes-mode', 'system');
  const [email, setEmail] = useState('billing@acme.example');
  const [error, setError] = useState('');

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!email.includes('@')) {
      setError('Enter an email address, such as billing@acme.example.');
      return;
    }
    setError('');
    toaster.show({ message: `Invoice sent to ${email}.`, tone: 'success' });
  };

  return (
    <main>
      <h1>Send an invoice</h1>

      <div className="toolbar">
        <FormField label="Theme">
          <Select options={THEMES} value={theme} onChange={setTheme} />
        </FormField>
        <FormField label="Mode">
          <Select options={MODES} value={mode} onChange={setMode} />
        </FormField>
      </div>

      <Alert tone="warning" heading="Invoice INV-2026-0184 is overdue">
        Acme Corp was due to pay on 30 November.
      </Alert>

      <Card as="section">
        <form noValidate onSubmit={send}>
          <FormField label="Customer email" hint="The invoice is sent as a PDF." error={error}>
            <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </FormField>
          <Button variant="primary" type="submit">
            Send invoice
          </Button>
        </form>
      </Card>
    </main>
  );
}
