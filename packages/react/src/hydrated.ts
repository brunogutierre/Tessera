import { useSyncExternalStore } from 'react';

/** Nothing changes after hydration, so there is nothing to subscribe to. */
const noSubscription = () => () => undefined;

/**
 * False while rendering on the server and hydrating, true once running in the browser. Roving
 * widgets use it to give no item the tab stop in server markup, as the Angular ones do, without
 * setting state in an effect.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}
