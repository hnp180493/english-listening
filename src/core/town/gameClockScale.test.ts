import { afterEach, describe, expect, it } from 'vitest';
import { gameNow, resetTimeScaleForTests, setTimeScale, TIME_SCALES, timeScale } from './gameClock';
import { GAME_HOUR_MS } from './clockMath';
import { gameHour } from './sky';

const T0 = 9000 * 24 * GAME_HOUR_MS + 10 * GAME_HOUR_MS;
afterEach(() => resetTimeScaleForTests());

describe('admin time scale', () => {
  it('real play (not admin) can never change the clock', () => {
    expect(setTimeScale(60, T0)).toBe(false); // ADMIN is false in tests, as in real play
    expect(timeScale()).toBe(1);
    expect(gameNow(T0 + 1000)).toBe(T0 + 1000);
  });

  it('refuses nonsense speeds even in admin', () => {
    for (const bad of [-1, NaN, Infinity, 5000]) expect(setTimeScale(bad, T0, true)).toBe(false);
    expect(timeScale()).toBe(1);
  });

  it('advances the game clock by the multiplier, from the moment it is set', () => {
    setTimeScale(10, T0, true);
    expect(gameNow(T0)).toBe(T0);
    expect(gameNow(T0 + 1000)).toBe(T0 + 10_000);
    expect(gameNow(T0 + 60_000)).toBe(T0 + 600_000);
  });

  it('every offered speed moves the hour by that many times', () => {
    for (const m of TIME_SCALES) {
      resetTimeScaleForTests();
      setTimeScale(m, T0, true);
      expect(gameNow(T0 + 4000) - T0).toBe(4000 * m);
    }
  });

  it('changing speed does not jump the time shown, and 1× goes on from there', () => {
    setTimeScale(60, T0, true);
    const mid = T0 + 5000;
    const before = gameNow(mid);
    setTimeScale(1, mid, true);
    expect(gameNow(mid)).toBe(before);
    expect(gameNow(mid + 2000)).toBe(before + 2000);
  });

  it('pause freezes it, and play goes on from the frozen time', () => {
    setTimeScale(0, T0, true);
    expect(gameNow(T0 + 99_999)).toBe(T0);
    setTimeScale(1, T0 + 100_000, true);
    expect(gameNow(T0 + 101_000)).toBe(T0 + 1000);
  });

  it('the sky hour follows the scaled clock', () => {
    setTimeScale(120, T0, true);
    const real = 30_000; // 30 real seconds
    const gained = (real * 120) / GAME_HOUR_MS; // game hours
    expect((gameHour(T0 + real) - gameHour(T0) + 24) % 24).toBeCloseTo(gained % 24, 6);
  });
});
