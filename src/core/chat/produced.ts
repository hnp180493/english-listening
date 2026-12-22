// KEYS.chatDays ("chat-days", synced): what the learner PRODUCED in English, counted per local day, so the report can look
// back further than the threads (trimmed) and the notes (the newest 400) do. One count per message of theirs that was
// answered, in Nhắn tin (`text`) and face to face (`face`, docs/chat.md §16). Pure; the IO is ./store.
//
// Like core/history: each browser only raises its OWN bucket devices[deviceId][day], every field only grows, a merge takes
// the max per device, day and field, and a total is the sum over the browsers. So nothing is counted twice, and the merge
// is idempotent, commutative and associative. Kept by "Xóa lịch sử" (which resets `stats` alone), like progress-history and
// town-ear; dropped by "Xóa dữ liệu" and a restore. Not filled back from the old threads: a message without a review there
// was either clean or never judged, and nothing tells which.

import { hasError, plain } from './notes';
import { MISTAKE_CATS, type ChatMistake, type MistakeCat } from './types';

/** The messages of one medium on one day. */
export interface SideCount {
  /** Messages sent and answered. */
  n: number;
  /** …whose review came: a turn without one has no verdict, it is not a clean turn. */
  judged: number;
  /** …in which the AI found a real error (kind 'error'; suggestions are not errors). */
  bad: number;
  /** …of those, dropped by the learner later ("Bỏ lỗi này"): a count of its own, for counts only grow. */
  off: number;
  /** English words written or said. */
  words: number;
}

export interface ProducedDay {
  text?: SideCount;
  face?: SideCount;
  /** Real errors per kind, and those of them in dropped notes. */
  cats?: Partial<Record<MistakeCat, number>>;
  catsOff?: Partial<Record<MistakeCat, number>>;
}

export interface ProducedStore {
  version: 1;
  devices: Record<string, Record<string, ProducedDay>>;
}

export type Side = 'text' | 'face';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const DEVICE_RE = /^[a-z0-9-]{4,40}$/;
const SIDES: readonly Side[] = ['text', 'face'];
const FIELDS = ['n', 'judged', 'bad', 'off', 'words'] as const;
type Cats = Partial<Record<MistakeCat, number>>;

export const emptyProduced = (): ProducedStore => ({ version: 1, devices: {} });
const emptySide = (): SideCount => ({ n: 0, judged: 0, bad: 0, off: 0, words: 0 });

/** Join two days field by field (keys in a fixed order, so equal values are equal JSON). Null when nothing was counted. */
function join(a: unknown, b: unknown, f: (x: number, y: number) => number): ProducedDay | null {
  const x = isObj(a) ? a : {};
  const y = isObj(b) ? b : {};
  const out: ProducedDay = {};
  for (const side of SIDES) {
    const p = isObj(x[side]) ? x[side] : {};
    const q = isObj(y[side]) ? y[side] : {};
    const s = emptySide();
    for (const k of FIELDS) s[k] = f(count(p[k]), count(q[k]));
    if (FIELDS.some((k) => s[k] > 0)) out[side] = s;
  }
  for (const key of ['cats', 'catsOff'] as const) {
    const p = isObj(x[key]) ? x[key] : {};
    const q = isObj(y[key]) ? y[key] : {};
    const c: Cats = {};
    for (const cat of MISTAKE_CATS) {
      const n = f(count(p[cat]), count(q[cat]));
      if (n) c[cat] = n;
    }
    if (Object.keys(c).length) out[key] = c;
  }
  return Object.keys(out).length ? out : null;
}
const max = (x: number, y: number) => Math.max(x, y);
const add = (x: number, y: number) => x + y;

export function parseProduced(raw: unknown): ProducedStore {
  const src = isObj(raw) && isObj(raw.devices) ? raw.devices : {};
  const devices: ProducedStore['devices'] = {};
  for (const dev of Object.keys(src).sort()) {
    const from = src[dev];
    if (!DEVICE_RE.test(dev) || dev === 'constructor' || !isObj(from)) continue;
    const days: Record<string, ProducedDay> = {};
    for (const day of Object.keys(from).sort()) {
      const d = DAY_RE.test(day) ? join(from[day], null, max) : null;
      if (d) days[day] = d;
    }
    if (Object.keys(days).length) devices[dev] = days;
  }
  return { version: 1, devices };
}

export function mergeProduced(a: ProducedStore, b: ProducedStore): ProducedStore {
  const devices: Record<string, Record<string, unknown>> = {};
  for (const dev of new Set([...Object.keys(a.devices), ...Object.keys(b.devices)])) {
    const x = a.devices[dev] ?? {};
    const y = b.devices[dev] ?? {};
    devices[dev] = Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map((day) => [day, join(x[day], y[day], max)]));
  }
  return parseProduced({ devices });
}

/** The words of a message (letters and digits; an emoji is none). */
export const wordsIn = (text: string): number => plain(text).split(' ').filter(Boolean).length;

function raised(s: ProducedStore, dev: string, day: string, by: ProducedDay): ProducedStore {
  const mine = s.devices[dev] ?? {};
  const next = join(mine[day], by, add);
  return next ? { version: 1, devices: { ...s.devices, [dev]: { ...mine, [day]: next } } } : s;
}

const catsOf = (mistakes: readonly ChatMistake[]): Cats => {
  const out: Cats = {};
  for (const m of mistakes) if (m.kind === 'error') out[m.cat] = (out[m.cat] ?? 0) + 1;
  return out;
};

/** One message of the learner that was answered. `mistakes`: what the review listed, null when no review came. */
export interface ProducedTurn {
  side: Side;
  text: string;
  mistakes: readonly ChatMistake[] | null;
}

export function withTurn(s: ProducedStore, dev: string, day: string, t: ProducedTurn): ProducedStore {
  const bad = !!t.mistakes && hasError({ mistakes: t.mistakes });
  const by: ProducedDay = { [t.side]: { n: 1, judged: t.mistakes ? 1 : 0, bad: bad ? 1 : 0, off: 0, words: wordsIn(t.text) } };
  return raised(s, dev, day, bad ? { ...by, cats: catsOf(t.mistakes ?? []) } : by);
}

/** The learner dropped a note with a real error ("Bỏ lỗi này"): its turn and its errors no longer count, on the day it was made. */
export function withDropped(s: ProducedStore, dev: string, day: string, side: Side, mistakes: readonly ChatMistake[]): ProducedStore {
  if (!hasError({ mistakes })) return s;
  return raised(s, dev, day, { [side]: { ...emptySide(), off: 1 }, catsOff: catsOf(mistakes) });
}

/** Every day over all browsers, what was dropped taken off (never below zero: a note older than this record was never counted). */
export function producedDays(s: ProducedStore): Map<string, ProducedDay> {
  const out = new Map<string, ProducedDay>();
  for (const days of Object.values(s.devices)) {
    for (const [day, d] of Object.entries(days)) {
      const sum = join(out.get(day), d, add);
      if (sum) out.set(day, sum);
    }
  }
  for (const d of out.values()) {
    for (const side of SIDES) {
      const c = d[side];
      if (c) Object.assign(c, { bad: Math.max(0, c.bad - c.off), off: 0 });
    }
    for (const cat of MISTAKE_CATS) {
      const off = d.catsOff?.[cat] ?? 0;
      if (off && d.cats) d.cats[cat] = Math.max(0, (d.cats[cat] ?? 0) - off);
    }
    delete d.catsOff;
  }
  return out;
}
