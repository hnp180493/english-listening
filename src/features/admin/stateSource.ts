// Where the state inspector reads from (`?state=<id>`): the REAL data by default, or the admin sandbox's, straight from
// localStorage under the chosen prefix. READ ONLY: this file never calls setItem / removeItem, and it does not use the
// app's stores (their prefix is fixed when the app loads: in admin mode they are the sandbox's whatever is asked here).

import { parseMemory } from '../../core/chat/memory';
import { parseThreads } from '../../core/chat/threads';
import { ADMIN_PREFIX } from '../../core/admin';
import { KEYS, STORAGE_PREFIX } from '../../core/storage';
import { parseTownCity } from '../../core/town/city';
import { parseShift } from '../../core/town/gameClock';
import { parseTownLife } from '../../core/town/life';
import { parseTownJobs } from '../../core/town/jobProgress';
import { parseMoodNotes } from '../../core/town/moodNotes';
import { parseTownProgress } from '../../core/town/progress';
import { parseStoryLedger } from '../../core/town/storyClock';
import type { GameClockRaw, StateInput } from './stateInspect';

export type Source = 'real' | 'sandbox';

/** The learner's own prefix (core/storage.ts) and the sandbox's. */
export const PREFIXES: Readonly<Record<Source, string>> = { real: 'nghe-noi-am:', sandbox: ADMIN_PREFIX };
const META_KEY = 'nghe-noi-am-device:cloud-sync';

const readRaw = (key: string): unknown => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? null : (JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** The stored clock of this browser (the shift of a sleep, the held time) under a prefix. */
export function clockFrom(shift: unknown, hold: unknown): GameClockRaw {
  const h = isObj(hold) ? hold : {};
  const total = num(h.total);
  const base = num(h.dayBase);
  return { shift: parseShift(shift), heldTotal: total !== null && total >= 0 ? total : 0, dayBase: base !== null && Number.isInteger(base) ? base : null, awayFrom: num(h.awayFrom), seen: num(h.seen), at: num(h.at), town: h.town === true };
}

/** Stamps as the game reads them (numbers only). */
export function stampsFrom(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (isObj(raw)) for (const [k, v] of Object.entries(raw)) if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
  return out;
}

/** Whether a prefix holds any of the game's data at all (the sandbox may never have been started). */
export function hasData(source: Source): boolean {
  try {
    return window.localStorage.getItem(PREFIXES[source] + KEYS.townLife) !== null || window.localStorage.getItem(PREFIXES[source] + KEYS.town) !== null;
  } catch {
    return false;
  }
}

/** Everything the inspector needs for one person, read from one source. */
export function readState(who: string, source: Source, now: number = Date.now()): StateInput {
  const p = PREFIXES[source];
  const meta = readRaw(META_KEY);
  return {
    who,
    now,
    source,
    life: parseTownLife(readRaw(p + KEYS.townLife)),
    progress: parseTownProgress(readRaw(p + KEYS.town)),
    threads: parseThreads(readRaw(p + KEYS.chatThreads)),
    notes: parseMoodNotes(readRaw(p + KEYS.townMood)),
    heard: { ...parseTownCity(readRaw(p + KEYS.townCity)).heard, ...parseTownJobs(readRaw(p + KEYS.townJobs)).done },
    memory: parseMemory(readRaw(p + KEYS.chatMemory)),
    stamps: stampsFrom(readRaw(p + KEYS.maxStamps)),
    clock: clockFrom(readRaw(p + KEYS.gameClock), readRaw(p + KEYS.gameHold)),
    // (the running app's clock also counts a game day it has not written yet)
    story: p === STORAGE_PREFIX ? null : parseStoryLedger(readRaw(p + KEYS.storyDays)),
    // the account sync belongs to the real data only (it is off in the sandbox)
    lastSyncAt: source === 'real' && isObj(meta) ? num(meta.lastSyncAt) : null,
  };
}
