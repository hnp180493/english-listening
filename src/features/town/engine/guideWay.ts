// The way to the quest followed as the maps draw it (three/scene/engine3d.ts guideWayNow): found again only twice a
// second, so a rider (several tiles a second) is often past its first points by the time it is drawn. Pure.

export interface Pt {
  x: number;
  y: number;
}

/** How far off a leg of the way the player may be and still count as on it (tiles). */
const ON_WAY = 1.5;

/**
 * The way from `p` on: `way` (its first point where the player stood when it was found), from the leg of it nearest
 * the player when they are on it (within ON_WAY), so the points they have gone past are dropped; off it (a detour),
 * the whole way. The last point always stays.
 */
export function wayFromHere(p: Pt, way: readonly Pt[]): Pt[] {
  let from = 1;
  let best = ON_WAY;
  for (let j = 0; j < way.length - 1; j++) {
    const a = way[j];
    const b = way[j + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    const k = l2 > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)) : 1;
    const d = Math.hypot(p.x - (a.x + dx * k), p.y - (a.y + dy * k));
    // (the earliest leg wins a tie: a way that comes back near itself is not cut short)
    if (d < best - 1e-9) {
      best = d;
      from = Math.max(1, k > 0 ? j + 1 : j);
    }
  }
  return [{ x: p.x, y: p.y }, ...way.slice(from)];
}
