import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GAME_DAY_MS } from './clockMath';
import {
  beatGameClock,
  gameDay,
  gameNow,
  holdGameClock,
  leaveAwayHold,
  releaseGameClock,
  resetHoldForTests,
  resumeAwayHold,
  setShiftForTests,
  setTownHold,
} from './gameClock';

describe('being away from the town holds the game clock still', () => {
  beforeEach(() => {
    setShiftForTests(null);
    resetHoldForTests();
  });

  it('the time does not move while away, and goes on when back in the town', () => {
    const t0 = 1_000_000_000_000;
    const before = gameNow(t0);
    setTownHold(false, t0);
    expect(gameNow(t0 + 10 * 60 * 1000)).toBe(before);
    setTownHold(true, t0 + 10 * 60 * 1000);
    expect(gameNow(t0 + 11 * 60 * 1000)).toBe(before + 60 * 1000);
  });

  it('a talk and being away both hold: the clock moves only when neither is open', () => {
    const t0 = 1_000_000_000_000;
    const before = gameNow(t0);
    setTownHold(false, t0);
    holdGameClock(t0, 'talk');
    releaseGameClock(t0 + 60 * 1000, 'talk');
    expect(gameNow(t0 + 2 * 60 * 1000)).toBe(before);
    setTownHold(true, t0 + 2 * 60 * 1000);
    expect(gameNow(t0 + 3 * 60 * 1000)).toBe(before + 60 * 1000);
  });

  it('a talk while away still stands still; back in the town with the talk open, half speed', () => {
    const t0 = 1_000_000_000_000;
    const before = gameNow(t0);
    setTownHold(false, t0);
    holdGameClock(t0, 'talk');
    expect(gameNow(t0 + 60 * 1000)).toBe(before);
    setTownHold(true, t0 + 60 * 1000);
    expect(gameNow(t0 + 3 * 60 * 1000)).toBe(before + 60 * 1000);
    releaseGameClock(t0 + 3 * 60 * 1000, 'talk');
  });

  it('the time the app is shut while away is held too', () => {
    const t0 = 1_000_000_000_000;
    const before = gameNow(t0);
    setTownHold(false, t0);
    leaveAwayHold(t0 + 60 * 1000, true);
    resumeAwayHold(t0 + 60 * 60 * 1000, true);
    expect(gameNow(t0 + 60 * 60 * 1000)).toBe(before);
  });
});

describe('the app shut or asleep in the town does not run the game on', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setShiftForTests(null);
    resetHoldForTests();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  /** The page opens at a time, which is then the machine's own time too. */
  const reopen = (real: number) => {
    vi.setSystemTime(real);
    resumeAwayHold(real, false);
  };

  it('a page closed in the town holds the time it stays shut', () => {
    const t0 = 1_000_000_000_000;
    setTownHold(true, t0);
    const closed = t0 + 5 * 60 * 1000;
    const before = gameNow(closed);
    leaveAwayHold(closed, false);
    reopen(closed + 10 * 60 * 60 * 1000);
    expect(gameNow(closed + 10 * 60 * 60 * 1000)).toBe(before);
    // and goes on from there
    expect(gameNow(closed + 10 * 60 * 60 * 1000 + 60 * 1000)).toBe(before + 60 * 1000);
  });

  it('a page that died without closing (crash, sleep) holds the silence since its last beat', () => {
    const t0 = 1_000_000_000_000;
    setTownHold(true, t0);
    beatGameClock(t0 + 60 * 1000);
    const before = gameNow(t0 + 60 * 1000);
    reopen(t0 + 60 * 1000 + 3 * 60 * 60 * 1000);
    expect(gameNow(t0 + 60 * 1000 + 3 * 60 * 60 * 1000)).toBe(before);
  });

  it('before the page has resumed, the time it was shut is held already: nothing reads the shut hours as game time (owner 2026-12-19)', () => {
    // the story's ledger reads the clock when the app starts, before App resumes the hold: it wrote the shut hours'
    // game days, the clock then went back, and Lily's "7 more days" stood still for those days
    const t0 = 1_000_000_000_000;
    setTownHold(true, t0);
    const closed = t0 + 5 * 60 * 1000;
    const before = gameNow(closed);
    leaveAwayHold(closed, false);
    const open = closed + 2 * 60 * 60 * 1000;
    expect(gameNow(open)).toBe(before);
    expect(gameDay(open)).toBe(gameDay(closed));
    reopen(open);
    expect(gameNow(open)).toBe(before);
    expect(gameNow(open + 60 * 1000)).toBe(before + 60 * 1000);
  });

  it('the same for a page that died without closing', () => {
    const t0 = 1_000_000_000_000;
    setTownHold(true, t0);
    beatGameClock(t0);
    const before = gameNow(t0);
    expect(gameNow(t0 + 3 * 60 * 60 * 1000)).toBe(before);
    reopen(t0 + 3 * 60 * 60 * 1000);
    expect(gameNow(t0 + 3 * 60 * 60 * 1000 + 1000)).toBe(before + 1000);
  });

  it('a short gap between beats is not held', () => {
    const t0 = 1_000_000_000_000;
    setTownHold(true, t0);
    beatGameClock(t0);
    reopen(t0 + 30 * 1000);
    expect(gameNow(t0 + 30 * 1000)).toBe(gameNow(t0) + 30 * 1000);
  });
});

describe('a talk runs the game clock at half speed', () => {
  beforeEach(() => {
    setShiftForTests(null);
    resetHoldForTests();
  });

  it('the shown time moves half as fast while a talk is open, and at full speed after it, never skipping', () => {
    const t0 = 1_000_000_000_000;
    const before = gameNow(t0);
    holdGameClock(t0);
    expect(gameNow(t0 + 5 * 60 * 1000)).toBe(before + 150 * 1000);
    releaseGameClock(t0 + 5 * 60 * 1000);
    expect(gameNow(t0 + 5 * 60 * 1000)).toBe(before + 150 * 1000);
    expect(gameNow(t0 + 6 * 60 * 1000)).toBe(before + 210 * 1000);
  });

  it('a second hold while open changes nothing, and a release with no hold is a no-op', () => {
    const t0 = 1_000_000_000_000;
    const before = gameNow(t0);
    releaseGameClock(t0);
    holdGameClock(t0);
    holdGameClock(t0 + 1000);
    releaseGameClock(t0 + 3000);
    expect(gameNow(t0 + 3000)).toBe(before + 1500);
  });

  it('the game day goes on by one each time the clock passes a midnight; during a talk it takes twice as long', () => {
    const t0 = 1_000_000_000_000;
    const d = gameDay(t0);
    expect(gameDay(t0 + GAME_DAY_MS)).toBe(d + 1);
    holdGameClock(t0);
    expect(gameDay(t0 + 2 * GAME_DAY_MS)).toBe(d + 1);
    releaseGameClock(t0 + 2 * GAME_DAY_MS);
  });
});
