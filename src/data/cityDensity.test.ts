// Westbay planned, not packed (data/cityWorld.ts fillers; owner, 2026-12-11: "nhà cao tầng nhiều nhìn rối quá … thưa ra
// đừng có sát nhau biết quy hoạch không"): a lane of open ground between blocks, only a few towers, spaced out as
// landmarks, none on anything gameplay uses, and everybody still reachable from the bus.

import { describe, expect, it } from 'vitest';
import { CITY_WORLD, storeyCap } from './cityWorld';

const S = CITY_WORLD.size;
const blocks = (CITY_WORLD.scenery ?? []).filter((s) => s.kind === 'block');

describe('Westbay is planned', () => {
  it('has many blocks, but a good share of the bare ground stays open (squares, lawns, car parks)', () => {
    // 2-tile lanes + fewer fillers (owner 2026-12-11: cinema still looked glued)
    expect(blocks.length).toBeGreaterThan(90);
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
    expect(built / land).toBeGreaterThan(0.18);
    expect(built / land).toBeLessThan(0.48);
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
    expect(touching / blocks.length).toBeLessThan(0.3);
  });

  it('never builds a toothpick tower: tall blocks need a real footprint (owner: nhà tăm que)', () => {
    for (const b of blocks) {
      const xs = b.tiles.map((t) => t.x);
      const ys = b.tiles.map((t) => t.y);
      const w = Math.max(...xs) - Math.min(...xs) + 1;
      const d = Math.max(...ys) - Math.min(...ys) + 1;
      const area = w * d;
      const h = b.h ?? 0;
      // fillers are ≥ 3×3 and capped by footprint; hand-placed skinny lots stay low
      if (area <= 2) expect(h, `${w}×${d} h=${h}`).toBeLessThanOrEqual(4);
      if (area <= 4) expect(h, `${w}×${d} h=${h}`).toBeLessThanOrEqual(8);
      if (h >= 16) expect(area, `${w}×${d} h=${h}`).toBeGreaterThanOrEqual(9);
    }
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

describe('Westbay parks read as parks', () => {
  it('keeps open lawn in the middle of a park and plants more trees on the rim', () => {
    // same hash / noise as cityWorld fillers (isPark = tileNoise(…, 9, 11) > 0.72)
    const hash = (x: number, y: number, seed: number) => {
      let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177)) | 0;
      h = Math.imul(h ^ (h >>> 13), 1103515245);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const noise = (x: number, y: number) => {
      const cell = 9;
      const seed = 11;
      const gx = x / cell;
      const gy = y / cell;
      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const fx = gx - x0;
      const fy = gy - y0;
      const sx = fx * fx * (3 - 2 * fx);
      const sy = fy * fy * (3 - 2 * fy);
      const a = hash(x0, y0, seed) * (1 - sx) + hash(x0 + 1, y0, seed) * sx;
      const b = hash(x0, y0 + 1, seed) * (1 - sx) + hash(x0 + 1, y0 + 1, seed) * sx;
      return a * (1 - sy) + b * sy;
    };
    const isPark = (x: number, y: number) => noise(x, y) > 0.72;
    let edgeTree = 0;
    let edgeTile = 0;
    let midTree = 0;
    let midTile = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!isPark(x, y)) continue;
        const ch = CITY_WORLD.rows[y][x];
        // only open park ground (grass / a planted tree); streets and places are not lawn
        if (ch !== '.' && ch !== 'T' && ch !== 't') continue;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          if (isPark(x + dx, y + dy)) n++;
        }
        const tree = ch === 'T' || ch === 't';
        if (n < 8) {
          edgeTile++;
          if (tree) edgeTree++;
        } else {
          midTile++;
          if (tree) midTree++;
        }
      }
    }
    expect(edgeTile).toBeGreaterThan(20);
    expect(midTile).toBeGreaterThan(10);
    expect(edgeTree / edgeTile).toBeGreaterThan(0.45);
    expect(midTree / midTile).toBeLessThan(0.15);
    expect(edgeTree / edgeTile).toBeGreaterThan(midTree / midTile * 2);
  });
});

describe('Westbay has cars at the kerb', () => {
  it('parks rideable cars on open ground (ex-scenery lots): never on a block, a tree or a street', () => {
    // parked scenery became TownWorld.vehicles (owner 2026-12-11: deco cars looked stealable but weren't)
    const cars = (CITY_WORLD.vehicles ?? []).filter((v) => v.kind === 'car');
    expect(cars.length).toBeGreaterThan(15);
    const taken = new Set<string>();
    for (const b of blocks) for (const t of b.tiles) taken.add(`${t.x},${t.y}`);
    const seen = new Set<string>();
    // kerb lots sit on '.'; taxi-rank cars may sit on '='
    const kerb = cars.filter((v) => CITY_WORLD.rows[v.at.y]?.[v.at.x] === '.');
    expect(kerb.length).toBeGreaterThan(15);
    for (const v of kerb) {
      const k = `${v.at.x},${v.at.y}`;
      expect(taken.has(k) || seen.has(k), `car at ${k}`).toBe(false);
      seen.add(k);
    }
  });
});
