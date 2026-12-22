// KEYS.situations ("talk-situations", synced): which situations (data/city/situations.ts, docs/chat.md §18) the learner has got
// through, when, and whether they opened "Gợi ý" on the way. Pure.
//
// Merge: per situation the earliest first time, the latest payment, a union of the runs by their time (a hint on either side
// counts), the newest RUNS_MAX kept. Commutative, idempotent, associative. "Chơi lại thị trấn từ đầu" keeps it: it is what the
// learner did in English; only the xu can be earned again (`paid` is older than the reset).

export interface SituationRun {
  at: number;
  /** An opening phrase was looked at. */
  hint?: true;
}
export interface SituationRecord {
  first: number;
  /** When it last paid xu (0: never). */
  paid: number;
  /** Oldest first. */
  runs: SituationRun[];
}
export interface SituationStore {
  version: 1;
  done: Record<string, SituationRecord>;
}

export const RUNS_MAX = 30;
const ID_RE = /^st-[a-z]{2,20}-\d{1,3}$/;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const stamp = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

export const emptySituations = (): SituationStore => ({ version: 1, done: {} });

function uniteRuns(lists: readonly (readonly SituationRun[])[]): SituationRun[] {
  const by = new Map<number, boolean>();
  for (const list of lists) for (const r of list) by.set(r.at, !!r.hint || !!by.get(r.at));
  return [...by.keys()]
    .sort((a, b) => a - b)
    .slice(-RUNS_MAX)
    .map((at) => (by.get(at) ? { at, hint: true as const } : { at }));
}

function parseRecord(v: unknown): SituationRecord | null {
  if (!isObj(v)) return null;
  const runs = uniteRuns([(Array.isArray(v.runs) ? v.runs : []).filter(isObj).flatMap((r) => (stamp(r.at) ? [{ at: stamp(r.at), ...(r.hint === true ? { hint: true as const } : {}) }] : []))]);
  if (!runs.length) return null;
  const first = stamp(v.first);
  return { first: first ? Math.min(first, runs[0].at) : runs[0].at, paid: stamp(v.paid), runs };
}

export function parseSituations(raw: unknown): SituationStore {
  const src = isObj(raw) && isObj(raw.done) ? raw.done : {};
  const done: SituationStore['done'] = {};
  for (const id of Object.keys(src).sort()) {
    const r = ID_RE.test(id) ? parseRecord(src[id]) : null;
    if (r) done[id] = r;
  }
  return { version: 1, done };
}

export function mergeSituations(a: SituationStore, b: SituationStore): SituationStore {
  const done: SituationStore['done'] = {};
  for (const id of [...new Set([...Object.keys(a.done), ...Object.keys(b.done)])].sort()) {
    const x = a.done[id];
    const y = b.done[id];
    done[id] = x && y ? { first: Math.min(x.first, y.first), paid: Math.max(x.paid, y.paid), runs: uniteRuns([x.runs, y.runs]) } : (x ?? y);
  }
  return { version: 1, done };
}

export const recordOf = (s: SituationStore, id: string): SituationRecord | undefined => (Object.hasOwn(s.done, id) ? s.done[id] : undefined);

/**
 * A situation got through at `now`. It pays when it never did, or not since the town was last started over (`gameReset`,
 * core/town/gameReset gameResetAtNow).
 */
export function withFinished(s: SituationStore, id: string, hint: boolean, now: number, gameReset: number): { store: SituationStore; pays: boolean } {
  if (!ID_RE.test(id)) return { store: s, pays: false };
  const was = recordOf(s, id);
  const pays = !was || was.paid <= gameReset;
  const at = Math.floor(now);
  return {
    store: { version: 1, done: { ...s.done, [id]: { first: was?.first ?? at, paid: pays ? at : was.paid, runs: uniteRuns([was?.runs ?? [], [{ at, ...(hint ? { hint: true as const } : {}) }]]) } } },
    pays,
  };
}

/** The situations got through in a span of time (each counted once): how many, and how many of them at least once without a hint. */
export function situationsBetween(s: SituationStore, from: number, to: number): { done: number; unaided: number } {
  let done = 0;
  let unaided = 0;
  for (const r of Object.values(s.done)) {
    const runs = r.runs.filter((x) => x.at >= from && x.at < to);
    if (runs.length) done++;
    if (runs.some((x) => !x.hint)) unaided++;
  }
  return { done, unaided };
}
