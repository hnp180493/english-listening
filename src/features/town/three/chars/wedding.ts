// What the two wear at their wedding (docs/town.md §15 "What the two wear"; owner, 2026-11-29: "cưới thì cô dâu phải
// mặc đầm cô dâu, chú rể mặc vét"): the bride a long white gown and a veil, the groom a dark suit with a white shirt
// front, a bow tie and a flower on the lapel. Worn from the vows to the scene's end, then the everyday clothes again
// (scene/engine3d.ts dressForWedding). Here: who is which, and the simpler version for the code-built body (the
// classic look, and anybody whose avatar is not on); the avatar's own is chars/vrmGarments.ts dressWedding.

import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute } from 'three';
import type { CharacterLook } from '../contracts';
import { LEG, LEG_GROW } from './anim';
import { lathe, smoothProfile, sphere, torus } from './build';

/** Who stands where at a wedding: the one in the gown and the one in the suit. */
export type WeddingRole = 'bride' | 'groom';

/** Soft vertical folds round a skirt: a sum of a few waves (whole numbers of them round, so it closes), in -1…1. */
export function folds(theta: number, seed: number): number {
  return 0.62 * Math.sin(8 * theta + seed) + 0.26 * Math.sin(13 * theta + seed * 2.3 + 1) + 0.12 * Math.sin(21 * theta + seed * 3.7 + 2);
}

/** Whether a look is a woman's (the learner's character: data of romance/CharacterPanel, chars/looks profileLook). */
function aWoman(look: Pick<CharacterLook, 'extras'>): boolean {
  return (look.extras ?? []).some((e) => e === 'lashes' || e === 'dungarees' || e === 'skirt');
}

/**
 * Who wears what at the learner's wedding: a woman is the bride and the one she marries the groom; a man the groom and
 * the one he marries the bride (a man courts the women of the town and of Westbay, a woman the men: core/town/romance).
 */
export function weddingRoles(playerLook: Pick<CharacterLook, 'extras'>): { player: WeddingRole; partner: WeddingRole } {
  return aWoman(playerLook) ? { player: 'bride', partner: 'groom' } : { player: 'groom', partner: 'bride' };
}

/** The colours of the code-built body's slots for a role (top and trousers / skirt). */
export const CLASSIC_COLOURS: Readonly<Record<WeddingRole, { top: string; bottom: string }>> = {
  bride: { top: '#f7f4ee', bottom: '#f7f4ee' },
  groom: { top: '#2b3142', bottom: '#262a33' },
};

/** A piece for the code-built body: its bone ('hips' | 'spine' | 'head') and its geometry there (design units). */
export interface ClassicPiece {
  bone: 'hips' | 'spine' | 'head';
  geometry: BufferGeometry;
}

function paint(g: BufferGeometry, hex: string): BufferGeometry {
  const geo = g.index ? g.toNonIndexed() : g;
  if (geo !== g) g.dispose();
  const c = new Color(hex);
  const n = geo.getAttribute('position').count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
  geo.setAttribute('color', new BufferAttribute(col, 3));
  return geo;
}

/**
 * A lathe seen from both sides (the shared material draws one side): outside, then a darker inside. `fold`: folds
 * that deepen down from its top (a fraction of the radius), so a skirt is cloth and not a lampshade.
 */
function twoSided(profile: ReadonlyArray<readonly [number, number]>, hex: string, phiStart = 0, phiLength = Math.PI * 2, zScale = 1, fold = 0): BufferGeometry[] {
  const seg = fold ? 64 : 28;
  const shaped = (g: BufferGeometry): BufferGeometry => {
    if (!fold) return g;
    const p = g.getAttribute('position');
    const ys = profile.map(([, y]) => y);
    const top = Math.max(...ys);
    const low = Math.min(...ys);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const t = (top - p.getY(i)) / Math.max(1e-6, top - low);
      const k = 1 + fold * Math.pow(Math.max(0, t), 1.2) * folds(Math.atan2(x, z), 1.3);
      p.setXYZ(i, x * k, p.getY(i), z * k);
    }
    g.computeVertexNormals();
    return g;
  };
  const out = paint(shaped(lathe(profile, seg, phiStart, phiLength)), hex);
  const inner = paint(
    shaped(
      lathe(
        [...profile].reverse().map(([r, y]) => [r * 0.97, y] as [number, number]),
        seg,
        phiStart,
        phiLength,
      ),
    ),
    '#' + new Color(hex).multiplyScalar(0.78).getHexString(),
  );
  for (const g of [out, inner]) g.scale(1, 1, zScale);
  return [out, inner];
}

/** The torso's radius at a height of the upper body's model (chars/body.ts: its profile, before LEG_GROW). */
function torsoR(y: number): number {
  const pts: [number, number][] = [
    [0.142, 0.3],
    [0.136, 0.36],
    [0.123, 0.42],
    [0.104, 0.468],
    [0.072, 0.505],
    [0.035, 0.526],
  ];
  if (y <= pts[0][1]) return pts[0][0];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [r0, y0] = pts[i];
    const [r1, y1] = pts[i + 1];
    if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return pts[pts.length - 1][0];
}

/** The torso's front at height `y` (upper body's model) and `x` across: the torso is 0.84 as deep as it is wide. */
function torsoFront(y: number, x = 0): number {
  const r = torsoR(y);
  return 0.84 * Math.sqrt(Math.max(0, r * r - x * x));
}

/**
 * The pieces of the code-built body for a role, in each bone's own frame (design units; the upper body's model is
 * raised by LEG_GROW on the body and every bone stands at its rest position: chars/body.ts BONE_REST).
 */
export function classicWeddingPieces(role: WeddingRole): ClassicPiece[] {
  const hipsY = LEG.hipY;
  const spineY = 0.27 + LEG_GROW;
  /** A height of the upper body's model → the spine's frame. */
  const sp = (y: number): number => y + LEG_GROW - spineY;
  const out: ClassicPiece[] = [];
  if (role === 'bride') {
    // the gown's skirt from the waist to the ground, a bell wide enough that a stride stays inside it
    // (a ball gown: out fast over the hips, then nearly straight down, in soft folds)
    const gown = smoothProfile(
      [
        [0.262, 0.012],
        [0.255, 0.05],
        [0.238, 0.12],
        [0.21, 0.2],
        [0.172, 0.27],
        [0.143, 0.32],
        [0.131, 0.348],
      ],
      3,
    ).map(([r, y]) => [r, y - hipsY] as [number, number]);
    for (const g of twoSided(gown, '#f7f4ee', 0, Math.PI * 2, 0.9, 0.09)) out.push({ bone: 'hips', geometry: g });
    // the veil from the crown down the back, over the hair, round the back half of the head and shoulders
    const veil = smoothProfile(
      [
        [0.31, -0.24],
        [0.3, -0.1],
        [0.29, 0.06],
        [0.275, 0.2],
        [0.25, 0.32],
        [0.19, 0.42],
        [0.09, 0.475],
      ],
      3,
    );
    // (the back of the head and a little round its sides, never so far forward that it hides the face side on)
    for (const g of twoSided(veil, '#fbfaf6', Math.PI / 2 + 0.5, Math.PI - 1)) out.push({ bone: 'head', geometry: g });
    // the band over the crown that holds it
    const band = paint(torus(0.175, 0.012), '#e9dcc0');
    band.rotateX(Math.PI / 2 + 0.25);
    band.translate(0, 0.4, -0.02);
    out.push({ bone: 'head', geometry: band });
  } else {
    // the white shirt in the jacket's V, the bow tie at the collar, the flower on the left lapel (+x, facing +z)
    const rows = [0.5, 0.47, 0.44, 0.41].map((y, i, a) => ({ y: sp(y), z: torsoFront(y) + 0.006, w: 0.042 * (1 - i / (a.length - 1)) }));
    const pos: number[] = [];
    for (let i = 0; i + 1 < rows.length; i++) {
      const a = rows[i];
      const c = rows[i + 1];
      pos.push(-a.w, a.y, a.z, -c.w, c.y, c.z, a.w, a.y, a.z, a.w, a.y, a.z, -c.w, c.y, c.z, c.w, c.y, c.z);
    }
    const shirt = new BufferGeometry();
    shirt.setAttribute('position', new Float32BufferAttribute(pos, 3));
    shirt.computeVertexNormals();
    out.push({ bone: 'spine', geometry: paint(shirt, '#f4f4f1') });
    // the lapels along both edges of the V, a satin a shade lighter than the jacket
    for (const k of [-1, 1]) {
      const lp: number[] = [];
      for (let i = 0; i + 1 < rows.length; i++) {
        const a = rows[i];
        const c = rows[i + 1];
        const wa = 0.026 * (1 - i / (rows.length - 1)) + 0.008;
        const wc = 0.026 * (1 - (i + 1) / (rows.length - 1)) + 0.004;
        const za = a.z + 0.003;
        const zc = c.z + 0.003;
        lp.push(k * a.w, a.y, za, k * c.w, c.y, zc, k * (a.w + wa), a.y, za, k * (a.w + wa), a.y, za, k * c.w, c.y, zc, k * (c.w + wc), c.y, zc);
      }
      // (both windings: the shared material draws one side, and the two lapels mirror each other)
      const n = lp.length / 9;
      for (let t = 0; t < n; t++) lp.push(...lp.slice(t * 9, t * 9 + 3), ...lp.slice(t * 9 + 6, t * 9 + 9), ...lp.slice(t * 9 + 3, t * 9 + 6));
      const lapel = new BufferGeometry();
      lapel.setAttribute('position', new Float32BufferAttribute(lp, 3));
      lapel.computeVertexNormals();
      out.push({ bone: 'spine', geometry: paint(lapel, '#3b4256') });
    }
    const bowY = sp(0.502);
    const bowZ = torsoFront(0.502) + 0.016;
    for (const k of [-1, 1]) {
      const wing = new CylinderGeometry(0.0001, 0.015, 0.032, 4);
      wing.rotateZ(k * (Math.PI / 2));
      wing.scale(1, 1, 0.5);
      wing.translate(k * 0.017, bowY, bowZ);
      out.push({ bone: 'spine', geometry: paint(wing, '#16171c') });
    }
    const knot = paint(sphere(0.008), '#16171c');
    knot.translate(0, bowY, bowZ + 0.003);
    out.push({ bone: 'spine', geometry: knot });
    const fx = 0.066;
    const fy = 0.44;
    const fz = torsoFront(fy, fx) + 0.009;
    for (const [dx, dy] of [
      [0, 0],
      [0.01, 0.005],
      [-0.006, 0.009],
    ] as const) {
      const petal = paint(sphere(0.0105), '#f6f1e8');
      petal.scale(1, 1, 0.7);
      petal.translate(fx + dx, sp(fy) + dy, fz);
      out.push({ bone: 'spine', geometry: petal });
    }
    const leaf = paint(sphere(0.009), '#4f7a4a');
    leaf.scale(1, 1, 0.4);
    leaf.translate(fx - 0.007, sp(fy) - 0.012, fz - 0.003);
    out.push({ bone: 'spine', geometry: leaf });
  }
  return out;
}
