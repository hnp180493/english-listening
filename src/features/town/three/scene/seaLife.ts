// A little life on the sea round the island (owner, 2026-12-07: the sea had "no life"), sparse on purpose (he hates
// clutter): a few buoys bobbing a few tiles out, their lamps flashing at night, and two small sailing boats going
// slowly round far out, a light on the mast at night; where the world has a lighthouse, its beam sweeping over the sea
// at night (never over the town behind it). Seen only: nothing here blocks or is clicked.
//
// Cheap: everything that floats is ONE merged mesh whose bobbing, rocking and sailing are its material's own (a vertex
// shader on the shared clock, nothing updated a frame); the beam is one more small mesh. Spots are picked once from
// the sea's depth (seaDepth.ts): out of the shallows, clear of each other and of the harbour's own boats and jetty.

import { AdditiveBlending, BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Material } from 'three';
import { groundHeight, type TownWorld } from '../../../../data/townWorld';
import { hash2, middleOf } from './coords';
import type { Materials } from './materials';
import { Merge, shapes } from './merge';
import type { SeaDepth } from './seaDepth';

const WL = -0.1;

/** A spot on the sea for something afloat, as picked (exported for the test). */
export interface Afloat {
  kind: 'buoy' | 'sail';
  x: number;
  z: number;
  /** A sailing boat goes round this circle (radius in tiles; 0 = it stays). */
  r: number;
  /** Lamp colour of a buoy: 0 red, 1 green, 2 yellow. */
  lamp: number;
}

/** How many of each (sparse: the sea should feel alive, not busy). */
export const BUOYS = 6;
export const SAILS = 2;

/**
 * Where the buoys and the sailing boats go: buoys 2.5 to 8 tiles from land and at least 7 apart, round the island
 * within reach of the overview; boats on circles 4 to 7 tiles round that stay at least 3 tiles from land all the way.
 * Nothing within 3 tiles of the world's own boats, jetties and lighthouse. Deterministic (hashes).
 */
export function pickAfloat(world: TownWorld, depth: SeaDepth): Afloat[] {
  const S = world.size;
  const keep: { x: number; z: number }[] = [];
  for (const s of world.scenery ?? []) {
    if (s.kind !== 'boat' && s.kind !== 'jetty' && s.kind !== 'lighthouse') continue;
    const m = s.at ?? middleOf(s.tiles);
    if (m) keep.push({ x: m.x, z: m.y });
  }
  const clear = (x: number, z: number, gap: number, list: readonly { x: number; z: number }[]) => list.every((p) => Math.hypot(p.x - x, p.z - z) >= gap);
  const out: Afloat[] = [];
  const reach = 22;
  for (let i = 0; i < 900 && out.filter((a) => a.kind === 'buoy').length < BUOYS; i++) {
    const x = -reach + hash2(i, 1, 131) * (S + 2 * reach);
    const z = -reach + hash2(i, 2, 131) * (S + 2 * reach);
    const d = depth.depthAt(x, z);
    if (d < 2.5 || d > 8) continue;
    // (a sea buoy has no business in the village pond)
    if (x > 4 && z > 4 && x < S - 4 && z < S - 4 && world.roads !== 'asphalt') continue;
    if (!clear(x, z, 3, keep) || !clear(x, z, 7, out)) continue;
    out.push({ kind: 'buoy', x, z, r: 0, lamp: out.length % 3 });
  }
  for (let i = 0; i < 900 && out.filter((a) => a.kind === 'sail').length < SAILS; i++) {
    const x = -reach + hash2(i, 3, 137) * (S + 2 * reach);
    const z = -reach + hash2(i, 4, 137) * (S + 2 * reach);
    const r = 4 + hash2(i, 5, 137) * 3;
    let ok = true;
    for (let k = 0; k < 16 && ok; k++) {
      const a = (k / 16) * Math.PI * 2;
      const px = x + Math.cos(a) * r;
      const pz = z + Math.sin(a) * r;
      if (depth.depthAt(px, pz) < 3 || !clear(px, pz, 3, keep)) ok = false;
    }
    if (!ok || !clear(x, z, r + 6, out.filter((a) => a.kind === 'sail'))) continue;
    out.push({ kind: 'sail', x, z, r, lamp: 0 });
  }
  return out;
}

const LAMPS = ['#ff4a3d', '#3dff7a', '#ffd23d'];
const BODIES = ['#d8473a', '#3f9a5a', '#e8b93a'];

/** The floating things' material: bob, rock, sail round, lamps at night (aPivot: centre x, z, phase, turn speed; aGlow: 1 flashing, 2 steady). */
function afloatMaterial(mats: Materials): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = mats.shared.time;
    s.uniforms.uSway = mats.shared.sway;
    s.uniforms.uNight = mats.shared.night;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uSway;\nuniform float uNight;\nattribute vec4 aPivot;\nattribute float aGlow;\nvarying float vGlow;')
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        float slT = uTime * uSway;
        float slA = slT * aPivot.w;
        float slC = cos(slA);
        float slS = sin(slA);
        objectNormal.xz = vec2(slC * objectNormal.x - slS * objectNormal.z, slS * objectNormal.x + slC * objectNormal.z);`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        {
          float up = max(0.0, transformed.y - ${WL.toFixed(2)});
          // rocking: the higher, the more it leans (a mast sways); bobbing on the swell
          transformed.x += up * 0.07 * sin(slT * 1.1 + aPivot.z);
          transformed.z += up * 0.05 * cos(slT * 0.85 + aPivot.z * 1.7);
          transformed.y += 0.035 * sin(slT * 1.3 + aPivot.z * 2.3);
          // sailing round the circle's centre (a buoy: speed 0)
          vec2 rel = transformed.xz - aPivot.xy;
          transformed.xz = aPivot.xy + vec2(slC * rel.x - slS * rel.y, slS * rel.x + slC * rel.y);
          // a lamp: a dim glow with a bright flash every two seconds or so, or steady; only after dusk
          float flash = step(0.86, fract(uTime * 0.45 + aPivot.z));
          vGlow = (aGlow > 1.5 ? 1.0 : aGlow > 0.5 ? 0.3 + 0.7 * flash : 0.0) * smoothstep(0.3, 0.8, uNight);
        }`,
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow * 4.0;');
  };
  m.customProgramCacheKey = () => 'town-afloat';
  return m;
}

/**
 * The lighthouse's beam: two wedges of light turning round the lamp at (lx, lz), at night, faded where they point inland
 * (aBeam: which half ±1, how far along 0 … 1, how far across ±1 at the far end).
 */
function beamMaterial(mats: Materials, lx: number, lz: number, inland: [number, number]): MeshBasicMaterial {
  const m = new MeshBasicMaterial({ color: '#ffeccc', transparent: true, opacity: 1, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  const v2 = (a: number, b: number) => `vec2(${a.toFixed(4)}, ${b.toFixed(4)})`;
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = mats.shared.time;
    s.uniforms.uSway = mats.shared.sway;
    s.uniforms.uNight = mats.shared.night;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uSway;\nattribute vec3 aBeam;\nvarying vec3 vBeam;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        {
          float a = uTime * uSway * 0.55;
          float c = cos(a);
          float s = sin(a);
          vec2 rel = transformed.xz - ${v2(lx, lz)};
          transformed.xz = ${v2(lx, lz)} + vec2(c * rel.x - s * rel.y, s * rel.x + c * rel.y);
          // the way this half points now: faded towards the land behind the lighthouse
          float sea = smoothstep(-0.15, 0.55, -dot(vec2(c, s) * aBeam.x, ${v2(inland[0], inland[1])}));
          vBeam = vec3(aBeam.y, aBeam.z, sea);
        }`,
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNight;\nvarying vec3 vBeam;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          float along = clamp(vBeam.x, 0.0, 1.0);
          float across = abs(vBeam.y) / max(along, 1e-3);
          float k = pow(1.0 - along, 1.6) * smoothstep(0.0, 0.05, along) * (1.0 - across * across) * vBeam.z;
          diffuseColor.a *= k * 0.3 * smoothstep(0.45, 0.9, uNight);
        }`,
      );
  };
  m.customProgramCacheKey = () => `town-beam-${lx.toFixed(2)}-${lz.toFixed(2)}`;
  return m;
}

export interface SeaLife {
  group: Group;
  dispose: () => void;
}

export function buildSeaLife(world: TownWorld, mats: Materials, depth: SeaDepth): SeaLife {
  const group = new Group();
  group.name = 'sea-life';
  const geos: BufferGeometry[] = [];
  const own: Material[] = [];

  // ── what floats: one merged mesh ──
  const merge = new Merge();
  const pivot: number[] = [];
  const glow: number[] = [];
  const tag = (from: number, px: number, pz: number, phase: number, spin: number, g: number) => {
    for (let k = from; k < merge.vertexCount; k++) {
      pivot.push(px, pz, phase, spin);
      glow.push(g);
    }
  };
  const flat = { ao: false } as const;
  pickAfloat(world, depth).forEach((a, i) => {
    const ph = hash2(i, 9, 141) * 6.28;
    if (a.kind === 'buoy') {
      let n = merge.vertexCount;
      merge.add(shapes.cyl(0.2, 0.24, 0.26, 10), BODIES[a.lamp], { x: a.x, y: WL + 0.06, z: a.z }, flat);
      merge.add(shapes.cyl(0.25, 0.25, 0.05, 10), '#f4f1ea', { x: a.x, y: WL + 0.2, z: a.z }, flat);
      merge.add(shapes.cone(0.15, 0.36, 8), BODIES[a.lamp], { x: a.x, y: WL + 0.4, z: a.z }, flat);
      merge.add(shapes.cyl(0.012, 0.012, 0.2, 4), '#3a3f48', { x: a.x, y: WL + 0.66, z: a.z }, flat);
      tag(n, a.x, a.z, ph, 0, 0);
      n = merge.vertexCount;
      merge.add(shapes.sphere(0.09, 8, 6), LAMPS[a.lamp], { x: a.x, y: WL + 0.78, z: a.z }, flat);
      tag(n, a.x, a.z, ph, 0, 1);
      return;
    }
    // a small sailing boat, lying at the circle's angle 0 (centre + r along x) heading +z (the way round)
    const bx = a.x + a.r;
    const bz = a.z;
    const hull = hash2(i, 10, 141) < 0.5 ? '#f4f1ea' : '#2f4f7a';
    let n = merge.vertexCount;
    merge.add(shapes.box(0.36, 0.16, 1.05, 0.07, 2), hull, { x: bx, y: WL + 0.06, z: bz }, flat);
    merge.add(shapes.box(0.3, 0.04, 0.9, 0.02, 1), '#b98a5a', { x: bx, y: WL + 0.15, z: bz - 0.02 }, flat);
    merge.add(shapes.cyl(0.018, 0.022, 1.25, 5), '#e9e4da', { x: bx, y: WL + 0.78, z: bz + 0.12 }, flat);
    // the sail: a tall triangle on each side of the mast's plane (seen from both sides)
    const sail = [bx, WL + 1.38, bz + 0.12, bx, WL + 0.28, bz + 0.12, bx, WL + 0.28, bz - 0.5];
    merge.tris(sail, '#fbf8f1', [1, 0, 0]);
    merge.tris([sail[0], sail[1], sail[2], sail[6], sail[7], sail[8], sail[3], sail[4], sail[5]], '#fbf8f1', [-1, 0, 0]);
    // the speed round: about a third of a tile a second
    const spin = 0.32 / a.r;
    tag(n, a.x, a.z, ph, spin, 0);
    n = merge.vertexCount;
    merge.add(shapes.sphere(0.05, 6, 4), '#fff1cf', { x: bx, y: WL + 1.43, z: bz + 0.12 }, flat);
    tag(n, a.x, a.z, ph, spin, 2);
  });
  const g = merge.build();
  if (g) {
    g.setAttribute('aPivot', new Float32BufferAttribute(pivot, 4));
    g.setAttribute('aGlow', new Float32BufferAttribute(glow, 1));
    geos.push(g);
    const mat = afloatMaterial(mats);
    own.push(mat);
    const mesh = new Mesh(g, mat);
    // (the boats sail out of their bounding sphere's place: never culled)
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  // ── the lighthouse's beam ──
  for (const s of world.scenery ?? []) {
    if (s.kind !== 'lighthouse') continue;
    const m = s.at ?? middleOf(s.tiles);
    if (!m) continue;
    const lx = m.x;
    const lz = m.y;
    const ly = groundHeight(lx, lz, world) + 3.64;
    // inland: towards the middle of the map
    const ix = world.size / 2 - lx;
    const iz = world.size / 2 - lz;
    const il = Math.hypot(ix, iz) || 1;
    const L = 15;
    const half = 0.11;
    const pos: number[] = [];
    const beam: number[] = [];
    // two halves (out along +x and −x before turning), each a flat wedge and an upright one (crossed: reads from above
    // and from the side), its far end a little lower than the lamp
    for (const side of [1, -1]) {
      const ex = lx + side * L;
      const ey = ly - 1.6;
      const w = L * half;
      // (each corner: position, then how far along and how far across)
      const tri = (b: number[], c: number[]) => {
        pos.push(lx, ly, lz, ...b, ...c);
        beam.push(side, 0, 0, side, 1, -1, side, 1, 1);
      };
      tri([ex, ey, lz - w], [ex, ey, lz + w]);
      tri([ex, ey - w * 0.6, lz], [ex, ey + w * 0.6, lz]);
    }
    const bg = new BufferGeometry();
    bg.setAttribute('position', new Float32BufferAttribute(pos, 3));
    bg.setAttribute('aBeam', new Float32BufferAttribute(beam, 3));
    geos.push(bg);
    const bm = beamMaterial(mats, lx, lz, [ix / il, iz / il]);
    own.push(bm);
    const mesh = new Mesh(bg, bm);
    mesh.frustumCulled = false;
    mesh.renderOrder = 4;
    group.add(mesh);
  }

  return {
    group,
    dispose: () => {
      for (const x of geos) x.dispose();
      for (const x of own) x.dispose();
    },
  };
}
