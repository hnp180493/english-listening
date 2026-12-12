import { describe, expect, it } from 'vitest';
import { DECORATION_IDS, PLACE_IDS, SEA_FISH_THING, TOWN_WORLD } from '../../../../data/townWorld';
import { findPath, onDeck, onLand, shoreStop, walkable } from '../../../../core/town/map';
import { BODY_RADIUS } from '../../../../core/town/colliders';
import { bodyFits, TownSim } from '../../engine/sim';

/** Last on-map deck tile (shore 79 + len 6 hangs past map; pathfinding tip = tile 83). */
const TIP = { x: 83, y: 52 };
const MID = { x: 81, y: 52 };
const QUAY = { x: 78, y: 52 };

describe('harbour pier: walk out for real (owner 2026-12-12)', () => {
  it('path + continuous steps reach the tip without shoreStop shoving back', () => {
    const path = findPath(QUAY, TIP, TOWN_WORLD);
    expect(path.length).toBeGreaterThan(0);
    expect(path[path.length - 1]).toEqual(TIP);

    let x = QUAY.x + 0.5;
    let y = QUAY.y + 0.5;
    const goal = { x: TIP.x + 0.5, y: TIP.y + 0.5 };
    for (let i = 0; i < 100; i++) {
      const dx = goal.x - x;
      const dy = goal.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.08) break;
      const step = Math.min(0.12, dist);
      const nx = x + (dx / dist) * step;
      const ny = y + (dy / dist) * step;
      expect(shoreStop(TOWN_WORLD, nx, ny), `shoreStop at ${nx},${ny}`).toBeNull();
      expect(onDeck(TOWN_WORLD, nx, ny) || onLand(TOWN_WORLD, nx, ny)).toBe(true);
      expect(bodyFits(nx, ny, BODY_RADIUS, TOWN_WORLD), `bodyFits ${nx},${ny}`).toBe(true);
      x = nx;
      y = ny;
    }
    expect(Math.hypot(x - goal.x, y - goal.y)).toBeLessThan(0.15);
  });

  it('sideways off the planks is the quay sand, not a water trap', () => {
    // y=52 is the harbour channel; y=53 is quay. A step off the deck is land, so shoreStop need not snap.
    expect(onLand(TOWN_WORLD, 81.5, 53.2)).toBe(true);
    expect(shoreStop(TOWN_WORLD, 81.5, 53.2)).toBeNull();
    expect(onDeck(TOWN_WORLD, 81.5, 52.5)).toBe(true);
    expect(walkable(TIP, TOWN_WORLD)).toBe(true);
  });

  it('Câu cá hitbox is only the quay — tip clicks stay walkable tiles, not the fish activity', () => {
    const spot = TOWN_WORLD.activities?.[SEA_FISH_THING];
    expect(spot?.box).toBeTruthy();
    const b = spot!.box!;
    const tipCx = TIP.x + 0.5;
    const tipCy = TIP.y + 0.5;
    const inside =
      tipCx >= b.x - b.w / 2 && tipCx <= b.x + b.w / 2 && tipCy >= b.y - b.d / 2 && tipCy <= b.y + b.d / 2;
    expect(inside, 'tip must not be inside SEA_FISH box').toBe(false);
    expect(walkable(TIP, TOWN_WORLD)).toBe(true);
  });

  it('keys reach the visual tip past the map edge (lamp ~84.85)', () => {
    expect(bodyFits(84.4, 52.5, BODY_RADIUS, TOWN_WORLD)).toBe(true);
    expect(onDeck(TOWN_WORLD, 84.4, 52.5)).toBe(true);
    const sim = new TownSim(TOWN_WORLD, () => 0.5, QUAY, { life: false });
    sim.setState({ built: [...PLACE_IDS], decorations: [...DECORATION_IDS] });
    sim.placePlayer({ x: 78.5, y: 52.5 }, 0);
    sim.steer({ x: 1, y: 0 });
    for (let i = 0; i < 400; i++) sim.update(1 / 30);
    sim.steer(null);
    expect(sim.player.x).toBeGreaterThan(84.3);
    expect(onDeck(TOWN_WORLD, sim.player.x, sim.player.y)).toBe(true);
  });

  it('click on the tip past the map walks to that point', () => {
    const sim = new TownSim(TOWN_WORLD, () => 0.5, MID, { life: false });
    sim.setState({ built: [...PLACE_IDS], decorations: [...DECORATION_IDS] });
    sim.placePlayer({ x: MID.x + 0.5, y: MID.y + 0.5 }, 0);
    expect(sim.walkToTile(TIP, undefined, { x: 84.5, y: 52.5 })).toBe(true);
    for (let i = 0; i < 800; i++) {
      sim.update(1 / 30);
      if (sim.walkLeft() === null) break;
    }
    expect(sim.player.x).toBeGreaterThan(84.2);
  });

  it('TownSim.walkToTile from mid-pier reaches the tip tile', () => {
    const sim = new TownSim(TOWN_WORLD, () => 0.5, MID, { life: false });
    sim.setState({ built: [...PLACE_IDS], decorations: [...DECORATION_IDS] });
    sim.placePlayer({ x: MID.x + 0.5, y: MID.y + 0.5 }, 0);
    expect(sim.walkToTile(TIP)).toBe(true);
    for (let i = 0; i < 600; i++) {
      sim.update(1 / 30);
      if (sim.player.tile.x === TIP.x && sim.player.tile.y === TIP.y) break;
      if (sim.walkLeft() === null) break;
    }
    expect(sim.player.tile).toEqual(TIP);
    expect(sim.player.x).toBeGreaterThan(83);
    expect(onDeck(TOWN_WORLD, sim.player.x, sim.player.y) || walkable(sim.player.tile, TOWN_WORLD)).toBe(true);
  });
});
