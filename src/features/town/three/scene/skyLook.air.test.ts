import { describe, expect, it } from 'vitest';
import { CITY_HAZE, cityAir } from './skyLook';

describe("Westbay's air", () => {
  const mist: [number, number, number] = [0.75, 0.85, 0.95];
  it('a far haze even on a clear day, thicker at dawn and dusk and at night', () => {
    expect(cityAir(mist, 0, 0, 0).haze).toBeCloseTo(CITY_HAZE);
    expect(CITY_HAZE).toBeGreaterThan(0.16);
    expect(cityAir(mist, 0, 0, 1).haze).toBeGreaterThan(cityAir(mist, 0, 0, 0).haze);
    expect(cityAir(mist, 0, 1, 0).haze).toBeGreaterThan(cityAir(mist, 0, 0, 1).haze);
    // the weather's own haze, when thicker, wins
    expect(cityAir(mist, 0.9, 0, 0).haze).toBe(0.9);
  });
  it('warm sandy by day, peach at dawn and dusk, deep navy at night', () => {
    const day = cityAir(mist, 0, 0, 0).fog;
    expect(day[0]).toBeGreaterThan(mist[0]);
    expect(day[2]).toBeLessThan(mist[2]);
    const dawn = cityAir(mist, 0, 0, 1).fog;
    expect(dawn[0]).toBeGreaterThan(dawn[2] + 0.15);
    expect(dawn[0] - dawn[2]).toBeGreaterThan(day[0] - day[2]);
    const night = cityAir([0.1, 0.12, 0.2], 0, 1, 0).fog;
    expect(night[2]).toBeGreaterThan(night[0]);
    expect(Math.max(...night)).toBeLessThan(0.2);
  });
});

describe("Westbay's air changes smoothly with the hour", () => {
  it('no jump in haze or colour as night and the dawn glow move in small steps', () => {
    const mist: [number, number, number] = [0.75, 0.85, 0.95];
    let prev = cityAir(mist, 0, 0, 0);
    for (let i = 1; i <= 1000; i++) {
      const s = i / 1000;
      // night up to 1 and back, the glow rising and falling meanwhile
      const night = Math.min(s * 2, 2 - s * 2);
      const glow = Math.sin(s * Math.PI);
      const now = cityAir(mist, 0, night, glow);
      expect(Math.abs(now.haze - prev.haze)).toBeLessThan(0.01);
      for (let c = 0; c < 3; c++) expect(Math.abs(now.fog[c] - prev.fog[c])).toBeLessThan(0.01);
      prev = now;
    }
  });
});
