// What a worn car looks like (core/town/carWear.ts the rules; owner, 2026-12-18: "gta cũng phải móp xe"): a crumpled
// bonnet and a dented flank at mid wear, a hanging bumper lower, white smoke from the bonnet when it is bad and black
// near the end. A few flat panels and puffs added as CHILDREN of the car's mesh (so they turn and scale with it); no
// flame, no spark, nothing that reads as an explosion. Cars only (car, sportscar). Shared geometry, a few materials per
// car that has any wear; `dispose()` frees those.

import { BoxGeometry, Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { keepForStages } from '../chars/materials';
import type { VehicleKind } from '../../../../data/townWorld';
import { BLACK_SMOKE_BELOW, SCRATCH_MAX, DENT_BELOW, WHITE_SMOKE_BELOW, smokeOf } from '../../../../core/town/carWear';

const PUFFS = 8;
const WHITE = '#d9dce2';
const BLACK = '#1a1b1f';
/**
 * Where the bonnet is, in the model's own units (facing +x, origin on the ground under the middle): its middle x, the
 * height of its top, its width. A car has one per silhouette (vehicles3d.ts CAR_STYLES, in the same order); the numbers
 * are read off the models' nose, shell top and width.
 */
interface Bonnet {
  x: number;
  y: number;
  w: number;
}
const CAR_BONNETS: readonly Bonnet[] = [
  { x: 0.42, y: 0.4, w: 0.6 }, // convertible
  { x: 0.46, y: 0.42, w: 0.62 }, // sedan
  { x: 0.42, y: 0.54, w: 0.7 }, // SUV
  { x: 0.5, y: 0.52, w: 0.72 }, // van
  { x: 0.3, y: 0.4, w: 0.58 }, // hatchback
  { x: 0.5, y: 0.48, w: 0.66 }, // pickup
  { x: 0.52, y: 0.42, w: 0.62 }, // estate
  { x: 0.44, y: 0.35, w: 0.66 }, // coupé
];
const SPORTSCAR_BONNET: Bonnet = { x: 0.44, y: 0.33, w: 0.62 };
const bonnetOf = (kind: VehicleKind, v: number): Bonnet | null => (kind === 'car' ? CAR_BONNETS[((v % CAR_BONNETS.length) + CAR_BONNETS.length) % CAR_BONNETS.length] : kind === 'sportscar' ? SPORTSCAR_BONNET : null);

const panel = new BoxGeometry(1, 1, 1);
const puff = new SphereGeometry(0.1, 8, 6);

export interface CarWearFx {
  group: Group;
  /** Each frame: the time (s), the car's durability, and whether the world stands still (reduced motion: no drifting). */
  update: (t: number, durability: number, still: boolean, scratches?: number) => void;
  dispose: () => void;
}

/** The wear of a `kind` (`v`: which look, vehicles3d.ts), or null for a vehicle that does not wear. */
export function makeCarWear(kind: VehicleKind, v = 0): CarWearFx | null {
  const at = bonnetOf(kind, v);
  if (!at) return null;
  for (const g of [panel, puff]) keepForStages(g);
  const group = new Group();
  const dark = new MeshBasicMaterial({ color: '#23252b' });
  const scuff = new MeshBasicMaterial({ color: '#8b8e96' });
  const mats: MeshBasicMaterial[] = [dark, scuff];
  const panels: { mesh: Mesh; below: number }[] = [];
  const add = (below: number, mat: MeshBasicMaterial, sx: number, sy: number, sz: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): void => {
    const mesh = new Mesh(panel, mat);
    mesh.scale.set(sx, sy, sz);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.visible = false;
    group.add(mesh);
    panels.push({ mesh, below });
  };
  const w = at.w;
  // the crumpled bonnet: a dark, tilted slab with a lighter scuffed one beside it (a dent)
  add(DENT_BELOW, dark, 0.26, 0.03, w * 0.6, at.x - 0.02, at.y + 0.02, 0.02, 0.08, 0, -0.22);
  add(DENT_BELOW, scuff, 0.14, 0.02, w * 0.3, at.x + 0.12, at.y + 0.035, -0.12, 0, 0.3, 0.05);
  // a dented flank behind the front wheel
  add(55, dark, 0.3, 0.14, 0.02, at.x - 0.3, at.y - 0.12, w * 0.5 + 0.01, 0, 0, 0.04);
  add(55, scuff, 0.18, 0.03, 0.02, at.x - 0.28, at.y - 0.02, w * 0.5 + 0.012, 0, 0, -0.12);
  // lower: the front bumper hanging off at one end, the bonnet lifted a little at the back
  add(WHITE_SMOKE_BELOW, dark, 0.06, 0.06, w * 0.9, at.x + 0.27, at.y - 0.24, 0, 0.0, 0, -0.5);
  add(WHITE_SMOKE_BELOW, dark, 0.18, 0.025, w * 0.5, at.x - 0.16, at.y + 0.06, 0.04, 0.12, 0, 0.3);
  // near the end: the other side's panel hangs too
  add(BLACK_SMOKE_BELOW, dark, 0.3, 0.14, 0.02, at.x - 0.3, at.y - 0.12, -(w * 0.5 + 0.01), 0, 0, -0.04);

  // light bumps: thin pale lines along the flank and across the bonnet's edge, one more for each scratch (they stay)
  const marks: Mesh[] = [];
  const pale = new MeshBasicMaterial({ color: '#c9ccd3' });
  mats.push(pale);
  const line = (x: number, y: number, z: number, len: number, rz: number): void => {
    const m = new Mesh(panel, pale);
    m.scale.set(len, 0.012, 0.012);
    m.position.set(x, y, z);
    m.rotation.set(0, 0, rz);
    m.visible = false;
    group.add(m);
    marks.push(m);
  };
  const side = w * 0.5 + 0.012;
  line(at.x - 0.25, at.y - 0.1, side, 0.24, 0.1);
  line(at.x + 0.05, at.y - 0.06, -side, 0.2, -0.15);
  line(at.x + 0.14, at.y + 0.02, side, 0.16, 0.25);

  const puffs: Mesh[] = [];
  for (let i = 0; i < PUFFS; i++) {
    // (one material each: each puff fades on its own)
    const pm = new MeshBasicMaterial({ color: WHITE, transparent: true, depthWrite: false });
    mats.push(pm);
    const m = new Mesh(puff, pm);
    m.visible = false;
    m.renderOrder = 2;
    group.add(m);
    puffs.push(m);
  }

  return {
    group,
    update: (t, durability, still, scratches = 0) => {
      marks.forEach((m, i) => (m.visible = i < Math.min(SCRATCH_MAX, scratches)));
      for (const p of panels) p.mesh.visible = durability < p.below;
      const smoke = smokeOf(durability);
      // (a dying engine smokes harder: more of it, denser, as the durability falls)
      const level = smoke === 'none' ? 0 : smoke === 'white' ? 0.55 + 0.35 * (1 - durability / WHITE_SMOKE_BELOW) : 0.85;
      puffs.forEach((m, i) => {
        m.visible = level > 0;
        if (level <= 0) return;
        const pm = m.material as MeshBasicMaterial;
        pm.color.set(smoke === 'black' ? BLACK : WHITE);
        const p = still ? (i + 0.5) / PUFFS : (t * 0.55 + i / PUFFS) % 1;
        m.position.set(at.x - 0.1 - p * 0.3, at.y + 0.1 + p * 0.9, Math.sin(i * 2.1) * 0.06 + Math.sin(t * 1.3 + i) * 0.03 * p);
        m.scale.setScalar(0.8 + p * 2.4);
        pm.opacity = Math.min(0.92, (1 - p) * 0.95 * level + 0.05);
      });
    },
    dispose: () => {
      for (const m of mats) m.dispose();
    },
  };
}
