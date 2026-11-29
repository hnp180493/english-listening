// How the learner has arranged their own house (owner, 2026-11-29: "tự trang trí": move the things in the room, turn
// them, put them away, choose the walls and the floor; docs/town.md §36 "Arranging the house"). ONE value replaced as a
// whole whenever it changes, so it carries its own change time and the synced key `town-home` keeps the newer copy
// (core/syncMerge.ts mergeHome): two machines' arrangements are never mixed piece by piece. No value = the house as it
// was built (data/townHome.ts, the room's default places), so a learner who had the house sees nothing change.
//
// Pure: the value, reading it back from storage, the merge. Where a thing may stand is features/town/home/homeArrange.ts.

/** Where one thing stands: its middle on the floor (room units; a thing on a wall: `x` is how far along its wall), a quarter turn, put away. */
export interface HomePlace {
  x: number;
  z: number;
  /** Quarter turns (0…3) from the way it is built. */
  r: number;
  /** Put away in the store room (not in the house; still owned). */
  away?: boolean;
}

export interface TownHome {
  version: 1;
  /** When the learner last changed anything here (ms): the newer whole value wins a merge. */
  changedAt: number;
  /** The wall and the floor in use (data/townHome.ts HOME_WALLS / HOME_FLOORS ids; bought, or the first of each). */
  wall: string;
  floor: string;
  /** Each thing moved from its first place, by its id (`home-…`, a child's bed `home-kid-bed-<n>`, the wedding photo). */
  place: Readonly<Record<string, HomePlace>>;
}

export function emptyTownHome(): TownHome {
  return { version: 1, changedAt: 0, wall: '', floor: '', place: {} };
}

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const ID = /^home-[a-z0-9-]{1,40}$/;

/** A stored value, cleaned: anything broken is dropped (a thing badly placed goes back to its first place). */
export function parseTownHome(raw: unknown): TownHome {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return emptyTownHome();
  const r = raw as Record<string, unknown>;
  const place: Record<string, HomePlace> = {};
  const src = r.place && typeof r.place === 'object' && !Array.isArray(r.place) ? (r.place as Record<string, unknown>) : {};
  for (const id of Object.keys(src).sort()) {
    const p = src[id] as Record<string, unknown> | null;
    if (!ID.test(id) || !p || typeof p !== 'object' || !finite(p.x) || !finite(p.z) || Math.abs(p.x) > 10 || Math.abs(p.z) > 10) continue;
    const q = Math.round(finite(p.r) ? p.r : 0);
    place[id] = { x: p.x, z: p.z, r: ((q % 4) + 4) % 4, ...(p.away === true ? { away: true } : {}) };
  }
  const text = (v: unknown): string => (typeof v === 'string' && (v === '' || ID.test(v)) ? v : '');
  return { version: 1, changedAt: finite(r.changedAt) && r.changedAt > 0 ? r.changedAt : 0, wall: text(r.wall), floor: text(r.floor), place };
}

/** The newer whole value wins (by its own change time; the same time: the one that sorts first as text, on every machine). */
export function mergeTownHome(a: TownHome, b: TownHome): TownHome {
  if (a.changedAt !== b.changedAt) return a.changedAt > b.changedAt ? a : b;
  const ka = JSON.stringify(a);
  const kb = JSON.stringify(b);
  return ka <= kb ? a : b;
}
