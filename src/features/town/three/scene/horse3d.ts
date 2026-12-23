// The farm's horse, jointed (owner, 2026-11-28, of the old one, a stiff block on four posts that slid along: "con ngựa
// gì gớm vầy, thậm chí nó còn ko có animation chạy"). Built in code in the town's rounded low-poly style (merge.ts
// shapes, vertex colours): a body with a chest and a rump, a neck reaching up and forward, a long head with a muzzle,
// ears and a mane, four legs each in two parts with a hoof, a tail; a blanket, a saddle and reins. The parts are meshes
// under one root (12 draw calls a horse, their geometry made once a coat and shared), and `poseHorse` moves them each
// frame by the ground speed: standing (breathing, the tail swishing, now and then a hoof stamped), a walk (four
// beats), a trot (two beats, the diagonals together), a canter (three beats, the back rocking); the body rises and falls
// with the steps, the head nods, the tail and mane swing. With reduced motion it stands still, square, at rest.
//
// The model faces +x with its origin on the ground under its middle, as the other vehicles (vehicles3d.ts); the root is
// a Mesh (an empty geometry of its own) so the engine places and disposes it as it does any vehicle.

import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, Group, Mesh, Vector3, type Material, type Object3D } from 'three';
import { keepForStages } from '../chars/materials';
import { Merge, shapes } from './merge';

/** The coats (by the vehicle's `v`, as vehicles3d.ts BODY.horse) and the colour of the mane, tail and hooves with each. */
const COATS: readonly [string, string][] = [
  ['#8a5a3c', '#2e211b'],
  ['#5b3a29', '#1c1512'],
  ['#c8a070', '#efe6d2'],
  ['#efebe4', '#9a958e'],
];
const SADDLE = '#6b4430';
const BLANKET = '#c8473d';
const HOOF = '#2a2420';
const LEATHER = '#3b2a22';
const TRIM = '#e8d8b0';
const BIT_METAL = '#b8b8b8';
/** The top of the saddle's seat (trunk units): where the rider's hips go (vehicles3d.ts RIDES.horse.seatSlim). */
const SEAT_TOP = 0.72;
/** The saddle cloth: a sheet bent round the barrel (radius, length along it, the angle it covers), stretched up `ry`. */
const CLOTH = { r: 0.157, len: 0.26, span: 2.3, ry: 1.14, x: 0.005 };
/** Where the neck hangs from (trunk units). */
export const NECK_AT = { x: 0.25, y: 0.6 } as const;
/** The bit's rings at the corners of the mouth (neck units; z either side). */
export const BIT = { x: 0.352, y: 0.098, z: 0.058 } as const;
/**
 * Where a rein lies on the side of the neck on its way back (neck units; z either side): low on the neck's side, half
 * way up it, so each rein runs along its own side from the bit to the hand on that side. It lay up by the crest at
 * first, where from behind the far rein showed over the mane and seemed to loop over the neck to the other hand
 * (owner 2026-12-19, of the live site: "sao cầm dây cương chéo vậy? ngộp thở con ngựa chết").
 */
export const REIN_VIA = { x: 0.06, y: 0.088, z: 0.082 } as const;
/** The hands at rest on the withers when nobody holds the reins (a parked horse, a body without hands; trunk units). */
export const REST_HANDS = { x: 0.11, y: 0.765, z: 0.055 } as const;
/** The stirrup leathers hang from the saddle here (trunk units; z either side), down to the stirrup under a foot. */
export const STIRRUP_BAR = { x: 0.02, y: 0.685, z: 0.135 } as const;
/** Where the stirrups hang with nobody in them (the tread; trunk units). */
export const REST_FEET = { x: 0.02, y: 0.45, z: 0.165 } as const;

/** A sheet of a horizontal cylinder along x, its middle on top (the saddle cloth's shape), outward normals. */
function cloth(r: number, len: number, span: number): BufferGeometry {
  return shapes.custom(`horse-cloth${r.toFixed(3)},${len.toFixed(3)},${span.toFixed(2)}`, () => {
    // (a cylinder stands along y; turned −90° about z its points go to (y, −r sinθ, r cosθ): the top is θ = 3π/2)
    const g = new CylinderGeometry(r, r, len, 20, 1, true, (3 * Math.PI) / 2 - span / 2, span);
    g.rotateZ(-Math.PI / 2);
    return g;
  });
}

/** Where the legs hang from (x along the body, z to the side) and how long their two parts are. */
const LEGS = [
  { name: 'lf', x: 0.2, z: 0.075, front: true },
  { name: 'rf', x: 0.2, z: -0.075, front: true },
  { name: 'lh', x: -0.21, z: 0.075, front: false },
  { name: 'rh', x: -0.21, z: -0.075, front: false },
] as const;
const HIP_Y = 0.43;
const UPPER = 0.22;
const LOWER = 0.17;

interface Parts {
  body: BufferGeometry;
  neck: BufferGeometry;
  tail: BufferGeometry;
  upperF: BufferGeometry;
  upperH: BufferGeometry;
  lower: BufferGeometry;
}

const made = new Map<number, Parts>();

function partsOf(v: number): Parts {
  const k = ((v % COATS.length) + COATS.length) % COATS.length;
  const hit = made.get(k);
  if (hit) return hit;
  const [coat, hair] = COATS[k];
  const build = (fn: (m: Merge) => void): BufferGeometry => {
    const m = new Merge();
    fn(m);
    return keepForStages(m.build() ?? new BufferGeometry());
  };
  const parts: Parts = {
    // the barrel, the chest a little lower and rounder in front, the rump higher behind; the saddle cloth draped over
    // the back down both flanks (owner 2026-12-19, of a flat red board that stuck out past them like a tray: "bug tè
    // le"), the girth round the belly under it, the saddle on the cloth: its seat where the rider sits (vehicles3d.ts
    // RIDES.horse.seatSlim 0.72), a pommel in front, a higher cantle behind, a flap down each side under the thigh
    body: build((m) => {
      m.add(shapes.sphere(0.2, 18, 12), coat, { x: 0, y: 0.525, z: 0, s: [1.6, 0.86, 0.76] });
      m.add(shapes.sphere(0.15, 14, 10), coat, { x: 0.17, y: 0.52, z: 0, s: [1.1, 1.08, 0.98] });
      m.add(shapes.sphere(0.155, 14, 10), coat, { x: -0.18, y: 0.545, z: 0, s: [1.15, 1.02, 1] });
      m.add(cloth(CLOTH.r, CLOTH.len, CLOTH.span), BLANKET, { x: CLOTH.x, y: 0.525, z: 0, s: [1, CLOTH.ry, 1] });
      m.add(cloth(CLOTH.r - 0.003, CLOTH.len + 0.014, CLOTH.span + 0.09), TRIM, { x: CLOTH.x, y: 0.525, z: 0, s: [1, CLOTH.ry, 1] });
      m.add(shapes.torus(0.149, 0.007, 20), LEATHER, { x: 0.075, y: 0.525, z: 0, ry: Math.PI / 2, s: [1, 1.14, 1] }, { ao: false });
      m.add(shapes.box(0.17, 0.035, 0.13, 0.016, 2), SADDLE, { x: 0, y: SEAT_TOP - 0.0175, z: 0 });
      m.add(shapes.box(0.035, 0.05, 0.11, 0.016, 2), SADDLE, { x: 0.085, y: SEAT_TOP + 0.005, z: 0 });
      m.add(shapes.box(0.03, 0.06, 0.13, 0.014, 2), SADDLE, { x: -0.085, y: SEAT_TOP + 0.01, z: 0, rz: 0.25 });
      for (const z of [-1, 1]) m.add(shapes.box(0.13, 0.1, 0.012, 0.005, 1), SADDLE, { x: 0.01, y: 0.648, z: z * 0.13, rx: -z * 0.5 });
    }),
    // from the withers (its pivot): the neck reaching up and forward, the mane along its top, the long head pointing
    // down at the end, a darker muzzle, ears, eyes; the bridle (a
    // browband, a noseband, the cheek straps between them) and the bit's rings, where the reins start (`Tack`, below)
    neck: build((m) => {
      m.add(shapes.cyl(0.055, 0.085, 0.34, 12), coat, { x: 0.1, y: 0.12, z: 0, rz: -0.72 });
      m.add(shapes.box(0.3, 0.05, 0.035, 0.015, 1), hair, { x: 0.075, y: 0.185, z: 0, rz: 0.82 });
      m.add(shapes.box(0.27, 0.1, 0.105, 0.045, 2), coat, { x: 0.27, y: 0.22, z: 0, rz: -0.95 });
      m.add(shapes.sphere(0.058, 10, 8), coat, { x: 0.35, y: 0.11, z: 0, s: [1, 0.85, 0.9] });
      m.add(shapes.sphere(0.03, 8, 6), '#3a2c26', { x: 0.385, y: 0.08, z: 0, s: [0.8, 0.8, 1.4] }, { ao: false });
      for (const z of [-0.032, 0.032]) {
        m.add(shapes.cone(0.022, 0.07, 6), coat, { x: 0.2, y: 0.36, z, rz: 0.25 });
        m.add(shapes.sphere(0.012, 6, 5), '#17110e', { x: 0.25, y: 0.255, z: z * 1.55 }, { ao: false });
      }
      m.add(shapes.box(0.05, 0.08, 0.03, 0.012, 1), hair, { x: 0.19, y: 0.33, z: 0, rz: 0.4 });
      // (the head's long axis runs down and forward at rz -0.95: the bands go round it, the straps along it)
      m.add(shapes.box(0.022, 0.112, 0.118, 0.008, 1), LEATHER, { x: 0.316, y: 0.155, z: 0, rz: -0.95 }, { ao: false });
      m.add(shapes.box(0.018, 0.108, 0.116, 0.008, 1), LEATHER, { x: 0.212, y: 0.3, z: 0, rz: -0.95 }, { ao: false });
      for (const z of [-1, 1]) {
        m.add(shapes.box(0.17, 0.014, 0.008, 0.003, 1), LEATHER, { x: 0.268, y: 0.226, z: z * 0.056, rz: -0.95 }, { ao: false });
        m.add(shapes.torus(0.013, 0.0035, 10), BIT_METAL, { x: BIT.x, y: BIT.y, z: z * BIT.z }, { ao: false });
      }
    }),
    // from the top of the rump: the tail hanging down and back
    tail: build((m) => {
      // (a cylinder stands along y: a negative turn about z takes its lower end back, away from the head)
      m.add(shapes.sphere(0.04, 8, 6), hair, { x: 0, y: 0, z: 0 });
      m.add(shapes.cyl(0.04, 0.05, 0.12, 8), hair, { x: -0.035, y: -0.045, z: 0, rz: -0.75 });
      m.add(shapes.cyl(0.05, 0.022, 0.3, 8), hair, { x: -0.1, y: -0.22, z: 0, rz: -0.18 });
    }),
    // a leg's upper part from its pivot down to the knee (the forearm, the thigh: thicker behind)
    upperF: build((m) => m.add(shapes.cyl(0.032, 0.048, UPPER, 10), coat, { x: 0, y: -UPPER / 2, z: 0 })),
    upperH: build((m) => {
      m.add(shapes.cyl(0.034, 0.062, UPPER, 10), coat, { x: 0, y: -UPPER / 2, z: 0 });
      m.add(shapes.sphere(0.06, 10, 8), coat, { x: 0, y: -0.02, z: 0, s: [1.1, 1.2, 0.9] });
    }),
    // the cannon, the fetlock and the hoof
    lower: build((m) => {
      m.add(shapes.cyl(0.024, 0.028, LOWER, 8), coat, { x: 0, y: -LOWER / 2, z: 0 });
      m.add(shapes.sphere(0.03, 8, 6), coat, { x: 0.005, y: -LOWER, z: 0 });
      m.add(shapes.cyl(0.03, 0.036, 0.045, 10), HOOF, { x: 0.01, y: -LOWER - 0.03, z: 0 }, { ao: false });
      m.add(shapes.cyl(0.031, 0.031, 0.02, 10), hair, { x: 0.005, y: -LOWER + 0.005, z: 0 }, { ao: false });
    }),
  };
  made.set(k, parts);
  return parts;
}

interface HorseState {
  trunk: Object3D;
  neck: Object3D;
  tail: Object3D;
  legs: { upper: Object3D; lower: Object3D; front: boolean; key: string }[];
  phase: number;
  last: number;
  /** How far the back is up from its rest now (the rider rises with it). */
  lift: number;
  /** The gait blended in (0 stand … 1 moving), eased so a start or a stop is not a jump. */
  move: number;
  /** The reins and the stirrups (updateTack). */
  tack?: TackState;
}

/** A horse of coat `v` (its parts share `mat`, the town's vertex-coloured material). */
export function makeHorse(v: number, mat: Material): Mesh {
  const p = partsOf(v);
  const root = new Mesh(new BufferGeometry(), mat);
  root.name = 'horse';
  const shadow = (m: Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  const trunk = new Group();
  trunk.add(shadow(new Mesh(p.body, mat)));
  const neck = new Group();
  neck.position.set(NECK_AT.x, NECK_AT.y, 0);
  neck.add(shadow(new Mesh(p.neck, mat)));
  trunk.add(neck);
  const tail = new Group();
  tail.position.set(-0.32, 0.6, 0);
  tail.add(shadow(new Mesh(p.tail, mat)));
  trunk.add(tail);
  const legs: HorseState['legs'] = [];
  for (const l of LEGS) {
    const upper = new Group();
    upper.position.set(l.x, HIP_Y, l.z);
    upper.add(shadow(new Mesh(l.front ? p.upperF : p.upperH, mat)));
    const lower = new Group();
    lower.position.set(0, -UPPER, 0);
    lower.add(shadow(new Mesh(p.lower, mat)));
    upper.add(lower);
    trunk.add(upper);
    legs.push({ upper, lower, front: l.front, key: l.name });
  }
  root.add(trunk);
  const tack = makeTack(mat);
  root.add(tack.mesh);
  const st: HorseState = { trunk, neck, tail, legs, phase: 0, last: -1, lift: 0, move: 0, tack };
  root.userData.horse = st;
  poseHorse(root, 0, 0, true);
  updateTack(root, null);
  return root;
}

/** The gaits: from this ground speed (tiles a second) on, the stride (tiles a cycle), each leg's start in the cycle, the share of it on the ground. */
const GAITS = [
  { from: 0.15, stride: 0.55, at: { lh: 0, lf: 0.25, rh: 0.5, rf: 0.75 }, stance: 0.62, swing: 0.32, knee: 0.9, bob: 0.012, beats: 2, nod: 0.07 },
  { from: 1.4, stride: 0.95, at: { lf: 0, rh: 0, rf: 0.5, lh: 0.5 }, stance: 0.45, swing: 0.42, knee: 1.2, bob: 0.028, beats: 2, nod: 0.05 },
  { from: 3.2, stride: 1.5, at: { lh: 0, rh: 0.28, lf: 0.28, rf: 0.55 }, stance: 0.38, swing: 0.55, knee: 1.3, bob: 0.04, beats: 1, nod: 0.16 },
  // a gallop (four beats, hind pair then front pair, a long stride): the ridden paces since 2026-12-10 (the farm's 7.2,
  // the white horse's 8.8) take it at 2.4–2.9 strides a second, where the canter's short stride would spin the legs
  { from: 5.6, stride: 3, at: { lh: 0, rh: 0.12, lf: 0.5, rf: 0.62 }, stance: 0.3, swing: 0.7, knee: 1.45, bob: 0.05, beats: 1, nod: 0.2 },
] as const;

const smooth = (x: number): number => x * x * (3 - 2 * x);

/**
 * Each frame: `t` the time (s), `speed` the ground speed (tiles a second; 0 standing), `still` reduced motion (a quiet
 * standing pose, nothing moves).
 */
export function poseHorse(root: Object3D, t: number, speed: number, still: boolean): void {
  const st = root.userData.horse as HorseState | undefined;
  if (!st) return;
  const dt = st.last < 0 ? 0 : Math.min(0.1, Math.max(0, t - st.last));
  st.last = t;
  const moving = !still && speed > GAITS[0].from;
  st.move += ((moving ? 1 : 0) - st.move) * (still ? 1 : Math.min(1, dt * 6));
  // the fastest gait this speed has reached (a loop, not a reversed copy of the list every frame)
  let g: (typeof GAITS)[number] = GAITS[0];
  for (let i = GAITS.length - 1; i > 0; i--) {
    if (speed >= GAITS[i].from) {
      g = GAITS[i];
      break;
    }
  }
  if (moving) st.phase = (st.phase + (dt * speed) / g.stride) % 1;
  const w = st.move;
  const tau = Math.PI * 2;
  // the legs: on the ground they go from forward to back at an even pace; off it they come forward, the lower part
  // folding (the front knee back, the hind hock forward) and unfolding
  for (const l of st.legs) {
    const p = (((st.phase + g.at[l.key as keyof typeof g.at]) % 1) + 1) % 1;
    let swing: number;
    let fold: number;
    if (p < g.stance) {
      swing = g.swing * (1 - 2 * (p / g.stance));
      fold = 0.08;
    } else {
      const s = (p - g.stance) / (1 - g.stance);
      swing = g.swing * (-1 + 2 * smooth(s));
      fold = g.knee * Math.sin(Math.PI * s);
    }
    // standing: now and then a front hoof is lifted and set down (every 7 s or so, the near one first)
    let stamp = 0;
    if (!still && l.front) {
      const c = (t + (l.key === 'rf' ? 3.5 : 0)) % 7;
      stamp = c < 0.6 ? Math.sin((c / 0.6) * Math.PI) : 0;
    }
    const s0 = (1 - w) * stamp * 0.15;
    const f0 = (1 - w) * stamp * 1.1;
    l.upper.rotation.z = w * swing + s0 * (l.front ? 1 : 0);
    l.lower.rotation.z = (l.front ? -1 : 1) * (w * fold + f0) * (l.front ? 1 : 0.75);
  }
  // the body: up and down with the steps (a canter also rocks), the head nodding, the tail and mane swinging
  const ph = st.phase * tau;
  const bob = w * g.bob * (g.beats === 2 ? Math.abs(Math.sin(ph * 2)) * 2 - 1 : Math.sin(ph));
  const breathe = still ? 0 : (1 - w) * 0.006 * Math.sin(t * 1.4);
  st.lift = bob;
  st.trunk.position.y = bob;
  st.trunk.rotation.z = w * (g.beats === 1 ? 0.07 * Math.sin(ph + Math.PI / 2) : 0);
  st.trunk.scale.set(1, 1 + breathe, 1 + breathe * 1.4);
  st.neck.rotation.z = w * g.nod * Math.sin(ph * (g.beats === 2 ? 2 : 1) + 1) + (still ? 0 : (1 - w) * 0.04 * Math.sin(t * 0.37));
  st.tail.rotation.x = still ? 0 : 0.25 * Math.sin(t * (1.6 + 2 * w)) * (1 - 0.4 * w);
  st.tail.rotation.z = -w * 0.35 + (still ? 0 : 0.05 * Math.sin(t * 2.1));
}

/** How far the horse's back is up from its rest now (0 for any other vehicle). */
export function horseLift(root: Object3D): number {
  return (root.userData.horse as HorseState | undefined)?.lift ?? 0;
}

// ───────────────────────── the reins and the stirrups ─────────────────────────
//
// Drawn every frame from where they start to where the rider has them (owner 2026-12-19: the reins went straight
// through the neck and the rider's hands held nothing): each rein from its bit ring up along the side of the neck to
// the rider's hand on that side, a soft curve; each stirrup leather straight down from the saddle to the stirrup under
// the rider's foot. One mesh a horse (one draw call), its few vertices rewritten in place, in the horse's own units.

/** Points along a rein (more: a rounder curve). */
const REIN_POINTS = 11;
/** A rein's width and thickness, a stirrup leather's (horse units). */
const REIN_W = 0.011;
const REIN_T = 0.005;
const IRON_W = 0.008;

/**
 * A rein's middle line from the bit `bit` through `via` to the hand `hand` (one frame, any units), written into `out`
 * (an odd count: `via` is the middle point): a smooth curve through the three (Catmull-Rom), that bends only between
 * them. (A single curve through `via` bulged past it, up the neck.)
 */
export function reinPath(bit: Vector3, via: Vector3, hand: Vector3, out: Vector3[]): Vector3[] {
  const half = (out.length - 1) / 2;
  // tangents (Hermite): at each end along its own span, at `via` half the way from the bit to the hand
  _tA.subVectors(via, bit);
  _tV.subVectors(hand, bit).multiplyScalar(0.5);
  _tB.subVectors(hand, via);
  for (let i = 0; i < out.length; i++) {
    const second = i > half;
    const t = second ? (i - half) / half : i / half;
    const [p1, m1, p2, m2] = second ? [via, _tV, hand, _tB] : [bit, _tA, via, _tV];
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    out[i]
      .copy(p1)
      .multiplyScalar(h00)
      .addScaledVector(m1, h10)
      .addScaledVector(p2, h01)
      .addScaledVector(m2, h11);
  }
  return out;
}

const _tA = new Vector3();
const _tV = new Vector3();
const _tB = new Vector3();

/** Where the rider has the reins and the stirrups this frame (world points), or null for the rest places. */
export interface RiderHolds {
  handL: Vector3;
  handR: Vector3;
  footL: Vector3 | null;
  footR: Vector3 | null;
}

interface TackState {
  mesh: Mesh;
  pos: Float32Array;
  /** Where each polyline's vertices start (TACK_LINES' order). */
  starts: number[];
  pts: Vector3[];
}

/** Polylines: two reins, two leathers (two points), two stirrups (an iron: four points, its tread at the bottom). */
const TACK_LINES = [REIN_POINTS, REIN_POINTS, 2, 2, 4, 4];

function makeTack(mat: Material): TackState {
  const verts = TACK_LINES.reduce((n, k) => n + k * 4, 0);
  const pos = new Float32Array(verts * 3);
  const idx: number[] = [];
  const starts: number[] = [];
  let base = 0;
  for (const k of TACK_LINES) {
    starts.push(base);
    for (let i = 0; i < k - 1; i++) {
      for (let c = 0; c < 4; c++) {
        const a = base + i * 4 + c;
        const b = base + i * 4 + ((c + 1) % 4);
        const a2 = a + 4;
        const b2 = b + 4;
        idx.push(a, a2, b, b, a2, b2);
      }
    }
    base += k * 4;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  const col = new Float32Array(verts * 3);
  const leather = new Color(LEATHER);
  const metal = new Color(BIT_METAL);
  let v = 0;
  TACK_LINES.forEach((k, li) => {
    const c = li >= 4 ? metal : leather;
    for (let i = 0; i < k * 4; i++, v++) col.set([c.r, c.g, c.b], v * 3);
  });
  g.setAttribute('color', new BufferAttribute(col, 3));
  // (the shader's other per-vertex inputs, as merge.ts gives a merged piece: plain, unlit by AO)
  g.setIndex(idx);
  g.computeVertexNormals();
  const mesh = new Mesh(g, mat);
  mesh.name = 'horse-tack';
  // (its points move every frame: never culled by a stale bounding sphere)
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  return { mesh, pos, starts, pts: Array.from({ length: REIN_POINTS }, () => new Vector3()) };
}

const _side = new Vector3();
const _up = new Vector3();
const _tan = new Vector3();
const UP_Y = new Vector3(0, 1, 0);
const X_AXIS = new Vector3(1, 0, 0);

/** Write a strap along `pts` (width `w`, thickness `t`) at vertex `at` of `pos`; returns the next vertex. */
function writeStrap(pos: Float32Array, at: number, pts: readonly Vector3[], w: number, t: number): number {
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    _tan.subVectors(b, a);
    if (_tan.lengthSq() < 1e-12) _tan.set(1, 0, 0);
    _tan.normalize();
    // the strap lies flat: its width across, sideways to the way it runs and to up (along x when it runs straight up)
    _side.crossVectors(_tan, UP_Y);
    if (_side.lengthSq() < 1e-6) _side.crossVectors(_tan, X_AXIS);
    _side.normalize();
    _up.crossVectors(_side, _tan).normalize();
    const p = pts[i];
    for (let c = 0; c < 4; c++) {
      const sx = c === 0 || c === 3 ? -w / 2 : w / 2;
      const sy = c < 2 ? -t / 2 : t / 2;
      const o = (at + i * 4 + c) * 3;
      pos[o] = p.x + _side.x * sx + _up.x * sy;
      pos[o + 1] = p.y + _side.y * sx + _up.y * sy;
      pos[o + 2] = p.z + _side.z * sx + _up.z * sy;
    }
  }
  return at + pts.length * 4;
}

const _bit = new Vector3();
const _via = new Vector3();
const _hand = new Vector3();
const _foot = new Vector3();
const _bar = new Vector3();
const _iron = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
const _two = [new Vector3(), new Vector3()];

/**
 * The reins and the stirrups for this frame: to the rider's hands and feet (`holds`, world points), or hanging at
 * rest (null). Call after the horse is placed and posed and the rider's bones are set.
 */
export function updateTack(root: Object3D, holds: RiderHolds | null): void {
  const st = root.userData.horse as HorseState | undefined;
  if (!st?.tack) return;
  const tk = st.tack;
  root.updateMatrixWorld(true);
  for (const side of [1, -1]) {
    // the bit and the neck's side, as the neck is now (it nods): from the neck's frame into the horse's
    _bit.set(BIT.x, BIT.y, side * BIT.z);
    st.neck.localToWorld(_bit);
    root.worldToLocal(_bit);
    _via.set(REIN_VIA.x, REIN_VIA.y, side * REIN_VIA.z);
    st.neck.localToWorld(_via);
    root.worldToLocal(_via);
    if (holds) root.worldToLocal(_hand.copy(side > 0 ? holds.handL : holds.handR));
    else {
      _hand.set(REST_HANDS.x, REST_HANDS.y, side * REST_HANDS.z);
      st.trunk.localToWorld(_hand);
      root.worldToLocal(_hand);
    }
    writeStrap(tk.pos, tk.starts[side > 0 ? 0 : 1], reinPath(_bit, _via, _hand, tk.pts), REIN_W, REIN_T);
  }
  for (const side of [1, -1]) {
    _bar.set(STIRRUP_BAR.x, STIRRUP_BAR.y, side * STIRRUP_BAR.z);
    st.trunk.localToWorld(_bar);
    root.worldToLocal(_bar);
    const f = holds ? (side > 0 ? holds.footL : holds.footR) : null;
    if (f) root.worldToLocal(_foot.copy(f));
    else {
      _foot.set(REST_FEET.x, REST_FEET.y, side * REST_FEET.z);
      st.trunk.localToWorld(_foot);
      root.worldToLocal(_foot);
    }
    // the leather down to the top of the iron; the iron a narrow triangle round the foot, its tread under it
    _iron[0].set(_foot.x, _foot.y + 0.045, _foot.z);
    _iron[1].set(_foot.x - 0.024, _foot.y - 0.006, _foot.z);
    _iron[2].set(_foot.x + 0.024, _foot.y - 0.006, _foot.z);
    _iron[3].copy(_iron[0]);
    _two[0].copy(_bar);
    _two[1].copy(_iron[0]);
    const k = side > 0 ? 0 : 1;
    writeStrap(tk.pos, tk.starts[2 + k], _two, REIN_W * 0.9, REIN_T);
    writeStrap(tk.pos, tk.starts[4 + k], _iron, IRON_W, IRON_W);
  }
  const g = tk.mesh.geometry;
  (g.getAttribute('position') as BufferAttribute).needsUpdate = true;
  g.computeVertexNormals();
}
