import { describe, expect, it } from 'vitest';
import { CITY_WORLD } from '../../../../data/cityWorld';
import { makeMaterials } from './materials';
import { farCityBlocks } from './farCity';
import { HEROES, heroKeep, heroTop, TALLEST_TOWER, type Arena, type Bridge } from './landmarks';
import { LineSegments } from 'three';
import { CABLE_ORDER } from './materials';
import { bridgeStays, buildLandmarks, deckHeight, landmarkGeometry } from './landmarks3d';

describe("Westbay's hero buildings", () => {
  const S = CITY_WORLD.size;
  const shape = CITY_WORLD.range!;
  it('are six kinds (no Twist — it was stuck to the Arena)', () => {
    expect(HEROES.map((h) => h.kind).sort()).toEqual(['arena', 'bridge', 'garden', 'needle', 'pillar', 'terraces']);
    expect(HEROES.some((h) => h.kind === 'twist')).toBe(false);
  });
  it('the Needle and the Pillar stand at least twice as tall as the tallest tower the city had; the Arena is a footprint bigger than any block; the bridge is long', () => {
    for (const h of HEROES) if (h.kind === 'needle' || h.kind === 'pillar') expect(heroTop(h), h.kind).toBeGreaterThanOrEqual(2 * TALLEST_TOWER);
    const arena = HEROES.find((h) => h.kind === 'arena') as Arena;
    expect(Math.PI * arena.r * arena.r * arena.squash).toBeGreaterThan(8 * 20);
    const needle = HEROES.find((h) => h.kind === 'needle');
    if (needle?.kind === 'needle') expect(needle.tiers[needle.tiers.length - 1].half).toBeGreaterThanOrEqual(2);
    const bridge = HEROES.find((h) => h.kind === 'bridge') as Bridge;
    expect(bridge.z1 - bridge.z0).toBeGreaterThan(60);
  });
  it('stand outside the playable map (nobody walks into them), clear of the roads that run out through the passes', () => {
    for (const k of heroKeep()) {
      expect(k.x1 <= 0 || k.z1 <= 0, 'outside the map').toBe(true);
      for (const at of shape.north) if (k.z0 < 0) expect(k.x1 <= at - 1.7 || k.x0 >= at + 1.7, `north road ${at}`).toBe(true);
      for (const at of shape.west) if (k.x0 < 0) expect(k.z1 <= at - 1.7 || k.z0 >= at + 1.7, `west road ${at}`).toBe(true);
    }
  });
  it('the bridge stands over the bay: its whole deck lies over water, never over a street or a building', () => {
    const b = HEROES.find((h) => h.kind === 'bridge') as Bridge;
    for (let z = b.z0; z < Math.min(S - 0.01, b.z1); z += 0.5) {
      for (const dx of [-b.width / 2, 0, b.width / 2]) expect(CITY_WORLD.rows[Math.floor(z)][Math.floor(b.x + dx)], `tile ${Math.floor(b.x + dx)},${Math.floor(z)}`).toBe('~');
    }
    expect(deckHeight(b, b.z0)).toBeLessThan(0.3);
    expect(deckHeight(b, b.pylons[0])).toBeCloseTo(b.deck, 5);
  });
  it('the far city leaves them clear', () => {
    for (const bl of farCityBlocks(CITY_WORLD)) for (const k of heroKeep()) expect(bl.x1 > k.x0 && bl.x0 < k.x1 && bl.z1 > k.z0 && bl.z0 < k.z1, `block ${bl.x0},${bl.z0}`).toBe(false);
  });
  it('are three meshes of a few thousand triangles, the windowed, the plain and the lit, and the bridge\'s cables as lines', () => {
    const mats = makeMaterials();
    const lm = buildLandmarks(mats);
    expect(lm.group.children.map((c) => c.name).sort()).toEqual(['landmarks-body', 'landmarks-cables', 'landmarks-glass', 'landmarks-lit']);
    expect(lm.triangles).toBeGreaterThan(1500);
    expect(lm.triangles).toBeLessThan(30000);
    for (const c of lm.group.children as unknown as { geometry: { attributes: Record<string, { array: Float32Array }> } }[]) for (const v of c.geometry.attributes.position.array) expect(Number.isFinite(v)).toBe(true);
    lm.dispose();
  });

  it('the Sky Garden and the Terraces stand clear of each other and of the other heroes, taller than the towers round them', () => {
    const keeps = heroKeep();
    for (let i = 0; i < keeps.length; i++)
      for (let j = i + 1; j < keeps.length; j++) {
        const a = keeps[i], b = keeps[j];
        expect(a.x1 > b.x0 && a.x0 < b.x1 && a.z1 > b.z0 && a.z0 < b.z1, `keeps ${i} and ${j}`).toBe(false);
      }
    for (const h of HEROES) if (h.kind === 'garden' || h.kind === 'terraces') expect(heroTop(h), h.kind).toBeGreaterThan(TALLEST_TOWER * 0.8);
    const g = HEROES.find((h) => h.kind === 'garden');
    if (g?.kind === 'garden') {
      // the bridge is under both towers' tops, and the towers do not touch
      for (const t of g.towers) expect(g.bridge.y1 + 2).toBeLessThan(t.top);
      expect(g.towers[0].dx + g.towers[0].half).toBeLessThan(g.towers[1].dx - g.towers[1].half - 1);
    }
  });

  it("the bridge's stays are lines, not boxes a few hundredths wide (those broke up into dots from afar, 2026-12-19)", () => {
    const b = HEROES.find((h) => h.kind === 'bridge') as Bridge;
    const stays = bridgeStays(b);
    expect(stays.length).toBe(b.pylons.length * 2 * 14);
    for (const [x0, y0, z0, x1, y1, z1] of stays) {
      // from a leg near the pylon's top down to the deck's edge, along the bridge and never past its ends
      expect(b.pylons).toContain(z0);
      expect(y0).toBeCloseTo(deckHeight(b, z0) + b.pylonH - 0.6, 5);
      expect(y1).toBeCloseTo(deckHeight(b, z1) + 0.4, 5);
      expect(y0 - y1).toBeGreaterThan(5);
      expect(Math.abs(x1 - b.x)).toBeCloseTo(b.width / 2 + 0.1, 5);
      expect(Math.abs(x0 - b.x)).toBeGreaterThan(Math.abs(x1 - b.x));
      expect(z1).toBeGreaterThanOrEqual(b.z0);
      expect(z1).toBeLessThanOrEqual(b.z1);
    }
    // only the bridge has cables, two points a stay
    const g = landmarkGeometry([b]);
    expect(g.cables?.attributes.position.count).toBe(stays.length * 2);
    expect(landmarkGeometry(HEROES.filter((h) => h.kind !== 'bridge')).cables).toBeNull();
    const lm = buildLandmarks(makeMaterials());
    const c = lm.group.children.find((o) => o.name === 'landmarks-cables');
    expect(c).toBeInstanceOf(LineSegments);
    expect(c?.renderOrder).toBe(CABLE_ORDER);
    lm.dispose();
  });
});
