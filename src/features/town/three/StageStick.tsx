import { useImperativeHandle, useRef, type Ref } from 'react';
import type { Stick } from './stageTouch';
import './stageStick.css';

export interface StageStickHandle {
  /** Draw the stick as it stands; null = away. */
  show: (s: Stick | null) => void;
}

/**
 * The walking stick a finger brings up on the stage (stageTouch.ts): a ring where the finger came down and a knob under
 * it. Moved by hand, not by React: it follows the finger every event. Seen only; it takes no touch itself.
 */
export function StageStick({ ref }: { ref: Ref<StageStickHandle> }) {
  const ring = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => ({
    show: (s) => {
      const r = ring.current;
      const k = knob.current;
      if (!r || !k) return;
      r.classList.toggle('is-up', !!s);
      if (!s) return;
      r.classList.toggle('is-run', s.run);
      r.style.transform = `translate(${s.at.x}px, ${s.at.y}px)`;
      k.style.transform = `translate(${s.knob.x - s.at.x}px, ${s.knob.y - s.at.y}px)`;
    },
  }), []);
  return (
    <div ref={ring} className="town-stick" aria-hidden="true">
      <svg className="town-stick-ring" viewBox="-60 -60 120 120">
        <circle r="58" />
        <path d="M-6 -41 0 -47 6 -41M-6 41 0 47 6 41M-41 -6 -47 0 -41 6M41 -6 47 0 41 6" />
      </svg>
      <span ref={knob} className="town-stick-knob" />
    </div>
  );
}
