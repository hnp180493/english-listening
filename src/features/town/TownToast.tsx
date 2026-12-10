// The town's passing message (TownPage, CityPage): up for a reading time from its length (./readingTime), held while
// the pointer is on it; it counts only while it is on screen, so one hidden behind a talk waits for it.

import { useEffect, useRef, useState } from 'react';
import { readingMs } from './readingTime';

export interface TownToastProps {
  text: string;
  /** Its time is up: the page clears it. */
  onDone: () => void;
}

export default function TownToast({ text, onDone }: TownToastProps) {
  const [held, setHeld] = useState(false);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  useEffect(() => {
    if (held) return;
    const id = window.setTimeout(() => done.current(), readingMs(text));
    return () => window.clearTimeout(id);
  }, [text, held]);
  return (
    <span className="town-toast-box" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
      {text}
    </span>
  );
}
