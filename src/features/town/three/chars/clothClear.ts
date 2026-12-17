// Keeping cloth clear of what moves or hangs near it (pure numbers, no three.js: tested): how far a panel of a skirt must
// swing for a leg to stay under it, and how far hair that hangs over the shoulders must come out to lie on a thicker top.

/** A point of a leg seen from the skirt's pivot: how far out it is the way the panel faces, and how far below it. */
export interface LegPoint {
  out: number;
  drop: number;
}

/**
 * The angle (radians, outward) a skirt's panel hung at the pivot must turn so that a leg's points lie inside it:
 * `radiusAt(drop)` is the panel's distance from the pivot's axis at rest, `hem` its length, `clear` the leg's own
 * thickness. `from` (0) when they already do; never more than `most`. A point that has come out below the hem needs
 * nothing.
 */
export function panelTurn(points: readonly LegPoint[], radiusAt: (drop: number) => number, hem: number, clear: number, most = 1.1, from = 0): number {
  const inside = (q: LegPoint, a: number): boolean => {
    // (the leg turned back by the panel's angle, against the panel at rest)
    const c = Math.cos(a);
    const s = Math.sin(a);
    const drop = q.drop * c + q.out * s;
    if (drop > hem || drop < 0) return true;
    return q.out * c - q.drop * s + clear <= radiusAt(drop);
  };
  let turn = from;
  for (const q of points) {
    if (q.drop <= 0 || inside(q, turn)) continue;
    if (!inside(q, most)) {
      turn = most;
      break;
    }
    let lo = turn;
    let hi = most;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      if (inside(q, mid)) hi = mid;
      else lo = mid;
    }
    turn = hi;
  }
  return turn;
}

/**
 * Hair over a top thicker than the one it was made for: how far each point must move to lie `gap` outside the cloth.
 * `hair` and `cloth` are xyz triples (one frame), `normal` the cloth's outward normals. Only points within `reach` of the
 * cloth and at most `deep` inside it move. Returns the offsets (xyz per point), or null when nothing moves.
 */
export function liftOver(hair: ArrayLike<number>, cloth: ArrayLike<number>, normal: ArrayLike<number>, gap: number, reach: number, deep: number): Float32Array | null {
  const cell = reach;
  const key = (x: number, y: number, z: number): string => `${x},${y},${z}`;
  const grid = new Map<string, number[]>();
  for (let i = 0; i + 2 < cloth.length; i += 3) {
    const k = key(Math.floor(cloth[i] / cell), Math.floor(cloth[i + 1] / cell), Math.floor(cloth[i + 2] / cell));
    const at = grid.get(k);
    if (at) at.push(i);
    else grid.set(k, [i]);
  }
  const off = new Float32Array(hair.length);
  let any = false;
  for (let h = 0; h + 2 < hair.length; h += 3) {
    const x = hair[h];
    const y = hair[h + 1];
    const z = hair[h + 2];
    const cx = Math.floor(x / cell);
    const cy = Math.floor(y / cell);
    const cz = Math.floor(z / cell);
    let best = reach * reach;
    let near = -1;
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++)
        for (let c = -1; c <= 1; c++)
          for (const i of grid.get(key(cx + a, cy + b, cz + c)) ?? []) {
            const d = (cloth[i] - x) ** 2 + (cloth[i + 1] - y) ** 2 + (cloth[i + 2] - z) ** 2;
            if (d < best) {
              best = d;
              near = i;
            }
          }
    if (near < 0) continue;
    const over = (x - cloth[near]) * normal[near] + (y - cloth[near + 1]) * normal[near + 1] + (z - cloth[near + 2]) * normal[near + 2];
    if (over >= gap || over < -deep) continue;
    for (let c = 0; c < 3; c++) off[h + c] = normal[near + c] * (gap - over);
    any = true;
  }
  return any ? even(hair, off, reach * 0.7) : null;
}

/**
 * The offsets evened out along the hair: each point takes the largest of its neighbours' within `r`, then their mean, so
 * a strand comes out as one curve (moved point by point it crumpled where only some of its points were under the cloth).
 */
function even(hair: ArrayLike<number>, off: Float32Array, r: number): Float32Array {
  const grid = new Map<string, number[]>();
  const keyOf = (i: number, a = 0, b = 0, c = 0): string => `${Math.floor(hair[i] / r) + a},${Math.floor(hair[i + 1] / r) + b},${Math.floor(hair[i + 2] / r) + c}`;
  for (let i = 0; i + 2 < hair.length; i += 3) {
    const k = keyOf(i);
    const at = grid.get(k);
    if (at) at.push(i);
    else grid.set(k, [i]);
  }
  // (only near what moved)
  const near = new Set<number>();
  for (let i = 0; i + 2 < off.length; i += 3) {
    if (!off[i] && !off[i + 1] && !off[i + 2]) continue;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) for (const j of grid.get(keyOf(i, a, b, c)) ?? []) near.add(j);
  }
  const each = (i: number, see: (j: number) => void): void => {
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++)
        for (let c = -1; c <= 1; c++)
          for (const j of grid.get(keyOf(i, a, b, c)) ?? []) if ((hair[j] - hair[i]) ** 2 + (hair[j + 1] - hair[i + 1]) ** 2 + (hair[j + 2] - hair[i + 2]) ** 2 <= r * r) see(j);
  };
  const most = new Float32Array(off.length);
  for (const i of near) {
    let best = -1;
    each(i, (j) => {
      const l = off[j] ** 2 + off[j + 1] ** 2 + off[j + 2] ** 2;
      if (l <= best) return;
      best = l;
      for (let c = 0; c < 3; c++) most[i + c] = off[j + c];
    });
  }
  const out = new Float32Array(off.length);
  for (const i of near) {
    let n = 0;
    each(i, (j) => {
      n++;
      for (let c = 0; c < 3; c++) out[i + c] += most[j + c];
    });
    for (let c = 0; c < 3; c++) out[i + c] /= n;
  }
  return out;
}
