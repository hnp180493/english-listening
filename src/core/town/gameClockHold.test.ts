import { beforeEach, describe, expect, it } from 'vitest';
import { GAME_DAY_MS } from './clockMath';
import { gameDay, gameNow, holdGameClock, releaseGameClock, resetHoldForTests, setShiftForTests } from './gameClock';

describe('a talk holds the game clock still', () => {
  beforeEach(() => {
    setShiftForTests(null);
    resetHoldForTests();
  });

  it('the shown time does not move while a talk is open, and goes on from where it stopped', () => {
    const t0 = 1_000_000_000_000;
    const before = gameNow(t0);
    holdGameClock(t0);
    expect(gameNow(t0 + 5 * 60 * 1000)).toBe(before);
    releaseGameClock(t0 + 5 * 60 * 1000);
    expect(gameNow(t0 + 6 * 60 * 1000)).toBe(before + 60 * 1000);
  });

  it('a second hold while open changes nothing, and a release with no hold is a no-op', () => {
    const t0 = 1_000_000_000_000;
    const before = gameNow(t0);
    releaseGameClock(t0);
    holdGameClock(t0);
    holdGameClock(t0 + 1000);
    releaseGameClock(t0 + 3000);
    expect(gameNow(t0 + 3000)).toBe(before);
  });

  it('the game day goes on by one each time the clock passes a midnight, and a talk does not add one', () => {
    const t0 = 1_000_000_000_000;
    const d = gameDay(t0);
    expect(gameDay(t0 + GAME_DAY_MS)).toBe(d + 1);
    holdGameClock(t0);
    expect(gameDay(t0 + 2 * GAME_DAY_MS)).toBe(d);
    releaseGameClock(t0 + 2 * GAME_DAY_MS);
  });
});
