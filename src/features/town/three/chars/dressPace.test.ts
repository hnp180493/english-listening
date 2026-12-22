import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { breathe, setDressPace } from './dressPace';

describe('one step of dressing a frame', () => {
  let frames: (() => void)[] = [];
  const frame = async () => {
    for (const f of frames.splice(0)) f();
    await Promise.resolve();
    await Promise.resolve();
  };
  beforeEach(() => {
    vi.useFakeTimers();
    frames = [];
    vi.stubGlobal('requestAnimationFrame', (f: () => void) => frames.push(f));
  });
  afterEach(() => {
    setDressPace(false);
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  const dress = (name: string, log: string[]) =>
    (async () => {
      for (let i = 1; i <= 2; i++) {
        await breathe();
        log.push(name + i);
      }
    })();

  it('behind the loading card nothing waits', async () => {
    const log: string[] = [];
    await dress('a', log);
    expect(log).toEqual(['a1', 'a2']);
    expect(frames).toHaveLength(0);
  });

  it('two people dressed together take turns, one step a frame', async () => {
    setDressPace(true);
    const log: string[] = [];
    void dress('a', log);
    void dress('b', log);
    const seen: number[] = [];
    for (let i = 0; i < 4; i++) {
      await frame();
      seen.push(log.length);
    }
    expect(seen).toEqual([1, 2, 3, 4]);
    expect(log).toEqual(['a1', 'b1', 'a2', 'b2']);
  });

  it('a hidden tab (no frames at all) still gets there', async () => {
    setDressPace(true);
    const log: string[] = [];
    void dress('a', log);
    await vi.advanceTimersByTimeAsync(1000);
    expect(log).toEqual(['a1', 'a2']);
  });

  it('leaving the town lets whoever waits go on', async () => {
    setDressPace(true);
    const log: string[] = [];
    void dress('a', log);
    setDressPace(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(log).toEqual(['a1', 'a2']);
  });
});
