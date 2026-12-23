// The phone's menu (AppNav.tsx) is opened by a button that sits in the page's own title row (MenuButton), not in a bar
// above it: this tiny store connects the two, and remembers the button so focus returns to it.

import { useSyncExternalStore } from 'react';

let opener: HTMLElement | null = null;
let open = false;
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());

/** Open the menu; `from` = the button pressed (gets the focus back when the menu closes). */
export function openMenu(from: HTMLElement | null): void {
  opener = from;
  open = true;
  tell();
}

export function closeMenu(): void {
  if (!open) return;
  open = false;
  tell();
}

/** The button that opened the menu last, while it is still on the page. */
export function menuOpener(): HTMLElement | null {
  return opener?.isConnected ? opener : null;
}

export function useMenuOpen(): boolean {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => void subs.delete(f);
    },
    () => open,
    () => false,
  );
}
