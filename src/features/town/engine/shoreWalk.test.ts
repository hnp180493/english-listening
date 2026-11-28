// QA BUG-12 (2026-11-28): "đi dọc bờ / cảng → path vào vùng tile open nhưng shore đẩy → giật / kẹt". The path finder
// walks tiles and a body is stopped by the DRAWN waterline (core/town/map.ts onLand / shoreStop). This proves, for the
// town and Westbay, that the tile paths never ask a body into the drawn water (every open tile's middle and every step
// between two open tiles is on the drawn land), and that click walks along the banks and the harbour arrive in time.
import { describe, expect, it } from 'vitest';
import { canStep, findPath, onLand, walkable } from '../../../core/town/map';
import { CITY_WORLD } from '../../../data/cityWorld';
import { TOWN_WORLD, type TownWorld } from '../../../data/townWorld';
import { TownSim } from './sim';

const STEPS = [
  { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 },
  { x: 1, y: 1 }, { x: 1, y: -1 }, { x: -1, y: 1 }, { x: -1, y: -1 },
];

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

/** Open tiles with water drawn within 1.5 tiles of their middle: the banks, the beach, the quays. */
function bankTiles(world: TownWorld): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let y = 0; y < world.size; y++) {
    for (let x = 0; x < world.size; x++) {
      if (!walkable({ x, y }, world)) continue;
      let wet = false;
      for (let a = 0; a < 16 && !wet; a++) wet = !onLand(world, x + 0.5 + Math.cos((a / 16) * Math.PI * 2) * 1.5, y + 0.5 + Math.sin((a / 16) * Math.PI * 2) * 1.5);
      if (wet) out.push({ x, y });
    }
  }
  return out;
}

describe.each([
  ['the town', TOWN_WORLD],
  ['Westbay', CITY_WORLD],
] as const)('by the water in %s', (_name, world: TownWorld) => {
  it('no tile path leads a body into the drawn water', () => {
    const wet: string[] = [];
    for (let y = 0; y < world.size; y++) {
      for (let x = 0; x < world.size; x++) {
        if (!walkable({ x, y }, world)) continue;
        if (!onLand(world, x + 0.5, y + 0.5)) wet.push(`${x},${y}`);
        for (const d of STEPS) {
          if (!canStep({ x, y }, d, world)) continue;
          for (let k = 1; k < 20; k++) {
            if (!onLand(world, x + 0.5 + (d.x * k) / 20, y + 0.5 + (d.y * k) / 20)) {
              wet.push(`${x},${y} → ${x + d.x},${y + d.y}`);
              break;
            }
          }
        }
      }
    }
    expect(wet.slice(0, 10)).toEqual([]);
  });

  it('click walks along the banks arrive without stalling', { timeout: 60000 }, () => {
    const banks = bankTiles(world);
    expect(banks.length).toBeGreaterThan(40);
    const rnd = seeded(11);
    const late: string[] = [];
    let walks = 0;
    for (let i = 0; i < 40; i++) {
      const from = banks[Math.floor(rnd() * banks.length)];
      // another bank tile 4–12 tiles away
      const near = banks.filter((b) => {
        const d = Math.hypot(b.x - from.x, b.y - from.y);
        return d >= 4 && d <= 12;
      });
      if (near.length === 0) continue;
      const to = near[Math.floor(rnd() * near.length)];
      const sim = new TownSim(world, seeded(i + 1), from);
      let arrived = false;
      if (!sim.walkToTile(to, () => (arrived = true))) continue;
      walks++;
      // the way there (round an inlet it can be much longer than the straight line)
      const way = findPath(from, to, world);
      let tiles = 0;
      for (let k = 0, p = from; k < way.length; p = way[k++]) tiles += Math.hypot(way[k].x - p.x, way[k].y - p.y);
      const most = 4 + tiles * 1.6;
      let t = 0;
      while (!arrived && t < most) {
        sim.update(1 / 30);
        t += 1 / 30;
      }
      if (!arrived) late.push(`${from.x},${from.y} → ${to.x},${to.y} (${tiles.toFixed(1)} tiles, at ${sim.player.x.toFixed(2)},${sim.player.y.toFixed(2)})`);
    }
    expect(walks).toBeGreaterThan(20);
    expect(late).toEqual([]);
  });
});
