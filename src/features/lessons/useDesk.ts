import { useSyncExternalStore } from 'react';

const QUERY = '(min-width: 900px)';

function subscribe(onChange: () => void): () => void {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

/**
 * Wide enough for two columns (the same width as components/session). Asked in code, not only in CSS: a phone reads
 * the blocks in the order they were written, a desktop sorts them into what is read and what is heard.
 */
export function useDesk(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
