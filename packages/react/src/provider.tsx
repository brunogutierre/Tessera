'use client';

import { createContext, use, useMemo, type ReactNode } from 'react';
import { I18nProvider } from 'react-aria';
import { DEFAULT_LABELS, type Labels } from './labels.js';

const LabelsContext = createContext<Labels>(DEFAULT_LABELS);

export interface TesseraProviderProps {
  /** Replaces some or all of the built-in strings, for example to translate them. */
  labels?: Partial<Labels>;
  /**
   * The BCP 47 locale of the content, such as `ar-EG`. The interactive widgets (built on React
   * Aria) read the text direction from it, so arrow keys follow an RTL layout. Omitted, they use
   * the browser's language.
   */
  locale?: string;
  children?: ReactNode;
}

/**
 * Configures the Tessera components below it. Optional: without a provider, components use the
 * English defaults. The React counterpart of the Angular package's `provideTessera()`.
 */
export function TesseraProvider({ labels, locale, children }: TesseraProviderProps) {
  const parent = use(LabelsContext);
  const value = useMemo(() => ({ ...parent, ...labels }), [parent, labels]);
  const content = <LabelsContext value={value}>{children}</LabelsContext>;
  return locale ? <I18nProvider locale={locale}>{content}</I18nProvider> : content;
}

/** The labels in use: the nearest provider's, or the defaults. */
export function useLabels(): Labels {
  return use(LabelsContext);
}
