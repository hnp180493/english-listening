// Birds over the town and the city (owner, 2026-11-26: "đồ hoạ … giờ hơi đơn điệu"): two small flocks in a loose V,
// circling high over where the camera looks, wings beating then gliding; home before dark. One instanced mesh (a
// dozen birds, 24 triangles each): next to nothing a frame.
//
// Seen in a real browser (2026-12-19, scripts/town-look.mjs): the street camera sits about 7 units up and 12 back, the
// height and reach the flocks flew at, so a bird crossing in front of the lens filled a quarter of the screen as a black
// slab. They now fly under half the camera's height and shrink away within a few units of it (`flightHeight`,
// `nearFade`), and are small white birds instead of near black planks.

import { InstancedMesh, Matrix4, Object3D, type BufferGeometry, type Material } from 'three';
import { Merge, shapes } from './merge';

const FLOCKS = 2;
const PER_FLOCK = 6;
/** A bird's scale (its wings span 0.4 before it): about a grown-up's height across. */
const SIZE = 1.3;

/** How high the flocks fly: as before (6 and 7.5) when the camera is far above, never above 45% of its height. */
export function flightHeight(base: number, cameraY: number): number {
  return Math.max(1.5, Math.min(base, cameraY * 0.45));
}

/** A bird's size by its distance to the camera: gone within 3 units, whole from 8 (a smooth step between). */
export function nearFade(dist: number): number {
  const k = Math.max(0, Math.min(1, (dist - 3) / 5));
  return k * k * (3 - 2 * k);
}

/** A small white bird: each wing in two parts that taper, in a shallow V, seen from below or from the side. */
function birdGeometry(): BufferGeometry {
  const m = new Merge();
  for (const s of [-1, 1]) {
    m.add(shapes.cone(0.05, 0.13, 4), '#fbf8f1', { x: 0, y: 0.022, z: s * 0.065, rx: s * 1.18, s: [1, 1, 0.16] }, { ao: false });
    m.add(shapes.cone(0.032, 0.12, 4), '#c9c4c4', { x: -0.012, y: 0.045, z: s * 0.15, rx: s * 1.62, s: [1, 1, 0.16] }, { ao: false });
  }
  m.add(shapes.sphere(0.028, 8, 6), '#fffdf7', { x: 0.01, y: 0.012, s: [2.1, 0.9, 0.9] }, { ao: false });
  m.add(shapes.cone(0.012, 0.035, 4), '#f2a65a', { x: 0.082, y: 0.012, rz: -Math.PI / 2 }, { ao: false });
  return m.build()!;
}

export class Birds {
  readonly mesh: InstancedMesh;
  private readonly geo: BufferGeometry;
  private readonly o = new Object3D();
  private readonly m = new Matrix4();
  /** Where each flock circles (it drifts after the camera's target, slowly). */
  private readonly centres: { x: number; z: number }[] = [];

  constructor(material: Material) {
    this.geo = birdGeometry();
    this.mesh = new InstancedMesh(this.geo, material, FLOCKS * PER_FLOCK);
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.frustumCulled = false;
    this.mesh.name = 'birds';
    // (in the scene before they fly, for their shader: until `update` has put them in the sky there are none, not
    // twelve in a heap at the corner of the map)
    this.mesh.count = 0;
  }

  /**
   * Each frame: `t` seconds, the point the camera looks at (tile grid: x, z), the camera's position, `night` 0 … 1
   * (none after dusk), `still` (reduced motion: they hold still in the sky).
   */
  update(t: number, target: { x: number; z: number }, camera: { x: number; y: number; z: number }, night: number, still: boolean, dt: number): void {
    this.mesh.visible = night < 0.55;
    if (!this.mesh.visible) return;
    for (let f = 0; f < FLOCKS; f++) {
      const c = (this.centres[f] ??= { x: target.x + (f ? 6 : -5), z: target.z + (f ? -4 : 5) });
      // the flock's circle drifts after the view (a minute to catch up)
      const k = Math.min(1, dt / 60);
      c.x += (target.x + (f ? 6 : -5) - c.x) * k;
      c.z += (target.z + (f ? -4 : 5) - c.z) * k;
      const r = f ? 11 : 8;
      const speed = f ? -0.11 : 0.14;
      const a = (still ? 0 : t * speed) + f * 2.1;
      const h = flightHeight(f ? 7.5 : 6, camera.y);
      // the way the flock flies: along the circle
      const heading = a + (speed > 0 ? Math.PI / 2 : -Math.PI / 2);
      for (let i = 0; i < PER_FLOCK; i++) {
        // a loose V behind the leader: rows of two
        const row = Math.ceil(i / 2);
        const side = i === 0 ? 0 : i % 2 ? 1 : -1;
        const back = row * 0.55;
        const across = side * row * 0.45;
        const bx = c.x + Math.cos(a) * r - Math.cos(heading) * back - Math.sin(heading) * across;
        const bz = c.z + Math.sin(a) * r - Math.sin(heading) * back + Math.cos(heading) * across;
        // beating then gliding, each bird a little out of step
        const beat = still ? 0 : Math.max(0, Math.sin(t * 1.3 + f + i * 0.4)) * Math.sin(t * 11 + i * 1.7);
        const by = h + Math.sin(t * 0.7 + i) * 0.15;
        this.o.position.set(bx, by, bz);
        this.o.rotation.set(beat * 0.5, -heading, 0, 'YXZ');
        // (a scale of 0 is a bird not drawn: no slab across the lens)
        this.o.scale.setScalar(SIZE * nearFade(Math.hypot(bx - camera.x, by - camera.y, bz - camera.z)));
        this.o.updateMatrix();
        this.m.copy(this.o.matrix);
        this.mesh.setMatrixAt(f * PER_FLOCK + i, this.m);
      }
    }
    this.mesh.count = FLOCKS * PER_FLOCK;
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.removeFromParent();
    this.geo.dispose();
  }
}
