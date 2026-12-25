// The whole 3D town as a three.js scene: the ground and the fixed things built once; the places, lots, decorations and
// projects rebuilt when what is built or bought changes (layoutKey), the shade on the ground and the grass with them; the light rig for day and
// night (a soft sun with shadows that follow the camera, a sky-and-ground fill, a few real lamp lights at night near
// the camera, glowing halos and fireflies). Characters are added by the engine.

import { BufferGeometry, CanvasTexture, DirectionalLight, Float32BufferAttribute, Group, HemisphereLight, LineSegments, Mesh, MeshBasicMaterial, Object3D, PointLight, Points, PointsMaterial, AdditiveBlending, Scene, type Material, Color } from 'three';
import { BUS_THING, groundHeight, type ActivitySpotId, type PlaceId, type TownWorld } from '../../../../data/townWorld';
import { extraDecorSpots } from '../../engine/extraDecor';
import type { StageState } from '../../engine/sim';
import { hash2, middleOf } from './coords';
import { cropsKey, fireflySpots, lamps, layoutKey, lotState, mapTrees, mapTreeSteps, natureOf, nearestLamps, standingOf, type Lamp, type TreeSpot } from './layout';
import { CABLE_ORDER, makeMaterials, type Materials } from './materials';
import { Merge, shapes } from './merge';
import { buildTrees, freeTreeShapes, type Nature } from './nature';
import { lightRig, windowGlow, C } from './palette3d';
import type { Aabb } from './pick3d';
import { buildInn, buildPlace, buildSite, type Thing } from './places3d';
import { buildCrops, buildDecorations, buildProject, buildProps, buildScenery, type Piece } from './props3d';
import { buildStreetFurniture } from './streetFurniture';
import { buildAvenueLamps, buildLampPools } from './avenues3d';
import { heroLights } from './landmarks';
import { buildGrowLandmarks, heroStep } from './grow3d';
import { furnitureStepsOf, GROW_ALL, GROW_STEPS, growWorldOf, propStepsOf, sceneryStepsOf } from '../../../../core/town/grow';
import { avenueSpots } from '../../../../core/town/avenueSpots';
import { buildTerrain, type Terrain } from './terrain';
import { backdropSteps, type Backdrop } from './backdrop';
import { makeSearchlights, type Searchlights } from './searchlights';
import type { CloudLight } from './clouds';
import { NOON_SUN, stepSun, type Vec3 } from '../../../../core/town/sunPath';
import { cityAir, srgb01 } from './skyLook';
import { cityLightLook, cityLightStrength, glintLook, seaSkyLook } from './seaLook';
import { gradeNow } from './gradeLook';
import { emptySlots, LAMP_FADE_S, stepLampSlots, type LampSlot } from './lampSlots';
import type { GfxFlags } from '../../../../core/town/graphics';
import { projectColliders } from '../../engine/sim';
import { buildGrowth, type Growth } from './growth';
import { lampPools, villageGrade } from './villageLight';
import { makeSkyDome, type DomeLook, type SkyDome } from './skyDome';

/** Real point lights kept at the lamps nearest the camera's target (a fixed number: no shader rebuilds). */
export const LAMP_LIGHTS = 6;
/**
 * The sun at noon (towards the viewer's left and behind the town: faces with doors are lit), the default direction
 * of the offscreen studios too. In the town the light moves over the day (core/town/sunPath.ts sunAt, setSun).
 */
const SUN_DIR = NOON_SUN;
/** The sun at dawn and dusk, and the light under cloud (setWeather). */
const SKY_GOLD = new Color('#ff9a58');
const SKY_GOLD_TOWN = new Color('#ffb070');
const NIGHT_BLUE = new Color('#4a5a78');
const NIGHT_BLUE_GROUND = new Color('#2a3348');
const NO_GRADE = { sat: 1, contrast: 1, hi: { x: 0, y: 0, z: 0 }, lo: { x: 0, y: 0, z: 0 } };
/** The light from all round at dusk: a rose-lilac sky above, a warm earth below. */
const DUSK_SKY = new Color('#d9a8c8');
const DUSK_GROUND = new Color('#9a6a50');
const SKY_GREY = new Color('#aab4c4');

/** A light's own right and up axes on the ground's plane (three's lookAt from the light to its target, up = +y). */
export interface LightBasis {
  dir: Vec3;
  right: Vec3;
  up: Vec3;
}

/** The basis of the sun's shadow camera for a direction towards the light (not straight up: MIN_ELEVATION < 90°). */
export function lightBasis(towards: Vec3): LightBasis {
  const l = Math.hypot(towards.x, towards.y, towards.z);
  const z = { x: towards.x / l, y: towards.y / l, z: towards.z / l };
  const h = Math.hypot(z.z, z.x);
  const x = { x: z.z / h, y: 0, z: -z.x / h };
  return { dir: z, right: x, up: { x: z.y * x.z - z.z * x.y, y: z.z * x.x - z.x * x.z, z: z.x * x.y - z.y * x.x } };
}
const NOON_BASIS = lightBasis(SUN_DIR);

/**
 * Where the shadow box centres for a view centred on `at` (ground): moved in whole texels along the light's own right
 * and up axes, so shadows stay put on the ground while the box follows the camera. `basis` is the light's as it is now
 * (it moves only in small steps: stepSun); `texelUp` the texel along its up axis (the box is shorter that way).
 */
export function shadowCenter(at: { x: number; z: number }, texel: number, basis: LightBasis = NOON_BASIS, texelUp = texel): { x: number; y: number; z: number } {
  const R = basis.right;
  const U = basis.up;
  const a = at.x * R.x + at.z * R.z;
  const b = at.x * U.x + at.z * U.z;
  const da = Math.round(a / texel) * texel - a;
  const db = Math.round(b / texelUp) * texelUp - b;
  return { x: at.x + da * R.x + db * U.x, y: da * R.y + db * U.y, z: at.z + da * R.z + db * U.z };
}
export { SUN_DIR };

/** How much a kind of tree's crown shades the grass under it (a bush stands on its own shade). */
const CROWN_SHADE: Readonly<Record<TreeSpot['kind'], number>> = { round: 1, blossom: 1, pine: 0.9, palm: 0.4, bush: 0 };
/** How strong the pools under the village's lamps are. */
const VILLAGE_POOLS = 0.42;

/** The shadow box's half size goes in steps of this many tiles (a zoom easing does not resize it every frame). */
const SHADOW_REACH_STEP = 2;

/** Something built in the dynamic layer, for the build animation, picking and fading. */
export interface Built {
  obj: Object3D;
  /** Decoration / project / place id ('' for fixed things) and its index: popOf(pop, index). */
  pop: string;
  index: number;
  /** The opaque merged body (swapped to the see-through material when it hides the player). */
  body: Mesh | null;
  box: Aabb;
  height: number;
  /** The strings of lights over the plaza. */
  strings?: boolean;
  /** A step of the town's growth rising (core/town/grow.ts): it grows up out of the ground, not out of a point. */
  rise?: boolean;
}

export interface PlaceView {
  id: PlaceId;
  built: boolean;
  site: boolean;
  /** Top above the ground (name tags), and its box (picking). */
  height: number;
  box: Aabb;
  centre: { x: number; z: number };
}

/** From this much night on the sun casts no shadow: weak moon / sun maps crawl as "đèn giật" on walls (owner 2026-12-11). */
const NO_SHADOW_NIGHT = 0.55;

const UP = (o: Object3D, cast: boolean) => {
  o.traverse((c) => {
    if (c instanceof Mesh) {
      c.castShadow = cast;
      c.receiveShadow = true;
    }
  });
};

function glowTexture(): CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  if (!x) return null;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

/** Every geometry of a model of the dynamic layer. */
function geosOf(t: Thing | Piece): BufferGeometry[] {
  const pc = t as Piece;
  return [t.body, t.glass, t.bulbs, pc.water, pc.sway, pc.lines].filter((g): g is BufferGeometry => !!g);
}

export class TownScene {
  readonly scene = new Scene();
  readonly mats: Materials;
  readonly world: TownWorld;
  readonly sun: DirectionalLight;
  readonly hemi: HemisphereLight;
  private readonly lights: PointLight[] = [];
  /** At night a wide, soft warm light over what the camera looks at: the town round the player reads warm, not murky. */
  private readonly warm: PointLight;
  private readonly staticGroup = new Group();
  private readonly dynamicGroup = new Group();
  private terrain: Terrain;
  /** The sea round the island and the mountains behind it (a world with a coast only). */
  private backdrop: Backdrop | null = null;
  /** The map's trees as far as the town has grown (growTrees: with the first layout). */
  private trees: Nature | null = null;
  /** Grass and flowers, round what stands (growth.ts; grown in backdropSteps, before the town is first drawn). */
  private readonly growth: Growth;
  /** The sky round the camera (skyDome.ts): one draw call, after everything opaque. */
  readonly dome: SkyDome;
  /** Where the camera was and how far off trees turn to their far shape (setView), for nature made later. */
  private view: { cam: { x: number; y: number; z: number }; far: number } | null = null;
  private lotTrees: Nature | null = null;
  /**
   * The village's trees come with its corners (core/town/grow.ts treeStep): the map's trees are drawn as far as the
   * town has grown when the page opened (`treesFor`: the step they were built for, GROW_ALL = all of them), and the
   * trees of a corner rising now in a few clusters of their own (`risingTrees`, gone at the next layout).
   */
  private treesFor = -1;
  private treeSteps: number[] | null = null;
  private risingTrees: Nature[] = [];
  private layoutFor = '';
  /** Geometry made for this layout only (the stones of empty lots). */
  private dynGeos: BufferGeometry[] = [];
  /**
   * The models of the dynamic layer kept from one layout to the next by what they are (a built place, a lot, the
   * fixed props, the decorations bought): buying one thing makes only that thing. `used` = the layout that used it
   * last (Infinity: made ahead of time, kept until used).
   */
  private kept = new Map<string, { pieces: (Thing | Piece)[]; used: number }>();
  private gen = 0;
  built: Built[] = [];
  readonly places = new Map<PlaceId, PlaceView>();
  readonly activities = new Map<ActivitySpotId, { box: Aabb; top: number; at: { x: number; z: number } }>();
  private lampList: Lamp[] = [];
  /** The pools of light under the village's lamps ("Đồ họa": with nightGlow, as Westbay's `pools`). */
  private villagePools: Mesh<BufferGeometry, MeshBasicMaterial> | null = null;
  private lightsAt = -1;
  /** The lamp lights' lamps and how far faded in (lampSlots.ts), the lamps nearest now, the last fade step's time. */
  private readonly lampSlots: LampSlot[] = emptySlots(LAMP_LIGHTS);
  private lampNear: Lamp[] = [];
  private lampT = -1;
  private halos: Points;
  private haloGeo = new BufferGeometry();
  private fireflies: Points;
  private glowTex: CanvasTexture | null;
  private night = 0;
  /** Shadows on for this level. Only the sun reads it: what stands always casts, so a level raised later finds it so. */
  private castShadows = true;
  /** "Đồ họa" (core/town/graphics.ts): the colour grade, the sea landmarks and the share of trees drawn. */
  private gfxGrade = true;
  private gfxSea = true;
  private gfxFar = 96;
  /** Westbay's night glow: a pool of light under every avenue lamp, soft halos on the hero buildings' lights. */
  private pools: Mesh | null = null;
  private heroHalos: Points | null = null;
  /** The steps the town has grown, as the last layout drew them (the heroes' halos follow). */
  private grown = GROW_ALL;
  private lightsFan: Searchlights | null = null;
  private gfxTrees = 1;
  private gfxLeafy = true;
  private gfxGlow = true;
  /** Westbay (asphalt streets): the city's own light and grade. */
  private readonly city: boolean;
  /** The light's direction as the shadows are drawn now (moved in small steps: setSun) and its strength (sunAt). */
  private basis = NOON_BASIS;
  private sunStrength = 1;
  /** The sun's intensity from the night and the weather, before its strength over the day. */
  private sunBase = 1;
  /** The wind (cloud shadows drift with it) and the time they last drifted. */
  private wind = 0;
  /** How cloudy (the moon's glints go under it) and the clouds' light as last set (setClouds; the backdrop comes later). */
  private cloudNow = 0;
  private cloudLight: CloudLight | null = null;
  private moonNow = { on: false, strength: 0 };
  /** The gold of dawn and dusk as last set (setWeather): the sea's glitter takes it. */
  private glowNow = 0;
  private driftT = -1;

  /** How high the ground is at a point (the hill; 0 elsewhere): what stands on it stands that much higher. */
  readonly lift = (x: number, z: number): number => groundHeight(x, z, this.world);

  constructor(world: TownWorld) {
    this.world = world;
    this.city = world.roads === 'asphalt';
    this.mats = makeMaterials();
    this.mats.shared.winVar.value = this.city ? 1 : 0;
    this.scene.name = 'town';
    this.scene.add(this.staticGroup, this.dynamicGroup);
    this.dome = makeSkyDome(this.mats.shared.weather.fogColour);
    this.scene.add(this.dome.mesh);
    this.terrain = buildTerrain(world, this.mats);
    this.staticGroup.add(this.terrain.group);
    this.growth = buildGrowth(world, this.mats, this.lift, this.terrain.ground.laneAt);
    this.staticGroup.add(this.growth.group);

    // the light rig
    this.hemi = new HemisphereLight('#ffffff', '#ffffff', 1);
    this.scene.add(this.hemi);
    this.sun = new DirectionalLight('#ffffff', 1);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.025;
    this.sun.shadow.radius = 3;
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 80;
    this.scene.add(this.sun, this.sun.target);
    for (let i = 0; i < LAMP_LIGHTS; i++) {
      const l = new PointLight('#ffbf6e', 0, 5.2, 1.25);
      l.castShadow = false;
      this.lights.push(l);
      this.scene.add(l);
    }
    this.warm = new PointLight('#ffc993', 0, 13, 1);
    this.warm.castShadow = false;
    this.scene.add(this.warm);
    // halos round the lamps and the fireflies: soft additive points
    this.glowTex = glowTexture();
    this.halos = new Points(this.haloGeo, new PointsMaterial({ color: '#ffc879', size: 1.5, map: this.glowTex, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: true }));
    this.halos.frustumCulled = false;
    this.scene.add(this.halos);
    this.fireflies = this.makeFireflies();
    this.scene.add(this.fireflies);
    if (this.city) this.makeNightGlow();
    this.setNight(0);
  }

  private makeNightGlow(): void {
    const pg = buildLampPools(this.world);
    if (pg) {
      this.pools = new Mesh(pg, new MeshBasicMaterial({ color: '#ffb867', map: this.glowTex, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending }));
      this.pools.frustumCulled = false;
      this.pools.renderOrder = 1;
      this.pools.name = 'lamp-pools';
      this.staticGroup.add(this.pools);
    }
    const pos = this.heroHaloSpots();
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    this.heroHalos = new Points(g, new PointsMaterial({ color: '#ffd9a0', size: 5, map: this.glowTex, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: true }));
    this.heroHalos.frustumCulled = false;
    this.heroHalos.name = 'hero-halos';
    this.scene.add(this.heroHalos);
  }

  private makeFireflies(): Points {
    const spots = fireflySpots(this.world);
    const pos: number[] = [];
    const seed: number[] = [];
    spots.forEach((s, i) => {
      for (let k = 0; k < 2; k++) {
        pos.push(s.x + (hash2(i, k, 7) - 0.5) * 0.8, this.lift(s.x, s.z) + 0.35 + hash2(i, k, 8) * 0.7, s.z + (hash2(i, k, 9) - 0.5) * 0.8);
        seed.push(hash2(i, k, 10) * 100);
      }
    });
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new Float32BufferAttribute(seed, 1));
    const mat = new PointsMaterial({ color: '#d9ff96', size: 0.16, map: this.glowTex, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: true });
    const time = this.mats.shared.time;
    const sway = this.mats.shared.sway;
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = time;
      s.uniforms.uSway = sway;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aSeed;\nuniform float uTime;\nuniform float uSway;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float ft = uTime * uSway * 0.6 + aSeed;
          transformed += vec3(sin(ft * 0.9) * 0.35, sin(ft * 1.3) * 0.18, cos(ft * 0.7) * 0.35);`,
        );
    };
    mat.customProgramCacheKey = () => 'town-fireflies';
    const p = new Points(g, mat);
    p.frustumCulled = false;
    return p;
  }

  /**
   * The ground's painting and the grass for what the last layout stood on it, in steps of a few milliseconds. The engine
   * runs them behind the loading card, before the town is first drawn; until then the lawn is bare and unpainted.
   */
  *groundSteps(): Generator<void, void, void> {
    yield* this.terrain.ground.steps();
    yield* this.growth.steps();
  }

  /**
   * The sea round the island and the mountains behind it (a world with a coast), made in an idle moment after the
   * town's first frame (about 50 ms of work: not in the long task that brings the town up) and put in the town by
   * showBackdrop once its shaders are compiled. In steps, for the frames between. Null when there is nothing to make.
   */
  *backdropSteps(): Generator<void, Group | null, void> {
    if (this.backdrop || !this.world.coast) return null;
    const made = yield* backdropSteps(this.world, this.mats);
    // (asked for twice at once: the first one done is the one kept)
    if (this.backdrop) {
      made.dispose();
      return null;
    }
    this.backdrop = made;
    if (this.city) {
      const s = this.world.size;
      this.lightsFan = makeSearchlights(s * 0.4, s * 0.1);
      this.backdrop.group.add(this.lightsFan.group);
    }
    this.applySea();
    if (this.cloudLight) this.backdrop.clouds.setSky(this.cloudLight);
    return this.backdrop.group;
  }

  showBackdrop(): void {
    if (this.backdrop && !this.backdrop.group.parent) this.staticGroup.add(this.backdrop.group);
  }

  /** Rebuild the places, lots, decorations and projects when what is built or bought changed. */
  setLayout(state: StageState): boolean {
    const key = layoutKey(state);
    if (key === this.layoutFor) {
      this.updateGlass(state);
      return false;
    }
    this.layoutFor = key;
    this.clearDynamic();
    this.gen++;
    const world = this.world;
    const add = (t: Thing | Piece, pop: string, index: number, cast = true): Built | null => {
      const obj = new Group();
      // on the hill a thing stands where the ground is under its middle (the seats of a bench too: engine3d place)
      const y = this.lift(t.x, t.z);
      obj.position.set(t.x, y, t.z);
      obj.rotation.y = t.ry;
      let body: Mesh | null = null;
      if (t.body) {
        body = new Mesh(t.body, this.mats.std);
        obj.add(body);
      }
      const glow = 'glass' in t ? t.glass : null;
      if (glow) {
        const lit = pop && world.places.some((q) => q.id === pop) ? windowGlow(state.lit[pop] ?? 0) : 0.8;
        const gm = new Mesh(glow, this.mats.glass(lit));
        gm.userData.glass = true;
        obj.add(gm);
      }
      if (t.bulbs) {
        obj.add(new Mesh(t.bulbs, this.mats.bulb));
      }
      const pc = t as Piece;
      if (pc.water) {
        const w = new Mesh(pc.water, this.mats.water);
        w.renderOrder = 2;
        obj.add(w);
      }
      if (pc.sway) {
        obj.add(new Mesh(pc.sway, this.mats.sway));
      }
      if (pc.lines) {
        const lines = new LineSegments(pc.lines, this.mats.cable);
        lines.renderOrder = CABLE_ORDER;
        obj.add(lines);
      }
      if (obj.children.length === 0) return null;
      UP(obj, cast);
      this.dynamicGroup.add(obj);
      const b: Built = {
        obj,
        pop,
        index,
        body,
        height: t.height,
        box: { min: { x: t.x - t.hx, y, z: t.z - t.hz }, max: { x: t.x + t.hx, y: y + t.height, z: t.z + t.hz } },
      };
      if (pc.bob) obj.userData.bob = true;
      if (pc.strings) b.strings = true;
      this.built.push(b);
      return b;
    };
    this.places.clear();
    const lotTrees: TreeSpot[] = [];
    const stones = new Merge();
    for (const p of world.places) {
      const s = lotState(p.id, state);
      const centre = { x: p.x + p.w / 2, z: p.y + p.d / 2 };
      if (s === 'built') {
        const t = this.reuse('place:' + p.id, () => [buildPlace(p)])[0] as Thing;
        add(t, p.id, 0);
        this.places.set(p.id, { id: p.id, built: true, site: false, height: t.height, centre, box: { min: { x: p.x + 0.1, y: 0, z: p.y + 0.1 }, max: { x: p.x + p.w - 0.1, y: t.height, z: p.y + p.d - 0.1 } } });
      } else if (s === 'site') {
        const t = this.reuse('site:' + p.id, () => [buildSite(p)])[0] as Thing;
        add(t, '', 0);
        this.places.set(p.id, { id: p.id, built: false, site: true, height: t.height, centre, box: { min: { x: p.x, y: 0, z: p.y }, max: { x: p.x + p.w, y: t.height, z: p.y + p.d } } });
      } else {
        const n = natureOf(p);
        lotTrees.push(...n.trees);
        for (const st of n.stones) stones.add(shapes.blob(0.16, 1), C.rock, { x: st.x, y: 0.05 + this.lift(st.x, st.z), z: st.z, s: [st.s * 1.3, st.s * 0.8, st.s], ry: st.x * 3 });
        this.places.set(p.id, { id: p.id, built: false, site: false, height: 0, centre, box: { min: { x: p.x, y: 0, z: p.y }, max: { x: p.x + p.w, y: 0, z: p.y + p.d } } });
      }
    }
    if (lotTrees.length > 0) {
      this.lotTrees = this.asSeen(buildTrees(lotTrees, this.mats, true, this.lift, this.city));
      this.dynamicGroup.add(this.lotTrees.group);
    }
    const sg = stones.build();
    if (sg) {
      const m = new Mesh(sg, this.mats.std);
      m.castShadow = true;
      m.receiveShadow = true;
      this.dynGeos.push(sg);
      this.dynamicGroup.add(m);
    }
    // the boarding house and the fixed things (the bus only with the bus stop)
    const innProp = world.props.find((q) => q.kind === 'inn');
    const pieces: { piece: Thing | Piece; prop: number }[] = [];
    if (innProp) {
      const inn = this.reuse('inn', () => { const t = buildInn(innProp.tiles, world.life?.inn.door); return t ? [t] : []; })[0] as Thing | undefined;
      if (inn) pieces.push({ piece: inn, prop: world.props.indexOf(innProp) });
    }
    const station = state.built.includes('station');
    const props = this.reuse('props:' + station, () => buildProps(world, station)) as Piece[];
    // as far as the town has grown with the xu earned (core/town/grow.ts): the village's lanterns, signs and stalls
    // come with their corner; one of a corner rising now is added with the rest of its step below
    const grown = Math.max(0, Math.min(GROW_ALL, state.grown ?? GROW_ALL));
    const risen = Math.max(0, Math.min(grown, state.risen ?? grown));
    const propSteps = propStepsOf(world);
    for (const pc of props) if (propSteps[pc.index] <= risen) pieces.push({ piece: pc, prop: pc.index });
    const propBuilt = new Map<number, Built>();
    for (const { piece, prop } of pieces) {
      const b = add(piece, '', 0, world.props[prop]?.kind !== 'pier');
      if (b) propBuilt.set(prop, b);
    }
    // the bus pops up with the bus stop
    for (const [i, b] of propBuilt) if (world.props[i]?.kind === 'bus') b.pop = 'station';
    // the farm field's crops: the learner's review cards as they stand
    const crops = this.reuse('crops:' + cropsKey(state.farm), () => {
      const c = buildCrops(world, state.farm);
      return c ? [c] : [];
    }) as Piece[];
    for (const pc of crops) add(pc, '', 0, false);
    // the scenery: the barn, the well, hay bales, fences, hedges, stones, bushes, ducks; Westbay's blocks, its hero
    // buildings and sea landmarks. As far as the town has grown with the xu earned (core/town/grow.ts): the steps seen
    // before are merged, a step rising now has pieces of its own (pop 'grow:<step>', engine3d grow) until the next visit
    const steps = sceneryStepsOf(world);
    this.growTrees(risen);
    const furnitureSteps = furnitureStepsOf(world);
    const scenery = this.reuse('scenery:' + risen, () => buildScenery(world, risen < GROW_ALL ? (i) => steps[i] <= risen : undefined)) as Piece[];
    for (const pc of scenery) add(pc, '', 0);
    for (const pc of this.reuse('landmarks:' + risen, () => buildGrowLandmarks(world, (k) => k <= risen, false)) as Piece[]) this.addMark(add(pc, '', 0, false));
    const fresh: Piece[] = [];
    const gw = growWorldOf(world);
    for (let k = risen + 1; k <= grown; k++) {
      if (GROW_STEPS[k - 1].world !== gw) continue;
      const own = this.reuse('scenery+' + k, () => buildScenery(world, (i) => steps[i] === k)) as Piece[];
      const marks = this.reuse('landmarks+' + k, () => buildGrowLandmarks(world, (s) => s === k, true)) as Piece[];
      // the village's: its lanterns, signs and stalls, its street things, its trees (in a few clusters)
      const things = props.filter((pc) => propSteps[pc.index] === k);
      const street = furnitureSteps.includes(k) ? (this.reuse('furniture+' + k, () => buildStreetFurniture(world, (i) => furnitureSteps[i] === k)) as Piece[]) : [];
      const groves = this.risingGroves(k);
      fresh.push(...own);
      // nearest the middle of the step first, then outwards
      type Up = { x: number; z: number; rise: (index: number) => Built | null; mark: boolean };
      const piece = (pc: Piece, mark: boolean): Up => ({ x: pc.x, z: pc.z, mark, rise: (i) => add(pc, 'grow:' + k, i, !mark) });
      const all: Up[] = [...own.map((pc) => piece(pc, false)), ...things.map((pc) => piece(pc, false)), ...street.map((pc) => piece(pc, false)), ...marks.map((pc) => piece(pc, true))];
      for (const g of groves) all.push({ x: g.x, z: g.z, mark: false, rise: (i) => this.addGrove(g, 'grow:' + k, i) });
      const cx = all.reduce((a, e) => a + e.x, 0) / Math.max(1, all.length);
      const cz = all.reduce((a, e) => a + e.z, 0) / Math.max(1, all.length);
      all.sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz));
      // (the engine keeps a step's pop for about a dozen pieces' stagger: the rest rise with the twelfth)
      all.forEach((e, i) => {
        const b = e.rise(Math.min(i, 11));
        if (b) b.rise = true;
        if (e.mark) this.addMark(b);
      });
    }
    if (grown !== this.grown) {
      this.grown = grown;
      this.setHeroHalos();
    }
    // where the lit city stands, for its streaks on the night sea (sea.ts): the built lots and Westbay's blocks and towers
    const boxes = Array.from(this.places.values(), (v) => v.box);
    for (const pc of [...scenery, ...fresh]) if (pc.height > 0) boxes.push({ min: { x: pc.x - pc.hx, y: 0, z: pc.z - pc.hz }, max: { x: pc.x + pc.hx, y: pc.height, z: pc.z + pc.hz } });
    const lit = cityLightLook(boxes, world.size);
    if (lit) this.mats.shared.cityLight.at.value.set(lit[0], lit[1], lit[2], lit[3]);
    // the street furniture: bins, bike racks, post boxes, crates… merged by chunks (streetFurniture.ts)
    const furnitureCut = furnitureSteps.some((k) => k > risen) ? risen : GROW_ALL;
    for (const pc of this.reuse('furniture:' + furnitureCut, () => buildStreetFurniture(world, furnitureCut < GROW_ALL ? (i) => furnitureSteps[i] <= furnitureCut : undefined)) as Piece[]) add(pc, '', 0);
    // Westbay's avenue lamps (avenues.ts): rows along the main streets, merged by chunks
    for (const pc of this.reuse('avenue-lamps', () => buildAvenueLamps(world)) as Piece[]) add(pc, '', 0);
    this.activities.clear();
    for (const [id, spot] of Object.entries(world.activities ?? {}) as [ActivitySpotId, NonNullable<TownWorld['activities']>[ActivitySpotId]][]) {
      // the bus is a thing only while it stands there (with the bus station)
      if (id === BUS_THING && !station) continue;
      // a thing to use (a bench, the radio: townWorld WORLD_THINGS) gives its own box, raised with the ground
      if (spot.box) {
        const q = spot.box;
        const g = groundHeight(q.x, q.y, world);
        this.activities.set(id, { box: { min: { x: q.x - q.w / 2, y: g, z: q.y - q.d / 2 }, max: { x: q.x + q.w / 2, y: g + q.h, z: q.y + q.d / 2 } }, top: g + q.h, at: { x: q.x, z: q.y } });
        continue;
      }
      const i = world.props.findIndex((q) => q.kind === spot.prop);
      const b = propBuilt.get(i);
      const prop = world.props[i];
      if (!b || !prop) continue;
      const at = prop.at ?? middleOf(prop.tiles);
      if (!at) continue;
      // the pier lies flat on the water: a box over its planks
      const box = prop.kind === 'pier' ? { min: { x: at.x - 1.15, y: -0.2, z: at.y - 0.32 }, max: { x: at.x + 0.15, y: 0.25, z: at.y + 0.32 } } : b.box;
      this.activities.set(id, { box, top: b.height, at: { x: at.x, z: at.y } });
    }
    // what the learner bought, and the projects
    const square = state.built.includes('square');
    const decor = this.reuse('decor:' + square + ':' + state.decorations.join(','), () => buildDecorations(world, state.decorations, square)) as Piece[];
    for (const pc of decor) add(pc, pc.pop, pc.index, pc.pop !== 'lilies');
    for (const id of state.extraDecor ?? []) {
      const spots = extraDecorSpots(id);
      if (!spots) continue;
      for (const pc of this.reuse('proj:' + id, () => buildProject(id, spots.map((s) => s.at))) as Piece[]) add(pc, id, pc.index, id !== 'proj-lake-lights');
    }
    // lamps, halos
    this.lampList = lamps(world, state);
    const hp: number[] = [];
    for (const l of this.lampList) hp.push(l.x, l.y, l.z);
    for (const b of this.built) {
      if (b.strings) {
        // the string lights: a soft wide glow over the plaza
        hp.push(b.obj.position.x, 1.5, b.obj.position.z);
      }
    }
    if (!this.city) {
      const g = lampPools(this.lampList, this.lift);
      if (this.villagePools) {
        this.villagePools.geometry.dispose();
        this.villagePools.geometry = g;
      } else {
        this.villagePools = new Mesh(g, new MeshBasicMaterial({ color: '#ffb35c', map: this.glowTex, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending }));
        this.villagePools.frustumCulled = false;
        this.villagePools.renderOrder = 1;
        this.villagePools.name = 'village-pools';
        this.villagePools.visible = this.gfxGlow;
        this.scene.add(this.villagePools);
      }
      this.villagePools.material.opacity = VILLAGE_POOLS * lightRig(this.night).lamps;
    }
    // the shade at the foot of what stands, and the grass round it
    const st = standingOf(world, state, projectColliders(state.extraDecor));
    this.terrain.ground.stand([...st.solid, ...st.trunks], st.trees.filter((t) => t.kind !== 'bush').map((t) => ({ x: t.x, z: t.z, k: CROWN_SHADE[t.kind] })));
    this.growth.stand(st);
    this.haloGeo.dispose();
    this.haloGeo = new BufferGeometry();
    this.haloGeo.setAttribute('position', new Float32BufferAttribute(hp, 3));
    this.halos.geometry = this.haloGeo;
    this.lightsAt = -1;
    this.prune();
    return true;
  }

  /** Trees made now, drawn as "Đồ họa" and the camera have them (setGfx, setView). */
  private asSeen(n: Nature): Nature {
    n.setShare?.(this.gfxTrees);
    if (this.view) n.lod?.(this.view.cam, this.view.far, this.gfxLeafy);
    return n;
  }

  /** Every group of trees in the town now. */
  private *woods(): Generator<Nature> {
    if (this.trees) yield this.trees;
    if (this.lotTrees) yield this.lotTrees;
    yield* this.risingTrees;
  }

  /**
   * The map's trees as far as the town had grown when the page opened (`risen`): made with the first layout, and again
   * only when that cut changes what is drawn (never for Westbay, whose trees are always there). At full growth they are
   * the very same cells as before: the draw calls are those of a town that does not grow.
   */
  private growTrees(risen: number): void {
    const steps = (this.treeSteps ??= mapTreeSteps(this.world));
    const cut = steps.some((k) => k > risen) ? risen : GROW_ALL;
    if (cut === this.treesFor) return;
    this.treesFor = cut;
    if (this.trees) {
      this.staticGroup.remove(this.trees.group);
      this.trees.dispose();
    }
    const all = mapTrees(this.world);
    const kept = cut < GROW_ALL ? all.filter((_, i) => steps[i] <= cut) : all;
    this.trees = this.asSeen(buildTrees([...kept, ...avenueSpots(this.world).trees], this.mats, true, this.lift, this.city));
    this.staticGroup.add(this.trees.group);
  }

  /** The trees of step `k` in up to six clusters, nearest the middle first (each rises as one piece). */
  private risingGroves(k: number): { x: number; z: number; spots: TreeSpot[] }[] {
    const steps = (this.treeSteps ??= mapTreeSteps(this.world));
    const spots = mapTrees(this.world).filter((_, i) => steps[i] === k);
    if (spots.length === 0) return [];
    // by angle round their middle: each cluster a slice of the corner, so the trees come up as a ring going round
    const cx = spots.reduce((a, t) => a + t.x, 0) / spots.length;
    const cz = spots.reduce((a, t) => a + t.z, 0) / spots.length;
    const n = Math.min(6, Math.ceil(spots.length / 6));
    const out = Array.from({ length: n }, () => ({ x: 0, z: 0, spots: [] as TreeSpot[] }));
    for (const t of spots) {
      const a = (Math.atan2(t.z - cz, t.x - cx) + Math.PI) / (Math.PI * 2);
      out[Math.min(n - 1, Math.floor(a * n))].spots.push(t);
    }
    return out
      .filter((g) => g.spots.length > 0)
      .map((g) => ({ spots: g.spots, x: g.spots.reduce((a, t) => a + t.x, 0) / g.spots.length, z: g.spots.reduce((a, t) => a + t.z, 0) / g.spots.length }));
  }

  /** A cluster of trees rising with its step: its own few instanced meshes, under one object that grows up out of the ground. */
  private addGrove(g: { x: number; z: number; spots: TreeSpot[] }, pop: string, index: number): Built {
    const nature = this.asSeen(buildTrees(g.spots, this.mats, true, this.lift, this.city));
    this.risingTrees.push(nature);
    const y = this.lift(g.x, g.z);
    const obj = new Group();
    obj.position.set(g.x, y, g.z);
    nature.group.position.set(-g.x, -y, -g.z);
    obj.add(nature.group);
    this.dynamicGroup.add(obj);
    let hx = 0.5;
    let hz = 0.5;
    for (const t of g.spots) {
      hx = Math.max(hx, Math.abs(t.x - g.x) + 0.5);
      hz = Math.max(hz, Math.abs(t.z - g.z) + 0.5);
    }
    const height = 2;
    const b: Built = { obj, pop, index, body: null, height, box: { min: { x: g.x - hx, y, z: g.z - hz }, max: { x: g.x + hx, y: y + height, z: g.z + hz } } };
    this.built.push(b);
    return b;
  }

  /** The models for `key`: kept ones, or made now (and kept). */
  private reuse(key: string, make: () => (Thing | Piece)[]): (Thing | Piece)[] {
    let e = this.kept.get(key);
    if (!e) {
      e = { pieces: make(), used: this.gen };
      this.kept.set(key, e);
    }
    e.used = this.gen;
    return e.pieces;
  }

  /**
   * A hero building or sea landmark (./grow3d.ts) in the layout: the sea's ones follow "Đồ họa" (applySea), on their
   * meshes so a rising one's pop keeps its own visibility.
   */
  private addMark(b: Built | null): void {
    if (!b) return;
    b.obj.userData.mark = true;
    this.applySeaTo(b);
  }

  private applySeaTo(b: Built): void {
    const sea = b.obj.position.x > this.world.size;
    if (!sea) return;
    b.obj.userData.sea = true;
    for (const c of b.obj.children) c.visible = this.gfxSea;
  }

  /** The heroes' lights as far as the town has grown. */
  private heroHaloSpots(): number[] {
    return heroLights((h) => heroStep(h) <= this.grown).flatMap((l) => [l.x, l.y, l.z]);
  }

  private setHeroHalos(): void {
    if (!this.heroHalos) return;
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.heroHaloSpots(), 3));
    this.heroHalos.geometry.dispose();
    this.heroHalos.geometry = g;
  }

  /** Free the models the last layout did not use (a house cannot be un-built, but decorations change as a set). */
  private prune(): void {
    for (const [key, e] of this.kept) {
      if (e.used >= this.gen) continue;
      for (const pc of e.pieces) for (const g of geosOf(pc)) g.dispose();
      this.kept.delete(key);
    }
  }

  /**
   * Make a place's model ahead of time (idle time after the town shows), so buying it builds nothing new on the
   * click. False when it was made already.
   */
  prebuild(id: PlaceId): boolean {
    const p = this.world.places.find((q) => q.id === id);
    if (!p || this.kept.has('place:' + id)) return false;
    this.kept.set('place:' + id, { pieces: [buildPlace(p)], used: Number.POSITIVE_INFINITY });
    return true;
  }

  /** Windows glow by each place's share of lines understood: the glass material follows `lit`. */
  private updateGlass(state: StageState): void {
    for (const b of this.built) {
      if (!b.pop || !this.places.get(b.pop as PlaceId)?.built) continue;
      const g = windowGlow(state.lit[b.pop] ?? 0);
      for (const c of b.obj.children) if (c instanceof Mesh && c.userData.glass) c.material = this.mats.glass(g);
    }
  }

  private clearDynamic(): void {
    for (const g of this.dynGeos) g.dispose();
    this.dynGeos = [];
    this.lotTrees?.dispose();
    this.lotTrees = null;
    for (const n of this.risingTrees) n.dispose();
    this.risingTrees = [];
    this.dynamicGroup.clear();
    this.built = [];
  }

  /** "Đồ họa" (core/town/graphics.ts): the colour grade, how many trees are drawn, the things out at sea. */
  setGfx(f: GfxFlags): void {
    this.gfxGrade = f.grade;
    this.dome.setBanks(this.city && f.grade ? 0.8 : 0);
    this.gfxSea = f.seaLandmarks;
    this.gfxFar = f.farCityReach;
    this.mats.shared.glowWin.value = f.nightGlow ? 1 : 0;
    this.gfxGlow = f.nightGlow;
    if (this.pools) this.pools.visible = f.nightGlow;
    if (this.villagePools) this.villagePools.visible = f.nightGlow;
    if (this.heroHalos) this.heroHalos.visible = f.nightGlow;
    this.gfxTrees = f.treeShare;
    this.gfxLeafy = f.leafyNear;
    this.mats.shared.facadeLite.value = f.facadeLite ? 1 : 0;
    for (const n of this.woods()) this.asSeen(n);
    this.growth.setShare?.(f.grassShare);
    this.applySea();
    // the grade is in the uniforms set by setWeather: set them again now
    this.setWeather(this.cloudNow, this.glowNow);
  }

  private applySea(): void {
    for (const b of this.built) if (b.obj.userData.mark) this.applySeaTo(b);
    if (this.lightsFan && !this.gfxSea) this.lightsFan.group.visible = false;
    this.backdrop?.farCity?.setReach(this.gfxFar);
  }

  /** Shadows off on a weak device (the sun still lights). */
  setShadows(on: boolean, size = 2048): void {
    this.castShadows = on;
    this.sun.castShadow = on && this.night < NO_SHADOW_NIGHT;
    if (this.sun.shadow.mapSize.x !== size) {
      this.sun.shadow.mapSize.set(size, size);
      this.sun.shadow.map?.dispose();
      this.sun.shadow.map = null;
    }
  }

  /** Towards the light that casts shadows now, or null: nothing does. */
  shadowsFrom(): Vec3 | null {
    return this.sun.castShadow ? this.basis.dir : null;
  }

  /** Day (0) to night (1): the light rig, the windows, the lamps, halos and fireflies. */
  setNight(k: number): void {
    this.night = k;
    this.paintMoon();
    this.paintGlint();
    const rig = lightRig(k, this.city);
    this.hemi.color.set(rig.hemiSky);
    this.hemi.groundColor.set(rig.hemiGround);
    // (Westbay: less light from all round and a stronger sun, so the towers have a lit side and a dark side)
    this.hemi.intensity = rig.hemi * (this.city ? 0.82 : 1);
    this.sun.color.set(rig.sunColor);
    this.sunBase = rig.sun * (this.city ? 1.1 : 1);
    this.sun.intensity = this.sunBase * this.sunStrength;
    // night: kill sun shadows (NO_SHADOW_NIGHT)
    if (this.castShadows) this.sun.castShadow = k < NO_SHADOW_NIGHT;
    this.mats.setNight(k);
    this.mats.shared.cityLight.k.value = this.mats.shared.cityLight.at.value.w > 0 ? cityLightStrength(k, this.city) : 0;
    // the lamps' lights, the halos and the fireflies stay in the scene day and night, only their strength changes:
    // switching a light or an object on or off would rebuild every shader (a freeze of a second or more)
    (this.halos.material as PointsMaterial).opacity = 0.75 * rig.lamps;
    (this.fireflies.material as PointsMaterial).opacity = Math.max(0, (k - 0.5) * 2);
    if (this.villagePools) this.villagePools.material.opacity = VILLAGE_POOLS * rig.lamps;
    if (this.pools) (this.pools.material as MeshBasicMaterial).opacity = 0.5 * rig.lamps;
    if (this.heroHalos) (this.heroHalos.material as PointsMaterial).opacity = 0.7 * rig.lamps;
    // the warm light round the walker: the town's small houses only. In Westbay it lit each tower's wall as the walker
    // passed and let it go behind them (owner, 2026-12-11: "nhân vật đi qua là nó lập loè thay đổi màu sắc"); the
    // pools under its avenue lamps light the street there.
    this.warm.intensity = this.city ? 0 : 1.1 * rig.lamps;
    if (rig.lamps <= 0) for (const l of this.lights) l.intensity = 0;
    else this.lightsAt = -1;
  }

  get nightAmount(): number {
    return this.night;
  }

  /**
   * The weather and the hour on top of the night's own light (core/town/sky.ts; call after setNight, which starts
   * from the rig again): under cloud the sun is dimmer and greyer and the light from all round cooler; at dawn and
   * dusk the sun is gold.
   */
  setWeather(cloud: number, glow: number): void {
    this.cloudNow = cloud;
    this.glowNow = glow;
    this.paintMoon();
    this.paintGlint();
    const rig = lightRig(this.night, this.city);
    const day = 1 - this.night;
    // (Westbay's own look: a deeper gold at dusk and a rose-lilac fill)
    this.sun.color.set(rig.sunColor).lerp(this.city ? SKY_GOLD : SKY_GOLD_TOWN, Math.min(1, glow) * (this.city ? 0.85 : 0.8)).lerp(SKY_GREY, cloud * 0.6);
    // city day: hotter sun / clearer air so cinema doesn't read as a muddy diorama (owner 2026-12-11 "xấu vãi")
    this.sunBase = rig.sun * (this.city ? 1.45 : 1) * (1 - 0.62 * cloud * (0.4 + 0.6 * day)) * (1 - 0.18 * glow);
    this.sun.intensity = this.sunBase * this.sunStrength;
    this.sun.shadow.intensity = 1 - 0.45 * cloud;
    this.hemi.color.set(rig.hemiSky).lerp(this.city ? DUSK_SKY : SKY_GOLD_TOWN, glow * (this.city ? 0.45 : 0.25)).lerp(SKY_GREY, cloud * 0.5);
    if (this.city) this.hemi.groundColor.set(rig.hemiGround).lerp(DUSK_GROUND, glow * 0.5);
    if (this.city) {
      this.hemi.color.lerp(NIGHT_BLUE, 0.55 * this.night);
      this.hemi.groundColor.lerp(NIGHT_BLUE_GROUND, 0.55 * this.night);
    }
    // the colour grade of the hour (gradeLook.ts, villageLight.ts), in the shaders of everything that takes the mist
    const gr = !this.city ? villageGrade(this.night, glow, cloud) : this.gfxGrade ? gradeNow(this.night, glow, cloud) : NO_GRADE;
    const w = this.mats.shared.weather;
    w.grade.value.set(gr.sat, gr.contrast);
    w.gradeHi.value.set(gr.hi.x, gr.hi.y, gr.hi.z);
    w.gradeLo.value.set(gr.lo.x, gr.lo.y, gr.lo.z);
    this.hemi.intensity = rig.hemi * (this.city ? (day > 0.5 ? 1.05 : 0.88) : 1) * (1 - 0.12 * cloud);
  }

  /**
   * Where the light comes from (towards it, unit) and how strong it is (core/town/sunPath.ts sunAt): the sun's arc by
   * day, the moon's at night. The shadows are re-aimed only once it has turned by a fraction of a degree (stepSun), and
   * their snapping (shadowCenter) uses the basis of that held direction, so they never shimmer from frame to frame.
   */
  setSun(towards: Vec3, strength: number, moon = false): void {
    // the moon's glints on the water follow its own direction every frame (they do not shimmer like shadows)
    if (moon) this.mats.shared.moon.value.set(towards.x, towards.y, towards.z, this.mats.shared.moon.value.w);
    // the sea's glitter follows the sun by day and the moon by night (sea.ts)
    const g = this.mats.shared.glint.value;
    g.set(towards.x, towards.y, towards.z, g.w);
    if (moon !== this.moonNow.on || strength !== this.moonNow.strength) {
      this.moonNow = { on: moon, strength };
      this.paintMoon();
      this.paintGlint();
    }
    const next = stepSun(this.basis.dir, towards);
    if (next !== this.basis.dir) this.basis = lightBasis(next);
    if (strength !== this.sunStrength) {
      this.sunStrength = strength;
      this.sun.intensity = this.sunBase * strength;
    }
  }

  /** How bright the moon's glints on the water are: only at night, the moon up, through the cloud there is. */
  private paintMoon(): void {
    const m = this.mats.shared.moon.value;
    m.w = this.moonNow.on ? this.moonNow.strength * this.night * (1 - 0.92 * this.cloudNow) : 0;
  }

  /** How bright the sea's glitter is and its colour (seaLook.ts glintLook): the sun's or the moon's, the hour's, the cloud's. */
  private paintGlint(): void {
    const l = glintLook({ moon: this.moonNow.on, strength: this.moonNow.strength, night: this.night, cloud: this.cloudNow, glow: this.glowNow });
    this.mats.shared.glint.value.w = l.w;
    this.mats.shared.glintColour.value.setRGB(l.r, l.g, l.b);
  }

  /**
   * The clouds the camera can see (clouds.ts, on the backdrop): how many, how grey, lit by dawn and dusk, dim at
   * night. Kept for a backdrop made later.
   */
  setClouds(l: CloudLight): void {
    this.cloudLight = l;
    this.backdrop?.clouds.setSky(l);
  }

  /**
   * Where the camera is and how far off a tree is drawn in its far shape (nature.ts treeLod): far cells of trees
   * draw their lighter shape (at the lighter levels all of them do), far cells of grass and flowers nothing. Each
   * frame, before the town is drawn.
   */
  setView(cam: { x: number; y: number; z: number }, far: number): void {
    if (this.view) {
      this.view.cam.x = cam.x;
      this.view.cam.y = cam.y;
      this.view.cam.z = cam.z;
      this.view.far = far;
    } else this.view = { cam: { x: cam.x, y: cam.y, z: cam.z }, far };
    // (every frame: no `woods()`, which makes an object a tree group for the garbage collector)
    this.trees?.lod?.(cam, far, this.gfxLeafy);
    this.lotTrees?.lod?.(cam, far, this.gfxLeafy);
    for (const n of this.risingTrees) n.lod?.(cam, far, this.gfxLeafy);
    this.growth.lod?.(cam, far, this.gfxLeafy);
  }

  /** What the sky dome shows (skyDome.ts domeLook) and its clock (held still for a still stage). */
  setSky(look: DomeLook, t: number): void {
    this.dome.set(look);
    this.dome.tick(t);
    // the sea mirrors the same sky (sea.ts)
    const m = seaSkyLook({ top: look.top, low: look.low, glow: look.glow, glowColour: look.glowColour, sun: look.sun });
    const ss = this.mats.shared.seaSky;
    ss.top.value.setRGB(m.top[0], m.top[1], m.top[2]);
    ss.low.value.setRGB(m.low[0], m.low[1], m.low[2]);
    ss.glow.value.set(m.glow[0], m.glow[1], m.glow[2], m.glow[3]);
    ss.sun.value.set(m.sunXZ[0], m.sunXZ[1]);
  }

  /** The light's direction as the shadows are drawn now (unit, towards it). */
  get sunDirection(): Vec3 {
    return this.basis.dir;
  }

  /**
   * The air and the ground (weather3d.ts): how wet (0 … 1), how misty (0 … 1), the mist's colour (the horizon's),
   * the sky's colour that wet ground reflects, how dark cloud shadows are (0 = none) and the wind they drift with.
   */
  setAir(a: { wet: number; haze: number; mist: string; sky: string; shade: number; wind: number }): void {
    const w = this.mats.shared.weather;
    w.wet.value = a.wet;
    // (Westbay's air is never quite clear: skyLook.ts cityAir)
    if (this.city) {
      const air = cityAir(srgb01(a.mist), a.haze, this.night, this.glowNow);
      w.haze.value = air.haze;
      w.fogColour.value.set(air.fog[0], air.fog[1], air.fog[2]);
    } else {
      // (a breath of haze by day even when it is clear, so the far trees stand behind the near ones)
      w.haze.value = Math.max(a.haze, 0.2 * (1 - this.night));
      const [r0, g0, b0] = srgb01(a.mist);
      w.fogColour.value.set(r0, g0, b0);
    }
    w.skyRefl.value.set(a.sky).multiplyScalar(0.55);
    w.cloud.value.z = a.shade;
    this.wind = a.wind;
  }

  /**
   * Each frame: the sun's shadow box follows what the camera looks at (snapped to its texels, so shadows do not
   * crawl), the real lamp lights move to the lamps nearest it, balloons bob.
   */
  update(t: number, at: { x: number; z: number }, reach: number, still: boolean): void {
    if (this.lightsFan && this.gfxSea) this.lightsFan.update(this.night, t);
    const r = Math.max(6, reach);
    const cam = this.sun.shadow.camera;
    // snapped in the light's own view (its right and up axes), not along the ground's x and z: the sun is slanted, so
    // a whole world texel along x is a fraction of a shadow texel, and every shadow edge crawled and shimmered while
    // the camera followed a walker (2026-11-22, "nhân vật di chuyển cứ rung rung"). The size of the box is held in
    // steps too, so a zoom easing in does not resample every shadow each frame.
    const rq = Math.ceil(r / SHADOW_REACH_STEP) * SHADOW_REACH_STEP;
    const B = this.basis;
    // along the light's up axis the box covers what is in view on the ground (its height there is the ground's depth
    // times the sun's height) and a margin for walls and roofs: a low sun would otherwise stretch the box over the
    // ground far beyond the view and draw every caster there (dawn cost a third more draw calls)
    const rv = Math.min(rq, Math.ceil((rq * Math.max(0.2, B.dir.y) + 3) / SHADOW_REACH_STEP) * SHADOW_REACH_STEP);
    if (cam.right !== rq || cam.top !== rv) {
      cam.left = -rq;
      cam.right = rq;
      cam.top = rv;
      cam.bottom = -rv;
    }
    const texel = (2 * rq) / this.sun.shadow.mapSize.x;
    const texelUp = (2 * rv) / this.sun.shadow.mapSize.y;
    const { x: sx, y: sy, z: sz } = shadowCenter(at, texel, B, texelUp);
    const d = Math.max(30, rq + 6);
    cam.far = d * 2 + 10;
    cam.updateProjectionMatrix();
    this.sun.position.set(sx + B.dir.x * d, sy + B.dir.y * d, sz + B.dir.z * d);
    this.sun.target.position.set(sx, sy, sz);
    this.sun.target.updateMatrixWorld();
    this.warm.position.set(at.x, 3.6, at.z);
    // the mist is measured from what the camera looks at; cloud shadows drift with the wind (not with reduced motion)
    const w = this.mats.shared.weather;
    w.focus.value.set(at.x, this.lift(at.x, at.z), at.z);
    // night cinema: mist fills sooner so far towers become warm mass in navy air (AFK depth)
    const far = this.city ? (this.night > 0.4 ? 0.32 : 0.42) : 0.8;
    w.fogRange.value.set(1.5 + r * 0.06, 3 + r * far);
    if (!still && this.driftT >= 0 && w.cloud.value.z > 0) {
      const dt = Math.min(0.25, Math.max(0, t - this.driftT));
      const speed = 0.5 + 1.6 * this.wind;
      w.cloud.value.x -= dt * speed * 0.85;
      w.cloud.value.y -= dt * speed * 0.35;
    }
    this.backdrop?.clouds.tick(Math.min(0.25, Math.max(0, t - this.driftT)), this.wind, still);
    this.driftT = t;
    if (this.night > 0.05) {
      // which lamps are nearest: looked up every 0.3 s; the lights fade towards them every frame (lampSlots.ts: a
      // light moved at full strength was the walls flickering as the walker passed, owner 2026-12-11)
      if (this.lightsAt < 0 || t - this.lightsAt > 0.3) {
        this.lampNear = nearestLamps(this.lampList, at.x, at.z, LAMP_LIGHTS);
        this.lightsAt = t;
      }
      const dt = this.lampT < 0 ? LAMP_FADE_S : Math.min(0.25, Math.max(0, t - this.lampT));
      this.lampT = t;
      stepLampSlots(this.lampSlots, this.lampNear, dt);
      const rig = lightRig(this.night, this.city);
      this.lights.forEach((l, i) => {
        const s = this.lampSlots[i];
        if (!s?.lamp || s.k <= 0) {
          l.intensity = 0;
          return;
        }
        l.position.set(s.lamp.x, s.lamp.y - 0.05, s.lamp.z);
        l.intensity = 3.6 * s.lamp.k * rig.lamps * s.k;
      });
    }
    if (!still) {
      for (const b of this.built) {
        if (!b.obj.userData.bob) continue;
        b.obj.rotation.z = Math.sin(t * 1.1 + b.index) * 0.04;
        b.obj.rotation.x = Math.cos(t * 0.9 + b.index * 2) * 0.03;
      }
    }
  }

  private hot: string | null = null;

  /** The place (or lot on offer) under the pointer is drawn a little brighter. */
  highlight(id: string | null): void {
    if (id === this.hot) return;
    this.hot = id;
    for (const b of this.built) {
      if (!b.body || b.body.material === this.mats.faded) continue;
      const v = id ? this.places.get(id as PlaceId) : undefined;
      const on = !!v && (b.pop === id || (!v.built && b.pop === '' && b.obj.position.x === v.centre.x && b.obj.position.z === v.centre.z));
      b.body.material = on ? this.mats.hot : this.mats.std;
    }
  }

  /** The materials whose see-through copy hides a house in front of the player. */
  fade(b: Built, on: boolean): void {
    if (!b.body) return;
    const want: Material = on ? this.mats.faded : this.mats.std;
    if (b.body.material !== want) {
      b.body.material = want;
      b.body.castShadow = !on;
    }
  }

  dispose(): void {
    this.clearDynamic();
    for (const e of this.kept.values()) for (const pc of e.pieces) for (const g of geosOf(pc)) g.dispose();
    this.kept.clear();
    this.terrain.dispose();
    this.backdrop?.dispose();
    this.trees?.dispose();
    freeTreeShapes();
    this.growth.dispose();
    this.villagePools?.geometry.dispose();
    this.villagePools?.material.dispose();
    this.haloGeo.dispose();
    (this.halos.material as Material).dispose();
    this.pools?.geometry.dispose();
    (this.pools?.material as Material | undefined)?.dispose();
    this.heroHalos?.geometry.dispose();
    (this.heroHalos?.material as Material | undefined)?.dispose();
    this.fireflies.geometry.dispose();
    (this.fireflies.material as Material).dispose();
    this.glowTex?.dispose();
    this.dome.dispose();
    this.sun.shadow.map?.dispose();
    this.mats.dispose();
    this.scene.clear();
  }
}
