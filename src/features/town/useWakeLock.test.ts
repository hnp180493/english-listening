// The screen wake lock's bookkeeping (./useWakeLock.ts wakeLockKeeper): a lock that arrives after the page closed is
// released, and two asks at once never hold two locks.
import { describe, expect, it } from 'vitest';
import { wakeLockKeeper, type WakeLockSentinelLike } from './useWakeLock';

/** A fake `navigator.wakeLock`: requests wait until `grant()`; counts what is held. */
function fakeWakeLock() {
  const pending: ((s: WakeLockSentinelLike) => void)[] = [];
  const held = new Set<object>();
  let requests = 0;
  const sentinels: { fire: () => void }[] = [];
  const request = () =>
    new Promise<WakeLockSentinelLike>((resolve) => {
      requests++;
      pending.push(resolve);
    });
  const grant = async () => {
    const resolve = pending.shift();
    if (!resolve) throw new Error('nothing asked');
    const listeners: (() => void)[] = [];
    let released = false;
    const s: WakeLockSentinelLike = {
      release: async () => {
        if (released) return;
        released = true;
        held.delete(s);
        for (const fn of listeners) fn();
      },
      addEventListener: (_type, fn) => listeners.push(fn),
    };
    held.add(s);
    // (the browser letting go by itself, as when the tab is hidden)
    sentinels.push({ fire: () => void s.release() });
    resolve(s);
    await flush();
  };
  return {
    request,
    grant,
    held,
    sentinels,
    get requests() {
      return requests;
    },
  };
}

const flush = () => new Promise((r) => setTimeout(r, 0));

describe('wakeLockKeeper', () => {
  it('a lock granted after stop() is released at once', async () => {
    const w = fakeWakeLock();
    const k = wakeLockKeeper(w.request, () => true);
    void k.ask();
    k.stop();
    await w.grant();
    expect(w.held.size).toBe(0);
  });

  it('two asks at once make one request and hold one lock', async () => {
    const w = fakeWakeLock();
    const k = wakeLockKeeper(w.request, () => true);
    void k.ask();
    void k.ask();
    expect(w.requests).toBe(1);
    await w.grant();
    // asked again while held (the page shown again): nothing new
    void k.ask();
    expect(w.requests).toBe(1);
    expect(w.held.size).toBe(1);
    k.stop();
    await flush();
    expect(w.held.size).toBe(0);
  });

  it('let go by the browser, it asks again; never while hidden', async () => {
    const w = fakeWakeLock();
    let shown = true;
    const k = wakeLockKeeper(w.request, () => shown);
    void k.ask();
    await w.grant();
    w.sentinels[0].fire();
    await flush();
    expect(w.requests).toBe(2);
    await w.grant();
    expect(w.held.size).toBe(1);
    shown = false;
    w.sentinels[1].fire();
    await flush();
    expect(w.requests).toBe(2);
    shown = true;
    void k.ask();
    expect(w.requests).toBe(3);
    k.stop();
    await w.grant();
    expect(w.held.size).toBe(0);
  });

  it('a refused request can be asked again', async () => {
    let n = 0;
    const k = wakeLockKeeper(() => (n++, Promise.reject(new Error('denied'))), () => true);
    await k.ask();
    await k.ask();
    expect(n).toBe(2);
  });
});
