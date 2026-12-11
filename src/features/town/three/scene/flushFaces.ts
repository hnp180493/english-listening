// Faces of a merged building that lie in one plane over the same patch (a tier and the ledge under it, a podium and the
// body that starts flush with it, a roof and the tops of the corner pilasters): the depth test cannot choose between
// them, each pixel takes one or the other, and the patch crawls with specks of both as the camera moves (owner
// 2026-12-12: "mép nhà nó vẫn giật", "nhiều chỗ vẫn giật"). `unflush` finds them in the raw triangles and lifts each later
// face off the one under it by a hair along its normal, far below what the eye sees and far above what the depth
// buffer confuses. `flushPatches` lists what is still flush (the tests).

type P2 = [number, number];

interface Tri {
  key: string;
  n: [number, number, number];
  pts: P2[];
}

/** Planes are told apart to a thousandth of a tile (and of a unit normal). */
const KEY_SCALE = 1000;

function triOf(pos: ArrayLike<number>, t: number): Tri | null {
  const a = [pos[t * 9], pos[t * 9 + 1], pos[t * 9 + 2]];
  const b = [pos[t * 9 + 3], pos[t * 9 + 4], pos[t * 9 + 5]];
  const c = [pos[t * 9 + 6], pos[t * 9 + 7], pos[t * 9 + 8]];
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const nx = u[1] * v[2] - u[2] * v[1];
  const ny = u[2] * v[0] - u[0] * v[2];
  const nz = u[0] * v[1] - u[1] * v[0];
  const len = Math.hypot(nx, ny, nz);
  if (len < 1e-9) return null;
  const n: [number, number, number] = [nx / len, ny / len, nz / len];
  const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
  // drop the axis the normal leans on most and keep the triangle in the other two
  const ax = Math.abs(n[0]) >= Math.abs(n[1]) && Math.abs(n[0]) >= Math.abs(n[2]) ? 0 : Math.abs(n[1]) >= Math.abs(n[2]) ? 1 : 2;
  const keep = [0, 1, 2].filter((i) => i !== ax);
  // (+ 0 turns a -0 into 0, so one plane has one key)
  const r = (x: number) => String(Math.round(x * KEY_SCALE) + 0);
  const key = `${n.map(r).join(',')}|${r(d)}`;
  return { key, n, pts: [a, b, c].map((p) => [p[keep[0]], p[keep[1]]] as P2) };
}

function inside(p: P2, tri: readonly P2[]): boolean {
  const s = (a: P2, b: P2) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const area = Math.abs((tri[1][0] - tri[0][0]) * (tri[2][1] - tri[0][1]) - (tri[1][1] - tri[0][1]) * (tri[2][0] - tri[0][0]));
  const e = 1e-6 * area;
  const d1 = s(tri[0], tri[1]);
  const d2 = s(tri[1], tri[2]);
  const d3 = s(tri[2], tri[0]);
  return (d1 > e && d2 > e && d3 > e) || (d1 < -e && d2 < -e && d3 < -e);
}

/** A few points well inside a triangle (its middle and towards each corner). */
function samples(T: readonly P2[]): P2[] {
  const at = (wa: number, wb: number, wc: number): P2 => [
    (T[0][0] * wa + T[1][0] * wb + T[2][0] * wc) / (wa + wb + wc),
    (T[0][1] * wa + T[1][1] * wb + T[2][1] * wc) / (wa + wb + wc),
  ];
  return [at(1, 1, 1), at(4, 1, 1), at(1, 4, 1), at(1, 1, 4)];
}

function overlaps(a: Tri, b: Tri): boolean {
  return samples(a.pts).some((p) => inside(p, b.pts)) || samples(b.pts).some((p) => inside(p, a.pts));
}

/** Each triangle's plane, and the triangles grouped by plane and facing (planes with a single triangle left out). */
function planes(pos: ArrayLike<number>): { tris: (Tri | null)[]; groups: number[][] } {
  const n = Math.floor(pos.length / 9);
  const tris: (Tri | null)[] = [];
  const by = new Map<string, number[]>();
  for (let t = 0; t < n; t++) {
    const tr = triOf(pos, t);
    tris.push(tr);
    if (!tr) continue;
    const list = by.get(tr.key);
    if (list) list.push(t);
    else by.set(tr.key, [t]);
  }
  return { tris, groups: [...by.values()].filter((l) => l.length > 1) };
}

/** Where triangles still lie flush over one another: a line per patch, at most `limit`. */
export function flushPatches(pos: ArrayLike<number>, limit = 5): string[] {
  const { tris, groups } = planes(pos);
  const out: string[] = [];
  for (const list of groups) {
    for (let i = 0; i < list.length && out.length < limit; i++) {
      const a = tris[list[i]] as Tri;
      for (let j = i + 1; j < list.length; j++) {
        if (overlaps(a, tris[list[j]] as Tri)) {
          const t = list[i];
          out.push(`${a.key} near (${[pos[t * 9], pos[t * 9 + 1], pos[t * 9 + 2]].map((x) => x.toFixed(2)).join(', ')})`);
          break;
        }
      }
    }
    if (out.length >= limit) break;
  }
  return out;
}

/** How far a face is lifted off one it lies flush on (tiles: a tile is a couple of metres, so a few millimetres). */
export const UNFLUSH_STEP = 0.004;

/**
 * Lift every face that lies flush over an earlier one off it, along its normal, in place; returns how many faces moved.
 * A face is the triangles of one plane that share edges (the two of a wall's quad move together, so no crack opens
 * between them); a face over a face that was itself lifted goes one step further.
 */
export function unflush(pos: number[] | Float32Array, step = UNFLUSH_STEP): number {
  const { tris, groups } = planes(pos);
  let moved = 0;
  for (const list of groups) {
    // faces: runs of triangles built one after another in this plane that share an edge (two corners): the two of a
    // quad, a loft's strip, a roof's fan
    const same = (t: number, u: number, k: number, m: number) =>
      Math.abs(pos[t * 9 + k * 3] - pos[u * 9 + m * 3]) < 1e-5 && Math.abs(pos[t * 9 + k * 3 + 1] - pos[u * 9 + m * 3 + 1]) < 1e-5 && Math.abs(pos[t * 9 + k * 3 + 2] - pos[u * 9 + m * 3 + 2]) < 1e-5;
    const shareEdge = (t: number, u: number) => {
      let n = 0;
      for (let k = 0; k < 3; k++) for (let m = 0; m < 3; m++) if (same(t, u, k, m)) n++;
      return n >= 2;
    };
    const faces = new Map<number, number[]>();
    let run: number[] = [];
    list.forEach((t, i) => {
      if (i > 0 && t === list[i - 1] + 1 && shareEdge(t, list[i - 1])) run.push(i);
      else {
        run = [i];
        faces.set(i, run);
      }
    });
    if (faces.size < 2) continue;
    // in the order they were built; each one step above the highest earlier face it lies on
    const order = [...faces.values()].sort((a, b) => a[0] - b[0]);
    // each face's box in the plane: two faces whose boxes do not overlap cannot lie on one another (most of a chunk's
    // faces in one plane are walls of different blocks along a street)
    const box = order.map((face) => {
      const bb = [Infinity, Infinity, -Infinity, -Infinity];
      for (const i of face) {
        for (const p of (tris[list[i]] as Tri).pts) {
          bb[0] = Math.min(bb[0], p[0]);
          bb[1] = Math.min(bb[1], p[1]);
          bb[2] = Math.max(bb[2], p[0]);
          bb[3] = Math.max(bb[3], p[1]);
        }
      }
      return bb;
    });
    const level: number[] = [];
    order.forEach((face, k) => {
      let lv = 0;
      const A = box[k];
      for (let e = 0; e < k; e++) {
        if (level[e] + 1 <= lv) continue;
        const B = box[e];
        if (A[0] >= B[2] - 1e-6 || B[0] >= A[2] - 1e-6 || A[1] >= B[3] - 1e-6 || B[1] >= A[3] - 1e-6) continue;
        if (face.some((i) => order[e].some((j) => overlaps(tris[list[i]] as Tri, tris[list[j]] as Tri)))) lv = level[e] + 1;
      }
      level.push(lv);
      if (lv === 0) return;
      for (const i of face) {
        const t = list[i];
        const n = (tris[t] as Tri).n;
        for (let v = 0; v < 3; v++) {
          pos[t * 9 + v * 3] += n[0] * step * lv;
          pos[t * 9 + v * 3 + 1] += n[1] * step * lv;
          pos[t * 9 + v * 3 + 2] += n[2] * step * lv;
        }
      }
      moved++;
    });
  }
  return moved;
}
