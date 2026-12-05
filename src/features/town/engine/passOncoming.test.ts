import { describe, expect, it } from 'vitest';
import { walkable } from '../../../core/town/map';
import { TOWN_WORLD, type PlaceId, type Tile } from '../../../data/townWorld';
import { lineClear, TownSim, type Resident } from './sim';

// Two people walking straight at each other notice each other ahead and both keep to their left (Westbay drives on
// the left), passing at about a talking distance instead of standing nose to nose at the gap for seconds (2026-12-05).

const BUILT: PlaceId[] = ['square', 'cafe'];

/** Straight runs of 10 tiles with a free row each side, horizontal and vertical, far from the plaza's middle. */
function lanes(): [Tile, Tile][] {
  const out: [Tile, Tile][] = [];
  const n = TOWN_WORLD.size;
  const open = (x: number, y: number) => walkable({ x, y }, TOWN_WORLD);
  for (let y = 2; y < n - 2 && out.length < 6; y += 3) {
    for (let x = 2; x < n - 12 && out.length < 6; x += 5) {
      for (const [dx, dy] of [[1, 0], [0, 1]] as const) {
        let ok = true;
        for (let i = 0; i < 10 && ok; i++) {
          const tx = x + dx * i;
          const ty = y + dy * i;
          ok = open(tx, ty) && open(tx + dy, ty + dx) && open(tx - dy, ty - dx);
        }
        const a = { x, y };
        const b = { x: x + dx * 9, y: y + dy * 9 };
        if (ok && lineClear(a.x + 0.5, a.y + 0.5, b.x + 0.5, b.y + 0.5) && lineClear(a.x + 0.5 + dy * 0.3, a.y + 0.5 + dx * 0.3, b.x + 0.5 + dy * 0.3, b.y + 0.5 + dx * 0.3) && lineClear(a.x + 0.5 - dy * 0.3, a.y + 0.5 - dx * 0.3, b.x + 0.5 - dy * 0.3, b.y + 0.5 - dx * 0.3)) {
          out.push([a, b]);
          break;
        }
      }
    }
  }
  return out;
}

function put(r: Resident, t: Tile): void {
  Object.assign(r, { x: t.x + 0.5, y: t.y + 0.5, tile: { ...t }, path: [], v: 0, moving: false, waited: 0 });
}

describe('two walkers meeting head-on', () => {
  it('pass each other at about a talking distance, neither staying within 0.35 of the other for more than 0.5 s', () => {
    const runs = lanes();
    expect(runs.length).toBeGreaterThanOrEqual(3);
    for (const [from, to] of runs) {
      const sim = new TownSim(TOWN_WORLD, () => 0.5, undefined, { life: false });
      sim.setState({ built: BUILT, decorations: [] });
      const [a, b] = BUILT.map((id) => sim.residents.get(id)!);
      // the player far off, out of everybody's way
      Object.assign(sim.player, { x: 1.5, y: 1.5, tile: { x: 1, y: 1 }, path: [] });
      for (const r of sim.residents.values()) r.wanderIn = 99;
      put(a, from);
      put(b, to);
      a.path = [{ ...to }];
      b.path = [{ ...from }];
      let near = 0;
      let longest = 0;
      let closest = Infinity;
      for (let i = 0; i < 30 * 20 && (a.path.length > 0 || b.path.length > 0); i++) {
        sim.update(1 / 30);
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        closest = Math.min(closest, d);
        near = d < 0.35 ? near + 1 / 30 : 0;
        longest = Math.max(longest, near);
      }
      const what = `${JSON.stringify(from)} ↔ ${JSON.stringify(to)}`;
      expect(longest, what).toBeLessThanOrEqual(0.5);
      // (about a talking distance: the walks cut a little inside their points)
      expect(closest, what).toBeGreaterThan(0.4);
      // both got where they were going (nobody gave the walk up)
      expect(Math.hypot(a.x - to.x - 0.5, a.y - to.y - 0.5), what).toBeLessThan(0.3);
      expect(Math.hypot(b.x - from.x - 0.5, b.y - from.y - 0.5), what).toBeLessThan(0.3);
    }
  });

  it('the player walking straight on is given way by the resident alone', () => {
    for (const [from, to] of lanes().slice(0, 3)) {
      const sim = new TownSim(TOWN_WORLD, () => 0.5, undefined, { life: false });
      sim.setState({ built: BUILT, decorations: [] });
      const r = sim.residents.get('square')!;
      for (const o of sim.residents.values()) {
        o.wanderIn = 99;
        if (o !== r) put(o, { x: 1, y: 1 });
      }
      sim.placePlayer({ x: from.x + 0.5, y: from.y + 0.5 }, 0);
      put(r, to);
      r.path = [{ ...from }];
      const ux = Math.sign(to.x - from.x);
      const uy = Math.sign(to.y - from.y);
      sim.steer({ x: ux, y: uy });
      let near = 0;
      let longest = 0;
      let drift = 0;
      for (let i = 0; i < 30 * 6; i++) {
        sim.update(1 / 30);
        const d = Math.hypot(r.x - sim.player.x, r.y - sim.player.y);
        near = d < 0.35 ? near + 1 / 30 : 0;
        longest = Math.max(longest, near);
        // the player's own line: never pushed off it
        drift = Math.max(drift, Math.abs((sim.player.x - from.x - 0.5) * uy - (sim.player.y - from.y - 0.5) * ux));
      }
      sim.steer(null);
      const what = `${JSON.stringify(from)} ↔ ${JSON.stringify(to)}`;
      expect(longest, what).toBeLessThanOrEqual(0.5);
      expect(drift, what).toBeLessThan(0.05);
      // they passed: the player is beyond where the resident is now
      expect((sim.player.x - r.x) * ux + (sim.player.y - r.y) * uy, what).toBeGreaterThan(0.5);
    }
  });
});
