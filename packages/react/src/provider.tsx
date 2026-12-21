'use client';

import { createContext, use, useMemo, type ReactNode } from 'react';
import { DEFAULT_LABELS, type Labels } from './labels.js';

const LabelsContext = createContext<Labels>(DEFAULT_LABELS);

export interface TesseraProviderProps {
  /** Replaces some or all of the built-in strings, for example to translate them. */
  labels?: Partial<Labels>;
  children?: ReactNode;
}

/**
 * Configures the Tessera components below it. Optional: without a provider, components use the
 * English defaults. The React counterpart of the Angular package's `provideTessera()`.
 */
export function TesseraProvider({ labels, children }: TesseraProviderProps) {
  const parent = use(LabelsContext);
  const value = useMemo(() => ({ ...parent, ...labels }), [parent, labels]);
  return <LabelsContext value={value}>{children}</LabelsContext>;
}

/** The labels in use: the nearest provider's, or the defaults. */
export function useLabels(): Labels {
  return use(LabelsContext);
}
