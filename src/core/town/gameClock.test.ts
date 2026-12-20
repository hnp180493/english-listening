import { afterEach, describe, expect, it } from 'vitest';
import { aheadAt, gameDay, gameDayNumber, gameNow, MIN_SHIFT_MS, offsetAt, parseShift, rejoinAt, resetHoldForTests, setShiftForTests, setTownHold, shownAt, sleepFor, sleepShift, sleepUntil, type Shift } from './gameClock';
import { clockMinutes, GAME_DAY_MS, GAME_HOUR_MS, GAME_MINUTE_MS, glowOf, nightOf } from './clockMath';
import { gameHour, skyAt } from './sky';
import { forecastAt } from './radio';
import { townDay } from './progress';
import { gameDayOf as officeDay } from './office';
import { canRest, emptyTownHideout, markRested } from './hideout';
import { callbackDeadline, canCallBack, gameDayOf as phoneDay, goneUntil, type PhoneEntry } from './phone';
import type { Weather } from './sceneTypes';

/** A real time whose game clock reads `hour` (on the shared clock). */
const at = (hour: number, day = 9000): number => day * GAME_DAY_MS + hour * GAME_HOUR_MS;
const shownHour = (real: number, s: Shift | null) => clockMinutes(shownAt(real, s)) / 60;

afterEach(() => setShiftForTests(null));

describe('sleeping moves this machine\'s clock on, for a while', () => {
  it('to the evening by day, to the morning in the evening and at night', () => {
    expect(sleepFor(10)).toBe('evening');
    expect(sleepFor(6)).toBe('evening');
    expect(sleepFor(17.9)).toBe('evening');
    expect(sleepFor(18)).toBe('morning');
    expect(sleepFor(2)).toBe('morning');
  });

  it('wakes exactly at 18:00 or 06:00, the offset never negative and within a day', () => {
    for (const [h, to, wake] of [[10, 'evening', 18], [7.25, 'evening', 18], [22, 'morning', 6], [1.5, 'morning', 6], [19, 'morning', 6]] as const) {
      const real = at(h);
      const s = sleepShift(real, to, null);
      expect(s.offset).toBeGreaterThan(0);
      expect(s.offset).toBeLessThan(GAME_DAY_MS);
      expect(shownHour(real, s)).toBeCloseTo(wake, 5);
      expect(s.slept).toBe(real);
    }
  });

  it('comes back to the shared clock at a moment both show the same light, not before two game hours', () => {
    for (const [h, to] of [[10, 'evening'], [13, 'evening'], [22, 'morning'], [3, 'morning']] as const) {
      const real = at(h);
      const s = sleepShift(real, to, null);
      expect(s.until).toBeGreaterThanOrEqual(real + MIN_SHIFT_MS);
      const r = clockMinutes(s.until) / 60;
      const m = clockMinutes(s.until + s.offset) / 60;
      expect(Math.abs(nightOf(r) - nightOf(m))).toBeLessThan(0.02);
      expect(Math.abs(glowOf(r) - glowOf(m))).toBeLessThan(0.1);
      // just before: the moved clock; from then on: the shared one
      expect(offsetAt(s.until - 1, s)).toBe(s.offset);
      expect(offsetAt(s.until, s)).toBe(0);
      expect(shownAt(s.until + 5000, s)).toBe(s.until + 5000);
    }
    // sleeping by day to the evening gives the learner the evening and the night before it rejoins
    const s = sleepShift(at(10), 'evening', null);
    expect((s.until - at(10)) / GAME_HOUR_MS).toBeGreaterThan(6);
    expect(rejoinAt(at(10), 0)).toBe(at(10) + MIN_SHIFT_MS);
  });

  it('two sleeps in a row: the second goes on from the clock as it shows', () => {
    const first = sleepShift(at(10), 'evening', null);
    // no wait between sleeps (owner 2026-12-19: "thích ngủ lúc nào thì ngủ")
    const later = at(10) + 1000;
    const second = sleepShift(later, 'morning', first);
    expect(shownHour(later, second)).toBeCloseTo(6, 5);
    expect(second.offset).toBeGreaterThanOrEqual(0);
    expect(second.offset).toBeLessThan(GAME_DAY_MS);
  });
});

describe('what the clock moves, and what it never does', () => {
  it('the hour moves; the weather keeps the real time', () => {
    const real = at(10);
    const s = sleepShift(real, 'evening', null);
    const before = skyAt(real, 'rain');
    setShiftForTests(s);
    expect(gameNow(real)).toBe(real + s.offset);
    expect(gameHour(real)).toBeCloseTo(18, 5);
    const after = skyAt(real, 'rain');
    expect(after.hour).toBeCloseTo(18, 5);
    expect(after.mix).toEqual(before.mix);
    expect(after.sky).toBe(before.sky);
  });

  it('nothing counted per real day, and nothing that pays, moves with it', () => {
    const real = at(22, 9123);
    const day = townDay(real);
    const office = officeDay(real);
    const rest = markRested(emptyTownHideout(), real);
    setShiftForTests(sleepShift(real, 'morning', null));
    // the learner's real day: the daily tasks, allowances, a chapter a day, a date a day, xu a day
    expect(townDay(real)).toBe(day);
    // the office's word of the game day (it pays) and the hideout's rest of the hour (an allowance)
    expect(officeDay(real)).toBe(office);
    expect(canRest(true, rest, real + 1000)).toBe(false);
  });

  it('the phone\'s game day follows the clock as shown', () => {
    const real = at(22);
    const day = phoneDay(real);
    setShiftForTests(sleepShift(real, 'morning', null));
    expect(phoneDay(real)).toBe(day + 1);
  });

  it('a missed call\'s deadline is the game\'s: a sleep past it makes the call late', () => {
    const real = at(22);
    const d = callbackDeadline(real);
    const missed: PhoneEntry = { id: 'm', kind: 'missed', from: 'rico', at: real, jobId: 'job-x', status: 'new', deadline: d };
    expect(canCallBack(missed, real)).toBe(true);
    setShiftForTests(sleepShift(real, 'morning', null));
    expect(canCallBack(missed, real)).toBe(false);
    // and its offer comes back on the game day after the deadline, by the clock as shown
    expect(goneUntil(d.at)).toBeGreaterThan(d.at);
    expect(goneUntil(d.at) % GAME_DAY_MS).toBe(0);
  });

  it('Bay FM\'s forecast names times true of the clock the learner sees, never across the jump back', () => {
    const weathers: Weather[] = ['rain', 'cloudy', 'clear'];
    for (let k = 0; k < 40; k++) {
      const real = at(6 + (k % 12) + k * 0.37, 9000 + k);
      const s = sleepShift(real, sleepFor(clockMinutes(real) / 60), null);
      setShiftForTests(s);
      const weatherAt = () => weathers[k % 3];
      const fc = forecastAt(real, weatherAt, s);
      const skyOf = (t: number) => skyAt(t, weatherAt()).sky;
      let from = real;
      for (const c of fc.changes) {
        expect(c.at).toBeLessThan(s.until);
        expect(skyOf(c.at)).toBe(c.sky);
        // so from when it was first seen to the time named, on every five minutes of the clock
        for (let t = c.seen; t <= c.at; t += 5 * GAME_MINUTE_MS) expect(skyOf(t)).toBe(c.sky);
        // and not before it was seen
        for (let t = from + 5 * GAME_MINUTE_MS; t < c.seen - 1; t += 5 * GAME_MINUTE_MS) expect(skyOf(t)).toBe(c.was);
        from = c.at;
        // a time named on the clock as shown is a whole hour or a five-minute mark of it
        expect(Math.round(clockMinutes(c.at + s.offset)) % 5).toBe(0);
      }
      if (fc.stays !== null) expect(fc.stays).toBeLessThan(s.until + GAME_HOUR_MS);
    }
  });
});

describe('sleeping through to the next game day, and the day count', () => {
  it('"tới sáng mai" wakes at 06:00 of the next game day from any hour, and counts the midnight', () => {
    for (const h of [10, 22, 2]) {
      const real = at(h);
      const s = sleepShift(real, 'morning', null, true);
      expect(s.days).toBe(1);
      expect(shownHour(real, s)).toBeCloseTo(6, 5);
    }
  });

  it('a sleep to the morning from the evening crosses midnight, one from the small hours does not', () => {
    const late = sleepShift(at(22), 'morning', null);
    expect(late.days).toBe(1);
    expect(shownHour(at(22), late)).toBeCloseTo(6, 5);
    const early = sleepShift(at(2), 'morning', null);
    expect(early.days).toBe(0);
    expect(shownHour(at(2), early)).toBeCloseTo(6, 5);
  });

  it('a sleep to the evening never crosses midnight', () => {
    expect(sleepShift(at(10), 'evening', null).days).toBe(0);
  });

  it('the days add up over sleeps; the day number is 1 + days', () => {
    const first = sleepShift(at(10), 'morning', null, true);
    const second = sleepShift(at(10, 9001), 'morning', first, true);
    expect(second.days).toBe(2);
    expect(gameDayNumber(null)).toBe(1);
    expect(gameDayNumber(first)).toBe(2);
    expect(gameDayNumber(second)).toBe(3);
  });

  it('a stored shift from before the day count reads as day 1; a broken count is no shift', () => {
    const old = { offset: 60_000, until: at(10) + 1, slept: at(10) };
    expect(parseShift(old)?.days).toBe(0);
    expect(parseShift({ ...old, days: 1.5 })).toBeNull();
    expect(parseShift({ ...old, days: -1 })).toBeNull();
    expect(parseShift({ ...old, days: 2 })?.days).toBe(2);
    // whole days skipped for good: none in an older save; only whole game days, never negative
    expect(parseShift(old)?.skip).toBe(0);
    expect(parseShift({ ...old, skip: 2 * GAME_DAY_MS })?.skip).toBe(2 * GAME_DAY_MS);
    expect(parseShift({ ...old, skip: 1000 })).toBeNull();
    expect(parseShift({ ...old, skip: -GAME_DAY_MS })).toBeNull();
  });
});

describe('sleeping as often as the learner likes', () => {
  afterEach(() => resetHoldForTests());

  it('"tới sáng mai" pressed again and again: a new game day each time, at 06:00, never back', () => {
    setShiftForTests(null);
    resetHoldForTests();
    const real = at(10);
    const day0 = gameDay(real);
    for (let n = 1; n <= 5; n++) {
      const t = real + n * 1000;
      sleepUntil('morning', t, true);
      expect(gameDay(t)).toBe(day0 + n);
      expect(gameHour(t)).toBeCloseTo(6, 3);
    }
  });

  it('a sleep to the evening right after a sleep to the next morning goes on, never a day back', () => {
    setShiftForTests(null);
    resetHoldForTests();
    const real = at(10);
    const day0 = gameDay(real);
    sleepUntil('morning', real, true);
    sleepUntil('evening', real + 1000);
    expect(gameDay(real + 1000)).toBe(day0 + 1);
    expect(gameHour(real + 1000)).toBeCloseTo(18, 3);
  });

  it('the whole days stay when the clock rejoins: the hour comes back to the shared one, the day count does not drop', () => {
    const first = sleepShift(at(10), 'morning', null, true);
    const second = sleepShift(at(10) + 1000, 'morning', first, true);
    expect(second.skip).toBe(GAME_DAY_MS);
    expect(aheadAt(second.until, second)).toBe(0);
    expect(offsetAt(second.until, second)).toBe(GAME_DAY_MS);
    // from the small hours, "tới sáng mai" is more than a day ahead: the day beyond it is skipped for good
    expect(sleepShift(at(2), 'morning', null, true).skip).toBe(GAME_DAY_MS);
  });

  it('wakes at 06:00 as the HUD shows it, with game time held by talks or time away', () => {
    setShiftForTests(null);
    resetHoldForTests();
    const t0 = at(10);
    setTownHold(false, t0);
    setTownHold(true, t0 + 3 * GAME_HOUR_MS);
    const t = t0 + 3 * GAME_HOUR_MS + 1000;
    const day0 = gameDay(t);
    sleepUntil('morning', t, true);
    expect(gameHour(t)).toBeCloseTo(6, 3);
    expect(gameDay(t)).toBe(day0 + 1);
  });
});
