// The number shown on a choice of a scene (./StoryChat, ./DramaFlow) picks it, as the other choices of the town do.
import { useEffect, useRef, type RefObject } from 'react';
import { ignoredKeyTarget } from '../talkKeys';

/** `count`: the choices up now (0: none). `box`: the scene's own element (the dialog around it does not take its digits). */
export function usePickNumber(count: number, pick: (i: number) => void, box: RefObject<HTMLElement | null>): void {
  const now = useRef(pick);
  useEffect(() => {
    now.current = pick;
  });
  useEffect(() => {
    if (!count) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || ignoredKeyTarget(e.target, box.current)) return;
      const i = /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
      if (i < 0 || i >= count) return;
      e.preventDefault();
      now.current(i);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [count, box]);
}
