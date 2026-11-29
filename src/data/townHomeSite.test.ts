// The learner's house lot (./townHomeSite.ts): on free ground of the residential lane, clear of everything the town
// already has, its door on a walkable tile facing the lane, and a walk from the plaza to that door, with the house built
// and with the lot for sale (the walking tests engine/noStuck.test.ts and three/scene/colliders.test.ts cover the rest).
import { describe, expect, it } from 'vitest';
import { EXTRA_DECOR } from '../features/town/engine/extraDecor';
import { bodyFits, TownSim } from '../features/town/engine/sim';
import { BODY_RADIUS } from '../core/town/colliders';
import { HOME_AT, HOME_BUILT, HOME_FOR_SALE, HOME_HALF, HOME_SITE, HOME_THING } from './townHomeSite';
import { walkable } from '../core/town/map';
import { TOWN_WORLD as w, type Tile } from './townWorld';

const key = (t: Tile) => `${Math.floor(t.x)},${Math.floor(t.y)}`;
const lot: Tile[] = [];
for (let y = HOME_SITE.y; y < HOME_SITE.y + HOME_SITE.h; y++) for (let x = HOME_SITE.x; x < HOME_SITE.x + HOME_SITE.w; x++) lot.push({ x, y });

describe("the learner's house lot", () => {
  it('stands on grass nothing else uses', () => {
    const taken = new Map<string, string>();
    const take = (t: Tile, what: string) => taken.set(key(t), what);
    for (const p of [...w.places, ...(w.guests ?? [])]) {
      for (let y = p.y; y < p.y + p.d; y++) for (let x = p.x; x < p.x + p.w; x++) take({ x, y }, `place ${p.id}`);
      take(p.door, `door ${p.id}`);
      take(p.spot, `spot ${p.id}`);
    }
    w.props.forEach((p) => p.tiles.forEach((t) => take(t, `prop ${p.kind}`)));
    (w.scenery ?? []).forEach((s) => s.tiles.forEach((t) => take(t, `scenery ${s.kind}`)));
    for (const [id, spots] of Object.entries(w.decorations)) spots.forEach((s) => take(s, `decor ${id}`));
    for (const [id, spots] of Object.entries(EXTRA_DECOR)) if (id !== HOME_FOR_SALE && id !== HOME_BUILT) spots.forEach((s) => take(s.at, `project ${id}`));
    for (const f of w.furniture ?? []) take(f, `furniture ${f.kind}`);
    for (const [id, a] of Object.entries(w.activities ?? {})) if (id !== HOME_THING) take(a.stand, `activity ${id}`);
    const L = w.life!;
    for (const s of L.seats) take(s.from, 'a seat');
    for (const c of L.chats) for (const t of c) take(t, 'a chat');
    for (const s of [...L.tend, ...L.fish, ...L.read, ...L.shop]) take(s.at, 'a life spot');
    for (const t of [...L.jog, ...L.ends, ...L.via, ...L.inn.yard, L.inn.door]) take(t, 'a walk point');
    for (const d of w.districts ?? []) take(d.arrive, `arrive ${d.id}`);
    take(w.start, 'the start');
    for (const t of lot) {
      expect(w.rows[t.y][t.x], key(t)).toBe('.');
      expect(taken.get(key(t)), key(t)).toBeUndefined();
    }
    for (const t of [HOME_SITE.door, HOME_SITE.spot]) expect(taken.get(key(t)), `before the door ${key(t)}`).toBeUndefined();
  });

  it('opens on the lane: the door tile is beside the +x face, the spot beyond it on the street', () => {
    expect(HOME_SITE.door.x).toBe(HOME_SITE.x + HOME_SITE.w);
    expect(HOME_SITE.door.y).toBeGreaterThanOrEqual(HOME_SITE.y);
    expect(HOME_SITE.door.y).toBeLessThan(HOME_SITE.y + HOME_SITE.h);
    expect(walkable(HOME_SITE.door, w)).toBe(true);
    expect(w.rows[HOME_SITE.spot.y][HOME_SITE.spot.x]).toBe('=');
    // what blocks is inside the lot
    expect(HOME_AT.x - HOME_HALF.x).toBeGreaterThan(HOME_SITE.x);
    expect(HOME_AT.x + HOME_HALF.x).toBeLessThan(HOME_SITE.x + HOME_SITE.w);
    expect(w.activities?.[HOME_THING]?.stand).toEqual(HOME_SITE.door);
  });

  for (const id of [HOME_FOR_SALE, HOME_BUILT]) {
    it(`a walk from the plaza reaches its door and back (${id === HOME_BUILT ? 'built' : 'for sale'}), and no body stands inside it`, () => {
      const sim = new TownSim(w, () => 0.5, w.start, { life: false });
      sim.setState({ built: w.places.map((p) => p.id), decorations: [], extraDecor: [id] });
      sim.placePlayer({ x: 37.5, y: 36.5 }, 0);
      expect(sim.walkToTile({ ...HOME_SITE.door })).toBe(true);
      for (let i = 0; i < 1200 && Math.hypot(sim.player.x - HOME_SITE.door.x - 0.5, sim.player.y - HOME_SITE.door.y - 0.5) > 0.3; i++) sim.update(0.05);
      expect(Math.hypot(sim.player.x - HOME_SITE.door.x - 0.5, sim.player.y - HOME_SITE.door.y - 0.5)).toBeLessThan(0.3);
      // the lot itself: no body fits inside the drawn walls / fence
      for (const t of lot) expect(bodyFits(t.x + 0.5, t.y + 0.5, BODY_RADIUS, sim.world), key(t)).toBe(false);
    });
  }
});
