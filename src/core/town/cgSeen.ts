// What is stored of the event CGs (KEYS.townCg, synced; docs/portraits/cg.md), pure and free of content so the sync
// code can merge it without loading the romance scenes: per CG id, when it was first seen.

// ───────────────────────── stored (version 1) ─────────────────────────
//
// seen: per CG id, when it was first seen (ms). The earlier time wins (two browsers that each saw it before a sync).

export const CG_VERSION = 1;

export interface TownCg {
  version: number;
  seen: Record<string, number>;
}

export function emptyTownCg(): TownCg {
  return { version: CG_VERSION, seen: {} };
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const CG_ID = /^[a-z0-9][a-z0-9-]{0,47}$/;

export function parseTownCg(raw: unknown): TownCg {
  const out = emptyTownCg();
  if (!isObj(raw) || !isObj(raw.seen)) return out;
  for (const [id, at] of Object.entries(raw.seen)) {
    if (CG_ID.test(id) && typeof at === 'number' && Number.isFinite(at) && at > 0) out.seen[id] = Math.round(at);
  }
  return out;
}

/** Idempotent, commutative and associative (core/syncMerge.props.test). */
export function mergeTownCg(x: TownCg, y: TownCg): TownCg {
  const out = emptyTownCg();
  out.version = Math.max(x.version, y.version, CG_VERSION);
  for (const id of [...new Set([...Object.keys(x.seen), ...Object.keys(y.seen)])].sort()) {
    const a = x.seen[id];
    const b = y.seen[id];
    out.seen[id] = a === undefined ? b : b === undefined ? a : Math.min(a, b);
  }
  return out;
}

/** The CG seen at `now` (kept as it was when seen before). */
export function withCgSeen(cg: TownCg, id: string, now: number): TownCg {
  if (Object.hasOwn(cg.seen, id) || !CG_ID.test(id)) return cg;
  return { ...cg, seen: { ...cg.seen, [id]: now } };
}
