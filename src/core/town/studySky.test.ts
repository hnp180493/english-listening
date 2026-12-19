import { describe, expect, it } from 'vitest';
import { skyAt } from './sky';
import { leanWeather, pinSky, streakOf, studySkyOf } from './studySky';

const today = '2026-12-18';

describe('the weather follows the study streak', () => {
  it('brings the sun once the goal is met, whatever happened before', () => {
    expect(studySkyOf(today, { goalDone: true, activeDays: [] })).toBe('sun');
    expect(studySkyOf(today, { goalDone: true, activeDays: ['2026-12-10'] })).toBe('sun');
  });

  it('rains after a missed day until the goal is met', () => {
    expect(studySkyOf(today, { goalDone: false, activeDays: ['2026-12-15', '2026-12-16'] })).toBe('rain');
    expect(studySkyOf(today, { goalDone: false, activeDays: ['2026-12-16', today] })).toBe('rain');
  });

  it('leaves the weather alone for a new learner or a streak going on', () => {
    expect(studySkyOf(today, { goalDone: false, activeDays: [] })).toBeNull();
    expect(studySkyOf(today, { goalDone: false, activeDays: [today] })).toBeNull();
    expect(studySkyOf(today, { goalDone: false, activeDays: ['2026-12-16', '2026-12-17'] })).toBeNull();
  });

  it('leans the day and pins the sky', () => {
    expect(leanWeather('rain', 'sun')).toBe('clear');
    expect(leanWeather('clear', 'rain')).toBe('rain');
    expect(leanWeather('cloudy', null)).toBe('cloudy');
    for (let t = 0; t < 40; t++) {
      const at = Date.UTC(2026, 11, 18) + t * 7 * 60_000;
      const sun = pinSky(skyAt(at, 'clear'), 'sun');
      expect(sun.sky).toBe('clear');
      expect(sun.mix.rain).toBe(0);
      const wet = pinSky(skyAt(at, 'rain'), 'rain');
      expect(wet.sky).not.toBe('storm');
      expect(wet.mix.storm).toBe(0);
    }
  });

  it('counts the streak', () => {
    expect(streakOf(today, ['2026-12-16', '2026-12-17'])).toBe(2);
    expect(streakOf(today, ['2026-12-16', '2026-12-17', today])).toBe(3);
    expect(streakOf(today, ['2026-12-15'])).toBe(0);
  });
});
