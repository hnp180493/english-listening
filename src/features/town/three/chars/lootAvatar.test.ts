// One avatar for every picture of the learner in the wardrobe (./lootAvatar.ts): read once however many tiles ask, kept
// while a picture holds it and a while after, read again when the learner's look changed, and 'failed' when its file
// did not load (the pictures then draw the code body).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  reads: 0,
  fail: false,
  gl: true,
  look: 'a',
  freed: 0,
  pending: [] as (() => void)[],
}));

vi.mock('../offscreen', () => ({ canDraw3d: () => h.gl }));
vi.mock('./looks', () => ({ playerLookKey: () => h.look }));
vi.mock('./portrait', () => ({
  dressAvatar: () => {
    h.reads++;
    return new Promise((resolve, reject) => {
      h.pending.push(() => (h.fail ? reject(new Error('offline')) : resolve({ dispose: () => void h.freed++ })));
    });
  },
}));

import { disposeLootAvatar, holdLootAvatar, lootAvatar, lootAvatarState, subscribeLootAvatar } from './lootAvatar';

const arrive = async () => {
  for (const go of h.pending.splice(0)) go();
  await new Promise((r) => setTimeout(r, 0));
};

beforeEach(() => {
  disposeLootAvatar();
  Object.assign(h, { reads: 0, fail: false, gl: true, look: 'a', freed: 0 });
  h.pending.length = 0;
});
afterEach(() => vi.useRealTimers());

describe('the wardrobe avatar', () => {
  it('is read once for a dozen pictures, and they hear when it is there', async () => {
    const heard = vi.fn();
    const off = subscribeLootAvatar(heard);
    const lets = Array.from({ length: 12 }, () => holdLootAvatar());
    expect(h.reads).toBe(1);
    expect(lootAvatarState()).toBe('loading');
    await arrive();
    expect(lootAvatar().state).toBe('ready');
    expect(lootAvatar().person).not.toBeNull();
    expect(heard).toHaveBeenCalledTimes(1);
    for (const l of lets) l();
    off();
  });

  it('stays a while after the last picture let go, then is freed', async () => {
    vi.useFakeTimers();
    const letGo = holdLootAvatar();
    for (const go of h.pending.splice(0)) go();
    await vi.advanceTimersByTimeAsync(0);
    expect(lootAvatarState()).toBe('ready');
    letGo();
    await vi.advanceTimersByTimeAsync(10_000);
    // (a tab switch: held again before it went)
    const again = holdLootAvatar();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(h.freed).toBe(0);
    expect(h.reads).toBe(1);
    again();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(h.freed).toBe(1);
    expect(lootAvatarState()).toBe('loading');
  });

  it('is read again when the learner changed their look', async () => {
    const letGo = holdLootAvatar();
    await arrive();
    h.look = 'b';
    expect(lootAvatarState()).toBe('loading');
    expect(lootAvatar().state).toBe('loading');
    expect(h.freed).toBe(1);
    expect(h.reads).toBe(2);
    await arrive();
    expect(lootAvatar().state).toBe('ready');
    letGo();
  });

  it("a file that does not load: 'failed' (the code body draws), and nothing is left loading", async () => {
    h.fail = true;
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const letGo = holdLootAvatar();
    await arrive();
    expect(lootAvatar().state).toBe('failed');
    expect(h.reads).toBe(1);
    letGo();
    warn.mockRestore();
  });

  it("no WebGL: 'failed' at once, nothing read", () => {
    h.gl = false;
    holdLootAvatar()();
    expect(lootAvatar().state).toBe('failed');
    expect(h.reads).toBe(0);
  });

  it('leaving the town frees it, and an avatar arriving after that is dropped', async () => {
    holdLootAvatar();
    disposeLootAvatar();
    await arrive();
    expect(h.freed).toBe(1);
    expect(lootAvatarState()).toBe('loading');
  });
});

describe('the pictures hear every change', () => {
  it('no WebGL: told at once that it failed (no placeholder left pulsing)', () => {
    h.gl = false;
    const heard = vi.fn();
    const off = subscribeLootAvatar(heard);
    holdLootAvatar()();
    expect(heard).toHaveBeenCalled();
    off();
  });
});
