// The report model of "Trong thị trấn: nghe 1 lần là đúng" (docs/progress-report.md §4 "In the town"). Pure: the counts
// come from core/town/gameEar (the synced key `town-ear`, `town` and `ph` of each day), the window from the report.
//
// It is kept apart from the dictation's number (the app's voice on new sentences) and from the real videos' number (real
// speakers): these are lines written for the game, said by a machine, with three meanings to pick from or a tray to
// serve, so the easy parts are easier and a guess is possible. The card says so; nothing here says "native".

import { addDays } from '../listening';
import { PHENOMENON_INFO } from '../phenomena';
import { PHENOMENA, type Phenomenon } from '../types';
import { earPct, TOWN_AREAS, townByDay, townPhenomena, townTotals, type GameEar, type TownArea, type TownCount } from './gameEar';

/** Fewer answers than this: "còn ít, chưa nói được gì" (the dictation's MIN_FIRST_LISTEN_SAMPLE). */
export const MIN_TOWN_SAMPLE = 20;
/** A change of fewer points than this against the window before is "gần bằng" (the dictation's rule). */
export const MIN_TOWN_CHANGE = 10;
/** A phenomenon row needs this many answers; fewer are not shown. */
export const MIN_PHENOMENON_ANSWERS = 8;

export interface TownEarRow {
  area: TownArea;
  n: number;
  ok: number;
  pct: number | null;
  enough: boolean;
  /** The share a pure guesser would get right, in whole percent (0 for typed words and served orders). */
  chance: number;
}

export interface TownEarPoint {
  /** The Monday of the week (local day). */
  from: string;
  n: number;
  ok: number;
  pct: number | null;
}

export interface TownEarPhenomenon {
  id: Phenomenon;
  label: string;
  n: number;
  ok: number;
  pct: number;
}

export interface TownEarReport {
  /** Nothing measured in the window: the card is not shown. */
  empty: boolean;
  all: TownCount & { pct: number | null; enough: boolean; chance: number };
  rows: TownEarRow[];
  /** Weeks with at least one answer, oldest first. */
  weeks: TownEarPoint[];
  /** The window before, when it has the sample too: how this one compares. */
  vs: { pct: number; n: number; change: 'up' | 'down' | 'same' } | null;
  /** The phenomena with enough answers, the lowest share first. */
  phenomena: TownEarPhenomenon[];
}

const mondayOf = (day: string): string => {
  const d = new Date(`${day}T12:00:00`);
  return addDays(day, -((d.getDay() + 6) % 7));
};

export function buildTownEarReport(store: GameEar, fromDay: string, toDay: string, prev?: { from: string; to: string } | null): TownEarReport {
  const t = townTotals(store, fromDay, toDay);
  const chanceOf = (c: TownCount): number => (c.n > 0 ? Math.round(c.ch / c.n / 10) : 0);
  const all = { ...t.all, pct: earPct(t.all), enough: t.all.n >= MIN_TOWN_SAMPLE, chance: chanceOf(t.all) };
  const rows: TownEarRow[] = TOWN_AREAS.filter((a) => t[a].n > 0).map((area) => ({ area, n: t[area].n, ok: t[area].ok, pct: earPct(t[area]), enough: t[area].n >= MIN_TOWN_SAMPLE, chance: chanceOf(t[area]) }));
  const byWeek = new Map<string, { n: number; ok: number }>();
  for (const d of townByDay(store, fromDay, toDay)) {
    const k = mondayOf(d.day);
    const e = byWeek.get(k) ?? { n: 0, ok: 0 };
    e.n += d.n;
    e.ok += d.ok;
    byWeek.set(k, e);
  }
  const weeks = [...byWeek.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([from, v]) => ({ from, ...v, pct: earPct(v) }));
  let vs: TownEarReport['vs'] = null;
  if (prev && all.enough && all.pct !== null) {
    const p = townTotals(store, prev.from, prev.to).all;
    const pp = earPct(p);
    if (pp !== null && p.n >= MIN_TOWN_SAMPLE) vs = { pct: pp, n: p.n, change: all.pct - pp >= MIN_TOWN_CHANGE ? 'up' : pp - all.pct >= MIN_TOWN_CHANGE ? 'down' : 'same' };
  }
  const ph = townPhenomena(store, fromDay, toDay);
  const phenomena = PHENOMENA.filter((id) => (ph[id]?.n ?? 0) >= MIN_PHENOMENON_ANSWERS)
    .map((id) => ({ id, label: PHENOMENON_INFO[id].label, n: ph[id].n, ok: ph[id].ok, pct: earPct(ph[id])! }))
    .sort((a, b) => a.pct - b.pct || b.n - a.n);
  return { empty: all.n === 0, all, rows, weeks, vs, phenomena };
}
