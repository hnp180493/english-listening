// Westbay planned, not packed (data/cityWorld.ts fillers; owner, 2026-12-11: "nhà cao tầng nhiều nhìn rối quá … thưa ra
// đừng có sát nhau biết quy hoạch không"): a lane of open ground between blocks, only a few towers, spaced out as
// landmarks, none on anything gameplay uses, and everybody still reachable from the bus.

import { describe, expect, it } from 'vitest';
import { CITY_WORLD, storeyCap } from './cityWorld';

const S = CITY_WORLD.size;
const blocks = (CITY_WORLD.scenery ?? []).filter((s) => s.kind === 'block');

describe('Westbay is planned', () => {
  it('has many blocks, but a good share of the bare ground stays open (squares, lawns, car parks)', () => {
    expect(blocks.length).toBeGreaterThan(200);
    let land = 0;
    let built = 0;
    const taken = new Set<string>();
    for (const b of blocks) for (const t of b.tiles) taken.add(`${t.x},${t.y}`);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ch = CITY_WORLD.rows[y][x];
        if (ch === '.' || taken.has(`${x},${y}`)) {
          land++;
          if (taken.has(`${x},${y}`)) built++;
        }
      }
    }
    // (the parks stay green: trees on them)
    expect(built / land).toBeGreaterThan(0.3);
    expect(built / land).toBeLessThan(0.55);
  });

  it('leaves a lane between blocks: hardly any block stands edge to edge with another', () => {
    const taken = new Set<string>();
    for (const b of blocks) for (const t of b.tiles) taken.add(`${t.x},${t.y}`);
    let touching = 0;
    for (const b of blocks) {
      const xs = b.tiles.map((t) => t.x);
      const ys = b.tiles.map((t) => t.y);
      const x0 = Math.min(...xs);
      const x1 = Math.max(...xs);
      const y0 = Math.min(...ys);
      const y1 = Math.max(...ys);
      let hit = false;
      for (let x = x0; x <= x1 && !hit; x++) for (const y of [y0 - 1, y1 + 1]) if (taken.has(`${x},${y}`)) hit = true;
      for (let y = y0; y <= y1 && !hit; y++) for (const x of [x0 - 1, x1 + 1]) if (taken.has(`${x},${y}`)) hit = true;
      if (hit) touching++;
    }
    // (the hand-placed blocks of the first city touch one another; the planned ones never do)
    expect(touching / blocks.length).toBeLessThan(0.25);
  });

  it('never builds on a street, a square, the sea, a tree or a place, and no two blocks share a tile', () => {
    const seen = new Map<string, number>();
    blocks.forEach((b, i) => {
      for (const t of b.tiles) {
        const k = `${t.x},${t.y}`;
        expect(seen.has(k), `block ${i} and ${seen.get(k)} at ${k}`).toBe(false);
        seen.set(k, i);
        expect(CITY_WORLD.rows[t.y][t.x], `block ${i} at ${k}`).toBe('.');
      }
    });
    for (const p of CITY_WORLD.places) {
      for (let y = p.y; y < p.y + p.d; y++) for (let x = p.x; x < p.x + p.w; x++) expect(seen.has(`${x},${y}`), `${p.id} at ${x},${y}`).toBe(false);
      for (const t of [p.door, p.spot]) expect(seen.has(`${t.x},${t.y}`), `${p.id}'s door or spot`).toBe(false);
    }
    for (const f of CITY_WORLD.furniture ?? []) expect(seen.has(`${Math.floor(f.x)},${Math.floor(f.y)}`), `furniture at ${f.x},${f.y}`).toBe(false);
  });

  it('keeps a tall block off the south side of a street: the storeys a block may have grow with its distance', () => {
    expect(storeyCap(1)).toBe(3);
    expect(storeyCap(5)).toBeGreaterThan(storeyCap(2));
    expect(storeyCap(14)).toBeGreaterThan(30);
    for (let d = 2; d < 14; d++) expect(storeyCap(d)).toBeGreaterThanOrEqual(storeyCap(d - 1));
  });

  it('keeps a few towers as landmarks, a good way from one another, and low blocks in the heart', () => {
    const towers = blocks.filter((b) => (b.h ?? 0) >= 18);
    expect(towers.length).toBeGreaterThanOrEqual(4);
    expect(towers.length).toBeLessThanOrEqual(10);
    // (the first two stand 11 tiles apart on the north edge)
    for (let i = 0; i < towers.length; i++) for (let j = i + 1; j < towers.length; j++) {
      const a = towers[i].tiles[0];
      const b = towers[j].tiles[0];
      expect(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)), `towers ${i} and ${j}`).toBeGreaterThanOrEqual(10);
    }
    const heart = blocks.filter((b) => b.tiles[0].y >= 33 && b.tiles[0].x >= 26);
    expect(heart.length).toBeGreaterThan(20);
    for (const b of heart.slice(16)) expect(b.h ?? 0).toBeLessThanOrEqual(4);
  });
});

describe('Westbay has cars at the kerb', () => {
  it('parks cars on open lots: on bare ground, never on a block, a tree or a street', () => {
    const lots = (CITY_WORLD.scenery ?? []).filter((s) => s.kind === 'parked');
    expect(lots.length).toBeGreaterThan(15);
    const taken = new Set<string>();
    for (const b of blocks) for (const t of b.tiles) taken.add(`${t.x},${t.y}`);
    const seen = new Set<string>();
    for (const l of lots) {
      expect(l.tiles.length).toBe(2);
      for (const t of l.tiles) {
        const k = `${t.x},${t.y}`;
        expect(taken.has(k) || seen.has(k), `lot at ${k}`).toBe(false);
        seen.add(k);
        expect(CITY_WORLD.rows[t.y][t.x], `lot at ${k}`).toBe('.');
      }
    }
  });
});
