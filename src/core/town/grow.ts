// The town grows with the xu earned (docs/town.md §49, owner 2026-12-19: "Làm mở khóa dần đi", "mở thì phải có
// animation để user biết"). The village and Westbay start small: the boats on the water, the beach's umbrellas and
// huts, then Westbay's districts one by one (their blocks of flats, offices and warehouses) and its hero buildings and
// sea landmarks come up as the learner's total of xu earned passes each step. The total earned (on every machine,
// every source, never lowered by spending) is the measure, so a learner who already had xu keeps the town they saw.
//
// Pure: which step each thing belongs to, how many steps are reached, and what this browser has already watched come
// up (device-local, ./townUi `grow`: the first look takes in silently what is there, later steps rise on screen).

import type { TownWorld, WorldProp, WorldScenery } from '../../data/townWorld';

export type GrowWorld = 'town' | 'city';

export interface GrowStep {
  /** Its own name in code (what a district, a hero or a sea landmark comes with: never its number, which moves). */
  id: string;
  /** The xu earned (in all) that brings it. */
  at: number;
  /** Where it comes up. */
  world: GrowWorld;
  /** What comes up, as the toast names it (Vietnamese; English through tr). */
  name: string;
}

/**
 * The steps, in order (step k is GROW_STEPS[k - 1]; step 0 is what is always there). The first come within the first
 * sessions (a day of study pays up to 25 xu); Westbay's first step comes with about what the bus station costs (60).
 * The village (owner 2026-12-19: "làng cũng mọc dần") grows from its middle outwards, one corner at a time, until
 * 250 xu; Westbay's steps go on to 800 alongside the last of it.
 */
export const GROW_STEPS: readonly GrowStep[] = [
  { id: 'boats', at: 5, world: 'town', name: 'Thuyền và vịt trên mặt nước' },
  { id: 'park', at: 10, world: 'town', name: 'Cây và đèn trong công viên' },
  { id: 'umbrellas', at: 15, world: 'town', name: 'Ô che nắng trên bãi biển' },
  { id: 'market', at: 20, world: 'town', name: 'Sạp chợ và hàng cây phố chợ' },
  { id: 'huts', at: 30, world: 'town', name: 'Chòi tắm biển' },
  { id: 'orchard', at: 45, world: 'town', name: 'Vườn cây ăn trái và đồng cỏ' },
  { id: 'w-station', at: 60, world: 'city', name: 'Khu Ga & bến xe' },
  { id: 'farm', at: 80, world: 'town', name: 'Trang trại: chuồng, giếng và rơm' },
  { id: 'w-bay', at: 100, world: 'city', name: 'Khu Bờ vịnh' },
  { id: 'lake', at: 125, world: 'town', name: 'Rừng cây ven hồ' },
  { id: 'w-market', at: 150, world: 'city', name: 'Khu Chợ cũ' },
  { id: 'beach', at: 180, world: 'town', name: 'Hàng dừa trên bãi biển' },
  { id: 'w-arts', at: 210, world: 'city', name: 'Phố nghệ thuật và tòa Bậc Thang' },
  { id: 'harbor', at: 250, world: 'town', name: 'Bến cá và mũi đất' },
  { id: 'w-harbour', at: 280, world: 'city', name: 'Bến cảng và cảng container' },
  { id: 'w-office', at: 360, world: 'city', name: 'Khu văn phòng và tòa Vườn Trên Mây' },
  { id: 'w-campus', at: 450, world: 'city', name: 'Đại học, bệnh viện và sân vận động' },
  { id: 'w-tower', at: 550, world: 'city', name: 'Tháp truyền hình và hai hòn đảo' },
  { id: 'w-bridge', at: 650, world: 'city', name: 'Cầu vượt vịnh và tua-bin gió' },
  { id: 'w-needle', at: 800, world: 'city', name: 'Tháp Mũi Kim' },
];

/** The number of the step with this id (1…); 0 for none. */
export function growStepNo(id: string): number {
  return GROW_STEPS.findIndex((s) => s.id === id) + 1;
}

export const GROW_ALL = GROW_STEPS.length;

/** How many steps the xu earned in all have reached. */
export function grownSteps(earned: number): number {
  let n = 0;
  while (n < GROW_STEPS.length && GROW_STEPS[n].at <= earned) n++;
  return n;
}

/** The next step still to come, or null when the town is whole. */
export function nextGrowStep(earned: number): (GrowStep & { step: number }) | null {
  const n = grownSteps(earned);
  return n < GROW_STEPS.length ? { ...GROW_STEPS[n], step: n + 1 } : null;
}

/** Which of the two the world is: Westbay has asphalt roads. */
export function growWorldOf(world: Pick<TownWorld, 'roads'>): GrowWorld {
  return world.roads === 'asphalt' ? 'city' : 'town';
}

// ───────────────────────── what belongs to which step ─────────────────────────

/** The village's kinds that come with a step of their own, wherever they stand: the boats and ducks, the umbrellas, the huts. */
const TOWN_KIND: Partial<Record<WorldScenery['kind'], string>> = { boat: 'boats', duck: 'boats', umbrella: 'umbrellas', hut: 'huts' };

/**
 * The village's corners (data/townWorld.ts WORLD_DISTRICTS) and the step their trees, lamps, signs, stalls, farm
 * buildings and street things come with. The middle (the plaza, the homes, the school and clinic, the bus stop) is
 * there from the start, and so are the forest, fields, hills and country round the edge, which close the world in.
 */
const TOWN_DISTRICT: Readonly<Record<string, string>> = {
  park: 'park',
  market: 'market',
  orchard: 'orchard',
  meadow: 'orchard',
  farm: 'farm',
  lake: 'lake',
  woods: 'lake',
  beach: 'beach',
  harbor: 'harbor',
  cape: 'harbor',
};

/** The man-made things of the farm land that come with the farm, even out in the fields and the country. */
const FARM_KIND = new Set<WorldScenery['kind']>(['barn', 'well', 'haybale', 'fence']);
const FARM_LAND = new Set(['farm', 'fields', 'country', 'forest']);

/** The village's kinds of scenery that come with their corner; the rest (hills, rocks, boulders, the jetty, the lighthouse) are always there. */
const TOWN_GROWS = new Set<WorldScenery['kind']>(['barn', 'well', 'haybale', 'fence', 'hedge', 'bush']);

/** The village's fixed things that come with their corner; the activity spots, the benches and the inn are always there. */
const TOWN_PROPS = new Set<WorldProp['kind']>(['lantern', 'planter', 'signpost', 'market']);

/** Westbay's districts (data/cityWorld.ts RAW_DISTRICTS): the step their blocks come with. */
const CITY_DISTRICT: Readonly<Record<string, string>> = {
  'w-station': 'w-station',
  'w-bay': 'w-bay',
  'w-market': 'w-market',
  'w-arts': 'w-arts',
  'w-harbour': 'w-harbour',
  'w-office': 'w-office',
  'w-campus': 'w-campus',
};

/** Westbay's kinds that come with their district; the rest (the jetty you walk on, the taxi at the rank) are always there. */
const CITY_GROWS = new Set<WorldScenery['kind']>(['block', 'warehouse', 'umbrella', 'boat', 'duck', 'hedge']);

/** The hero buildings (three/scene/landmarks.ts HEROES, by kind). */
const HERO_ID: Readonly<Record<string, string>> = { terraces: 'w-arts', garden: 'w-office', arena: 'w-campus', pillar: 'w-tower', bridge: 'w-bridge', needle: 'w-needle', twist: 'w-needle' };
export const HERO_STEP: Readonly<Record<string, number>> = Object.fromEntries(Object.entries(HERO_ID).map(([k, id]) => [k, growStepNo(id)]));

/** Westbay's sea landmarks (three/scene/seaLandmarks.ts). */
export type SeaMark = 'island' | 'ships' | 'quay' | 'islet' | 'turbines';
const SEA_ID: Readonly<Record<SeaMark, string>> = { quay: 'w-harbour', ships: 'w-harbour', island: 'w-tower', islet: 'w-tower', turbines: 'w-bridge' };
export const SEA_STEP: Readonly<Record<SeaMark, number>> = Object.fromEntries(Object.entries(SEA_ID).map(([k, id]) => [k, growStepNo(id)])) as Record<SeaMark, number>;

function middle(s: WorldScenery): { x: number; y: number } | null {
  if (s.at) return { x: s.at.x, y: s.at.y };
  if (s.tiles.length === 0) return null;
  let x = 0;
  let y = 0;
  for (const t of s.tiles) {
    x += t.x + 0.5;
    y += t.y + 0.5;
  }
  return { x: x / s.tiles.length, y: y / s.tiles.length };
}

/** The district a point is in, or the nearest one. */
function districtAt(world: Pick<TownWorld, 'districts'>, x: number, y: number): string | null {
  let best: string | null = null;
  let bestD = Infinity;
  for (const d of world.districts ?? []) {
    const dx = Math.max(d.x - x, 0, x - (d.x + d.w));
    const dy = Math.max(d.y - y, 0, y - (d.y + d.d));
    const dd = dx * dx + dy * dy;
    if (dd < bestD) {
      bestD = dd;
      best = d.id;
    }
  }
  return best;
}

/** The step of the village's corner a point is in (or nearest), 0 for the middle and the edges. */
function townCornerStep(world: Pick<TownWorld, 'districts'>, x: number, y: number): number {
  const d = districtAt(world, x, y);
  const id = d ? TOWN_DISTRICT[d] : undefined;
  return id ? growStepNo(id) : 0;
}

/** The step one piece of scenery comes with (0 = always there). */
export function sceneryStep(world: Pick<TownWorld, 'roads' | 'districts'>, s: WorldScenery): number {
  if (growWorldOf(world) === 'town') {
    const own = TOWN_KIND[s.kind];
    if (own) return growStepNo(own);
    if (!TOWN_GROWS.has(s.kind)) return 0;
    const m = middle(s);
    if (!m) return 0;
    if (FARM_KIND.has(s.kind) && FARM_LAND.has(districtAt(world, m.x, m.y) ?? '')) return growStepNo('farm');
    return townCornerStep(world, m.x, m.y);
  }
  if (!CITY_GROWS.has(s.kind)) return 0;
  const m = middle(s);
  if (!m) return 0;
  const d = districtAt(world, m.x, m.y);
  const id = d ? CITY_DISTRICT[d] : undefined;
  return id ? growStepNo(id) : 0;
}

const STEPS = new WeakMap<object, readonly number[]>();

/** The step of every piece of the world's scenery, by its index (cached per scenery list). */
export function sceneryStepsOf(world: Pick<TownWorld, 'roads' | 'districts' | 'scenery'>): readonly number[] {
  const list = world.scenery ?? [];
  let out = STEPS.get(list);
  if (!out) {
    out = list.map((s) => sceneryStep(world, s));
    STEPS.set(list, out);
  }
  return out;
}

/** The step a tree of the map comes with (by where it stands; x, y on the tile grid). Westbay's trees are always there. */
export function treeStep(world: Pick<TownWorld, 'roads' | 'districts'>, x: number, y: number): number {
  return growWorldOf(world) === 'town' ? townCornerStep(world, x, y) : 0;
}

/** The step a fixed thing of the world comes with (props: lanterns, planters, signposts, market stalls). */
export function propStep(world: Pick<TownWorld, 'roads' | 'districts'>, prop: WorldProp): number {
  if (growWorldOf(world) !== 'town' || !TOWN_PROPS.has(prop.kind)) return 0;
  const m = prop.at ?? middle({ kind: 'rock', tiles: prop.tiles });
  if (!m) return 0;
  if (FARM_LAND.has(districtAt(world, m.x, m.y) ?? '') && prop.kind === 'market') return growStepNo('farm');
  return townCornerStep(world, m.x, m.y);
}

/** The step of every fixed thing of the world, by its index (cached per list). */
export function propStepsOf(world: Pick<TownWorld, 'roads' | 'districts' | 'props'>): readonly number[] {
  let out = STEPS.get(world.props);
  if (!out) {
    out = world.props.map((p) => propStep(world, p));
    STEPS.set(world.props, out);
  }
  return out;
}

/**
 * The step a place to stand by something comes with (TownWorld.life: a shopper at a market stall, someone tending a
 * planter): that of the village's things right beside it (props within a tile and a half), 0 when none of them waits
 * for a step. Nobody stands at a stall that has not come yet.
 */
export function standStep(world: Pick<TownWorld, 'roads' | 'districts' | 'props'>, at: { x: number; y: number }): number {
  if (growWorldOf(world) !== 'town') return 0;
  const steps = propStepsOf(world);
  let out = 0;
  world.props.forEach((p, i) => {
    if (steps[i] === 0) return;
    const m = p.at ?? middle({ kind: 'rock', tiles: p.tiles });
    if (m && Math.hypot(m.x - (at.x + 0.5), m.y - (at.y + 0.5)) <= 1.5) out = Math.max(out, steps[i]);
  });
  return out;
}

/** The step a small thing of the streets comes with (TownWorld.furniture: bins, crates, picnic tables…). */
export function furnitureStep(world: Pick<TownWorld, 'roads' | 'districts'>, f: { x: number; y: number }): number {
  if (growWorldOf(world) !== 'town') return 0;
  if (FARM_LAND.has(districtAt(world, f.x, f.y) ?? '')) return growStepNo('farm');
  return townCornerStep(world, f.x, f.y);
}

/** The step of every small thing of the streets, by its index (cached per list). */
export function furnitureStepsOf(world: Pick<TownWorld, 'roads' | 'districts' | 'furniture'>): readonly number[] {
  const list = world.furniture ?? [];
  let out = STEPS.get(list);
  if (!out) {
    out = list.map((f) => furnitureStep(world, f));
    STEPS.set(list, out);
  }
  return out;
}

// ───────────────────────── what this browser has watched ─────────────────────────

/**
 * Per world, the steps this browser has shown (steps 1…n); all -1 = it never looked, so its first look takes in
 * silently whatever is there. `told`: the Westbay steps the village has already mentioned. `v`: the numbering the
 * counts follow (2: the village's own corners came in between, 2026-12-19); a memory from before is moved over by the
 * xu its counts stood for, so nobody is shown again what was already there.
 */
export interface GrowMemory {
  town: number;
  city: number;
  told: number;
  v?: 2;
}

export const EMPTY_GROW: GrowMemory = { town: -1, city: -1, told: -1, v: 2 };

/** The xu of the steps as they were numbered before the village's corners (PR #3: 3 village steps, then Westbay). */
const V1_AT: readonly number[] = [5, 15, 30, 60, 100, 150, 210, 280, 360, 450, 550, 650, 800];

const stepCount = (v: unknown, most: number): number => (typeof v === 'number' && Number.isInteger(v) && v >= -1 && v <= most ? v : -1);

/** A count of the first numbering as a count of this one: the steps reached with the xu it stood for. */
const fromV1 = (n: number): number => (n <= 0 ? n : grownSteps(V1_AT[n - 1]));

export function parseGrowMemory(raw: unknown): GrowMemory {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...EMPTY_GROW };
  const r = raw as Record<string, unknown>;
  if (r.v === 2) return { town: stepCount(r.town, GROW_STEPS.length), city: stepCount(r.city, GROW_STEPS.length), told: stepCount(r.told, GROW_STEPS.length), v: 2 };
  const old = (x: unknown) => fromV1(stepCount(x, V1_AT.length));
  return { town: old(r.town), city: old(r.city), told: old(r.told), v: 2 };
}

/** This browser never looked at either world since the town started growing. */
export const firstGrowLook = (m: GrowMemory): boolean => m.town < 0 && m.city < 0;

/** The steps of `world` reached but not yet watched here (in order). Empty on a first look. */
export function freshSteps(m: GrowMemory, world: GrowWorld, grown: number): number[] {
  if (firstGrowLook(m)) return [];
  const out: number[] = [];
  for (let k = Math.max(0, m[world]) + 1; k <= grown; k++) if (GROW_STEPS[k - 1].world === world) out.push(k);
  return out;
}

/**
 * The memory once `world` was looked at with `grown` steps reached and its fresh steps shown. The first look takes in
 * both worlds as they stand (and counts them as told): a learner who already had xu sees no parade of everything,
 * while a new one watches Westbay's first districts come up on the first ride there.
 */
export function growSeen(m: GrowMemory, world: GrowWorld, grown: number): GrowMemory {
  if (firstGrowLook(m)) return { town: grown, city: grown, told: grown, v: 2 };
  if (m[world] >= grown) return m;
  return { ...m, [world]: grown };
}

/** How many steps to draw now: up to the first fresh one (it rises on screen, then all of them are drawn). */
export function growDrawn(m: GrowMemory, world: GrowWorld, grown: number): number {
  const fresh = freshSteps(m, world, grown);
  return fresh.length ? fresh[0] - 1 : grown;
}

/** Westbay's steps reached that neither Westbay nor the village has mentioned yet (the village says them once). */
export function untoldCitySteps(m: GrowMemory, grown: number): number[] {
  if (firstGrowLook(m)) return [];
  const out: number[] = [];
  for (let k = Math.max(0, m.told, m.city) + 1; k <= grown; k++) if (GROW_STEPS[k - 1].world === 'city') out.push(k);
  return out;
}

/** The memory once the village mentioned Westbay's steps up to `grown`. */
export function growTold(m: GrowMemory, grown: number): GrowMemory {
  return m.told >= grown ? m : { ...m, told: grown };
}
