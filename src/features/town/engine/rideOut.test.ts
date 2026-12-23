// A horse stopped with its nose at something rides away again (sim.ts TownSim.rideOut, docs/town.md "Moving about").
// Owner, 2026-12-23: "trên điện thoại nhấn giữ màn hình nhân vật không di chuyển nữa": its head was at a hedge, no turn on
// the spot fitted, so no way it was told to go moved it.
import { describe, expect, it } from 'vitest';
import { CITY_WORLD } from '../../../data/cityWorld';
import { RIDES, rideScaleOf } from '../three/scene/vehicles3d';
import { TownSim } from './sim';

describe('a horse in a tight corner', () => {
  it('rides away, whichever way there is', () => {
    const k = rideScaleOf();
    const t = new TownSim(CITY_WORLD, () => 0.5, CITY_WORLD.start);
    for (const r of t.residents.values()) r.hidden = true;
    t.setRideSpeed(RIDES.horse.speed);
    t.setRideBody((RIDES.horse.body ?? []).map((q) => ({ along: q.along * k, r: q.r * k })));
    // (a place in Westbay where a ride had stopped, and the way the horse faced)
    const from = { x: 33.65, y: 47.579 };
    let away = 0;
    for (let q = 0; q < 16; q++) {
      t.placePlayer(from, -0.866);
      t.steer({ x: Math.cos((q * Math.PI) / 8), y: Math.sin((q * Math.PI) / 8) });
      for (let f = 0; f < 75; f++) t.update(1 / 30);
      if (Math.hypot(t.player.x - from.x, t.player.y - from.y) > 1) away++;
    }
    expect(away).toBeGreaterThanOrEqual(8);
  });
});
