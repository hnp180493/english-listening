// "Ngủ tới tối / tới sáng" (docs/town.md §33), shared by the hideout and the house: the one that fits the game's hour, a
// dip to dark, this machine's game clock moved on (core/town/gameClock.ts, at any time), and the learner wakes.
// `onSlept(to)` is what the place adds (the hideout calls the police off; the house nothing more).

import { useEffect, useState, useSyncExternalStore } from 'react';
import { prefersReducedMotion } from '../../../core/motion';
import { aheadAt, currentShift, liveShift, onShift, sleepFor, sleepUntil } from '../../../core/town/gameClock';
import { clockLabel, gameHour } from '../../../core/town/sky';

export interface GameSleep {
  /** What a sleep now would be. */
  to: 'evening' | 'morning';
  /** The dip to dark while it happens. */
  dip: 'in' | 'out' | null;
  /** Sleep to the sleepFor hour (tonight's evening or this morning's wake). */
  sleep: () => void;
  /** Sleep through to 06:00 of the next game day (always crosses midnight; the day counter goes up). */
  sleepTomorrow: () => void;
  /** This machine's clock is ahead of the others' until about this hour (a label), or null. */
  ahead: string | null;
}

export function useGameSleep(onSlept: (to: 'evening' | 'morning') => void): GameSleep {
  const [now, setNow] = useState(() => Date.now());
  // the game's clock of this machine: moved on by a sleep (re-read every ten seconds and on a sleep)
  useSyncExternalStore(onShift, currentShift, currentShift);
  const shift = liveShift(now);
  const [dip, setDip] = useState<'in' | 'out' | null>(null);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 10_000);
    return () => window.clearInterval(id);
  }, []);
  const to = sleepFor(gameHour(now));
  const sleepTo = (nextDay: boolean) => {
    const run = () => {
      sleepUntil(nextDay ? 'morning' : to, Date.now(), nextDay);
      setNow(Date.now());
      onSlept(nextDay ? 'morning' : to);
    };
    if (prefersReducedMotion()) {
      run();
      return;
    }
    setDip('in');
    window.setTimeout(() => {
      run();
      setDip('out');
      window.setTimeout(() => setDip(null), 600);
    }, 600);
  };
  const ahead = aheadAt(now, shift) > 0 && shift ? clockLabel(shift.until - 1) : null;
  return { to, dip, sleep: () => sleepTo(false), sleepTomorrow: () => sleepTo(true), ahead };
}
