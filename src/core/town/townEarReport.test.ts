// The report model of "Trong thị trấn" (./townEarReport): hedged under the sample, areas, weeks, the window before, sounds.
import { describe, expect, it } from 'vitest';
import { emptyGameEar, noteTownAnswer, type GameEar, type TownAnswer } from './gameEar';
import { buildTownEarReport, MIN_PHENOMENON_ANSWERS, MIN_TOWN_SAMPLE } from './townEarReport';

const DEV = 'd-aaaa1111';
function fill(s: GameEar, day: string, n: number, ok: number, o: Partial<TownAnswer> = {}): GameEar {
  let out = s;
  for (let i = 0; i < n; i++) out = noteTownAnswer(out, DEV, day, { area: 'talk', right: i < ok, normal: 1, slow: 0, ...o }, { normalSpeed: true });
  return out;
}

describe('town ear report', () => {
  it('nothing measured: empty', () => {
    expect(buildTownEarReport(emptyGameEar(), '2026-12-01', '2026-12-31').empty).toBe(true);
  });

  it('under the sample the share is not said', () => {
    const r = buildTownEarReport(fill(emptyGameEar(), '2026-12-02', MIN_TOWN_SAMPLE - 1, 5), '2026-12-01', '2026-12-31');
    expect(r.empty).toBe(false);
    expect(r.all.enough).toBe(false);
    expect(r.all).toMatchObject({ n: 19, ok: 5, pct: 26 });
    expect(r.vs).toBeNull();
  });

  it('by area, week and the window before', () => {
    let s = fill(emptyGameEar(), '2026-11-20', 20, 10); // the window before: 50%
    s = fill(s, '2026-12-02', 20, 4, { area: 'episode' });
    s = fill(s, '2026-12-09', 20, 16, { area: 'cafe' });
    const r = buildTownEarReport(s, '2026-12-01', '2026-12-31', { from: '2026-11-01', to: '2026-11-30' });
    expect(r.all).toMatchObject({ n: 40, ok: 20, pct: 50, wrong: 20 });
    expect(r.rows.map((x) => [x.area, x.pct])).toEqual([['episode', 20], ['cafe', 80]]);
    expect(r.weeks.map((w) => [w.from, w.n])).toEqual([['2026-11-30', 20], ['2026-12-07', 20]]);
    expect(r.vs).toEqual({ pct: 50, n: 20, change: 'same' });
  });

  it('a change of 10 points or more is up / down', () => {
    let s = fill(emptyGameEar(), '2026-11-20', 20, 4);
    s = fill(s, '2026-12-02', 20, 12);
    expect(buildTownEarReport(s, '2026-12-01', '2026-12-31', { from: '2026-11-01', to: '2026-11-30' }).vs?.change).toBe('up');
    expect(buildTownEarReport(s, '2026-11-01', '2026-11-30', { from: '2026-12-01', to: '2026-12-31' }).vs?.change).toBe('down');
  });

  it('the chance level goes with the rate: 3 meanings 33%, served trays 0', () => {
    let s = fill(emptyGameEar(), '2026-12-02', 20, 10, { chance: 1 / 3 });
    s = fill(s, '2026-12-02', 20, 10, { area: 'cafe' });
    const r = buildTownEarReport(s, '2026-12-01', '2026-12-31');
    expect(r.rows.map((x) => [x.area, x.chance])).toEqual([['talk', 33], ['cafe', 0]]);
    expect(r.all.chance).toBe(17);
  });

  it('sounds need enough answers and come lowest first', () => {
    let s = fill(emptyGameEar(), '2026-12-02', MIN_PHENOMENON_ANSWERS, 6, { phenomena: ['linking'] });
    s = fill(s, '2026-12-02', MIN_PHENOMENON_ANSWERS, 2, { phenomena: ['flap-t'] });
    s = fill(s, '2026-12-02', MIN_PHENOMENON_ANSWERS - 1, 7, { phenomena: ['elision'] });
    expect(buildTownEarReport(s, '2026-12-01', '2026-12-31').phenomena.map((p) => [p.id, p.pct])).toEqual([['flap-t', 25], ['linking', 75]]);
  });
});
