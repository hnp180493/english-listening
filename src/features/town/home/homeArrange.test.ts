import { describe, expect, it } from 'vitest';
import { emptyTownHome, mergeTownHome, parseTownHome } from '../../../core/town/homeLook';
import { HOME_ITEMS } from '../../../data/townHome';
import { HOME_PLACES, HOME_USE } from '../three/interiors/recipes/homeLayout';
import { arrange, ARRANGE_STEP, defaultPiece, fitsAmong, nudge, placed, roomOk, withDefaults, withPlace, type Piece } from './homeArrange';

const ALL = new Set(HOME_ITEMS.map((i) => i.id));

/** A small seeded random (mulberry32). */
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

const solidOverlap = (a: Piece, b: Piece) => a.kind === 'floor' && b.kind === 'floor' && !a.under && !b.under && Math.abs(a.x - b.x) < a.hx + b.hx - 0.011 && Math.abs(a.z - b.z) < a.hz + b.hz - 0.011;

describe('the house as it was built', () => {
  it('is a good room: everything fits, the door reaches every thing used', () => {
    for (const kids of [0, 1, 2, 3])
      for (const married of [false, true]) {
        const a = arrange(ALL, married, kids, null);
        expect(a.away).toEqual([]);
        expect(roomOk(a.pieces)).toBeNull();
        // every piece at its first place
        for (const p of a.pieces) {
          const d = defaultPiece(p.id)!;
          expect([p.x, p.z, p.r]).toEqual([d.x, d.z, 0]);
        }
        // the marks by the things used are the room's own
        for (const [id, m] of Object.entries(a.uses)) expect(m).toEqual((HOME_USE as Record<string, unknown>)[id]);
      }
  });

  it('nothing kept means nothing changes for a learner who had the house', () => {
    expect(arrange(ALL, true, 2, emptyTownHome())).toEqual(arrange(ALL, true, 2, null));
  });
});

describe('arranging', () => {
  it('a piece turned a quarter swaps its sides; outside the room, on the door or on another thing it does not fit', () => {
    const bed = placed('home-bed', 0, 0, 1)!;
    expect([bed.hx, bed.hz]).toEqual([HOME_PLACES['home-bed'].hz, HOME_PLACES['home-bed'].hx]);
    const a = arrange(ALL, false, 0, null);
    expect(fitsAmong(placed('home-sofa', 9, 0, 0)!, a.pieces)).toBe('wall');
    expect(fitsAmong(placed('home-plant', 2.32, -1.8, 0)!, a.pieces)).toBe('door');
    expect(fitsAmong(placed('home-plant', HOME_PLACES['home-bed'].x, HOME_PLACES['home-bed'].z, 0)!, a.pieces)).toBe('overlap');
    // a rug lies under things
    expect(fitsAmong(placed('home-rug', HOME_PLACES['home-table'].x, HOME_PLACES['home-table'].z, 0)!, a.pieces.filter((p) => p.id !== 'home-rug'))).toBeNull();
    // a picture slides along its wall, never over the window
    const pic = a.pieces.find((p) => p.id === 'home-picture')!;
    expect(fitsAmong(nudge(pic, 0, 1), a.pieces)).toBeNull();
    expect(fitsAmong({ ...pic, x: 1.45 }, a.pieces)).toBe('window');
  });

  it('many random good arrangements: every mark and spot on free floor the door reaches, nothing overlapping', () => {
    const rnd = seeded(7);
    for (let n = 0; n < 25; n++) {
      // the learner's moves: a piece at a time, kept only where it fits (as the panel does)
      let look = emptyTownHome();
      let pieces = arrange(ALL, true, 3, look).pieces;
      for (let m = 0; m < 6; m++) {
        const p = pieces[Math.floor(rnd() * pieces.length)];
        const x = Math.round(((rnd() - 0.5) * 5) / ARRANGE_STEP) * ARRANGE_STEP;
        const z = Math.round(((rnd() - 0.5) * 4) / ARRANGE_STEP) * ARRANGE_STEP;
        const q = p.kind === 'wall' ? { ...p, x: Math.round(((rnd() - 0.5) * 4) / ARRANGE_STEP) * ARRANGE_STEP } : placed(p.id, x, z, Math.floor(rnd() * 4))!;
        const rest = pieces.filter((o) => o.id !== p.id);
        if (rnd() < 0.15) {
          look = withPlace(look, p.id, { x: p.x, z: p.z, r: p.r, away: true }, m + 1);
          pieces = rest;
          continue;
        }
        if (fitsAmong(q, rest) || roomOk([...rest, q])) continue;
        look = withPlace(look, p.id, { x: q.x, z: q.z, r: q.r }, m + 1);
        pieces = [...rest, q];
      }
      const a = arrange(ALL, true, 3, look);
      expect(roomOk(a.pieces)).toBeNull();
      // what the learner put stayed where they put it
      for (const p of pieces) expect(a.pieces.find((o) => o.id === p.id), p.id).toMatchObject({ x: p.x, z: p.z, r: p.r });
      for (let i = 0; i < a.pieces.length; i++) for (let j = i + 1; j < a.pieces.length; j++) expect(solidOverlap(a.pieces[i], a.pieces[j]), `${a.pieces[i].id} ${a.pieces[j].id}`).toBe(false);
      // the people's spots and every standing mark are clear of every thing
      const solid = a.pieces.filter((p) => p.kind === 'floor' && !p.under);
      for (const s of [a.people.player, a.people.spouse, a.people.guest, ...a.people.kids]) for (const p of solid) expect(Math.abs(s.x - p.x) < p.hx + 0.1 && Math.abs(s.z - p.z) < p.hz + 0.1, `${p.id}`).toBe(false);
      for (const m of Object.values(a.uses)) if (m.pose !== 'sit') for (const p of solid) expect(Math.abs(m.x - p.x) < p.hx && Math.abs(m.z - p.z) < p.hz, `${p.id}`).toBe(false);
    }
  }, 60_000);

  it('a thing bought later goes to its first place if free, else the nearest free place', () => {
    const some = new Set(['home-bed', 'home-sofa']);
    // the sofa moved onto the table's first place
    const t = HOME_PLACES['home-table'];
    const look = withPlace(emptyTownHome(), 'home-sofa', { x: t.x, z: t.z, r: 0 }, 5);
    const before = arrange(some, false, 0, look);
    expect(before.pieces.find((p) => p.id === 'home-sofa')).toMatchObject({ x: t.x, z: t.z });
    const after = arrange(new Set([...some, 'home-table']), false, 0, look);
    const table = after.pieces.find((p) => p.id === 'home-table')!;
    expect(table).toBeDefined();
    expect(table.x === t.x && table.z === t.z).toBe(false);
    expect(roomOk(after.pieces)).toBeNull();
  });

  it('back to the house as built keeps the wall and the floor', () => {
    const look = { ...withPlace(emptyTownHome(), 'home-bed', { x: 0, z: 0, r: 1 }, 5), wall: 'home-wall-sage', floor: 'home-floor-tiles' };
    const d = withDefaults(look, 6);
    expect(d.place).toEqual({});
    expect([d.wall, d.floor]).toEqual(['home-wall-sage', 'home-floor-tiles']);
    expect(d.changedAt).toBeGreaterThan(look.changedAt);
  });
});

describe('the kept value (town-home)', () => {
  it('reads back what it wrote and drops what is broken', () => {
    const look = { ...withPlace(emptyTownHome(), 'home-bed', { x: 0.5, z: -1, r: 1 }, 9), wall: 'home-wall-rose' };
    expect(parseTownHome(JSON.parse(JSON.stringify(look)))).toEqual(look);
    expect(parseTownHome({ place: { 'home-bed': { x: 'a' }, BAD: { x: 1, z: 1 } }, changedAt: -4, wall: 'red' })).toEqual(emptyTownHome());
    expect(parseTownHome({ place: { 'home-bed': { x: 1, z: 1, r: 7 } } }).place['home-bed'].r).toBe(3);
  });

  it('the newer whole value wins, never mixed', () => {
    const a = withPlace(emptyTownHome(), 'home-bed', { x: 1, z: 1, r: 0 }, 10);
    const b = withPlace(emptyTownHome(), 'home-sofa', { x: 0, z: 0, r: 1 }, 20);
    expect(mergeTownHome(a, b)).toBe(b);
    expect(mergeTownHome(b, a)).toBe(b);
  });
});
