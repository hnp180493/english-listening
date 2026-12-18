import { describe, expect, it } from 'vitest';
import { LessEqualDepth, type ShaderMaterial, Vector3 } from 'three';
import { DOME_ORDER, domeLook, makeSkyDome, PLANE_CROSS, PLANE_EVERY, planeAt, ridgeHeight, ridgeLand, skySun, TRAIL_MAX, vaultMix, type DomeInput } from './skyDome';
import { tintSky, type SkyColours } from './skyLook';
import { glowOf, nightOf } from '../../../../core/town/sky';
import { MIN_ELEVATION, sunAt } from '../../../../core/town/sunPath';

const DAY: SkyColours = { night: false, skyTop: '#7fc3ec', skyBottom: '#f4dcbc', cloud: 'rgba(255,255,255,0.75)', star: 'rgba(255,255,255,0)' };
const NIGHT: SkyColours = { night: true, skyTop: '#141a3a', skyBottom: '#3a2f63', cloud: 'rgba(120,130,200,0.14)', star: 'rgba(235,240,255,0.9)' };

/** The dome's input at a game hour, as the engine makes it (airNow tints the palettes, sunAt gives the light). */
function at(hour: number, cloud = 0, rain = 0): DomeInput {
  const night = nightOf(hour);
  const glow = glowOf(hour) * (1 - 0.7 * cloud);
  const air = { night, glow, cloud, rain };
  return { pals: { day: tintSky(DAY, 'day', air), night: tintSky(NIGHT, 'night', air) }, night, glow, cloud, rain, light: sunAt(hour) };
}

const lum = (c: [number, number, number]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

describe('the sky dome by the hour', () => {
  it('shows the sun at noon, no moon and no stars', () => {
    const l = domeLook(at(12));
    expect(l.sunAmount).toBeGreaterThan(0.8);
    expect(l.sun.y).toBeGreaterThan(0.5);
    expect(l.moonAmount).toBe(0);
    expect(l.stars).toBe(0);
    expect(l.glow).toBe(0);
  });

  it('turns the horizon coral and the sun gold and low at dusk', () => {
    const noon = domeLook(at(12));
    const dusk = domeLook(at(18.6));
    expect(dusk.glow).toBeGreaterThan(0.3);
    expect(dusk.sun.y).toBeLessThan(noon.sun.y);
    // a gold sun: more red than blue, more so than at noon
    expect(dusk.sunColour[0] - dusk.sunColour[2]).toBeGreaterThan(noon.sunColour[0] - noon.sunColour[2]);
    // the sky itself is darker than at noon
    expect(lum(dusk.top)).toBeLessThan(lum(noon.top));
  });

  it('shows the moon and the stars at night, and the town warm on the horizon', () => {
    const l = domeLook(at(23));
    expect(l.moonAmount).toBeGreaterThan(0.5);
    expect(l.stars).toBeGreaterThan(0.5);
    expect(l.sunAmount).toBe(0);
    expect(l.warm).toBeGreaterThan(0.5);
    expect(lum(l.top)).toBeLessThan(0.15);
  });

  it('hides the stars, the moon and the sun behind cloud and rain, and draws more cloud', () => {
    const clear = domeLook(at(23));
    const grey = domeLook(at(23, 1, 1));
    expect(grey.stars).toBe(0);
    expect(grey.moonAmount).toBe(0);
    expect(domeLook(at(12, 1, 1)).sunAmount).toBe(0);
    expect(domeLook(at(12, 0.6)).sunAmount).toBeLessThan(domeLook(at(12)).sunAmount);
    expect(grey.cloud).toBeGreaterThan(clear.cloud);
  });

  it('keeps every colour and amount in range over the whole day', () => {
    for (let h = 0; h < 24; h += 0.25) {
      for (const [cloud, rain] of [[0, 0], [0.5, 0], [1, 1]]) {
        const l = domeLook(at(h, cloud, rain));
        const all = [...l.top, ...l.low, ...l.warmColour, ...l.sunColour, ...l.glowColour, ...l.cloudColour, l.warm, l.sunAmount, l.glow, l.moonAmount, l.stars, l.cloud];
        for (const x of all) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(1);
        }
        expect(Math.hypot(l.sun.x, l.sun.y, l.sun.z)).toBeCloseTo(1, 5);
      }
    }
  });
});

describe('the sun as the sky shows it', () => {
  it('keeps the bearing and lowers the disc to the horizon as the light fades', () => {
    const d = { x: Math.cos(MIN_ELEVATION) * 0.6, y: Math.sin(MIN_ELEVATION), z: Math.cos(MIN_ELEVATION) * 0.8 };
    const full = skySun(d, 1);
    expect(full.y).toBeCloseTo(d.y, 5);
    const set = skySun(d, 0);
    expect(set.y).toBeLessThan(0);
    expect(set.y).toBeGreaterThan(-0.1);
    expect(set.x / set.z).toBeCloseTo(0.75, 5);
  });
});

describe('the dome mesh', () => {
  it('is drawn round the camera after everything opaque, at the far end of the depth range, never culled or in a shadow', () => {
    const dome = makeSkyDome({ value: new Vector3(0.5, 0.6, 0.7) });
    const m = dome.mesh;
    const mat = m.material as ShaderMaterial;
    expect(m.frustumCulled).toBe(false);
    expect(m.castShadow).toBe(false);
    expect(m.renderOrder).toBe(DOME_ORDER);
    expect(mat.transparent).toBe(false);
    expect(mat.depthWrite).toBe(false);
    expect(mat.depthFunc).toBe(LessEqualDepth);
    expect(mat.toneMapped).toBe(false);
    expect(mat.vertexShader).toContain('p.w * 0.99999, p.w');
    // one draw call: a single small sphere
    expect(m.geometry.index!.count / 3).toBeLessThan(1500);
    dome.dispose();
  });

  it('takes the look and the clock into its uniforms, and the mist by reference', () => {
    const mist = { value: new Vector3(0.5, 0.6, 0.7) };
    const dome = makeSkyDome(mist);
    const l = domeLook(at(23));
    dome.set(l);
    dome.tick(42);
    const u = (dome.mesh.material as ShaderMaterial).uniforms;
    expect(u.uMist).toBe(mist);
    expect(u.uStars.value).toBe(l.stars);
    expect(u.uMoonAmt.value).toBe(l.moonAmount);
    expect((u.uTop.value as Vector3).toArray()).toEqual(l.top);
    expect(u.uTime.value).toBe(42);
    dome.dispose();
  });

  it('turns to the top colour a few degrees above the horizon, leaving a thin pale band', () => {
    const at = (deg: number) => vaultMix(Math.sin((deg * Math.PI) / 180));
    expect(vaultMix(0)).toBe(0);
    expect(at(3)).toBeLessThan(0.35);
    expect(at(10)).toBeGreaterThan(0.6);
    expect(at(20)).toBeGreaterThan(0.85);
    expect(vaultMix(1)).toBe(1);
    expect((makeSkyDome({ value: new Vector3() }).mesh.material as ShaderMaterial).fragmentShader).toContain('1.0 - pow(1.0 - up, 6.0)');
  });
});

describe('the far ridges', () => {
  it('stand low on the land\'s side, the far line over the near one, and sink into the sea on the other side', () => {
    for (let a = -Math.PI; a < Math.PI; a += 0.01) {
      const far = ridgeHeight(a, 0);
      const near = ridgeHeight(a, 1);
      // a few degrees at most: under the vault's blue, inside the horizon's haze
      expect(far).toBeGreaterThan(0.002);
      expect(far).toBeLessThan(0.06);
      expect(near).toBeLessThan(0.035);
    }
    expect(ridgeLand(-1, 0)).toBe(1);
    expect(ridgeLand(0, -1)).toBe(1);
    expect(ridgeLand(1, 0)).toBe(0);
    expect(ridgeLand(0, 1)).toBe(0);
    expect(ridgeLand(Math.SQRT1_2, Math.SQRT1_2)).toBe(0);
  });
  it('are smooth all the way round (no step where the bearing wraps), so their tops never shimmer', () => {
    expect(Math.abs(ridgeHeight(Math.PI - 1e-6, 0) - ridgeHeight(-Math.PI + 1e-6, 0))).toBeLessThan(1e-4);
    expect(Math.abs(ridgeHeight(Math.PI - 1e-6, 1) - ridgeHeight(-Math.PI + 1e-6, 1))).toBeLessThan(1e-4);
    for (let a = -Math.PI; a < Math.PI; a += 0.001) expect(Math.abs(ridgeHeight(a + 0.001, 1) - ridgeHeight(a, 1))).toBeLessThan(3e-4);
  });
  it('are drawn soft-edged by the pixel\'s own size, and hide the stars, the sun and the moon behind them', () => {
    const f = (makeSkyDome({ value: new Vector3() }).mesh.material as ShaderMaterial).fragmentShader;
    expect(f).toContain('float px = max(length(fwidth(d)), 1e-5)');
    expect(f).toContain('uStars * open');
    expect(f).toContain('uSunAmt * open');
    expect(f).toContain('uMoonAmt * open');
  });
});

describe('a plane now and then', () => {
  it('crosses the sky for part of each round and leaves it empty the rest', () => {
    let seen = 0;
    const N = 20000;
    for (let i = 0; i < N; i++) if (planeAt((i / N) * PLANE_EVERY * 10).alpha > 0.5) seen++;
    expect(seen / N).toBeGreaterThan(PLANE_CROSS * 0.75);
    expect(seen / N).toBeLessThan(PLANE_CROSS);
  });
  it('moves smoothly and slowly, and is out of sight when one flight hands over to the next', () => {
    for (let t = 0; t < PLANE_EVERY * 4; t += 1 / 30) {
      const a = planeAt(t);
      const b = planeAt(t + 1 / 30);
      if (Math.floor(t / PLANE_EVERY) !== Math.floor((t + 1 / 30) / PLANE_EVERY)) {
        expect(a.alpha).toBe(0);
        expect(b.alpha).toBeLessThan(0.01);
        continue;
      }
      expect(Math.abs(b.alpha - a.alpha)).toBeLessThan(0.02);
      if (a.alpha > 0) {
        expect(Math.abs(b.az - a.az)).toBeLessThan(0.002);
        expect(b.e).toBe(a.e);
        expect(b.trail).toBeGreaterThanOrEqual(a.trail);
        expect(b.trail).toBeLessThanOrEqual(TRAIL_MAX);
        // low over the horizon, above the ridges
        expect(a.e).toBeGreaterThan(0.09);
        expect(a.e).toBeLessThan(0.21);
      }
    }
  });
  it('shows by day in a clear sky, not at night, under cloud or in rain', () => {
    expect(domeLook(at(11)).plane).toBeGreaterThan(0.9);
    expect(domeLook(at(23)).plane).toBe(0);
    expect(domeLook(at(11, 1)).plane).toBeLessThan(0.2);
    expect(domeLook(at(11, 0, 1)).plane).toBe(0);
  });
  it('is set from the clock, and holds no plane while the stage is still', () => {
    const dome = makeSkyDome({ value: new Vector3() });
    dome.set(domeLook(at(11)));
    dome.tick(0);
    const u = (dome.mesh.material as ShaderMaterial).uniforms;
    expect(u.uPlane.value.w).toBe(0);
    dome.tick(PLANE_EVERY * PLANE_CROSS * 0.5);
    expect(u.uPlane.value.w).toBeGreaterThan(0.9);
    dome.dispose();
  });
});
