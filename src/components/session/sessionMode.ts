// Whether a session is on screen (components/session/SessionScreen): the shell then draws no menu at all (App.tsx,
// `.shell.is-session` in App.layout.css). A count, not a flag: the next screen of a session mounts before the last one
// is gone.

import { useLayoutEffect, useSyncExternalStore } from 'react';

let open = 0;
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());

/** Called by SessionScreen: the shell is in session mode while it is mounted. */
export function useSessionMode(): void {
  // before the first paint: the menu never flashes beside a session
  useLayoutEffect(() => {
    open++;
    tell();
    return () => {
      open--;
      tell();
    };
  }, []);
}

export function useInSession(): boolean {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => void subs.delete(f);
    },
    () => open > 0,
    () => false,
  );
}
