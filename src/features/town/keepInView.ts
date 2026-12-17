// A phone's keyboard takes more than half the screen: the sheet shrinks to what is left and the field being typed in
// (with its hint and its button) can end up scrolled out of the sheet. While `active`, scroll the element into view when
// it opens and each time the window or the visual viewport resizes (the keyboard coming up).

import { useEffect, type RefObject } from 'react';

export function useKeepInView(ref: RefObject<HTMLElement | null>, active: boolean, again: unknown = null): void {
  useEffect(() => {
    if (!active) return;
    const show = () => ref.current?.scrollIntoView({ block: 'end' });
    show();
    window.addEventListener('resize', show);
    window.visualViewport?.addEventListener('resize', show);
    return () => {
      window.removeEventListener('resize', show);
      window.visualViewport?.removeEventListener('resize', show);
    };
  }, [ref, active, again]);
}
