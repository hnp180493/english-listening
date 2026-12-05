// The learner's own house in the town (recipes/myhome.ts, recipes/homeLayout.ts; docs/town.md "Nhà riêng"): built from
// what was bought, the wedding photo while married, a bed for each child; everybody stands clear of the furniture.
import { describe, expect, it } from 'vitest';
import { Mesh, PerspectiveCamera, Vector3, type BufferGeometry } from 'three';
import type { HomeFurnish } from '../../../../data/townHomeSite';
import { HOME_ITEMS } from '../../../../data/townHome';
import { PERSON_R, TALL_ASPECT, WIDE_ASPECT } from './build';
import { HOME_PLACES, HOME_USE, KID_BEDS } from './recipes/homeLayout';
import { homeRoomKey, placeHome } from './recipes/myhome';
import { buildInterior, headHeight, INTERIOR_IDS, isInteriorId, OWN_ROOMS } from './rooms';

const ALL = new Set(HOME_ITEMS.map((i) => i.id));
const empty: HomeFurnish = { owned: new Set(), married: false, kids: 0 };
const full: HomeFurnish = { owned: ALL, married: true, kids: 3 };

function inFrame(shot: { position: [number, number, number]; target: [number, number, number]; fov: number }, aspect: number, pts: Vector3[]): boolean {
  const cam = new PerspectiveCamera(shot.fov, aspect, 0.05, 100);
  cam.position.set(...shot.position);
  cam.lookAt(new Vector3(...shot.target));
  cam.updateMatrixWorld(true);
  return pts.every((p) => {
    const v = p.clone().project(cam);
    return Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z < 1;
  });
}

const tris = (r: ReturnType<typeof buildInterior>) => {
  let n = 0;
  let meshes = 0;
  r.root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    meshes++;
    const g = o.geometry as BufferGeometry;
    n += (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  });
  return { n, meshes };
};

describe("the learner's own house", () => {
  it("is one of the learner's own rooms", () => {
    expect(isInteriorId('myhome')).toBe(true);
    expect(OWN_ROOMS).toContain('myhome');
    expect(INTERIOR_IDS).not.toContain('myhome');
  });

  it('every thing that can be bought has a place in the room (the store and the room agree on the ids)', () => {
    const placed = new Set([...Object.keys(HOME_PLACES), 'home-picture']);
    for (const id of ALL) expect(placed.has(id), id).toBe(true);
    for (const id of Object.keys(HOME_USE)) expect(ALL.has(id), id).toBe(true);
  });

  it('empty, it is still a room; furnished, every thing bought is in it, and only those', () => {
    const bare = buildInterior('myhome', empty);
    const blocksOf = (f: HomeFurnish) => buildInterior('myhome', f).blocks.map((b) => b.what);
    expect(bare.blocks.map((b) => b.what)).toEqual(['door']);
    expect(tris(bare).n).toBeGreaterThan(500);
    expect(blocksOf({ ...empty, owned: new Set(['home-bed']) })).toContain('bed');
    expect(blocksOf({ ...empty, owned: new Set(['home-bed']) })).not.toContain('wardrobe');
    const all = blocksOf(full);
    for (const w of ['bed', 'wardrobe', 'shelf', 'cabinet', 'sofa', 'lamp', 'table', 'plant']) expect(all, w).toContain(w);
    expect(all.filter((w) => w === 'kid-bed')).toHaveLength(3);
    expect(blocksOf({ ...empty, kids: 2 }).filter((w) => w === 'kid-bed')).toHaveLength(2);
    // more than three children: still three beds
    expect(blocksOf({ ...empty, kids: 7 }).filter((w) => w === 'kid-bed')).toHaveLength(3);
    bare.dispose();
  });

  it('builds finite geometry in a few meshes, even full', () => {
    const r = buildInterior('myhome', full);
    r.root.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const a = (o.geometry as BufferGeometry).getAttribute('position').array;
      for (let i = 0; i < a.length; i++) expect(Number.isFinite(a[i])).toBe(true);
    });
    const t = tris(r);
    // (each thing its own mesh or two since 2026-12-05, so arranging moves it in place: recipes/myhome.ts placeHome;
    // the two marks for arranging are hidden, not drawn)
    expect(t.meshes).toBeLessThan(32);
    expect(t.n).toBeLessThan(120_000);
    r.dispose();
  });

  it('nothing overlaps: the things, the beds, the door', () => {
    const r = buildInterior('myhome', full);
    const big = r.blocks.filter((b) => b.what !== 'chair');
    for (let i = 0; i < big.length; i++)
      for (let j = i + 1; j < big.length; j++) {
        const a = big[i];
        const b = big[j];
        // the table's footprint holds its own chairs
        if ((a.what === 'table' && b.what === 'table') || [a.what, b.what].every((w) => w === 'table' || w === 'chair')) continue;
        const over = a.x0 < b.x1 - 1e-6 && b.x0 < a.x1 - 1e-6 && a.z0 < b.z1 - 1e-6 && b.z0 < a.z1 - 1e-6;
        expect(over, `${a.what} over ${b.what}`).toBe(false);
      }
    const { W, D } = r.size;
    for (const b of r.blocks) {
      expect(b.x0, b.what).toBeGreaterThanOrEqual(-W / 2 - 1e-6);
      expect(b.z0, b.what).toBeGreaterThanOrEqual(-D / 2 - 1e-6);
      expect(b.x1, b.what).toBeLessThanOrEqual(W / 2);
      expect(b.z1, b.what).toBeLessThanOrEqual(D / 2);
    }
    r.dispose();
  });

  it('the learner, the spouse, a guest, the children and every spot by a thing stand clear of the furniture', () => {
    const r = buildInterior('myhome', full);
    const standing = [
      ['learner', r.guest],
      ['spouse', r.host],
      ['guest', r.visitor],
      ...r.extras.map((a, i) => [`child ${i + 1}`, a] as const),
      ...Object.entries(HOME_USE).filter(([, a]) => a.pose === 'stand'),
    ] as const;
    expect(r.extras.length).toBe(KID_BEDS.length);
    for (const [who, a] of standing) {
      expect(Math.abs(a.x), who).toBeLessThan(r.size.W / 2 - PERSON_R);
      expect(Math.abs(a.z), who).toBeLessThan(r.size.D / 2 - PERSON_R);
      for (const b of r.blocks) {
        const inside = a.x > b.x0 - PERSON_R && a.x < b.x1 + PERSON_R && a.z > b.z0 - PERSON_R && a.z < b.z1 + PERSON_R;
        expect(inside, `${who} inside the ${b.what}`).toBe(false);
      }
    }
    // the two seats are the room's own (the sofa's middle, a chair at the table)
    for (const id of ['home-sofa', 'home-table'] as const) {
      const s = HOME_USE[id];
      expect(r.seats.some((x) => Math.hypot(x.x - s.x, x.z - s.z) < 0.02 && Math.abs(x.heading - s.heading) < 1e-6), id).toBe(true);
    }
    r.dispose();
  });

  it('both shots show the learner and the spouse whole', () => {
    for (const f of [empty, full]) {
      const r = buildInterior('myhome', f);
      const pts = [r.guest, r.host].flatMap((a) => [new Vector3(a.x, 0, a.z), new Vector3(a.x, headHeight(a) + 0.1, a.z)]);
      expect(inFrame(r.shot, WIDE_ASPECT, pts)).toBe(true);
      expect(inFrame(r.shotTall, TALL_ASPECT, pts)).toBe(true);
      r.dispose();
    }
  });
});

describe('the house arranged by the learner (docs/town.md §36 "Arranging the house")', () => {
  it('builds every thing where it was put, turned, its footprint moved with it; a wall and a floor chosen', () => {
    const look = {
      version: 1 as const,
      changedAt: 5,
      wall: 'home-wall-sage',
      floor: 'home-floor-tiles',
      // the bed turned and moved to the middle of the left wall, the plant put away
      place: { 'home-bed': { x: -2.2, z: 0.3, r: 1 }, 'home-plant': { x: 0, z: 0, r: 0, away: true } },
    };
    const set = buildInterior('myhome', { owned: ALL, married: false, kids: 0, look });
    const bed = set.blocks.find((b) => b.what === 'bed')!;
    // turned a quarter: 1.0 across, 1.44 deep, about its new middle
    expect(bed.x1 - bed.x0).toBeCloseTo(HOME_PLACES['home-bed'].hz * 2, 2);
    expect(bed.z1 - bed.z0).toBeCloseTo(HOME_PLACES['home-bed'].hx * 2, 2);
    expect((bed.x0 + bed.x1) / 2).toBeCloseTo(-2.2, 2);
    expect((bed.z0 + bed.z1) / 2).toBeCloseTo(0.3, 2);
    // nobody stands in a thing
    const all = [set.host, set.guest, set.visitor, ...set.extras];
    for (const a of all) for (const b of set.blocks) expect(a.x > b.x0 - 0.05 && a.x < b.x1 + 0.05 && a.z > b.z0 - 0.05 && a.z < b.z1 + 0.05, b.what).toBe(false);
    expect(tris(set).meshes).toBeLessThan(32);
    // the same room without a look is the room as built
    const plain = buildInterior('myhome', { owned: ALL, married: false, kids: 0 });
    expect(plain.blocks.find((b) => b.what === 'bed')).toMatchObject({ x0: expect.any(Number) });
    expect(plain.blocks.find((b) => b.what === 'bed')).not.toEqual(bed);
  });

  it('a thing moved or turned is moved in place (nothing built), the same as a room built so; anything else is built again', () => {
    const look = (place: Record<string, { x: number; z: number; r: number; away?: boolean }>, wall = 'home-wall-cream') => ({ version: 1 as const, changedAt: 5, wall, floor: 'home-floor-oak', place });
    const base: HomeFurnish = { owned: ALL, married: true, kids: 2, look: look({}) };
    const set = buildInterior('myhome', base);
    const meshes = new Set<string>();
    set.root.traverse((o) => meshes.add(o.uuid));
    const norm = (s: { blocks: readonly { x0: number; z0: number; x1: number; z1: number; what: string }[] }) =>
      s.blocks.map((b) => [b.what, ...[b.x0, b.z0, b.x1, b.z1].map((v) => Math.round(v * 1000) / 1000)].join(' ')).sort();
    // the bed turned and moved, the picture slid along its wall, the sofa picked up and carried (the arrow keys)
    const moves: HomeFurnish[] = [
      { ...base, look: look({ 'home-bed': { x: -2.2, z: 0.3, r: 1 } }) },
      { ...base, look: look({ 'home-bed': { x: -2.2, z: 0.3, r: 1 }, 'home-picture': { x: -0.6, z: 0, r: 0 } }) },
      { ...base, look: look({ 'home-bed': { x: -2.2, z: 0.3, r: 1 } }), pick: { id: 'home-sofa', x: 0.55, z: -0.55, r: 0, ok: true } },
      { ...base, look: look({ 'home-bed': { x: -2.2, z: 0.3, r: 1 } }), pick: { id: 'home-sofa', x: 0.55, z: -0.3, r: 1, ok: false } },
    ];
    for (const home of moves) {
      expect(placeHome(set, home)).toBe(true);
      const fresh = buildInterior('myhome', home);
      expect(norm(set), JSON.stringify(home.look?.place)).toEqual(norm(fresh));
      expect([set.host, set.guest, set.visitor, ...set.extras]).toEqual([fresh.host, fresh.guest, fresh.visitor, ...fresh.extras]);
      expect(set.shot).toEqual(fresh.shot);
      // the seats went with their things
      expect(set.seats.map((s) => [s.x, s.z, s.heading].map((v) => v.toFixed(3)).join(' ')).sort()).toEqual(fresh.seats.map((s) => [s.x, s.z, s.heading].map((v) => v.toFixed(3)).join(' ')).sort());
      fresh.dispose();
    }
    // the mark shows only while something is picked up, green or red
    expect(set.parts.get('mark-no')!.group.visible).toBe(true);
    expect(set.parts.get('mark-ok')!.group.visible).toBe(false);
    expect(placeHome(set, moves[0])).toBe(true);
    expect(set.parts.get('mark-no')!.group.visible).toBe(false);
    // no new meshes were made
    const after = new Set<string>();
    set.root.traverse((o) => after.add(o.uuid));
    expect(after).toEqual(meshes);
    // a thing put away, the wall changed, a child born: built again
    expect(placeHome(set, { ...base, look: look({ 'home-plant': { x: 0, z: 0, r: 0, away: true } }) })).toBe(false);
    expect(placeHome(set, { ...base, look: look({}, 'home-wall-sage') })).toBe(false);
    expect(placeHome(set, { ...base, kids: 3 })).toBe(false);
    expect(homeRoomKey(moves[2])).toBe(homeRoomKey(base));
    set.dispose();
  });
});
