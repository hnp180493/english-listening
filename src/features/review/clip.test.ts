import { afterEach, describe, expect, it } from 'vitest';
import { canPlayClip, clipMove, FAILED_MS, forgetClipFailures, newRun, noteClipFailed, SEEK_AGAIN_MS, STUCK_MS, type ClipRun } from './clip';

const spec = { videoId: 'dQw4w9WgXcQ', start: 10, end: 13 };
const web = { protocol: 'https:', onLine: true };

describe('can the line be heard from its video', () => {
  afterEach(forgetClipFailures);

  it('only a YouTube line, online, on a site', () => {
    expect(canPlayClip(spec, web, 0)).toBe(true);
    expect(canPlayClip(undefined, web, 0)).toBe(false);
    expect(canPlayClip(spec, { ...web, protocol: 'file:' }, 0)).toBe(false);
    expect(canPlayClip(spec, { ...web, onLine: false }, 0)).toBe(false);
  });

  it('a video that failed is left alone for a while, the others go on; a player that did not come stops them all', () => {
    noteClipFailed(spec.videoId, 1000);
    expect(canPlayClip(spec, web, 1000 + FAILED_MS - 1)).toBe(false);
    expect(canPlayClip(spec, web, 1000 + FAILED_MS)).toBe(true);
    expect(canPlayClip({ ...spec, videoId: 'other' }, web, 2000)).toBe(true);
    noteClipFailed(null, 2000);
    expect(canPlayClip({ ...spec, videoId: 'other' }, web, 3000)).toBe(false);
  });
});

describe('one play of the line', () => {
  const run = (over: Partial<ClipRun> = {}): ClipRun => ({ ...newRun(spec, 'normal', 0), ...over });
  const on = (t: number) => ({ t, playing: true });

  it('is heard once the recording moves on inside the line: right after a seek YouTube still tells the old time', () => {
    expect(clipMove(run(), on(87), 200)).toBe('wait');
    expect(clipMove(run({ at: 87 }), on(9.8), 300)).toBe('wait');
    // "playing" and "not yet" in turn while it loads
    expect(clipMove(run({ at: 9.8 }), on(9.8), 400)).toBe('wait');
    expect(clipMove(run({ at: 9.8 }), { t: 9.8, playing: false }, 500)).toBe('wait');
    expect(clipMove(run({ at: 9.8 }), on(9.9), 600)).toBe('heard');
    expect(clipMove(run(), { t: 10, playing: false }, 300)).toBe('wait');
  });

  it('asks again once when the seek was dropped, then gives up', () => {
    expect(clipMove(run(), on(0), SEEK_AGAIN_MS + 1)).toBe('seek');
    expect(clipMove(run({ again: true, movedAt: STUCK_MS }), on(0), SEEK_AGAIN_MS + 1)).toBe('wait');
    expect(clipMove(run({ again: true, movedAt: STUCK_MS }), on(0), STUCK_MS + 1)).toBe('stuck');
  });

  it('stops at the end of the line, at the end of the video, and out of the line', () => {
    const r = run({ armed: true });
    expect(clipMove(r, on(12.5), 100)).toBe('go');
    expect(clipMove(r, on(13), 100)).toBe('stop');
    expect(clipMove(r, on(2), 100)).toBe('stop');
    expect(clipMove(r, { t: 12.4, playing: false }, 100)).toBe('stop');
  });

  it('a phone waits for a tap as long as it takes; the time to give up counts from the tap', () => {
    expect(clipMove(run(), { t: 0, playing: false }, 999_999)).toBe('wait');
    expect(clipMove(run({ since: 999_999, movedAt: 999_999 }), on(0), 1_000_100)).toBe('wait');
  });

  it('a player that says it plays and does not move is given up', () => {
    const r = run({ armed: true, movedAt: 1000 });
    expect(clipMove(r, on(11), 1000 + STUCK_MS + 1)).toBe('stuck');
  });

  it('"Chậm" is slower than how it was said', () => {
    expect(newRun(spec, 'normal', 0).rate).toBe(1);
    expect(newRun(spec, 'slow', 0).rate).toBeLessThan(1);
  });
});
