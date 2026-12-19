import { describe, expect, it } from 'vitest';
import { CITY_WORLD } from '../../../../data/cityWorld';
import { TOWN_WORLD } from '../../../../data/townWorld';
import { groundOf } from './coords';
import { f, makeSeaMaterial } from './sea';
import { makeMaterials } from './materials';
import { SEA_LEVEL, seaDepthOf } from './seaDepth';
import { BUOYS, pickAfloat, SAILS } from './seaLife';
import { CITY_ON_SEA_MIN_H, cityLightLook, cityLightStrength, depthCode, depthOfCode, glintLook, seaSkyLook, SKY_ON_SEA, SEA_STOPS, seaColour, SLOPE_MAX, WAVE_MAX, waveHeight, waveSlope, WAVES } from './seaLook';
import { WATER_LEVEL } from './terrain';

const lum = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

describe('the sea: colour by depth', () => {
  it('codes a distance from land into 0 … 1 and back', () => {
    expect(depthCode(0)).toBe(0);
    for (const d of [0.05, 0.3, 1, 2.5, 7, 20]) {
      expect(depthCode(d)).toBeGreaterThan(0);
      expect(depthCode(d)).toBeLessThan(1);
      expect(depthOfCode(depthCode(d))).toBeCloseTo(d, 4);
    }
    // more distance, a higher code; the far sea stays finite
    expect(depthCode(3)).toBeGreaterThan(depthCode(1));
    expect(Number.isFinite(depthOfCode(1))).toBe(true);
  });

  it('goes from a light clear turquoise at the shore to a deep blue far out, darker all the way', () => {
    const at = [0, 0.5, 1, 2, 4, 8, 15, 30, 60].map((d) => seaColour(d));
    for (let i = 1; i < at.length; i++) expect(lum(at[i])).toBeLessThanOrEqual(lum(at[i - 1]) + 1e-9);
    const [r0, g0] = at[0];
    const [r1, g1, b1] = at[at.length - 1];
    // the shore: green-blue and light (turquoise); far out: blue over green, dark
    expect(g0).toBeGreaterThan(r0 + 0.2);
    expect(lum(at[0])).toBeGreaterThan(0.75);
    expect(b1).toBeGreaterThan(g1);
    expect(b1).toBeGreaterThan(r1 + 0.3);
    expect(lum(at[at.length - 1])).toBeLessThan(0.35);
    // and the coast reads from afar: a real difference between the shallows and two tiles out, and on to the open sea
    expect(lum(seaColour(0)) - lum(seaColour(2))).toBeGreaterThan(0.2);
    expect(lum(seaColour(4)) - lum(seaColour(20))).toBeGreaterThan(0.1);
    expect(SEA_STOPS[0].d).toBe(0);
  });

  it('keeps a lake clear and never the ocean blue', () => {
    expect(lum(seaColour(10, true))).toBeGreaterThan(lum(seaColour(10)) + 0.1);
    expect(seaColour(1, true)).toEqual(seaColour(1));
  });
});

describe('the sea: waves', () => {
  it('stay within their summed heights and slopes, and move', () => {
    let lo = 0;
    let hi = 0;
    for (let i = 0; i < 2000; i++) {
      const x = (i * 7.31) % 140 - 20;
      const z = (i * 3.77) % 140 - 20;
      const t = i * 0.173;
      const h = waveHeight(x, z, t);
      const [dx, dz] = waveSlope(x, z, t);
      expect(Math.abs(h)).toBeLessThanOrEqual(WAVE_MAX + 1e-9);
      expect(Math.hypot(dx, dz)).toBeLessThanOrEqual(SLOPE_MAX + 1e-9);
      lo = Math.min(lo, h);
      hi = Math.max(hi, h);
    }
    // a real swell (not flat), gentle (a tenth of a tile or so either way, never a storm)
    expect(hi - lo).toBeGreaterThan(WAVE_MAX * 0.8);
    expect(WAVE_MAX).toBeLessThan(0.5);
    expect(SLOPE_MAX).toBeLessThan(0.9);
    expect(waveHeight(10, 10, 0)).not.toBeCloseTo(waveHeight(10, 10, 1.5), 3);
  });

  it('slope is the height’s derivative (the shader’s normal matches the surface)', () => {
    const e = 1e-4;
    for (const [x, z, t] of [
      [3.2, 7.9, 0.4],
      [40.1, -12.5, 17.3],
      [88, 61.7, 5],
    ]) {
      const [dx, dz] = waveSlope(x, z, t);
      expect(dx).toBeCloseTo((waveHeight(x + e, z, t) - waveHeight(x - e, z, t)) / (2 * e), 4);
      expect(dz).toBeCloseTo((waveHeight(x, z + e, t) - waveHeight(x, z - e, t)) / (2 * e), 4);
    }
  });

  it('never repeats as a tile does at the overview’s scale', () => {
    // the same moment a whole number of tiles along: not the same surface (a tiled texture would be)
    for (const L of [4, 8, 12, 16, 24, 32]) {
      let diff = 0;
      for (let i = 0; i < 50; i++) diff += Math.abs(waveHeight(i * 1.7, i * 0.9, 2) - waveHeight(i * 1.7 + L, i * 0.9, 2)) + Math.abs(waveHeight(i * 1.7, i * 0.9, 2) - waveHeight(i * 1.7, i * 0.9 + L, 2));
      expect(diff / 100).toBeGreaterThan(WAVE_MAX * 0.1);
    }
    // the ways are spread round (not one direction of stripes)
    const angles = WAVES.map((w) => Math.atan2(w.dir[1], w.dir[0]));
    expect(Math.max(...angles) - Math.min(...angles)).toBeGreaterThan(Math.PI / 2);
  });
});

describe('the sea: glitter by the hour', () => {
  it('is warm white at noon, gold at dusk, silver from the moon, none at the hand-over', () => {
    const noon = glintLook({ moon: false, strength: 1, night: 0, cloud: 0, glow: 0 });
    const dusk = glintLook({ moon: false, strength: 1, night: 0.2, cloud: 0, glow: 1 });
    const moon = glintLook({ moon: true, strength: 1, night: 1, cloud: 0, glow: 0 });
    expect(noon.w).toBeGreaterThan(0.5);
    expect(noon.r).toBeGreaterThanOrEqual(noon.b);
    expect(noon.b).toBeGreaterThan(0.8);
    // gold: much less blue than red
    expect(dusk.r - dusk.b).toBeGreaterThan(0.5);
    // silver-blue
    expect(moon.b).toBeGreaterThan(moon.r);
    expect(moon.w).toBeGreaterThan(0.9);
    expect(glintLook({ moon: false, strength: 0, night: 0.5, cloud: 0, glow: 1 }).w).toBe(0);
    expect(glintLook({ moon: true, strength: 1, night: 0, cloud: 0, glow: 0 }).w).toBe(0);
    expect(glintLook({ moon: false, strength: 1, night: 1, cloud: 0, glow: 0 }).w).toBe(0);
  });

  it('goes under cloud', () => {
    const clear = glintLook({ moon: false, strength: 1, night: 0, cloud: 0, glow: 0 });
    const grey = glintLook({ moon: false, strength: 1, night: 0, cloud: 1, glow: 0 });
    const moonGrey = glintLook({ moon: true, strength: 1, night: 1, cloud: 1, glow: 0 });
    expect(grey.w).toBeLessThan(clear.w * 0.2);
    expect(moonGrey.w).toBeLessThan(0.1);
  });
});

describe('the sea: depth over the worlds', () => {
  it('keeps the sea level in step with the terrain', () => {
    expect(SEA_LEVEL).toBe(WATER_LEVEL);
  });

  for (const [name, world] of [
    ['the town', TOWN_WORLD],
    ['Westbay', CITY_WORLD],
  ] as const) {
    it(`${name}: 0 on land, growing out to sea, deep far out, the same on both sides of the map's edge`, () => {
      const d = seaDepthOf(world);
      const S = world.size;
      let land = 0;
      let water = 0;
      for (let y = 0; y < S; y += 3) {
        for (let x = 0; x < S; x += 3) {
          const g = groundOf(world, x, y);
          const v = d.depthAt(x + 0.5, y + 0.5);
          expect(Number.isFinite(v)).toBe(true);
          expect(v).toBeGreaterThanOrEqual(0);
          if (g !== 'water') {
            land++;
            // (a land tile's centre may lie a hair over the rounded waterline: never deep)
            expect(v).toBeLessThan(0.7);
          } else water++;
        }
      }
      expect(land).toBeGreaterThan(0);
      expect(water).toBeGreaterThan(0);
      // far out past the near edges: open sea, deep
      expect(d.depthAt(S + 40, S + 40)).toBeGreaterThan(20);
      // past the range's two ends, where its mesh stops: open sea too (never shallows painted over nothing)
      expect(d.depthAt(-12, S + 30)).toBeGreaterThan(8);
      expect(d.depthAt(S + 30, -12)).toBeGreaterThan(8);
      // across the map's near edge the depth does not jump (the terrain's water meets the backdrop's)
      for (let i = 2; i < S; i += 5) {
        const inside = d.depthAt(i + 0.5, S - 0.01);
        const outside = d.depthAt(i + 0.5, S + 0.01);
        expect(Math.abs(inside - outside)).toBeLessThan(1.2);
      }
      // the depth is the same object for the terrain and the backdrop
      expect(seaDepthOf(world)).toBe(d);
    });

    it(`${name}: a few buoys and two boats, out on the water, apart`, () => {
      const d = seaDepthOf(world);
      const all = pickAfloat(world, d);
      const buoys = all.filter((a) => a.kind === 'buoy');
      const sails = all.filter((a) => a.kind === 'sail');
      expect(buoys.length).toBeGreaterThan(2);
      expect(buoys.length).toBeLessThanOrEqual(BUOYS);
      expect(sails.length).toBeLessThanOrEqual(SAILS);
      for (const b of buoys) expect(d.depthAt(b.x, b.z)).toBeGreaterThanOrEqual(2.5);
      for (const s of sails) for (let k = 0; k < 24; k++) expect(d.depthAt(s.x + Math.cos(k / 3.8197) * s.r, s.z + Math.sin(k / 3.8197) * s.r)).toBeGreaterThan(2);
      for (let i = 0; i < buoys.length; i++) for (let j = i + 1; j < buoys.length; j++) expect(Math.hypot(buoys[i].x - buoys[j].x, buoys[i].z - buoys[j].z)).toBeGreaterThanOrEqual(7);
    });
  }

  it('marks the town’s lakes as lakes and the coast as sea', () => {
    const d = seaDepthOf(TOWN_WORLD);
    const S = TOWN_WORLD.size;
    let lake = 0;
    let sea = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        if (groundOf(TOWN_WORLD, x, y) !== 'water') continue;
        if (d.lakeAt(x, y)) lake++;
        else sea++;
      }
    expect(lake).toBeGreaterThan(0);
    expect(sea).toBeGreaterThan(0);
    // a tile on the near edge that is water is the sea's
    for (let x = 0; x < S; x++) if (groundOf(TOWN_WORLD, x, S - 1) === 'water') expect(d.lakeAt(x, S - 1)).toBe(false);
  });
});

describe('the sea: shader numbers', () => {
  it('writes every number as a GLSL float', () => {
    for (const n of [0, 1, 2, -3, 0.5, 1.9999999, 12.25, -0.0000001]) expect(f(n)).toMatch(/^-?\d+(\.\d+)?$|^-?\d+\.\d*$/);
    expect(f(2)).toBe('2.0');
    expect(f(1.9999999)).toBe('2.0');
    expect(f(0.25)).toBe('0.25');
  });
});

describe('the sky on the sea', () => {
  const dusk = { top: [0.45, 0.5, 0.7] as [number, number, number], low: [0.95, 0.75, 0.6] as [number, number, number], glow: 0.8, glowColour: [1, 0.55, 0.45] as [number, number, number], sun: { x: 3, y: 0.2, z: 4 } };
  it('mirrors the dome: its colours in linear light, scaled, and the sun bearing on the ground', () => {
    const s = seaSkyLook(dusk);
    // white stays white (times the scale); a mid grey goes darker in linear light
    expect(seaSkyLook({ ...dusk, top: [1, 1, 1] }).top).toEqual([SKY_ON_SEA, SKY_ON_SEA, SKY_ON_SEA]);
    expect(s.top[0]).toBeLessThan(0.45 * SKY_ON_SEA);
    expect(s.top[0]).toBeGreaterThan(0.1 * SKY_ON_SEA);
    // the horizon lighter than the vault at dusk, the band's strength passed on
    expect(s.low[0]).toBeGreaterThan(s.top[0]);
    expect(s.glow[3]).toBeCloseTo(0.8);
    expect(s.sunXZ[0]).toBeCloseTo(0.6);
    expect(s.sunXZ[1]).toBeCloseTo(0.8);
    // a sun straight up has no bearing: a fixed one, never NaN
    expect(seaSkyLook({ ...dusk, sun: { x: 0, y: 1, z: 0 } }).sunXZ).toEqual([0, 1]);
  });
  it('the sea shader reads those colours by the reflected view, not one flat sky colour', () => {
    const shared = makeMaterials().shared;
    const m = makeSeaMaterial(shared);
    const sh = { uniforms: {} as Record<string, unknown>, vertexShader: '#include <common>\n#include <worldpos_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <normal_fragment_maps>\n#include <roughnessmap_fragment>\n#include <emissivemap_fragment>' };
    m.onBeforeCompile(sh as never, null as never);
    expect(sh.uniforms.uSeaSkyTop).toBe(shared.seaSky.top);
    expect(sh.uniforms.uSeaSkyLow).toBe(shared.seaSky.low);
    expect(sh.uniforms.uSeaGlow).toBe(shared.seaSky.glow);
    expect(sh.uniforms.uSeaSun).toBe(shared.seaSky.sun);
    expect(sh.fragmentShader).toContain('mix(uSeaSkyLow, uSeaSkyTop, 1.0 - pow(1.0 - seaUp, 6.0))');
    expect(sh.fragmentShader).not.toContain('uSkyRefl * seaFr');
  });
});

describe('the city on the night sea', () => {
  const box = (x: number, z: number, w: number, h: number) => ({ min: { x, z }, max: { x: x + w, y: h, z: z + w } });
  it('stands where most built lots are on the island, not out at sea, and takes a tall-ish skyline, not the one spire', () => {
    const lots = [box(0, 0, 2, 3), box(10, 0, 2, 4), box(0, 10, 2, 5), box(10, 10, 2, 6), box(5, 5, 2, 0)];
    for (let k = 0; k < 7; k++) lots.push(box(4 + k * 0.5, 4, 2, 4));
    lots.push(box(5, 5, 1, 40));
    const at = cityLightLook(lots, 12)!;
    expect(at[0]).toBeGreaterThan(3);
    expect(at[0]).toBeLessThan(7);
    expect(at[1]).toBeGreaterThan(3);
    expect(at[1]).toBeLessThan(7);
    expect(at[2]).toBeLessThan(12);
    expect(at[3]).toBeLessThan(40);
    expect(at[3]).toBeGreaterThanOrEqual(5);
    // a jetty or a boat out on the water is not the city: the same answer with it
    expect(cityLightLook([...lots, box(60, 60, 2, 3)], 12)).toEqual(at);
    // an empty plot or a bare lot lights nothing
    expect(cityLightLook([box(0, 0, 2, CITY_ON_SEA_MIN_H / 2)], 12)).toBeNull();
    expect(cityLightLook([], 12)).toBeNull();
  });
  it('shows only after dark, stronger in Westbay than in the town', () => {
    expect(cityLightStrength(0, true)).toBe(0);
    expect(cityLightStrength(0.3, true)).toBe(0);
    expect(cityLightStrength(1, true)).toBeCloseTo(1);
    expect(cityLightStrength(1, false)).toBeGreaterThan(0.3);
    expect(cityLightStrength(1, false)).toBeLessThan(cityLightStrength(1, true));
    for (let k = 0.3; k < 1; k += 0.05) expect(cityLightStrength(k + 0.05, true)).toBeGreaterThanOrEqual(cityLightStrength(k, true));
  });
  it('the sea shader mirrors it as streaks, off by day (one uniform, no new mesh)', () => {
    const shared = makeMaterials().shared;
    const m = makeSeaMaterial(shared);
    const sh = { uniforms: {} as Record<string, unknown>, vertexShader: '#include <common>\n#include <worldpos_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <normal_fragment_maps>\n#include <roughnessmap_fragment>\n#include <emissivemap_fragment>' };
    m.onBeforeCompile(sh as never, null as never);
    expect(sh.uniforms.uCity).toBe(shared.cityLight.at);
    expect(sh.uniforms.uCityK).toBe(shared.cityLight.k);
    expect(sh.fragmentShader).toContain('if (uCityK * seaOpen > 0.001)');
    expect(shared.cityLight.k.value).toBe(0);
  });
  it('leaves the lakes and the water inside the city alone (owner 2026-12-19: bars over the village pond)', () => {
    const shared = makeMaterials().shared;
    const m = makeSeaMaterial(shared);
    const sh = { uniforms: {} as Record<string, unknown>, vertexShader: '#include <common>\n#include <worldpos_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <normal_fragment_maps>\n#include <roughnessmap_fragment>\n#include <emissivemap_fragment>' };
    m.onBeforeCompile(sh as never, null as never);
    expect(sh.fragmentShader).toContain('float seaOpen = (1.0 - seaLake) * smoothstep(uCity.z * 1.05, uCity.z * 1.35, length(seaToC));');
    expect(sh.fragmentShader).toMatch(/float seaIn = .*\* seaOpen;/);
  });
});

describe('the city lights come and go smoothly', () => {
  it('no jump in their strength from one step of the clock to the next', () => {
    for (const city of [true, false]) {
      let prev = cityLightStrength(0, city);
      for (let n = 0.001; n <= 1; n += 0.001) {
        const v = cityLightStrength(n, city);
        expect(Math.abs(v - prev)).toBeLessThan(0.006);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
        prev = v;
      }
    }
  });
});
