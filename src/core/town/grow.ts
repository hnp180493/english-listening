// The town grows with the xu earned (docs/town.md §49, owner 2026-12-19: "Làm mở khóa dần đi", "mở thì phải có
// animation để user biết"). The village and Westbay start small: the boats on the water, the beach's umbrellas and
// huts, then Westbay's districts one by one (their blocks of flats, offices and warehouses) and its hero buildings and
// sea landmarks come up as the learner's total of xu earned passes each step. The total earned (on every machine,
// every source, never lowered by spending) is the measure, so a learner who already had xu keeps the town they saw.
//
// Pure: which step each thing belongs to, how many steps are reached, and what this browser has already watched come
// up (device-local, ./townUi `grow`: the first look takes in silently what is there, later steps rise on screen).

import type { TownWorld, WorldScenery } from '../../data/townWorld';

export type GrowWorld = 'town' | 'city';

export interface GrowStep {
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
 */
export const GROW_STEPS: readonly GrowStep[] = [
  { at: 5, world: 'town', name: 'Thuyền và vịt trên mặt nước' },
  { at: 15, world: 'town', name: 'Ô che nắng trên bãi biển' },
  { at: 30, world: 'town', name: 'Chòi tắm biển' },
  { at: 60, world: 'city', name: 'Khu Ga & bến xe' },
  { at: 100, world: 'city', name: 'Khu Bờ vịnh' },
  { at: 150, world: 'city', name: 'Khu Chợ cũ' },
  { at: 210, world: 'city', name: 'Phố nghệ thuật và tòa Bậc Thang' },
  { at: 280, world: 'city', name: 'Bến cảng và cảng container' },
  { at: 360, world: 'city', name: 'Khu văn phòng và tòa Vườn Trên Mây' },
  { at: 450, world: 'city', name: 'Đại học, bệnh viện và sân vận động' },
  { at: 550, world: 'city', name: 'Tháp truyền hình và hai hòn đảo' },
  { at: 650, world: 'city', name: 'Cầu vượt vịnh và tua-bin gió' },
  { at: 800, world: 'city', name: 'Tháp Mũi Kim' },
];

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

/** The village: the boats and ducks, the umbrellas, the beach huts. Everything else is there from the start. */
const TOWN_KIND: Partial<Record<WorldScenery['kind'], number>> = { boat: 1, duck: 1, umbrella: 2, hut: 3 };

/** Westbay's districts (data/cityWorld.ts RAW_DISTRICTS): the step their blocks come with. */
const CITY_DISTRICT: Readonly<Record<string, number>> = {
  'w-station': 4,
  'w-bay': 5,
  'w-market': 6,
  'w-arts': 7,
  'w-harbour': 8,
  'w-office': 9,
  'w-campus': 10,
};

/** Westbay's kinds that come with their district; the rest (the jetty you walk on, the taxi at the rank) are always there. */
const CITY_GROWS = new Set<WorldScenery['kind']>(['block', 'warehouse', 'umbrella', 'boat', 'duck', 'hedge']);

/** The hero buildings (three/scene/landmarks.ts HEROES, by kind). */
export const HERO_STEP: Readonly<Record<string, number>> = { terraces: 7, garden: 9, arena: 10, pillar: 11, bridge: 12, needle: 13, twist: 13 };

/** Westbay's sea landmarks (three/scene/seaLandmarks.ts). */
export type SeaMark = 'island' | 'ships' | 'quay' | 'islet' | 'turbines';
export const SEA_STEP: Readonly<Record<SeaMark, number>> = { quay: 8, ships: 8, island: 11, islet: 11, turbines: 12 };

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

/** The step one piece of scenery comes with (0 = always there). */
export function sceneryStep(world: Pick<TownWorld, 'roads' | 'districts'>, s: WorldScenery): number {
  if (growWorldOf(world) === 'town') return TOWN_KIND[s.kind] ?? 0;
  if (!CITY_GROWS.has(s.kind)) return 0;
  const m = middle(s);
  if (!m) return 0;
  const d = districtAt(world, m.x, m.y);
  return (d && CITY_DISTRICT[d]) || 0;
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

// ───────────────────────── what this browser has watched ─────────────────────────

/**
 * Per world, the steps this browser has shown (steps 1…n); all -1 = it never looked, so its first look takes in
 * silently whatever is there. `told`: the Westbay steps the village has already mentioned.
 */
export interface GrowMemory {
  town: number;
  city: number;
  told: number;
}

export const EMPTY_GROW: GrowMemory = { town: -1, city: -1, told: -1 };

const stepCount = (v: unknown): number => (typeof v === 'number' && Number.isInteger(v) && v >= -1 && v <= GROW_STEPS.length ? v : -1);

export function parseGrowMemory(raw: unknown): GrowMemory {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...EMPTY_GROW };
  const r = raw as Record<string, unknown>;
  return { town: stepCount(r.town), city: stepCount(r.city), told: stepCount(r.told) };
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
  if (firstGrowLook(m)) return { town: grown, city: grown, told: grown };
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
