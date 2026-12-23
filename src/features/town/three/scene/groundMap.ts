// The painted ground of both worlds (owner, 2026-12-23, out of docs/drafts/scenery-research): lanes with rounded edges,
// small paving, grass with brush strokes and the soft shade of what stands on it, drawn by ONE material over plain
// quads (terrain.ts) instead of thousands of slabs and pebbles. Two small textures made in code, nothing downloaded:
//   - the MAP of the whole world, K texels a tile: R = how much of a lane is here (the tiles' occupancy blurred, so its
//     half-way line is a rounded lane, never the tiles' staircase), G = paved squares (Westbay's forecourts), B = the
//     shade at the foot of what stands on the ground, A = the wide shade under the trees;
//   - the DETAIL, tiling every four tiles: R = brush strokes of grass, G = path stones (0 between them), B = each
//     stone's own tone, A = speckle.
// The village's round square is worked out in the shader from its middle and radius: rings of setts, a kerb, a rosette.
//
// What stands is asked of core/town/colliders.ts, the one source of what is there and how big it is: a lot not built
// yet, a corner of the town not grown yet and a thing not bought yet leave no shade behind them. `stand` repaints only
// round what came or went.
//
// Both are painted in `steps`, a few milliseconds each, behind the loading card (world3d.ts backdropSteps): in one go
// they were a stop of about 150 ms on a fast machine.

import { ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType, Vector4, type IUniform, type WebGLProgramParametersWithUniforms } from 'three';
import type { Collider, TownWorld } from '../../../../data/townWorld';
import { boundsOfCollider } from '../../../../core/town/colliders';
import { groundOf, hash2 } from './coords';

/** Texels of the map per tile. */
export const MAP_TEXELS = 8;
const K = MAP_TEXELS;
/** The detail texture: a side in texels, and the tiles it covers. */
const D = 512;
export const DETAIL_TILES = 4;
/** Path stones a side of the detail: about seven to a tile of the map, a third of a grown-up's height each. */
const STONES = 27;

/** How far out from a wall and from a post its shade reaches on the ground, and from a trunk the shade of its crown (tiles). */
const WALL_SOFT = 0.36;
const POST_SOFT = 0.4;
const CROWN_REACH = 1.75;

export interface GroundUniforms {
  map: IUniform<DataTexture | null>;
  detail: IUniform<DataTexture | null>;
  /** x, z, radius of the round square (radius 0: none), w = 1 / the world's size. */
  plaza: IUniform<Vector4>;
}

export function makeGroundUniforms(): GroundUniforms {
  return { map: { value: null }, detail: { value: null }, plaza: { value: new Vector4(0, 0, 0, 1) } };
}

/** Three box blurs of half width r over an n × n field, a pass a step: near enough a gaussian, linear in the number of texels. */
export function* blur(src: Float32Array, n: number, r: number): Generator<void, Float32Array, void> {
  let a: Float32Array = src;
  let b: Float32Array = new Float32Array(n * n);
  let spare: Float32Array | null = null;
  const w = 1 / (2 * r + 1);
  for (let pass = 0; pass < 6; pass++) {
    const along = pass % 2 === 0 ? 1 : n;
    const across = along === 1 ? n : 1;
    const last = (n - 1) * along;
    for (let i = 0; i < n; i++) {
      const at = i * across;
      let s = a[at] * r;
      for (let k = 0; k <= r; k++) s += a[at + k * along];
      for (let k = 0; k < n; k++) {
        b[at + k * along] = s * w;
        s += a[at + Math.min(last, (k + r + 1) * along)] - a[at + Math.max(0, (k - r) * along)];
      }
    }
    // (the caller's own field is never written to)
    const done = a;
    a = b;
    b = done === src ? (spare ??= new Float32Array(n * n)) : done;
    yield;
  }
  return a;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Something under whose crown the grass is darker: where its trunk stands (layout.ts TreeSpot). */
export interface Crown {
  x: number;
  z: number;
  /** How thick the crown is, 0 … 1 (left out: 1). A palm's few fronds shade little; a bush has none of its own. */
  k?: number;
}

export interface GroundMap {
  /** The map of this world, and the detail it is drawn with. */
  texture: DataTexture;
  detail: DataTexture;
  /** Paint both (once): the lanes, the detail, the shade of what stands. Until then the ground is a plain lawn. */
  steps: () => Generator<void, void, void>;
  /** How much of a lane is painted at a point, 0 … 1 (its edge at a half; nothing before `steps` has run). */
  laneAt: (x: number, z: number) => number;
  /** What stands on the ground now, and the trees' crowns: repaints the shade round whatever came or went. True when it changed. */
  stand: (solid: readonly Collider[], crowns: readonly Crown[]) => boolean;
  dispose: () => void;
}

const solidKey = (c: Collider) => (c.kind === 'circle' ? `${c.x},${c.y},${c.r}` : `${c.x0},${c.y0},${c.x1},${c.y1}`);

/** How strong a thing's shade is: a wall's is full, a thin post's or a fence's is slight. */
const weightOf = (c: Collider) => (c.kind === 'circle' ? 0.34 + Math.min(0.3, c.r * 2) : 0.22 + 0.4 * Math.min(1, Math.min(c.x1 - c.x0, c.y1 - c.y0) / 0.8));

/** The shade under one crown, as wide as it reaches: (2 R + 1)² texels, 0 … 1. */
const CROWN_R = Math.round(CROWN_REACH * K);
const CROWN_SPOT = Float32Array.from({ length: (2 * CROWN_R + 1) ** 2 }, (_, k) => {
  const d = Math.hypot((k % (2 * CROWN_R + 1)) - CROWN_R, Math.floor(k / (2 * CROWN_R + 1)) - CROWN_R) / CROWN_R;
  return d >= 1 ? 0 : 0.64 * smooth(1 - d);
});

/** The lanes (R) and the paved squares (G) of a world. */
function* paintLanes(world: TownWorld, round: boolean, data: Uint8Array, n: number): Generator<void, void, void> {
  const S = world.size;
  const asphalt = world.roads === 'asphalt';
  const P = world.plaza;
  const lane = new Float32Array(n * n);
  const hard = (x: number, y: number) => {
    const g = groundOf(world, x, y);
    return g === 'path' || (round && g === 'plaza');
  };
  for (let ty = 0; ty < S; ty++) {
    for (let tx = 0; tx < S; tx++) {
      const g = groundOf(world, tx, ty);
      if (g !== 'path' && g !== 'plaza') continue;
      for (let j = 0; j < K; j++) {
        const row = (ty * K + j) * n + tx * K;
        for (let i = 0; i < K; i++) {
          if (g === 'path') {
            if (!asphalt) lane[row + i] = 1;
          } else if (!round) data[(row + i) * 4 + 1] = 255;
          // (a lane runs on under the round square's kerb, so the two join; the square's own corner tiles are lawn)
          else if (Math.hypot(tx + (i + 0.5) / K - P.x, ty + (j + 0.5) / K - P.y) < P.r + 0.3) lane[row + i] = 1;
        }
      }
    }
  }
  yield;
  if (!asphalt) {
    // two lane tiles that touch at a corner only: a step between them, so the lane does not break there
    for (let y = 1; y < S; y++)
      for (let x = 1; x < S; x++) {
        const [a, b, c, d] = [hard(x - 1, y - 1), hard(x, y - 1), hard(x - 1, y), hard(x, y)];
        if ((a && d && !b && !c) || (b && c && !a && !d)) for (let j = -4; j < 4; j++) for (let i = -4; i < 4; i++) if (Math.hypot(i + 0.5, j + 0.5) < 4.2) lane[(y * K + j) * n + x * K + i] = 1;
      }
    const L = yield* blur(lane, n, 3);
    for (let i = 0; i < n * n; i++) data[i * 4] = L[i] * 255;
    yield;
  }
}

/** `round`: the square is the village's, round, drawn by the shader (else its tiles are paved forecourts: Westbay). */
export function makeGroundMap(world: TownWorld, round: boolean): GroundMap {
  const n = world.size * K;
  const data = new Uint8Array(n * n * 4);
  const texture = textureOf(data, n, false);
  const detail = textureOf(detailData ?? new Uint8Array(D * D * 4), D, true);
  let painted = false;

  let solid = new Map<string, Collider>();
  let crowns = new Map<string, Crown>();
  const softOf = (c: Collider) => (c.kind === 'circle' ? POST_SOFT : WALL_SOFT);
  /** The shade at the foot of one thing, inside the window [i0, j0, i1, j1] only. Where two meet it is darker than either. */
  const layFoot = (win: readonly number[], c: Collider) => {
    const soft = softOf(c);
    const w = weightOf(c);
    const b = boundsOfCollider(c);
    const ib = Math.min(win[2], Math.ceil((b.x1 + soft) * K));
    const jb = Math.min(win[3], Math.ceil((b.y1 + soft) * K));
    for (let j = Math.max(win[1], Math.floor((b.y0 - soft) * K)); j < jb; j++) {
      const z = (j + 0.5) / K;
      const dz = c.kind === 'circle' ? z - c.y : z < c.y0 ? c.y0 - z : z > c.y1 ? z - c.y1 : 0;
      for (let i = Math.max(win[0], Math.floor((b.x0 - soft) * K)); i < ib; i++) {
        const x = (i + 0.5) / K;
        const dx = c.kind === 'circle' ? x - c.x : x < c.x0 ? c.x0 - x : x > c.x1 ? x - c.x1 : 0;
        const d = c.kind === 'circle' ? Math.sqrt(dx * dx + dz * dz) - c.r : dx === 0 ? dz : dz === 0 ? dx : Math.sqrt(dx * dx + dz * dz);
        if (d >= soft) continue;
        const o = (j * n + i) * 4 + 2;
        data[o] = 255 - (255 - data[o]) * (1 - w * (d <= 0 ? 1 : smooth(1 - d / soft)));
      }
    }
  };
  /** The shade under one crown (a ready spot, to the nearest texel). */
  const layCrown = (win: readonly number[], t: Crown) => {
    const k = t.k ?? 1;
    const ci = Math.floor(t.x * K);
    const cj = Math.floor(t.z * K);
    const side = 2 * CROWN_R + 1;
    for (let j = Math.max(win[1], cj - CROWN_R); j < Math.min(win[3], cj + CROWN_R + 1); j++) {
      const row = (j - cj + CROWN_R) * side - ci + CROWN_R;
      for (let i = Math.max(win[0], ci - CROWN_R); i < Math.min(win[2], ci + CROWN_R + 1); i++) {
        const v = CROWN_SPOT[row + i] * k;
        const o = (j * n + i) * 4 + 3;
        if (v > 0) data[o] = 255 - (255 - data[o]) * (1 - v);
      }
    }
  };
  const clearShade = (win: readonly number[]) => {
    for (let j = win[1]; j < win[3]; j++)
      for (let o = (j * n + win[0]) * 4 + 2, e = (j * n + win[2]) * 4; o < e; o += 4) {
        data[o] = 0;
        data[o + 1] = 0;
      }
  };
  return {
    texture,
    detail,
    steps: function* () {
      if (painted) return;
      yield* paintLanes(world, round, data, n);
      if (!detailData) {
        const made = detail.image.data as Uint8Array;
        yield* paintDetail(made);
        detailData = made;
      }
      detail.needsUpdate = true;
      const all = [0, 0, n, n] as const;
      // (over again when what stands changed between two steps)
      for (let laid: unknown = null; laid !== solid; ) {
        if (laid) clearShade(all);
        laid = solid;
        let k = 0;
        for (const c of solid.values()) {
          layFoot(all, c);
          if (++k % 400 === 0) yield;
        }
        for (const t of crowns.values()) {
          layCrown(all, t);
          if (++k % 400 === 0) yield;
        }
      }
      painted = true;
      texture.needsUpdate = true;
    },
    laneAt: (x, z) => {
      const i = Math.floor(x * K);
      const j = Math.floor(z * K);
      return i < 0 || j < 0 || i >= n || j >= n ? 0 : data[(j * n + i) * 4] / 255;
    },
    stand: (list, trees) => {
      const nextSolid = new Map(list.map((c) => [solidKey(c), c] as const));
      const nextCrowns = new Map(trees.map((t) => [`${t.x},${t.z},${t.k ?? 1}`, t] as const));
      // the texels round everything that came or went
      const win = [n, n, 0, 0];
      const cover = (x0: number, z0: number, x1: number, z1: number) => {
        win[0] = Math.min(win[0], Math.max(0, Math.floor(x0 * K)));
        win[1] = Math.min(win[1], Math.max(0, Math.floor(z0 * K)));
        win[2] = Math.max(win[2], Math.min(n, Math.ceil(x1 * K)));
        win[3] = Math.max(win[3], Math.min(n, Math.ceil(z1 * K)));
      };
      const differ = <T,>(a: Map<string, T>, b: Map<string, T>, each: (t: T) => void) => {
        for (const [k, t] of a) if (!b.has(k)) each(t);
        for (const [k, t] of b) if (!a.has(k)) each(t);
      };
      differ(solid, nextSolid, (c) => {
        const b = boundsOfCollider(c);
        const s = softOf(c);
        cover(b.x0 - s, b.y0 - s, b.x1 + s, b.y1 + s);
      });
      const wide = CROWN_REACH + 2 / K;
      differ(crowns, nextCrowns, (t) => cover(t.x - wide, t.z - wide, t.x + wide, t.z + wide));
      solid = nextSolid;
      crowns = nextCrowns;
      // (not painted yet: `steps` lays what stands then)
      if (!painted || win[2] <= win[0] || win[3] <= win[1]) return false;
      clearShade(win);
      for (const c of solid.values()) layFoot(win, c);
      for (const t of crowns.values()) layCrown(win, t);
      texture.needsUpdate = true;
      return true;
    },
    dispose: () => {
      texture.dispose();
      detail.dispose();
    },
  };
}

function textureOf(data: Uint8Array, n: number, repeat: boolean): DataTexture {
  const t = new DataTexture(data, n, n, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = repeat ? RepeatWrapping : ClampToEdgeWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = repeat ? 4 : 1;
  t.needsUpdate = true;
  return t;
}

// ── the detail: the same for both worlds and every visit, so its texels are made once a page ──

/** Brush strokes: short curved blades, each a little lighter towards its tip, laid over each other. */
function* strokes(): Generator<void, Float32Array, void> {
  const out = new Float32Array(D * D).fill(0.42);
  const M = D - 1;
  for (let k = 0; k < 5200; k++) {
    if (k % 1300 === 1299) yield;
    const r = (s: number) => hash2(k, s, 901);
    let x = r(1) * D;
    let y = r(2) * D;
    const len = 7 + r(4) * 12;
    const wide = 1 + r(5) * 1.5;
    const tone = 0.2 + r(6) * 0.62;
    const bend = (r(7) - 0.5) * 0.09;
    let a = -Math.PI / 4 + (r(3) - 0.5) * 1.7;
    for (let s = 0; s < len; s++) {
      const t = s / len;
      const w = wide * (1 - t * 0.85);
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const e = Math.ceil(w);
      const v = tone + t * 0.2;
      for (let o = -e; o <= e; o++) {
        const cover = Math.max(0, Math.min(1, w - Math.abs(o) + 0.5)) * 0.8;
        const i = (Math.round(y + cos * o) & M) * D + (Math.round(x - sin * o) & M);
        out[i] += (v - out[i]) * cover;
      }
      x += cos;
      y += sin;
      a += bend;
    }
  }
  return out;
}

let detailData: Uint8Array | null = null;

function* paintDetail(data: Uint8Array): Generator<void, void, void> {
  const grass = yield* strokes();
  // stones: rounded cells of a jittered grid (the nearest and second nearest middle), wrapping round the tile
  const cell = D / STONES;
  const N = STONES + 2;
  const px = new Float32Array(N * N);
  const py = new Float32Array(N * N);
  const tone = new Float32Array(N * N);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const a = (i - 1 + STONES) % STONES;
      const b = (j - 1 + STONES) % STONES;
      px[j * N + i] = (i - 0.5 + (hash2(a, b, 911) - 0.5) * 0.62) * cell;
      py[j * N + i] = (j - 0.5 + (hash2(a, b, 912) - 0.5) * 0.62) * cell;
      tone[j * N + i] = hash2(a, b, 913);
    }
  for (let y = 0; y < D; y++) {
    if (y % 64 === 63) yield;
    const cj = Math.floor(y / cell) + 1;
    for (let x = 0; x < D; x++) {
      const ci = Math.floor(x / cell) + 1;
      let d1 = 1e9;
      let d2 = 1e9;
      let h1 = 0;
      for (let j = cj - 1; j <= cj + 1; j++)
        for (let i = ci - 1; i <= ci + 1; i++) {
          const c = j * N + i;
          const dx = x + 0.5 - px[c];
          const dy = y + 0.5 - py[c];
          const d = Math.sqrt(dx * dx + dy * dy) * (0.9 + tone[c] * 0.2);
          if (d < d1) {
            d2 = d1;
            d1 = d;
            h1 = tone[c];
          } else if (d < d2) d2 = d;
        }
      const edge = (d2 - d1) / cell;
      // 0 in the joints, rising over the stone's rounded edge, a shade more to its middle
      const up = Math.max(0, Math.min(1, (edge - 0.1) / 0.16));
      const i = (y * D + x) * 4;
      data[i] = Math.max(0, Math.min(1, grass[y * D + x])) * 255;
      data[i + 1] = smooth(up) * (0.86 + 0.14 * Math.min(1, edge * 1.4)) * 255;
      data[i + 2] = h1 * 255;
      data[i + 3] = hash2(x, y, 921) * 255;
    }
  }
}

/** What the grass under trees and the ground at the foot of things are multiplied by, at their darkest. */
const TREE_SHADE = 'vec3(0.72, 0.84, 0.74)';
const FOOT_SHADE = 'vec3(0.55, 0.6, 0.64)';

const COMMON = /* glsl */ `
uniform sampler2D uGMap;
uniform sampler2D uGDetail;
uniform vec4 uGPlaza;
float gHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
// a paver: how far inside its edges (0 in the joint), filtered over the pixel, fading to its mean when it is tiny
float gJoint(vec2 inside, float px) {
  float e = min(inside.x, inside.y);
  return mix(smoothstep(0.006 - px * 0.5, 0.022 + px * 0.5, e), 0.86, smoothstep(0.03, 0.09, px));
}`;

const PAINT = /* glsl */ `
{
  vec2 gP = vWxW.xz;
  vec4 gM = texture2D(uGMap, gP * uGPlaza.w);
  // (past the edge of the map: the land goes on, with nothing of the map's last texels drawn out over it)
  vec2 gOut = step(vec2(0.0), gP) * step(gP * uGPlaza.w, vec2(1.0));
  gM *= gOut.x * gOut.y;
  vec4 gT = texture2D(uGDetail, gP * ${(1 / DETAIL_TILES).toFixed(4)});
  float gBig = texture2D(uGDetail, gP.yx * 0.043 + 0.31).r;
  float gPx = max(length(dFdx(gP)), length(dFdy(gP)));
  float gGreen = smoothstep(0.02, 0.1, diffuseColor.g - max(diffuseColor.r, diffuseColor.b));
  float gSandy = 1.0 - gGreen;
  // GRASS: brush strokes near, broad soft patches far; darker and cooler under trees
  vec3 gCol = diffuseColor.rgb;
  gCol *= 1.0 + gGreen * ((gT.r - 0.5) * 0.5 + (gBig - 0.5) * 0.34);
  gCol = mix(gCol, gCol * vec3(1.14, 1.02, 0.72), gGreen * smoothstep(0.5, 0.66, gBig) * 0.6);
  gCol = mix(gCol, gCol * ${TREE_SHADE}, gGreen * gM.a);
  gCol *= 1.0 + gSandy * (gT.a - 0.5) * 0.1;
  // LANES: the map's half-way line, nibbled by the strokes; packed earth, stones laid thicker towards the middle
  float gW = gM.r + (gT.r - 0.5) * 0.17 + (gBig - 0.5) * 0.12;
  float gLane = smoothstep(0.47, 0.51, gW);
  float gRim = smoothstep(0.24, 0.47, gW) * (1.0 - gLane);
  gCol = mix(gCol, gCol * vec3(0.8, 0.82, 0.66), gRim * gGreen);
  if (gLane > 0.0) {
    vec3 gEarth = vec3(0.6, 0.43, 0.27) * (0.9 + 0.2 * gT.a) * (0.86 + 0.28 * gBig);
    float gHas = smoothstep(0.0, 0.06, gM.r - 0.56 - gT.b * 0.09);
    vec3 gStone = mix(vec3(0.66, 0.53, 0.38), vec3(0.82, 0.71, 0.54), gT.b);
    gStone = mix(gStone, vec3(0.64, 0.57, 0.52), step(0.88, gT.b));
    vec3 gL = mix(gEarth * (1.0 - 0.3 * gHas * (1.0 - gT.g)), gStone * (0.74 + 0.26 * gT.g), gHas * smoothstep(0.25, 0.6, gT.g));
    // the grass's shade on the earth at the lane's edge
    gL *= 0.8 + 0.2 * smoothstep(0.5, 0.62, gW);
    gCol = mix(gCol, gL, gLane);
  }
  // FORECOURTS: brick-bond pavers, half a tile by a quarter
  if (gM.g > 0.02) {
    vec2 gQ = gP / vec2(0.5, 0.25);
    gQ.x += 0.5 * mod(floor(gQ.y), 2.0);
    vec2 gI = floor(gQ);
    vec2 gF = fract(gQ);
    float gJ = gJoint(vec2(min(gF.x, 1.0 - gF.x) * 0.5, min(gF.y, 1.0 - gF.y) * 0.25), gPx);
    float gH = mix(gHash(gI), 0.5, smoothstep(0.05, 0.14, gPx));
    vec3 gPv = mix(vec3(0.6, 0.47, 0.36), vec3(0.8, 0.68, 0.53), gH) * (0.72 + 0.28 * gJ) * (0.93 + 0.14 * gT.a) * (0.88 + 0.24 * gBig);
    gCol = mix(gCol, gPv, smoothstep(0.35, 0.65, gM.g));
  }
  // THE ROUND SQUARE: rings of setts round its middle, two darker rings, a rosette under the fountain, a kerb
  float gR = length(gP - uGPlaza.xy);
  float gEdge = uGPlaza.z + 0.24;
  if (uGPlaza.z > 0.0 && gR < gEdge + 0.3) {
    const float RW = 0.3;
    float gRing = floor(gR / RW);
    float gRf = fract(gR / RW);
    float gN = max(6.0, floor(6.2831853 * (gRing + 0.5) * RW / 0.42 + 0.5));
    float gA = (atan(gP.y - uGPlaza.y, gP.x - uGPlaza.x) / 6.2831853 + 0.5) * gN + 0.5 * mod(gRing, 2.0);
    float gAi = mod(floor(gA), gN);
    float gAf = fract(gA);
    float gArc = 6.2831853 * gR / gN;
    float gJ = gJoint(vec2(min(gAf, 1.0 - gAf) * gArc, min(gRf, 1.0 - gRf) * RW), gPx);
    float gH = mix(gHash(vec2(gRing, gAi)), 0.5, smoothstep(0.05, 0.14, gPx));
    vec3 gS = mix(vec3(0.74, 0.58, 0.41), vec3(0.9, 0.78, 0.6), gH);
    float gBand = step(0.5, float(gRing == 5.0 || gRing == 12.0));
    gS = mix(gS, mix(vec3(0.56, 0.3, 0.2), vec3(0.68, 0.4, 0.27), gH), gBand);
    // petals round the fountain
    float gPetal = smoothstep(0.0, 0.05 + gPx, 0.95 + 0.5 * abs(cos(atan(gP.y - uGPlaza.y, gP.x - uGPlaza.x) * 4.0)) - gR);
    gS = mix(gS, mix(vec3(0.62, 0.36, 0.25), vec3(0.74, 0.47, 0.32), gH), gPetal);
    gS *= (0.72 + 0.28 * gJ) * (0.94 + 0.12 * gT.a) * (0.88 + 0.24 * gBig);
    // the kerb: long pale stones, a thin shade outside it where the grass meets it
    float gK = smoothstep(uGPlaza.z - 0.02 - gPx, uGPlaza.z - 0.02 + gPx, gR);
    float gKn = 6.2831853 * uGPlaza.z / 0.62;
    float gKa = fract((atan(gP.y - uGPlaza.y, gP.x - uGPlaza.x) / 6.2831853 + 0.5) * floor(gKn));
    vec3 gKerb = vec3(0.74, 0.68, 0.6) * (0.78 + 0.22 * smoothstep(0.0, 0.03 + gPx * 1.6, min(gKa, 1.0 - gKa)));
    gS = mix(gS * (1.0 - 0.18 * smoothstep(uGPlaza.z - 0.2, uGPlaza.z, gR)), gKerb, gK);
    float gIn = 1.0 - smoothstep(gEdge - gPx, gEdge + gPx, gR + (gT.r - 0.5) * 0.06 * gK);
    gCol *= 1.0 - 0.25 * (1.0 - smoothstep(gEdge, gEdge + 0.3, gR));
    gCol = mix(gCol, gS, gIn);
  }
  // CONTACT: the ground darkens, a little cool, where a trunk or a wall stands on it
  gCol *= mix(vec3(1.0), ${FOOT_SHADE}, gM.b);
  diffuseColor.rgb = gCol;
}`;

/** Blades and flowers (instanced, foliage.ts) take the shade of the ground at their root: no bright clump in a dark corner. */
export function addGrassShade(shader: WebGLProgramParametersWithUniforms, g: GroundUniforms): void {
  shader.uniforms.uGMap = g.map;
  shader.uniforms.uGPlaza = g.plaza;
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D uGMap;\nuniform vec4 uGPlaza;').replace(
    '#include <color_vertex>',
    `#include <color_vertex>
    #ifdef USE_INSTANCING
      {
        vec4 gM = texture2D(uGMap, vec2(instanceMatrix[3][0], instanceMatrix[3][2]) * uGPlaza.w);
        vColor.rgb *= mix(vec3(1.0), ${TREE_SHADE}, gM.a) * mix(vec3(1.0), ${FOOT_SHADE}, gM.b * 0.8);
      }
    #endif`,
  );
}

/** Paint the ground (after addWeather, which brings vWxW). */
export function addGround(shader: WebGLProgramParametersWithUniforms, g: GroundUniforms): void {
  shader.uniforms.uGMap = g.map;
  shader.uniforms.uGDetail = g.detail;
  shader.uniforms.uGPlaza = g.plaza;
  shader.fragmentShader = shader.fragmentShader.replace('varying vec3 vWxW;', 'varying vec3 vWxW;\n' + COMMON).replace('#include <color_fragment>', '#include <color_fragment>\n' + PAINT);
}
