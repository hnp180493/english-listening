// KEYS.chatDays ("chat-days", synced): what the learner PRODUCED in English, counted per local day, so the report can look
// back further than the threads (trimmed) and the notes (the newest 400) do. A message of theirs that was answered is one turn, in
// Nhắn tin (`text`) or face to face (`face`, docs/chat.md §16); its verdict joins when its review has come (./review, a request
// of its own). Pure; the IO is ./store.
//
// Like core/history: each browser only raises its OWN bucket devices[deviceId][day], every count only grows, a merge takes
// the max per device, day and field, and a total is the sum over the browsers. What the learner dismissed is a set of note ids
// (a union), so a note dismissed on two machines is taken off once. The merge is idempotent, commutative and associative. Kept
// by "Xóa lịch sử" (which resets `stats` alone), like progress-history and town-ear; dropped by "Xóa dữ liệu" and a restore. Not
// filled back from the old threads: a message without a review there was either clean or never judged, and nothing tells which.

import { hasError, plain } from './notes';
import { MISTAKE_CATS, type ChatMistake, type MistakeCat } from './types';

type Cats = Partial<Record<MistakeCat, number>>;

/** The messages of one medium on one day. */
export interface SideCount {
  /** Messages sent and answered. */
  n: number;
  /** …whose review came and said something: a turn without one has no verdict, it is not a clean turn. */
  judged: number;
  /** …in which the AI found a real error (kind 'error'; suggestions are not errors). */
  bad: number;
  /** English words written or said. */
  words: number;
  /** Per kind, the messages with a real error of it (two of a kind in one message are one: turns are what is compared). */
  cats?: Cats;
}

/** A counted note the learner dismissed ("Bỏ lỗi này"): its turn is clean after all. */
interface Dropped {
  side: Side;
  cats: MistakeCat[];
}

export interface ProducedDay {
  text?: SideCount;
  face?: SideCount;
  /** By note id. */
  drop?: Record<string, Dropped>;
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
const NOTE_RE = /^[a-z0-9-]{3,40}$/;
export const SIDES: readonly Side[] = ['text', 'face'];
const FIELDS = ['n', 'judged', 'bad', 'words'] as const;

export const emptyProduced = (): ProducedStore => ({ version: 1, devices: {} });

function dropped(raw: unknown): Dropped | null {
  if (!isObj(raw) || (raw.side !== 'text' && raw.side !== 'face')) return null;
  const has = Array.isArray(raw.cats) ? raw.cats : [];
  const cats = MISTAKE_CATS.filter((c) => has.includes(c));
  return cats.length ? { side: raw.side, cats } : null;
}

/** Join two days field by field (keys in a fixed order, so equal values are equal JSON). Null when nothing was counted. */
function join(a: unknown, b: unknown, f: (x: number, y: number) => number): ProducedDay | null {
  const x = isObj(a) ? a : {};
  const y = isObj(b) ? b : {};
  const out: ProducedDay = {};
  for (const side of SIDES) {
    const p = isObj(x[side]) ? x[side] : {};
    const q = isObj(y[side]) ? y[side] : {};
    const s: SideCount = { n: 0, judged: 0, bad: 0, words: 0 };
    for (const k of FIELDS) s[k] = f(count(p[k]), count(q[k]));
    const pc = isObj(p.cats) ? p.cats : {};
    const qc = isObj(q.cats) ? q.cats : {};
    const cats: Cats = {};
    for (const cat of MISTAKE_CATS) {
      const n = f(count(pc[cat]), count(qc[cat]));
      if (n) cats[cat] = n;
    }
    if (Object.keys(cats).length) s.cats = cats;
    if (FIELDS.some((k) => s[k] > 0)) out[side] = s;
  }
  const drop: Record<string, Dropped> = {};
  const from = [x.drop, y.drop].map((d) => (isObj(d) ? d : {}));
  for (const id of [...new Set(from.flatMap((d) => Object.keys(d)))].filter((k) => NOTE_RE.test(k)).sort()) {
    // (one id is one note: the two are the same, or one of them is broken)
    const best = from.map((d) => (Object.hasOwn(d, id) ? dropped(d[id]) : null)).filter((d): d is Dropped => !!d).sort((p, q) => (JSON.stringify(p) < JSON.stringify(q) ? 1 : -1))[0];
    if (best) drop[id] = best;
  }
  if (Object.keys(drop).length) out.drop = drop;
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

/** Common Vietnamese words typed without their marks that are no English word. */
const VI_PLAIN = new Set('khong ko toi duoc nhe cua nhung vay biet minh nguoi muon thich roi lam gi oi nha voi hom nay'.split(' '));
const VI_MARKS = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹàáèéìíòóùúýãõ]/;
const isVietnamese = (w: string) => VI_MARKS.test(w) || VI_PLAIN.has(w);
const latinWords = (text: string): string[] => plain(text).split(' ').filter((w) => /[a-z\u00c0-\u1ef9]/.test(w));

/** The English words of a message (an emoji or a Vietnamese word is none). */
export const wordsIn = (text: string): number => latinWords(text).filter((w) => !isVietnamese(w)).length;

/** Whether a message is English enough to have a verdict: some English, and Vietnamese at most in part ("I love phở"). A guess by its letters. */
export function speaksEnglish(text: string): boolean {
  const all = latinWords(text).length;
  return all > 0 && wordsIn(text) / all > 0.5;
}

function raised(s: ProducedStore, dev: string, day: string, by: ProducedDay): ProducedStore {
  const mine = s.devices[dev] ?? {};
  const next = join(mine[day], by, add);
  return next ? { version: 1, devices: { ...s.devices, [dev]: { ...mine, [day]: next } } } : s;
}

const kindsOf = (mistakes: readonly ChatMistake[]): MistakeCat[] => MISTAKE_CATS.filter((c) => mistakes.some((m) => m.kind === 'error' && m.cat === c));

/** One message of the learner that was answered. */
export const withTurn = (s: ProducedStore, dev: string, day: string, side: Side, text: string): ProducedStore => raised(s, dev, day, { [side]: { n: 1, judged: 0, bad: 0, words: wordsIn(text) } });

/** Its review came: what it listed (nothing: no error the AI saw). */
export function withVerdict(s: ProducedStore, dev: string, day: string, side: Side, mistakes: readonly ChatMistake[]): ProducedStore {
  const cats = Object.fromEntries(kindsOf(mistakes).map((c) => [c, 1]));
  return raised(s, dev, day, { [side]: { n: 0, judged: 1, bad: hasError({ mistakes }) ? 1 : 0, words: 0, cats } });
}

/** The learner dismissed a note that was counted on `day`: its turn and its errors no longer count. The same note again changes nothing. */
export function withDropped(s: ProducedStore, dev: string, day: string, side: Side, id: string, mistakes: readonly ChatMistake[]): ProducedStore {
  const cats = kindsOf(mistakes);
  if (!cats.length || !NOTE_RE.test(id) || Object.values(s.devices).some((days) => days[day]?.drop && Object.hasOwn(days[day].drop, id))) return s;
  return raised(s, dev, day, { drop: { [id]: { side, cats } } });
}

/** Every day over all browsers, what was dismissed taken off. Only days with a turn. */
export function producedDays(s: ProducedStore): Map<string, Pick<ProducedDay, Side>> {
  const out = new Map<string, ProducedDay>();
  for (const days of Object.values(s.devices)) {
    for (const [day, d] of Object.entries(days)) {
      const sum = join(out.get(day), d, add);
      if (sum) out.set(day, sum);
    }
  }
  for (const [day, d] of out) {
    for (const { side, cats } of Object.values(d.drop ?? {})) {
      const c = d[side];
      if (!c) continue;
      c.bad = Math.max(0, c.bad - 1);
      for (const cat of cats) if (c.cats?.[cat]) c.cats[cat]!--;
    }
    delete d.drop;
    if (!d.text?.n && !d.face?.n) out.delete(day);
  }
  return out;
}
