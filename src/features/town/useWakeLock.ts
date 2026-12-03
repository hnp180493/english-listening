// Keep the phone's screen on while the town / Westbay is open (owner 2026-12-03: the screen dimmed mid-play and
// needed a tap; other games stay lit even when silent). Uses the Screen Wake Lock API where the browser has it;
// no-op elsewhere. Re-asks after the tab was hidden (the lock is released then).

import { useEffect } from 'react';

type WakeLockSentinelLike = { release: () => Promise<void>; addEventListener: (type: 'release', fn: () => void) => void };

/** Request a screen wake lock while `on` is true (the whole game page, not only a talk). Safe; never throws out. */
export function useWakeLock(on: boolean): void {
  useEffect(() => {
    if (!on) return;
    const nav = navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> } };
    if (!nav.wakeLock?.request) return;
    let lock: WakeLockSentinelLike | null = null;
    let dead = false;
    const ask = async () => {
      if (dead || document.visibilityState !== 'visible') return;
      try {
        lock = await nav.wakeLock!.request('screen');
        lock.addEventListener('release', () => {
          lock = null;
          if (!dead) void ask();
        });
      } catch {
        // denied, unsupported in this context (file://), or the page is not visible yet
      }
    };
    void ask();
    const onVis = () => {
      if (document.visibilityState === 'visible') void ask();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      dead = true;
      document.removeEventListener('visibilitychange', onVis);
      const had = lock;
      lock = null;
      void had?.release().catch(() => undefined);
    };
  }, [on]);
}
