// A room's plank or tile floor with its seams drawn by the floor's own material (owner, 2026-12-21: "sàn nhà nó giật
// giật khi di chuyển"). The seams used to be gaps of 8–16 mm between the plank quads over a dark plane: from the room's
// shot such a gap is under a pixel tall, so the GPU drew it as broken dashes that crawled whenever the camera eased (a
// panel opening, a guest walking in), and the dark plane sat at the slab's own top (the two fought for each pixel). Now
// the planks lie edge to edge (each its own shade, as before) and the fragment shader darkens a band round each seam
// line, as wide as the seam or one pixel, whichever is wider, and fainter by the same share: a seam narrower than a
// pixel stays one even, faint line instead of flickering dashes, and far off they fade into the boards' average.

import { Color, MeshStandardMaterial } from 'three';

/**
 * Where a floor's seams run, in the room's own coordinates (x along the back wall, z towards the open side). Rows of
 * `row` across z; in each row a seam every `len` along x, the row's first one `stagger × row` (mod `len`) before x0.
 * Tiles are rows as long as they are wide, not staggered.
 */
export interface SeamGrid {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  row: number;
  len: number;
  stagger: number;
  /** Half the width of the seam between rows (across z) and between the pieces of a row (across x). */
  halfZ: number;
  halfX: number;
}

/** The shift along x of row `row`'s seams (the same sum in the shader). */
export function rowShift(g: SeamGrid, row: number): number {
  return (row * g.stagger) % g.len;
}

/** The pieces of the floor (each drawn edge to edge, its own shade): x and z ranges, row and index along the row. */
export function floorPieces(g: SeamGrid): { xa: number; xb: number; za: number; zb: number; row: number; i: number }[] {
  const out: { xa: number; xb: number; za: number; zb: number; row: number; i: number }[] = [];
  let row = 0;
  for (let z = g.z0; z < g.z1 - 1e-6; z += g.row, row++) {
    const zb = Math.min(g.z1, z + g.row);
    let i = 0;
    for (let x = g.x0 - rowShift(g, row); x < g.x1 - 1e-6; x += g.len, i++) {
      const xa = Math.max(g.x0, x);
      const xb = Math.min(g.x1, x + g.len);
      if (xb - xa > 1e-6) out.push({ xa, xb, za: z, zb, row, i });
    }
  }
  return out;
}

/** How far (x, z) is from the nearest seam across z and across x (what the shader measures; for the tests). */
export function seamDistance(g: SeamGrid, x: number, z: number): { dz: number; dx: number } {
  const rf = (z - g.z0) / g.row;
  const row = Math.floor(rf);
  const fz = (rf - row) * g.row;
  const dz = Math.min(fz, g.row - fz, Math.abs(g.z1 - z));
  const u = x - (g.x0 - rowShift(g, row));
  const fx = u - Math.floor(u / g.len) * g.len;
  const dx = Math.min(fx, g.len - fx, Math.abs(g.x1 - x));
  return { dz, dx };
}

/**
 * How much of a pixel a seam covers: `d` the distance from the seam's line, `h` its half width, `fw` the pixel's
 * footprint (fwidth), `period` the spacing of the seams. Drawn at least a pixel wide and faded by the same share; when
 * seams come closer than about two to a pixel, their average. (The shader's seamLine, for the tests.)
 */
export function seamCover(d: number, h: number, fw: number, period: number): number {
  const f = Math.max(fw, 1e-5);
  const w = Math.max(h, 0.5 * f);
  const a = Math.min(1, Math.max(0, (w - d) / f + 0.5)) * (h / w);
  const avg = (2 * h) / period;
  const t = Math.min(1, Math.max(0, (f - 0.25 * period) / (0.25 * period)));
  const s = t * t * (3 - 2 * t);
  return a + (avg - a) * s;
}

const GLSL_COMMON = `
uniform vec4 uSeamBox;
uniform vec3 uSeamGrid;
uniform vec2 uSeamHalf;
uniform vec3 uSeamColor;
varying vec2 vSeamXZ;
float seamLine(float d, float h, float fw, float period) {
  fw = max(fw, 1e-5);
  float w = max(h, 0.5 * fw);
  float a = clamp((w - d) / fw + 0.5, 0.0, 1.0) * (h / w);
  return mix(a, 2.0 * h / period, smoothstep(0.25 * period, 0.5 * period, fw));
}
`;

const GLSL_SEAMS = `
#include <color_fragment>
{
  float rowW = uSeamGrid.x;
  float len = uSeamGrid.y;
  float rf = (vSeamXZ.y - uSeamBox.y) / rowW;
  float row = floor(rf);
  float fz = (rf - row) * rowW;
  float dz = min(min(fz, rowW - fz), abs(uSeamBox.w - vSeamXZ.y));
  float u = vSeamXZ.x - (uSeamBox.x - mod(row * uSeamGrid.z, len));
  float fx = mod(u, len);
  float dx = min(min(fx, len - fx), abs(uSeamBox.z - vSeamXZ.x));
  float seam = max(seamLine(dz, uSeamHalf.x, fwidth(vSeamXZ.y), rowW), seamLine(dx, uSeamHalf.y, fwidth(vSeamXZ.x), len));
  diffuseColor.rgb = mix(diffuseColor.rgb, uSeamColor, seam);
}
`;

/** The floor's material: the room's standard look (vertex colours, matte) with the seams of `g` in `seam`'s colour. */
export function seamFloorMaterial(g: SeamGrid, seam: Color): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0 });
  const uniforms = {
    uSeamBox: { value: [g.x0, g.z0, g.x1, g.z1] },
    uSeamGrid: { value: [g.row, g.len, g.stagger] },
    uSeamHalf: { value: [g.halfZ, g.halfX] },
    uSeamColor: { value: seam.clone() },
  };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vSeamXZ;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSeamXZ = position.xz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL_COMMON}`).replace('#include <color_fragment>', GLSL_SEAMS);
  };
  mat.customProgramCacheKey = () => 'room-floor-seams1';
  return mat;
}
