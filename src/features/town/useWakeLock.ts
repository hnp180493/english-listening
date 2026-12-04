// Keep the phone's screen on while the town / Westbay is open (owner 2026-12-03: the screen dimmed mid-play and
// needed a tap; other games stay lit even when silent). Uses the Screen Wake Lock API where the browser has it;
// no-op elsewhere. Re-asks after the tab was hidden (the lock is released then).

import { useEffect } from 'react';

export type WakeLockSentinelLike = { release: () => Promise<void>; addEventListener: (type: 'release', fn: () => void) => void };

/**
 * The lock's bookkeeping, apart from React and the page (tested): at most one lock held or asked for at a time, and a
 * lock that arrives after `stop()` is released at once (nobody else would).
 */
export function wakeLockKeeper(request: () => Promise<WakeLockSentinelLike>, visible: () => boolean): { ask: () => Promise<void>; stop: () => void } {
  let lock: WakeLockSentinelLike | null = null;
  let asking = false;
  let dead = false;
  const ask = async (): Promise<void> => {
    if (dead || lock || asking || !visible()) return;
    asking = true;
    let got: WakeLockSentinelLike;
    try {
      got = await request();
    } catch {
      // denied, unsupported in this context (file://), or the page is not visible yet
      return;
    } finally {
      asking = false;
    }
    if (dead) {
      void got.release().catch(() => undefined);
      return;
    }
    lock = got;
    got.addEventListener('release', () => {
      if (lock !== got) return;
      lock = null;
      if (!dead) void ask();
    });
  };
  const stop = (): void => {
    dead = true;
    const had = lock;
    lock = null;
    void had?.release().catch(() => undefined);
  };
  return { ask, stop };
}

/** Request a screen wake lock while `on` is true (the whole game page, not only a talk). Safe; never throws out. */
export function useWakeLock(on: boolean): void {
  useEffect(() => {
    if (!on) return;
    const wakeLock = (navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> } }).wakeLock;
    if (!wakeLock?.request) return;
    const keeper = wakeLockKeeper(
      () => wakeLock.request('screen'),
      () => document.visibilityState === 'visible',
    );
    void keeper.ask();
    const onVis = () => {
      if (document.visibilityState === 'visible') void keeper.ask();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      keeper.stop();
    };
  }, [on]);
}
