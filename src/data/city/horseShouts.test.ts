import { describe, expect, it } from 'vitest';
import { BLOCK_SHOUTS } from './blockShouts';
import { HORSE_CAR_SHOUTS, HORSE_STREET_SHOUTS, horseShout } from './horseShouts';

describe('a horse ridden into something in Westbay: only a scolding', () => {
  it('every line has its words and meaning, and an id of its own', () => {
    const all = [...HORSE_CAR_SHOUTS, ...HORSE_STREET_SHOUTS];
    for (const s of all) {
      expect(s.text.length).toBeGreaterThan(8);
      expect(s.vi.length).toBeGreaterThan(4);
    }
    const ids = [...all, ...BLOCK_SHOUTS].map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('a car: its driver; anything else: a passer-by', () => {
    for (let n = 0; n < 12; n++) {
      expect(horseShout(true, n).who).toBeUndefined();
      expect(horseShout(false, n).who).toBe('them');
    }
  });
  it('never the line just said, whatever comes next', () => {
    for (const car of [true, false])
      for (let last = 0; last < 5; last++)
        for (let n = 0; n < 10; n++) {
          const said = horseShout(car, last).id;
          expect(horseShout(car, n, said).id).not.toBe(said);
        }
  });
});
