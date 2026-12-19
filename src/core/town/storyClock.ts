// The story's clock (docs/town.md §48): the days the relationship and mood rules count are GAME days, not calendar
// days (owner 2026-12-19: Lily was still angry after a sleep to Day 2 because the quarrel waited for the real date;
// "đổi hết nhóm 2", knowing hearts then rise faster). What stays on the real date: the daily tasks, xu caps and pay,
// the weather, the episodes' re-listens (./gameClock.ts header).
//
// A story day is labelled like a calendar day ('YYYY-MM-DD'), so every stored day key (life.seen, life.talked) and the
// calendar arithmetic of the rules (dayAfter, weekdays, birthdays 'MM-DD') keep working: before game days were counted
// the label IS the real date; from then on the label moves on by one each time a game day begins on any machine, so
// the story's calendar runs ahead of the real one (a few months a week of play).
//
// When game days begin is written down per machine in a synced ledger (KEYS.storyDays, ./storyLedger.ts): the game
// clock itself is device-local (sleeps, the holds while talking or away), but a day that began on either machine is a
// day of the story on both, so two machines whose books merged agree on what day anything happened. A merge only
// adds days, so a stored label never ends up in the future: at worst a once-a-day act comes back one day early.
//
// This module is pure: the ledger's shape, merge and arithmetic, and the clock the rules read (`storyDay` …). Until
// the app installs the ledger's clock (./storyLedger.ts, in a browser) the clock is the real calendar, so the rules'
// own tests read in real days as before.

const DAY_MS = 86_400_000;
/** A game day in real ms (./clockMath GAME_DAY_MS); copied to keep this module free of imports. */
const GAME_DAY_MS = 14 * 60 * 1000 + 20 * 1000;
/** Game days kept per machine (older ones are counted, not listed: `base` and the pruned run). About 3 game years. */
export const STORY_KEEP_DAYS = 1000;
/** At most this many game days are written at once (a sleep crosses one; the admin's fast clock more). */
export const STORY_MAX_STEP = 60;

// ───────────────────────── calendar labels ─────────────────────────

/** The local calendar day of a real time. */
export function realDay(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Days since 1970-01-01 of a label ('YYYY-MM-DD'). */
export function labelIndex(day: string): number {
  return Math.round(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10))) / DAY_MS);
}

/** The label of a day index. */
export function indexLabel(n: number): string {
  const d = new Date(n * DAY_MS);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

/** Local midnight of a label. */
const midnightOf = (day: string): number => new Date(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10))).getTime();

/** How far into its local day a real time is (0 … <1). */
const realFrac = (t: number): number => Math.min(0.999, Math.max(0, (t - midnightOf(realDay(t))) / DAY_MS));

// ───────────────────────── the clock the rules read ─────────────────────────

export interface StoryClock {
  /** The story day ('YYYY-MM-DD') of a real time. */
  day(t: number): string;
  /** Story days (fractional) from `a` to `b` (negative when b is before a). */
  days(a: number, b: number): number;
  /** The real time a story day began; null when it has not begun yet. */
  start(day: string): number | null;
  /**
   * The real time `days` story days after `at` are over: exact once they are, else a guess at the game's pace from
   * `now` (a day that has not come yet cannot be known: the learner may sleep, or leave).
   */
  after(at: number, days: number, now: number): number;
}

/** The real calendar (the rules' tests, and the app until the ledger's clock is installed). */
export const REAL_CLOCK: StoryClock = {
  day: realDay,
  days: (a, b) => (b - a) / DAY_MS,
  start: midnightOf,
  after: (at, days) => at + days * DAY_MS,
};

let clock: StoryClock = REAL_CLOCK;

/** Install the clock the rules read (null: back to the real calendar). */
export function setStoryClock(c: StoryClock | null): void {
  clock = c ?? REAL_CLOCK;
}

/** The clock in use (tests). */
export const storyClock = (): StoryClock => clock;

/** The story day ('YYYY-MM-DD') of a real time. */
export const storyDay = (t: number): string => clock.day(t);
/** Story days (fractional) from `a` to `b`. */
export const storyDays = (a: number, b: number): number => clock.days(a, b);
/** Whole story days from `a` to `b` (0 when b is before a): the age of a child, of a marriage, of a promise. */
export const storyDaysOld = (a: number, b: number): number => Math.max(0, Math.floor(clock.days(a, b)));
/** The real time a story day began (null: not yet). */
export const storyStart = (day: string): number | null => clock.start(day);
/** The real time `days` story days after `at` are over (a guess while they are not). */
export const storyAfter = (at: number, days: number, now: number): number => clock.after(at, days, now);
/** The real time today's story day ends (a guess: it has not ended). */
export const storyDayEnd = (now: number): number => clock.after(clock.start(clock.day(now)) ?? now, 1, now);
/** A number that moves on by one each story day (rotations of a day's lines). */
export const storyIndex = (t: number): number => labelIndex(clock.day(t));

// ───────────────────────── the ledger (synced: KEYS.storyDays) ─────────────────────────

/**
 * One machine's game days: `from` the real time it began counting (its game day then was `base`), `at[idx]` the real
 * time its game day `idx` (floor of its game clock / GAME_DAY_MS) began. Days are written in order, one after the
 * other, from base + 1; only the newest STORY_KEEP_DAYS are listed (the ones before them still count).
 */
export interface StoryDevice {
  from: number;
  base: number;
  at: Record<string, number>;
}

export interface StoryLedger {
  v: 1;
  dev: Record<string, StoryDevice>;
}

export const emptyStoryLedger = (): StoryLedger => ({ v: 1, dev: {} });

const DEVICE_RE = /^[a-z0-9-]{4,40}$/;
const IDX_RE = /^\d{1,9}$/;
const isTime = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 8.64e15;
const isIdx = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v < 1e9;
const own = <T>(o: Record<string, T>, k: string): T | undefined => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);

/**
 * Keep the days within STORY_KEEP_DAYS of the newest one (by its number, never by how many are listed: so a merge in
 * any order keeps the same ones), and none at or before base; keys in order.
 */
function pruned(d: StoryDevice): StoryDevice {
  const idx = Object.keys(d.at)
    .map(Number)
    .filter((i) => i > d.base)
    .sort((a, b) => a - b);
  const max = idx.length ? idx[idx.length - 1] : d.base;
  const at: Record<string, number> = {};
  for (const i of idx) if (i > max - STORY_KEEP_DAYS) at[String(i)] = d.at[String(i)];
  return { from: d.from, base: d.base, at };
}

/** A stored value, cleaned (anything broken is dropped). */
export function parseStoryLedger(raw: unknown): StoryLedger {
  const out = emptyStoryLedger();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const dev = (raw as Record<string, unknown>).dev;
  if (!dev || typeof dev !== 'object' || Array.isArray(dev)) return out;
  for (const id of Object.keys(dev).sort()) {
    const d = (dev as Record<string, unknown>)[id] as Record<string, unknown> | null;
    if (!DEVICE_RE.test(id) || !d || typeof d !== 'object' || !isTime(d.from) || !isIdx(d.base)) continue;
    const at: Record<string, number> = {};
    if (d.at && typeof d.at === 'object' && !Array.isArray(d.at)) {
      for (const [k, v] of Object.entries(d.at as Record<string, unknown>)) if (IDX_RE.test(k) && isTime(v)) at[String(Number(k))] = v;
    }
    out.dev[id] = pruned({ from: d.from, base: d.base, at });
  }
  return out;
}

/**
 * Two ledgers in one (idempotent, commutative, associative): per machine the earlier start and base, per game day the
 * earlier time it began (two tabs of one browser may both write it), then the newest STORY_KEEP_DAYS days.
 */
export function mergeStoryLedgers(x: StoryLedger, y: StoryLedger): StoryLedger {
  const out = emptyStoryLedger();
  for (const id of [...new Set([...Object.keys(x.dev), ...Object.keys(y.dev)])].sort()) {
    const a = own(x.dev, id);
    const b = own(y.dev, id);
    if (!a || !b) {
      out.dev[id] = pruned({ ...(a ?? b)!, at: { ...(a ?? b)!.at } });
      continue;
    }
    const at: Record<string, number> = { ...a.at };
    for (const [k, v] of Object.entries(b.at)) at[k] = own(at, k) !== undefined ? Math.min(at[k], v) : v;
    out.dev[id] = pruned({ from: Math.min(a.from, b.from), base: Math.min(a.base, b.base), at });
  }
  return out;
}

/** The newest game day a machine has written (its base when none). */
export function lastIdx(d: StoryDevice): number {
  let max = d.base;
  for (const k of Object.keys(d.at)) max = Math.max(max, Number(k));
  return max;
}

/**
 * How many game days this machine's story days run ahead of its game clock (`ahead` as it was; the new value). A clock
 * that goes back by up to a day (a sleep's shift ending) writes nothing until it passes the last day again: that is the
 * day the sleep began early. A clock that went back further (owner 2026-12-19: Lily "needs 7 more days" from day 7 to
 * day 11: the days of hours shut were written at a page's start, then the clock went back; or the admin's fast clock
 * lost at a reload) would hold the story still for as many days, so the machine's days go on from the last one written:
 * `idx + ahead` is the day it is on. Never less than it was (the days written stay written).
 */
export function storyAhead(ledger: StoryLedger, device: string, idx: number, ahead: number): number {
  const d = own(ledger.dev, device);
  if (!d) return 0;
  const last = lastIdx(d);
  return idx + ahead < last - 1 ? last - idx : ahead;
}

/**
 * The ledger after machine `device` was at game day `idx` at real time `real`: the machine's first time sets its
 * start (no day is written for it: the day it began on is the one it was on); a later game day writes each day from
 * the last one written up to it (a clock that went back, when a sleep's shift ends, writes nothing until it passes the
 * last one again). The same ledger when nothing changed.
 */
export function withGameDay(ledger: StoryLedger, device: string, idx: number, real: number): StoryLedger {
  if (!DEVICE_RE.test(device) || !isIdx(idx) || !isTime(real)) return ledger;
  const d = own(ledger.dev, device);
  if (!d) return { v: 1, dev: { ...ledger.dev, [device]: { from: real, base: idx, at: {} } } };
  const last = lastIdx(d);
  if (idx <= last) return ledger;
  const at = { ...d.at };
  for (let i = Math.max(last + 1, idx - STORY_MAX_STEP + 1); i <= idx; i++) at[String(i)] = Math.max(real, d.from);
  return { v: 1, dev: { ...ledger.dev, [device]: pruned({ ...d, at }) } };
}

/**
 * The ledger of one machine always in the town from `from` to `until` (a game day every `dayMs`, aligned to the game
 * clock's midnights): the rules' tests in game days, and what a learner who never leaves would write.
 */
export function steadyLedger(from: number, until: number, dayMs: number = GAME_DAY_MS, device = 'd-steady01'): StoryLedger {
  let ledger = withGameDay(emptyStoryLedger(), device, Math.floor(from / dayMs), from);
  const d = ledger.dev[device];
  const at: Record<string, number> = {};
  for (let i = Math.floor(from / dayMs) + 1; i * dayMs <= until; i++) at[String(i)] = i * dayMs;
  ledger = { v: 1, dev: { [device]: pruned({ ...d, at }) } };
  return ledger;
}

// ───────────────────────── the ledger's clock ─────────────────────────

/** Real time, story day count from the first start: the steps the ledger makes, oldest first. */
interface Steps {
  /** The first start of any machine (null: nothing counted yet: the real calendar). */
  l0: number | null;
  /**
   * The story day l0 begins: the day AFTER l0's real date. The game days that went by before the ledger was kept were
   * never written, so the first counted day is a new day to everything before it (owner 2026-12-19: Emma, angry about
   * a visit home on game day 4, still said "come back tomorrow" on day 5: that day began before the ledger did).
   */
  n0: number;
  times: number[];
  /** Story days counted up to and including each step. */
  cum: number[];
}

function stepsOf(ledger: StoryLedger): Steps {
  const raw: [number, number][] = [];
  let l0: number | null = null;
  for (const d of Object.values(ledger.dev)) {
    l0 = l0 === null ? d.from : Math.min(l0, d.from);
    const idx = Object.keys(d.at)
      .map(Number)
      .sort((a, b) => a - b);
    // days no longer listed are counted at the machine's start (an older time then reads as a later day: never earlier)
    const gone = (idx.length ? idx[0] : lastIdx(d) + 1) - d.base - 1;
    if (gone > 0) raw.push([d.from, gone]);
    for (const i of idx) raw.push([Math.max(d.at[String(i)], d.from), 1]);
  }
  raw.sort((a, b) => a[0] - b[0]);
  const times: number[] = [];
  const cum: number[] = [];
  let n = 0;
  for (const [t, k] of raw) {
    n += k;
    if (times.length && times[times.length - 1] === t) cum[cum.length - 1] = n;
    else {
      times.push(t);
      cum.push(n);
    }
  }
  return { l0, n0: l0 === null ? 0 : labelIndex(realDay(l0)) + 1, times, cum };
}

/** The last step at or before t (-1: none). */
function stepAt(s: Steps, t: number): number {
  let lo = 0;
  let hi = s.times.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (s.times[mid] <= t) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found;
}

/** The ledger's clock: game days from the first machine's start, the real calendar before it. */
export function ledgerClock(ledger: StoryLedger): StoryClock {
  const s = stepsOf(ledger);
  const indexAt = (t: number): number => {
    if (s.l0 === null || t < s.l0) return labelIndex(realDay(t));
    const i = stepAt(s, t);
    return s.n0 + (i < 0 ? 0 : s.cum[i]);
  };
  /** Story days as a number: the day's index and how far into it (a game day's share of real time, capped below 1). */
  const pos = (t: number): number => {
    if (s.l0 === null || t < s.l0) return labelIndex(realDay(t)) + realFrac(t);
    const i = stepAt(s, t);
    const n = s.n0 + (i < 0 ? 0 : s.cum[i]);
    const f = i < 0 || s.times[i] < s.l0 || s.cum[i] === 0 ? (t - s.l0) / GAME_DAY_MS : (t - s.times[i]) / GAME_DAY_MS;
    return n + Math.min(0.999, Math.max(0, f));
  };
  const startOf = (n: number): number | null => {
    if (s.l0 === null || n < s.n0) return midnightOf(indexLabel(n));
    if (n === s.n0) return s.l0;
    for (let i = 0; i < s.times.length; i++) if (s.n0 + s.cum[i] >= n) return s.times[i];
    return null;
  };
  return {
    day: (t) => indexLabel(indexAt(t)),
    days: (a, b) => pos(b) - pos(a),
    start: (day) => startOf(labelIndex(day)),
    after: (at, days, now) => {
      const target = pos(at) + days;
      const k = Math.floor(target);
      const begun = startOf(k);
      if (begun === null) return Math.max(now, now + (target - pos(now)) * GAME_DAY_MS);
      const real = s.l0 === null || begun < s.l0 ? DAY_MS : GAME_DAY_MS;
      const t = begun + (target - k) * real;
      const next = startOf(k + 1);
      return next !== null && next < t ? next : t;
    },
  };
}
