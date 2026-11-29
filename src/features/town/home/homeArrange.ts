// Where the things of the learner's own house stand once the learner arranges it (docs/town.md §36 "Arranging the
// house"): pure. The room's first places are recipes/homeLayout.ts; the arrangement kept is core/town/homeLook.ts (the
// synced key `town-home`). A thing on the floor moves on a grid of half a step and turns by quarter turns; a picture
// slides along its own wall. A place is good when the thing is wholly in the room, overlaps nothing (a rug lies under
// things), keeps the front door clear and leaves a way from the door to every thing that is used and to everybody's
// spot. The marks by each thing used (homeLayout HOME_USE) go with it; the learner's, the spouse's, a guest's and the
// children's spots move to free floor when a thing stands on them.

import type { TownHome } from '../../../core/town/homeLook';
import type { RoomAnchor } from '../three/interiors/contracts';
import { HOME_PEOPLE, HOME_PLACES, HOME_ROOM_SIZE, HOME_USE, HOME_WALL, KID_BEDS, MAX_KIDS } from '../three/interiors/recipes/homeLayout';

const { W, D } = HOME_ROOM_SIZE;
const X0 = -W / 2;
const X1 = W / 2;
const Z0 = -D / 2;
const Z1 = D / 2;

/** The step a thing moves by (room units). */
export const ARRANGE_STEP = 0.25;
/** A body's room on the floor (a grown-up's radius and a little air). */
const BODY = 0.16;
/** Kept clear in front of the front door (the back wall's right end: myhome.ts). */
const DOOR = { x0: 2.0, x1: 2.64, z0: Z0, z1: Z0 + 0.62 } as const;
/** Where one comes in: in front of the door. */
const ENTRY = { x: 2.32, z: Z0 + 0.5 } as const;
/** The windows a picture may not cover: the back wall's (x) and the left wall's (z). */
const BACK_WINDOW = [0.82, 1.88] as const;
const LEFT_WINDOW = [1.06, 1.84] as const;

/** A thing in the room: on the floor (its footprint after its turn) or on a wall (how far along it). */
export interface Piece {
  id: string;
  kind: 'floor' | 'wall';
  x: number;
  z: number;
  /** Quarter turns from the way it is built. */
  r: number;
  hx: number;
  hz: number;
  /** A rug: things stand on it. */
  under?: boolean;
  /** A thing on a wall: which, its width. */
  wall?: 'back' | 'left';
  w?: number;
}

/** What can be bought and moved, and the things the house gives (the children's beds, the wedding photo). */
export const KID_BED_IDS = Array.from({ length: MAX_KIDS }, (_, i) => `home-kid-bed-${i}`);
export const WEDDING_PHOTO = 'home-wedding-photo';

/** A thing's first place, or null when it has none (an unknown id). */
export function defaultPiece(id: string): Piece | null {
  if ((HOME_PLACES as Readonly<Record<string, { x: number; z: number; hx: number; hz: number }>>)[id]) {
    const p = (HOME_PLACES as Readonly<Record<string, { x: number; z: number; hx: number; hz: number }>>)[id];
    return { id, kind: 'floor', x: p.x, z: p.z, r: 0, hx: p.hx, hz: p.hz, ...(id === 'home-rug' ? { under: true } : {}) };
  }
  const k = KID_BED_IDS.indexOf(id);
  if (k >= 0) return { id, kind: 'floor', x: KID_BEDS[k].x, z: KID_BEDS[k].z, r: 0, hx: KID_BEDS[k].hx, hz: KID_BEDS[k].hz };
  const wall = (HOME_WALL as Readonly<Record<string, { wall: 'back' | 'left'; along: number; w: number }>>)[id];
  if (wall) return { id, kind: 'wall', x: wall.along, z: 0, r: 0, hx: wall.w / 2, hz: 0.02, wall: wall.wall, w: wall.w };
  return null;
}

/** The base footprint's half sizes before the turn (for the recipe: built as at its first place, then moved). */
export function baseHalf(id: string): { hx: number; hz: number } | null {
  const p = defaultPiece(id);
  return p ? { hx: p.hx, hz: p.hz } : null;
}

/** The piece at a place: its footprint turned (an odd number of quarter turns swaps its sides). */
export function placed(id: string, x: number, z: number, r: number): Piece | null {
  const d = defaultPiece(id);
  if (!d) return null;
  const q = ((Math.round(r) % 4) + 4) % 4;
  if (d.kind === 'wall') return { ...d, x, r: 0 };
  return { ...d, x, z, r: q, hx: q % 2 ? d.hz : d.hx, hz: q % 2 ? d.hx : d.hz };
}

/** Rotate an offset by quarter turns, the way three.js turns about y (a heading goes down by the same angle). */
export function turn(dx: number, dz: number, r: number): { x: number; z: number } {
  const t = (r * Math.PI) / 2;
  const c = Math.round(Math.cos(t));
  const s = Math.round(Math.sin(t));
  return { x: dx * c + dz * s, z: -dx * s + dz * c };
}

/** A mark of a thing (homeLayout HOME_USE) carried with it to its place. */
export function carry(id: string, a: RoomAnchor, p: Piece): RoomAnchor {
  const d = defaultPiece(id)!;
  const o = turn(a.x - d.x, a.z - d.z, p.r);
  return { ...a, x: p.x + o.x, z: p.z + o.z, heading: a.heading - (p.r * Math.PI) / 2 };
}

const overlap = (a: Piece, b: Piece, gap = 0.01): boolean => Math.abs(a.x - b.x) < a.hx + b.hx - gap && Math.abs(a.z - b.z) < a.hz + b.hz - gap;
const inside = (x: number, z: number, p: Piece, pad: number): boolean => Math.abs(x - p.x) < p.hx + pad && Math.abs(z - p.z) < p.hz + pad;

export type Why = 'wall' | 'overlap' | 'door' | 'window' | 'way';

/** Whether one piece can stand where it is among the others (the way from the door is `reachable`'s). */
export function fitsAmong(p: Piece, others: readonly Piece[]): Why | null {
  if (p.kind === 'wall') {
    const half = (p.w ?? 0.4) / 2;
    if (p.wall === 'left') {
      if (p.x - half < Z0 + 0.06 || p.x + half > Z1 - 0.06) return 'wall';
      if (p.x + half > LEFT_WINDOW[0] && p.x - half < LEFT_WINDOW[1]) return 'window';
    } else {
      if (p.x - half < X0 + 0.06 || p.x + half > X1 - 0.06) return 'wall';
      if (p.x + half > BACK_WINDOW[0] && p.x - half < BACK_WINDOW[1]) return 'window';
      if (p.x + half > DOOR.x0 && p.x - half < DOOR.x1) return 'door';
    }
    return null;
  }
  if (p.x - p.hx < X0 - 1e-6 || p.x + p.hx > X1 + 1e-6 || p.z - p.hz < Z0 - 1e-6 || p.z + p.hz > Z1 + 1e-6) return 'wall';
  if (!p.under && p.x + p.hx > DOOR.x0 && p.x - p.hx < DOOR.x1 && p.z - p.hz < DOOR.z1) return 'door';
  for (const o of others) {
    if (o.id === p.id || o.kind !== 'floor') continue;
    if (p.under || o.under) continue;
    if (overlap(p, o)) return 'overlap';
  }
  return null;
}

/** The marks by the things used, where the things are now. */
export function marksOf(pieces: readonly Piece[]): Record<string, RoomAnchor> {
  const out: Record<string, RoomAnchor> = {};
  for (const p of pieces) {
    const a = (HOME_USE as Readonly<Record<string, RoomAnchor>>)[p.id];
    if (a) out[p.id] = carry(p.id, a, p);
  }
  return out;
}

// ───────────────────────── the floor as a grid: free cells, the way from the door ─────────────────────────

const CELL = 0.1;
const NX = Math.round(W / CELL);
const NZ = Math.round(D / CELL);

/** Free floor for a body (a mask over the grid): in the room, clear of every thing but a rug. */
function freeMask(pieces: readonly Piece[]): Uint8Array {
  const m = new Uint8Array(NX * NZ);
  const solid = pieces.filter((p) => p.kind === 'floor' && !p.under);
  for (let j = 0; j < NZ; j++) {
    const z = Z0 + (j + 0.5) * CELL;
    for (let i = 0; i < NX; i++) {
      const x = X0 + (i + 0.5) * CELL;
      if (x < X0 + BODY || x > X1 - BODY || z < Z0 + BODY || z > Z1 - BODY) continue;
      m[j * NX + i] = solid.some((p) => inside(x, z, p, BODY - 0.02)) ? 0 : 1;
    }
  }
  return m;
}

const cellOf = (x: number, z: number): number => {
  const i = Math.max(0, Math.min(NX - 1, Math.floor((x - X0) / CELL)));
  const j = Math.max(0, Math.min(NZ - 1, Math.floor((z - Z0) / CELL)));
  return j * NX + i;
};

/** Every free cell the door reaches (a flood over free cells, eight ways). */
function reached(free: Uint8Array): Uint8Array {
  const seen = new Uint8Array(NX * NZ);
  let start = cellOf(ENTRY.x, ENTRY.z);
  if (!free[start]) {
    // (the door's own spot under something: no way in at all)
    return seen;
  }
  const q = [start];
  seen[start] = 1;
  while (q.length) {
    start = q.pop()!;
    const i = start % NX;
    const j = (start - i) / NX;
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        const a = i + di;
        const b = j + dj;
        if (a < 0 || b < 0 || a >= NX || b >= NZ) continue;
        const c = b * NX + a;
        if (seen[c] || !free[c]) continue;
        // (no squeezing diagonally between two corners)
        if (di && dj && (!free[j * NX + a] || !free[b * NX + i])) continue;
        seen[c] = 1;
        q.push(c);
      }
  }
  return seen;
}

/** The nearest cell the door reaches to a point (within `within`), or null. */
function nearestReached(seen: Uint8Array, x: number, z: number, within: number): { x: number; z: number } | null {
  let best: { x: number; z: number } | null = null;
  let bd = within;
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      if (!seen[j * NX + i]) continue;
      const cx = X0 + (i + 0.5) * CELL;
      const cz = Z0 + (j + 0.5) * CELL;
      const d = Math.hypot(cx - x, cz - z);
      if (d < bd) {
        bd = d;
        best = { x: cx, z: cz };
      }
    }
  return best;
}

/** A thing is reached when its mark is (a standing mark on free floor the door reaches; a seat from beside it). */
function markReached(seen: Uint8Array, a: RoomAnchor): boolean {
  if (a.pose === 'sit') return !!nearestReached(seen, a.x, a.z, 0.75);
  return !!seen[cellOf(a.x, a.z)];
}

// ───────────────────────── the whole room ─────────────────────────

export interface HomeArrangement {
  /** What stands in the room, where. */
  pieces: Piece[];
  /** What was put away (owned, not in the room). */
  away: string[];
  /** The marks by the things used, carried with them. */
  uses: Record<string, RoomAnchor>;
  /** Everybody's spot: on free floor the door reaches. */
  people: { player: { x: number; z: number }; spouse: { x: number; z: number }; guest: { x: number; z: number }; kids: RoomAnchor[] };
}

/** Which things the room has now: the things bought that stand on the floor or hang, the children's beds, the photo. */
export function presentIds(owned: ReadonlySet<string>, married: boolean, kids: number): string[] {
  const ids = Object.keys(HOME_PLACES).filter((id) => owned.has(id));
  if (owned.has('home-picture')) ids.push('home-picture');
  ids.push(...KID_BED_IDS.slice(0, Math.max(0, Math.min(MAX_KIDS, Math.floor(kids)))));
  if (married) ids.push(WEDDING_PHOTO);
  return ids;
}

/** Whether a whole room is good: every piece fits and the door reaches every thing used. */
export function roomOk(pieces: readonly Piece[]): Why | null {
  for (const p of pieces) {
    const why = fitsAmong(p, pieces);
    if (why) return why;
  }
  const seen = reached(freeMask(pieces));
  for (const a of Object.values(marksOf(pieces))) if (!markReached(seen, a)) return 'way';
  // the open floor in the middle of the room, where the learner stands, must be reached too
  if (!nearestReached(seen, HOME_PEOPLE.player.x, HOME_PEOPLE.player.z, 1.4)) return 'way';
  return null;
}

/** A free place for a piece near where it wants to be (half steps outwards, any turn), or null. */
export function nearestFit(p: Piece, others: readonly Piece[]): Piece | null {
  const turns = p.kind === 'wall' ? [0] : [p.r, (p.r + 1) % 4, (p.r + 2) % 4, (p.r + 3) % 4];
  for (let ring = 0; ring <= 24; ring++) {
    for (let a = -ring; a <= ring; a++)
      for (let b = -ring; b <= ring; b++) {
        if (Math.max(Math.abs(a), Math.abs(b)) !== ring) continue;
        if (p.kind === 'wall' && b !== 0) continue;
        for (const r of turns) {
          const q = placed(p.id, p.x + a * ARRANGE_STEP, p.z + b * ARRANGE_STEP, r);
          if (!q) continue;
          if (fitsAmong(q, others)) continue;
          if (roomOk([...others, q])) continue;
          return q;
        }
      }
  }
  return null;
}

/**
 * The room arranged: the places kept where they still fit (in the order they were kept), then every thing without a
 * kept place at its first place if free, else the nearest free one, else put away. The marks and the people follow.
 */
export function arrange(owned: ReadonlySet<string>, married: boolean, kids: number, look: TownHome | null): HomeArrangement {
  const ids = presentIds(owned, married, kids);
  const kept = look?.place ?? {};
  const pieces: Piece[] = [];
  const away: string[] = [];
  const later: string[] = [];
  for (const id of ids) {
    const k = kept[id];
    if (k?.away) {
      away.push(id);
      continue;
    }
    if (!k) {
      later.push(id);
      continue;
    }
    const p = placed(id, k.x, k.z, k.r);
    if (p && !fitsAmong(p, pieces) && !roomOk([...pieces, p])) pieces.push(p);
    else later.push(id);
  }
  for (const id of later) {
    const d = defaultPiece(id);
    if (!d) continue;
    if (!fitsAmong(d, pieces) && !roomOk([...pieces, d])) {
      pieces.push(d);
      continue;
    }
    const near = nearestFit(d, pieces);
    if (near) pieces.push(near);
    else away.push(id);
  }
  return { pieces, away, uses: marksOf(pieces), people: peopleSpots(pieces) };
}

/** The people's spots: their first ones, or the nearest free floor the door reaches; the children before their beds. */
export function peopleSpots(pieces: readonly Piece[]): HomeArrangement['people'] {
  const seen = reached(freeMask(pieces));
  const solid = pieces.filter((p) => p.kind === 'floor' && !p.under);
  const clear = (pt: { x: number; z: number }) => seen[cellOf(pt.x, pt.z)] && !solid.some((p) => inside(pt.x, pt.z, p, 0.12));
  const fix = (pt: { x: number; z: number }) => (clear(pt) ? { x: pt.x, z: pt.z } : (nearestReached(seen, pt.x, pt.z, 9) ?? { x: pt.x, z: pt.z }));
  const player = fix(HOME_PEOPLE.player);
  const spouse = fix(HOME_PEOPLE.spouse);
  const guest = fix(HOME_PEOPLE.guest);
  const kids = KID_BED_IDS.map((id, i) => {
    const bed = pieces.find((p) => p.id === id);
    const a = HOME_PEOPLE.kids[i];
    const at = bed ? carry(id, a, bed) : a;
    const f = fix(at);
    return { ...at, x: f.x, z: f.z };
  });
  return { player, spouse, guest, kids };
}

/** The look kept after a piece is moved, turned or put away / back (a new change time). */
export function withPlace(look: TownHome, id: string, place: { x: number; z: number; r: number; away?: boolean }, now: number): TownHome {
  return { ...look, changedAt: Math.max(now, look.changedAt + 1), place: { ...look.place, [id]: { x: place.x, z: place.z, r: place.r, ...(place.away ? { away: true } : {}) } } };
}

/** Back to the house as it was built (the wall and the floor kept: they were chosen, not placed). */
export function withDefaults(look: TownHome, now: number): TownHome {
  return { ...look, changedAt: Math.max(now, look.changedAt + 1), place: {} };
}

/** A grid step in the room's own axes for the arrow keys (x across, z deep). */
export function nudge(p: Piece, dx: number, dz: number): Piece {
  if (p.kind === 'wall') return { ...p, x: p.x + (p.wall === 'left' ? dz : dx) * ARRANGE_STEP };
  return placed(p.id, p.x + dx * ARRANGE_STEP, p.z + dz * ARRANGE_STEP, p.r)!;
}
