// Enter on a card: turn it, the next one, or the grade the app suggests. A window listener, as in Chép chính
// tả (useDictationKeys): a tap on "Nghe" leaves the focus on that key, and Enter must not play it again.

import { useEffect, useRef } from 'react';
import { tooSoonAfterCheck } from '../../dictation/constants';
import { enterBlocked, heldOnButton, ownsEnter } from '../../dictation/useDictationKeys';

export function useEnter(on: boolean, since: number, go: () => void): void {
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  });
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (heldOnButton(e)) return e.preventDefault();
      if (e.key !== 'Enter' || enterBlocked(e) || ownsEnter(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      if (!tooSoonAfterCheck(since, Date.now())) goRef.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [on, since]);
}
