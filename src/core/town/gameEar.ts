// "Trong game: nghe 1 lần là đúng" (docs/progress-report.md §4 "In the game"; docs/gta-plan.md §8 M7): an honest
// number from Westbay's jobs and Rico's dispatch office, kept APART from the dictation's and the real videos'.
//
// A FACT is one thing the learner had to hear and then act on: a notebook entry of a job, a junction of a ride, a
// password, a dispatch call (its pickup and destination together). It is measured (`n`) when it was heard at least
// once in a job or call met for the FIRST time (a job played again, a call heard on another day: its lines were heard
// before, so it is memory, not the ear). It is `ok` when acted on rightly after exactly ONE hearing: no "Xin nhắc
// lại", no replay, no slower play, and the learner's speed at normal (the dictation's rule: NORMAL_RATE_MIN).
// Two rows by the voice that really spoke (features/town/ear/gameEarFacts, core/town/cityVoices noteHeardVoice): a
// browser voice, or a Gemini clip (a town resident's, or since 2026-11-30 a Westbay person's once the owner has made
// it). These are lines written for the game, said by a machine: never real speech.
//
// Stored as the synced key `town-ear`: the ids met (the earlier time wins), and per browser and local day the counts,
// each browser adding only to its own bucket, so copies merge by max (like core/history.ts) and nothing is counted
// twice. A level (`lv`, the difficulty the game set) is kept when the game gives one. Pure; IO in ./gameEarStore.ts.

import { PHENOMENA } from '../types';

export const EAR_VERSION = 1;
/** Fewer facts than this: "còn ít, chưa nói được gì" (the dictation's MIN_FIRST_LISTEN_SAMPLE). */
export const MIN_EAR_SAMPLE = 20;

export type EarVoice = 'browser' | 'clip';
export const EAR_VOICES: readonly EarVoice[] = ['browser', 'clip'];

export interface EarCount {
  n: number;
  ok: number;
}

/**
 * The town's own answers (talks, episodes, the café counter, Westbay's scenes), by area. `n` = measured answers, `ok` =
 * right after exactly one play at the normal speed, `wrong` = answered wrong, `many` = answered (right or wrong) only
 * after 3 or more plays, `slow` = a slowed play was used. wrong, many and slow are each at most n.
 */
export interface TownCount extends EarCount {
  wrong: number;
  many: number;
  slow: number;
  /**
   * The chance of a lucky guess, summed over the answers in thousandths (a choice of 3 meanings adds 333, a typed word or
   * a served order 0): `ch / n / 10` is the share a pure guesser would get right. At most 1000 × n.
   */
  ch: number;
}

export type TownArea = 'talk' | 'episode' | 'cafe' | 'scene';
export const TOWN_AREAS: readonly TownArea[] = ['talk', 'episode', 'cafe', 'scene'];
export const MANY_PLAYS = 3;
/** One of 3 meanings picked by luck (every choice of the town and of Westbay's scenes has exactly 3). */
export const CHOICE_CHANCE = 1 / 3;

export interface EarDay {
  browser?: EarCount;
  clip?: EarCount;
  /** The town's answers by area (a first meeting of a line / order / scene only). */
  town?: Partial<Record<TownArea, TownCount>>;
  /** Of those, by connected-speech phenomenon the decoder found in the line (an answer counts in each it has). */
  ph?: Record<string, EarCount>;
  /** By the level the game set (when it gives one), both voices together. */
  lv?: Record<string, EarCount>;
}

export interface GameEar {
  version: number;
  /** A job (`job-…`) or a dispatch call (`dc-…`) met for the first time → when (ms). */
  met: Record<string, number>;
  /** browser id → local day (YYYY-MM-DD) → counts. */
  devices: Record<string, Record<string, EarDay>>;
}

/** One fact as the learner met it. */
export interface EarFact {
  voice: EarVoice;
  /** Acted on rightly (the note right, the turn taken, the password typed at once, both places of a call). */
  right: boolean;
  /** Times it was heard: 1 = once; a repeat, a replay or a slower play each add one. 0 = never heard (not measured). */
  plays: number;
}

export const emptyGameEar = (): GameEar => ({ version: EAR_VERSION, met: {}, devices: {} });

const MAX_MET = 2000;
const MAX_DEVICES = 20;
const MAX_DAYS = 3660;
const MAX_COUNT = 1_000_000;
const UNSAFE = new Set(['__proto__', 'constructor', 'prototype']);
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const own = <T,>(o: Record<string, T>, k: string): T | undefined => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
const isMetId = (id: string): boolean => !UNSAFE.has(id) && (/^job-[a-z0-9-]{1,40}$/.test(id) || /^dc-[0-9]{1,4}$/.test(id));
const isDevice = (id: string): boolean => !UNSAFE.has(id) && /^[a-z0-9-]{4,40}$/.test(id);
const isDay = (d: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(d);
const isPhenomenon = (k: string): boolean => (PHENOMENA as readonly string[]).includes(k);
const isLevel = (k: string): boolean => /^[1-9]$/.test(k);
const time = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(MAX_COUNT, Math.floor(v)) : 0);

function parseCount(raw: unknown): EarCount | null {
  if (!isObj(raw)) return null;
  const n = count(raw.n);
  if (n === 0) return null;
  return { n, ok: Math.min(n, count(raw.ok)) };
}

function parseTown(raw: unknown): TownCount | null {
  const c = parseCount(raw);
  if (!c || !isObj(raw)) return null;
  const f = (v: unknown): number => Math.min(c.n, count(v));
  return { n: c.n, ok: c.ok, wrong: f(raw.wrong), many: f(raw.many), slow: f(raw.slow), ch: Math.min(c.n * 1000, count(raw.ch)) };
}

function parseDay(raw: unknown): EarDay | null {
  if (!isObj(raw)) return null;
  const out: EarDay = {};
  if (isObj(raw.town)) {
    const town: Partial<Record<TownArea, TownCount>> = {};
    for (const a of TOWN_AREAS) {
      const c = parseTown(raw.town[a]);
      if (c) town[a] = c;
    }
    if (Object.keys(town).length > 0) out.town = town;
  }
  if (isObj(raw.ph)) {
    const ph: Record<string, EarCount> = {};
    for (const k of Object.keys(raw.ph).filter(isPhenomenon).sort()) {
      const c = parseCount(raw.ph[k]);
      if (c) ph[k] = c;
    }
    if (Object.keys(ph).length > 0) out.ph = ph;
  }
  for (const v of EAR_VOICES) {
    const c = parseCount(raw[v]);
    if (c) out[v] = c;
  }
  if (isObj(raw.lv)) {
    const lv: Record<string, EarCount> = {};
    for (const k of Object.keys(raw.lv).filter(isLevel).sort()) {
      const c = parseCount(raw.lv[k]);
      if (c) lv[k] = c;
    }
    if (Object.keys(lv).length > 0) out.lv = lv;
  }
  return out.browser || out.clip || out.lv || out.town || out.ph ? out : null;
}

/** Any stored value read as a store: junk is dropped piece by piece, never a crash. Keys come out sorted. */
export function parseGameEar(raw: unknown): GameEar {
  const out = emptyGameEar();
  if (!isObj(raw)) return out;
  if (isObj(raw.met)) {
    for (const id of Object.keys(raw.met).filter(isMetId).sort().slice(0, MAX_MET)) {
      const t = time(raw.met[id]);
      if (t) out.met[id] = t;
    }
  }
  if (isObj(raw.devices)) {
    for (const dev of Object.keys(raw.devices).filter(isDevice).sort().slice(0, MAX_DEVICES)) {
      const days = raw.devices[dev];
      if (!isObj(days)) continue;
      const bucket: Record<string, EarDay> = {};
      for (const d of Object.keys(days).filter(isDay).sort().slice(-MAX_DAYS)) {
        const day = parseDay(days[d]);
        if (day) bucket[d] = day;
      }
      if (Object.keys(bucket).length > 0) out.devices[dev] = bucket;
    }
  }
  return out;
}

const maxCount = (a?: EarCount, b?: EarCount): EarCount | undefined => {
  if (!a) return b && { ...b };
  if (!b) return { ...a };
  const n = Math.max(a.n, b.n);
  return { n, ok: Math.min(n, Math.max(a.ok, b.ok)) };
};

const maxTown = (a?: TownCount, b?: TownCount): TownCount | undefined => {
  if (!a) return b && { ...b };
  if (!b) return { ...a };
  const n = Math.max(a.n, b.n);
  return { n, ok: Math.min(n, Math.max(a.ok, b.ok)), wrong: Math.min(n, Math.max(a.wrong, b.wrong)), many: Math.min(n, Math.max(a.many, b.many)), slow: Math.min(n, Math.max(a.slow, b.slow)), ch: Math.min(n * 1000, Math.max(a.ch, b.ch)) };
};

function maxDay(a: EarDay | undefined, b: EarDay | undefined): EarDay {
  const out: EarDay = {};
  const town: Partial<Record<TownArea, TownCount>> = {};
  for (const k of TOWN_AREAS) {
    const c = maxTown(a?.town?.[k], b?.town?.[k]);
    if (c) town[k] = c;
  }
  if (Object.keys(town).length > 0) out.town = town;
  const pks = [...new Set([...Object.keys(a?.ph ?? {}), ...Object.keys(b?.ph ?? {})])].sort();
  if (pks.length > 0) out.ph = Object.fromEntries(pks.map((k) => [k, maxCount(a?.ph?.[k], b?.ph?.[k])!]));
  for (const v of EAR_VOICES) {
    const c = maxCount(a?.[v], b?.[v]);
    if (c) out[v] = c;
  }
  const keys = [...new Set([...Object.keys(a?.lv ?? {}), ...Object.keys(b?.lv ?? {})])].sort();
  if (keys.length > 0) out.lv = Object.fromEntries(keys.map((k) => [k, maxCount(a?.lv?.[k], b?.lv?.[k])!]));
  return out;
}

/** Idempotent, commutative and associative: ids by the earlier time, counts by the max per browser, day and field. */
export function mergeGameEar(x: GameEar, y: GameEar): GameEar {
  const out = emptyGameEar();
  out.version = Math.max(EAR_VERSION, x.version, y.version);
  for (const id of [...new Set([...Object.keys(x.met), ...Object.keys(y.met)])].sort().slice(0, MAX_MET)) {
    const a = own(x.met, id) ?? 0;
    const b = own(y.met, id) ?? 0;
    out.met[id] = a && b ? Math.min(a, b) : a || b;
  }
  for (const dev of [...new Set([...Object.keys(x.devices), ...Object.keys(y.devices)])].sort().slice(0, MAX_DEVICES)) {
    const xa = own(x.devices, dev) ?? {};
    const ya = own(y.devices, dev) ?? {};
    const bucket: Record<string, EarDay> = {};
    for (const d of [...new Set([...Object.keys(xa), ...Object.keys(ya)])].sort().slice(-MAX_DAYS)) bucket[d] = maxDay(own(xa, d), own(ya, d));
    out.devices[dev] = bucket;
  }
  return out;
}

/** Heard once and acted on rightly, at the normal speed. */
export const earOk = (f: EarFact, normalSpeed: boolean): boolean => f.right && f.plays === 1 && normalSpeed;

const add = (c: EarCount | undefined, n: number, ok: number): EarCount => ({ n: Math.min(MAX_COUNT, (c?.n ?? 0) + n), ok: Math.min(MAX_COUNT, (c?.ok ?? 0) + ok) });

/**
 * A job or a call is over: its facts go into this browser's bucket for `day`, only when `id` was never met before (on
 * any browser) and `seenBefore` (a job finished before this store existed) is false. Returns the store unchanged and
 * `counted: false` otherwise. A fact never heard (plays 0) is not measured.
 */
export function noteEar(store: GameEar, device: string, day: string, item: { id: string; at: number; facts: readonly EarFact[]; seenBefore?: boolean }, opts: { normalSpeed: boolean; level?: number }): { store: GameEar; counted: boolean } {
  if (!isMetId(item.id) || !isDevice(device) || !isDay(day) || own(store.met, item.id) || item.seenBefore) return { store, counted: false };
  const met = { ...store.met, [item.id]: time(item.at) || 1 };
  const heard = item.facts.filter((f) => f.plays >= 1);
  if (heard.length === 0) return { store: { ...store, met }, counted: true };
  const bucket = { ...(own(store.devices, device) ?? {}) };
  const today: EarDay = { ...(own(bucket, day) ?? {}) };
  for (const v of EAR_VOICES) {
    const mine = heard.filter((f) => f.voice === v);
    if (mine.length > 0) today[v] = add(today[v], mine.length, mine.filter((f) => earOk(f, opts.normalSpeed)).length);
  }
  if (opts.level !== undefined && Number.isInteger(opts.level) && opts.level >= 1 && opts.level <= 9) {
    const k = String(opts.level);
    today.lv = { ...(today.lv ?? {}), [k]: add(today.lv?.[k], heard.length, heard.filter((f) => earOk(f, opts.normalSpeed)).length) };
  }
  bucket[day] = today;
  return { store: { ...store, met, devices: { ...store.devices, [device]: bucket } }, counted: true };
}

export interface EarTotals {
  browser: EarCount;
  clip: EarCount;
}

/** Facts and first-listen rights between two days (inclusive; left out: no bound), summed over the browsers. */
export function earTotals(store: GameEar, fromDay?: string, toDay?: string): EarTotals {
  const out: EarTotals = { browser: { n: 0, ok: 0 }, clip: { n: 0, ok: 0 } };
  for (const days of Object.values(store.devices))
    for (const [d, day] of Object.entries(days)) {
      if ((fromDay && d < fromDay) || (toDay && d > toDay)) continue;
      for (const v of EAR_VOICES) {
        out[v].n += day[v]?.n ?? 0;
        out[v].ok += day[v]?.ok ?? 0;
      }
    }
  return out;
}

/** The share right, in whole percent (null: nothing measured). */
export const earPct = (c: EarCount): number | null => (c.n > 0 ? Math.round((100 * c.ok) / c.n) : null);

// ───────────────────────── the town's own answers ─────────────────────────

/** One answer of the town as the learner met it: only a FIRST meeting of the line / order / scene is passed in. */
export interface TownAnswer {
  area: TownArea;
  right: boolean;
  /** Plays before answering: normal-speed ones (the connected voice) and slowed ones. 0 plays = never heard (not measured). */
  normal: number;
  slow: number;
  /** The connected-speech phenomena of the line, when the decoder knows them. */
  phenomena?: readonly string[];
  /** The chance of getting it right by guessing (1/3 for one of 3 meanings; 0 for a typed word or a served order). Default 0. */
  chance?: number;
}

const chanceMille = (c: number | undefined): number => (typeof c === 'number' && Number.isFinite(c) && c > 0 ? Math.min(1000, Math.round(c * 1000)) : 0);

/** Heard once (one normal-speed play, nothing slowed), right, at the normal speed: the dictation's rule. */
export const townOk = (a: Pick<TownAnswer, 'right' | 'normal' | 'slow'>, normalSpeed: boolean): boolean => a.right && a.normal === 1 && a.slow === 0 && normalSpeed;

/** The day's counts after one more first-meeting answer (a new store; unusable input changes nothing). */
export function noteTownAnswer(store: GameEar, device: string, day: string, a: TownAnswer, opts: { normalSpeed: boolean }): GameEar {
  const plays = a.normal + a.slow;
  if (!isDevice(device) || !isDay(day) || !TOWN_AREAS.includes(a.area) || !(plays >= 1)) return store;
  const ok = townOk(a, opts.normalSpeed) ? 1 : 0;
  const bucket = { ...(own(store.devices, device) ?? {}) };
  const today: EarDay = { ...(own(bucket, day) ?? {}) };
  const prev = today.town?.[a.area];
  const next: TownCount = {
    n: Math.min(MAX_COUNT, (prev?.n ?? 0) + 1),
    ok: Math.min(MAX_COUNT, (prev?.ok ?? 0) + ok),
    wrong: Math.min(MAX_COUNT, (prev?.wrong ?? 0) + (a.right ? 0 : 1)),
    many: Math.min(MAX_COUNT, (prev?.many ?? 0) + (plays >= MANY_PLAYS ? 1 : 0)),
    slow: Math.min(MAX_COUNT, (prev?.slow ?? 0) + (a.slow > 0 ? 1 : 0)),
    ch: Math.min(MAX_COUNT, (prev?.ch ?? 0) + chanceMille(a.chance)),
  };
  today.town = { ...(today.town ?? {}), [a.area]: next };
  const ks = [...new Set((a.phenomena ?? []).filter(isPhenomenon))];
  if (ks.length > 0) {
    const ph = { ...(today.ph ?? {}) };
    for (const k of ks) ph[k] = add(ph[k], 1, ok);
    today.ph = ph;
  }
  bucket[day] = today;
  return { ...store, devices: { ...store.devices, [device]: bucket } };
}

export type TownTotals = Record<TownArea, TownCount> & { all: TownCount };

const zeroTown = (): TownCount => ({ n: 0, ok: 0, wrong: 0, many: 0, slow: 0, ch: 0 });

/** The town's answers between two days (inclusive), by area and all together, summed over the browsers. */
export function townTotals(store: GameEar, fromDay?: string, toDay?: string): TownTotals {
  const out = { talk: zeroTown(), episode: zeroTown(), cafe: zeroTown(), scene: zeroTown(), all: zeroTown() } as TownTotals;
  for (const days of Object.values(store.devices))
    for (const [d, day] of Object.entries(days)) {
      if ((fromDay && d < fromDay) || (toDay && d > toDay) || !day.town) continue;
      for (const k of TOWN_AREAS) {
        const c = day.town[k];
        if (!c) continue;
        for (const t of [out[k], out.all]) {
          t.n += c.n;
          t.ok += c.ok;
          t.wrong += c.wrong;
          t.many += c.many;
          t.slow += c.slow;
          t.ch += c.ch;
        }
      }
    }
  return out;
}

/** The town's answers of each local day between two days: `{ day, n, ok }`, oldest first (the chart of "nghe 1 lần là đúng"). */
export function townByDay(store: GameEar, fromDay?: string, toDay?: string): { day: string; n: number; ok: number }[] {
  const map = new Map<string, { n: number; ok: number }>();
  for (const days of Object.values(store.devices))
    for (const [d, day] of Object.entries(days)) {
      if ((fromDay && d < fromDay) || (toDay && d > toDay) || !day.town) continue;
      const e = map.get(d) ?? { n: 0, ok: 0 };
      for (const k of TOWN_AREAS) {
        e.n += day.town[k]?.n ?? 0;
        e.ok += day.town[k]?.ok ?? 0;
      }
      map.set(d, e);
    }
  return [...map.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([day, v]) => ({ day, ...v }));
}

/** The town's answers by phenomenon between two days, summed over the browsers. */
export function townPhenomena(store: GameEar, fromDay?: string, toDay?: string): Record<string, EarCount> {
  const out: Record<string, EarCount> = {};
  for (const days of Object.values(store.devices))
    for (const [d, day] of Object.entries(days)) {
      if ((fromDay && d < fromDay) || (toDay && d > toDay) || !day.ph) continue;
      for (const [k, c] of Object.entries(day.ph)) out[k] = { n: (out[k]?.n ?? 0) + c.n, ok: (out[k]?.ok ?? 0) + c.ok };
    }
  return out;
}
