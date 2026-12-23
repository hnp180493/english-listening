// "Thử thách tuần" (docs/motivation.md §5): each week, the same WEEKLY_SIZE hard sentences for everyone, chosen from
// the dictation sentences by the week alone (no randomness at play time, so a retry is the same test). The learner's
// best score of the week is kept; the best score ever decides the statue in the town's square (bronze, silver, gold).
//
// Stored under KEYS.weekly ('weekly-challenge', synced):
//   { version: 1, weeks: { [weekMonday]: { best, at } } }
// - best: the best score of that week, 0 … 100. at: when it was reached (ms).
// Merge (core/syncMerge mergeWeekly): per week the larger best wins (equal: the earlier time), the newest
// WEEKS_KEEP weeks and the best week ever kept; idempotent, commutative and associative.
//
// A challenge is a test, not practice: its answers are not recorded as attempts (the daily goal, the measurements and
// the progress report stay as they were). It pays nothing but the statue.

import type { Sentence } from './types';

export const WEEKLY_VERSION = 1;
/** Sentences in one week's challenge. */
export const WEEKLY_SIZE = 8;
/** Newest weeks kept (the best week ever is kept besides them). */
export const WEEKS_KEEP = 26;

export interface WeekBest {
  best: number;
  at: number;
}

export interface WeeklyStore {
  version: number;
  weeks: Record<string, WeekBest>;
}

const pad = (n: number) => String(n).padStart(2, '0');
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** The local day the week of `now` starts on (its Monday), 'YYYY-MM-DD'. */
export function weekOf(now: number): string {
  const d = new Date(now);
  const back = (d.getDay() + 6) % 7; // Monday 0 … Sunday 6
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back, 12);
  return `${m.getFullYear()}-${pad(m.getMonth() + 1)}-${pad(m.getDate())}`;
}

/** Days left in the week of `now`, today counted (Monday 7 … Sunday 1). */
export function daysLeftInWeek(now: number): number {
  return 7 - ((new Date(now).getDay() + 6) % 7);
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * The week's sentences: the hardest level first (level 3, then 2 if there are too few), ordered by a hash of the week
 * and the sentence id, the first WEEKLY_SIZE. The same list on every machine for the same week.
 */
export function weeklySentences(all: readonly Sentence[], week: string): Sentence[] {
  const pick: Sentence[] = [];
  for (const level of [3, 2, 1] as const) {
    const pool = all
      .filter((s) => s.level === level)
      .map((s) => ({ s, k: hash(week + ':' + s.id) }))
      .sort((a, b) => a.k - b.k || (a.s.id < b.s.id ? -1 : 1))
      .map((x) => x.s);
    for (const s of pool) {
      if (pick.length >= WEEKLY_SIZE) break;
      pick.push(s);
    }
  }
  return pick;
}

/** One sentence of a run: its word score (0 … 1) and whether it was right after one listen with no hint. */
export interface WeeklyAnswer {
  score: number;
  firstListen: boolean;
}

/**
 * The run's score, 0 … 100: each sentence is worth the same; a sentence fully right is worth all of it after one
 * listen and 85 % of it after more; a sentence not fully right is worth 70 % of its words right. A sentence skipped
 * (missing from `answers`) is worth nothing.
 */
export function weeklyScore(answers: readonly WeeklyAnswer[], size: number = WEEKLY_SIZE): number {
  if (size <= 0) return 0;
  let sum = 0;
  for (const a of answers.slice(0, size)) {
    const s = Math.max(0, Math.min(1, Number.isFinite(a.score) ? a.score : 0));
    sum += s >= 1 ? (a.firstListen ? 1 : 0.85) : s * 0.7;
  }
  return Math.round((sum / size) * 100);
}

export type Tier = 'bronze' | 'silver' | 'gold';

/** The statue a best score earns: any finished run bronze, 70 silver, 90 gold. */
export function tierOf(best: number | null): Tier | null {
  if (best === null || !Number.isFinite(best)) return null;
  return best >= 90 ? 'gold' : best >= 70 ? 'silver' : 'bronze';
}

export const TIER_NAME: Readonly<Record<Tier, string>> = { bronze: 'Tượng đồng', silver: 'Tượng bạc', gold: 'Tượng vàng' };

// ───────────────────────── stored ─────────────────────────

export function emptyWeekly(): WeeklyStore {
  return { version: WEEKLY_VERSION, weeks: {} };
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** The newest WEEKS_KEEP weeks, and the week of the best score ever (the statue; a tie: the later week). */
function newest(weeks: Record<string, WeekBest>): Record<string, WeekBest> {
  const all = Object.keys(weeks).sort();
  const keep = all.slice(-WEEKS_KEEP);
  let top = all[0];
  for (const k of all) if (weeks[k].best >= weeks[top].best) top = k;
  if (top !== undefined && !keep.includes(top)) keep.unshift(top);
  const out: Record<string, WeekBest> = {};
  for (const k of keep) out[k] = weeks[k];
  return out;
}

export function parseWeekly(raw: unknown): WeeklyStore {
  const out = emptyWeekly();
  if (!isObj(raw) || !isObj(raw.weeks)) return out;
  for (const [week, v] of Object.entries(raw.weeks)) {
    if (!DAY_RE.test(week) || !isObj(v)) continue;
    const best = typeof v.best === 'number' && Number.isFinite(v.best) ? Math.round(Math.max(0, Math.min(100, v.best))) : null;
    const at = typeof v.at === 'number' && Number.isFinite(v.at) && v.at > 0 ? Math.round(v.at) : null;
    if (best === null || at === null) continue;
    out.weeks[week] = { best, at };
  }
  out.weeks = newest(out.weeks);
  return out;
}

const better = (a: WeekBest, b: WeekBest): WeekBest => (a.best !== b.best ? (a.best > b.best ? a : b) : a.at <= b.at ? a : b);

/** Idempotent, commutative and associative (core/syncMerge.props.test). */
export function mergeWeeklyStores(x: WeeklyStore, y: WeeklyStore): WeeklyStore {
  const weeks: Record<string, WeekBest> = {};
  for (const k of [...new Set([...Object.keys(x.weeks), ...Object.keys(y.weeks)])].sort()) {
    const a = Object.hasOwn(x.weeks, k) ? x.weeks[k] : undefined;
    const b = Object.hasOwn(y.weeks, k) ? y.weeks[k] : undefined;
    weeks[k] = a && b ? better(a, b) : (a ?? b)!;
  }
  return { version: Math.max(WEEKLY_VERSION, x.version, y.version), weeks: newest(weeks) };
}

/** The store with a finished run of `week` (kept only if it beats that week's best). */
export function withRun(store: WeeklyStore, week: string, score: number, now: number): WeeklyStore {
  if (!DAY_RE.test(week)) return store;
  const run: WeekBest = { best: Math.round(Math.max(0, Math.min(100, score))), at: now };
  const cur = Object.hasOwn(store.weeks, week) ? store.weeks[week] : undefined;
  if (cur && better(cur, run) === cur) return store;
  return { ...store, weeks: newest({ ...store.weeks, [week]: run }) };
}

/** That week's best (null: no finished run). */
export function weekBest(store: WeeklyStore, week: string): number | null {
  return Object.hasOwn(store.weeks, week) ? store.weeks[week].best : null;
}

/** The best of every week kept (null: none). */
export function bestEver(store: WeeklyStore): number | null {
  const all = Object.values(store.weeks).map((w) => w.best);
  return all.length > 0 ? Math.max(...all) : null;
}
