// The heat (core/town/heat.ts) and the phone (core/town/phone.ts) kept on THIS browser across a reload (QA BUG-06,
// 2026-11-28: both lived in memory only, so a reload cleared the heat a patrol was after and every missed call and
// voice message). Device-local keys (KEYS.townHeat, KEYS.townPhone): never synced, never in a backup, like town-spot.
// Pure, tested (jobSaves.test.ts). Nothing stored is trusted: a value of the wrong shape is dropped, and the usual
// rules still hold after the reload: the heat cools as it would have in the street, offers gone till a game day
// that has turned are back, the ring of a call is never put back (it rang while the page was away: not missed either).

import { COOL_EVERY } from './police';
import { HEAT_MAX } from './heat';
import { CLOCK_MINUTES, type ClockStyle } from './job';
import type { CallKind, CallStatus, PhoneEntry } from './phone';

export interface SavedHeat {
  heat: number;
  /** When it was written (epoch ms). */
  at: number;
}

const finite = (v: unknown, lo: number, hi: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Stored heat → the heat now: cooled one step for every COOL_EVERY seconds since it was written; 0 when unusable. */
export function heatFromSaved(raw: unknown, now: number): number {
  if (!isObj(raw) || !finite(raw.heat, 0, HEAT_MAX) || !finite(raw.at, 0, 1e14)) return 0;
  const away = Math.max(0, (now - raw.at) / 1000);
  return Math.max(0, Math.round(raw.heat) - Math.floor(away / COOL_EVERY));
}

export interface SavedPhone {
  log: PhoneEntry[];
  gone: Record<string, number>;
}

const KINDS: readonly CallKind[] = ['missed', 'voicemail', 'call'];
const STATUSES: readonly CallStatus[] = ['new', 'heard', 'returned', 'expired'];
const ID = /^[a-z0-9][a-z0-9_:.-]{0,79}$/i;
/** The phone keeps this many entries (phoneStore's own cap). */
export const PHONE_LOG_MAX = 30;

function entryOf(raw: unknown): PhoneEntry | null {
  if (!isObj(raw)) return null;
  const { id, kind, from, at, jobId, deadline, lines, minute, clock, status } = raw;
  if (typeof id !== 'string' || !ID.test(id) || !KINDS.includes(kind as CallKind) || !STATUSES.includes(status as CallStatus)) return null;
  if (typeof from !== 'string' || from.length > 80 || !finite(at, 0, 1e14)) return null;
  const e: PhoneEntry = { id, kind: kind as CallKind, from, at, status: status as CallStatus };
  if (jobId !== undefined) {
    if (typeof jobId !== 'string' || !ID.test(jobId)) return null;
    e.jobId = jobId;
  }
  if (deadline !== undefined) {
    if (!isObj(deadline) || !finite(deadline.minute, 0, 1e9) || !finite(deadline.at, 0, 1e15)) return null;
    e.deadline = { minute: deadline.minute, at: deadline.at };
  }
  if (lines !== undefined) {
    if (!Array.isArray(lines) || lines.length > 40 || !lines.every((l) => typeof l === 'string' && l.length <= 80)) return null;
    e.lines = [...lines];
  }
  // (missing in a message kept from before: its line with the time is left out, features/town/phone/voicemail.ts)
  if (finite(minute, 0, 1439)) e.minute = minute;
  if (typeof clock === 'string' && Object.hasOwn(CLOCK_MINUTES, clock)) e.clock = clock as ClockStyle;
  // a missed call without its deadline could never be returned or closed
  if (e.kind === 'missed' && !e.deadline) return null;
  return e;
}

/**
 * Stored phone → the phone after a reload (`gameNow`: the game time now, core/town/gameClock.ts): entries of the right
 * shape only (newest first, at most PHONE_LOG_MAX, no id twice), offers gone until a time already past dropped.
 */
export function phoneFromSaved(raw: unknown, gameNow: number): SavedPhone {
  const empty: SavedPhone = { log: [], gone: {} };
  if (!isObj(raw)) return empty;
  const seen = new Set<string>();
  const log: PhoneEntry[] = [];
  for (const r of Array.isArray(raw.log) ? raw.log : []) {
    const e = entryOf(r);
    if (!e || seen.has(e.id)) continue;
    seen.add(e.id);
    log.push(e);
    if (log.length >= PHONE_LOG_MAX) break;
  }
  const gone: Record<string, number> = {};
  if (isObj(raw.gone)) {
    for (const [job, until] of Object.entries(raw.gone)) if (ID.test(job) && finite(until, 0, 1e15) && until > gameNow) gone[job] = until;
  }
  return { log, gone };
}

/** The next entry number after the stored ones (ids `call-<n>`), so a reload never gives an id twice. */
export function nextCallNumber(log: readonly PhoneEntry[]): number {
  let n = 0;
  for (const e of log) {
    const m = /^call-(\d+)$/.exec(e.id);
    if (m) n = Math.max(n, Number(m[1]));
  }
  return n;
}
