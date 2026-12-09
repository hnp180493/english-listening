import { describe, expect, it } from 'vitest';
import { TOWN_WORLD, WORLD_PLACES, type PlaceId } from '../../../data/townWorld';
import { CAT_GAP, STAND_APART, TALK_GAP, TownSim, type Actor, type Resident } from './sim';

// Nobody stands inside anybody (owner, 2026-12-05, pictures of the plaza and of the inn: "sao nhân vật chồng chéo nhau
// vầy? đứng sát nhau quá"; two lodgers merged by the inn's door, "Sarah · ở nhà trọ").

function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const FREE: PlaceId[] = ['square', 'cafe', 'friend'];
const run = (sim: TownSim, seconds: number, each?: () => void) => {
  for (let t = 0; t < seconds; t += 1 / 30) {
    sim.update(1 / 30);
    each?.();
  }
};

describe('people standing keep a talking distance', () => {
  // six town minutes of simulation: ~2 s alone, past the default 5 s under the full suite's load
  it('over a busy day: nobody stands for long nearer than STAND_APART to anybody else', { timeout: 60000 }, () => {
    for (const seed of [1, 3, 5]) {
      for (const minutes of [9 * 60, 13 * 60]) {
        const sim = new TownSim(TOWN_WORLD, seeded(seed), undefined, { life: true, clock: () => minutes });
        sim.setState({ built: FREE, decorations: ['cat'] });
        // who has stood too close to whom, and for how long (a moment while one eases away is fine)
        const close = new Map<string, number>();
        run(sim, 60, () => {
          const people: Actor[] = [...[...sim.residents.values()].filter((r) => !r.hidden && !r.seat), ...sim.folk.filter((f) => !f.hidden)];
          const now = new Set<string>();
          for (let i = 0; i < people.length; i++) {
            for (let j = i + 1; j < people.length; j++) {
              const a = people[i];
              const b = people[j];
              // (standing: no walk ahead; two walkers held apart by the gap rule go round by the walk's own rules)
              if (a.v > 0.05 || b.v > 0.05 || a.path.length > 0 || b.path.length > 0) continue;
              if (Math.hypot(a.x - b.x, a.y - b.y) >= STAND_APART - 0.04) continue;
              const k = `${a.id}|${b.id}`;
              now.add(k);
              close.set(k, (close.get(k) ?? 0) + 1 / 30);
            }
          }
          for (const k of [...close.keys()]) if (!now.has(k)) close.delete(k);
          for (const [k, t] of close) expect(t, `${seed} ${minutes} ${k}`).toBeLessThan(1);
        });
      }
    }
  });

  it('several lodgers waiting at the inn for an episode each stand on a spot of their own, a talk apart', () => {
    const sim = new TownSim(TOWN_WORLD, seeded(7), undefined, { life: true, clock: () => 11 * 60 });
    const lodgers = WORLD_PLACES.map((p) => p.id).filter((id) => !FREE.includes(id));
    const marker = Object.fromEntries(lodgers.map((id) => [id, 'story' as const]));
    // (all pinned to the same tile, as a stale or careless pin would: they must still spread)
    const door = TOWN_WORLD.life!.inn.door;
    const meet = Object.fromEntries(lodgers.slice(0, 4).map((id) => [id, { ...door }]));
    sim.setState({ built: FREE, decorations: [], marker, meet });
    run(sim, 20);
    const waiting = lodgers.map((id) => sim.residents.get(id)!).filter((r): r is Resident => !!r && !r.hidden);
    expect(waiting.length).toBeGreaterThanOrEqual(4);
    const tiles = new Set(waiting.map((r) => `${r.tile.x},${r.tile.y}`));
    expect(tiles.size).toBe(waiting.length);
    for (let i = 0; i < waiting.length; i++) {
      for (let j = i + 1; j < waiting.length; j++) {
        const d = Math.hypot(waiting[i].x - waiting[j].x, waiting[i].y - waiting[j].y);
        expect(d, `${waiting[i].id} ${waiting[j].id}`).toBeGreaterThan(TALK_GAP + 0.3);
      }
    }
    // and nobody else idling by the inn stands inside them
    const others = [...sim.residents.values()].filter((r) => !r.hidden && !waiting.includes(r) && r.v < 0.05);
    for (const w of waiting) for (const o of others) expect(Math.hypot(w.x - o.x, w.y - o.y), `${w.id} ${o.id}`).toBeGreaterThan(STAND_APART - 0.06);
  });

  it('the cat is a small body: people pass it nearer than they pass each other', () => {
    expect(CAT_GAP).toBeLessThan(STAND_APART);
  });
});
