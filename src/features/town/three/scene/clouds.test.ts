import { Color } from 'three';
import { describe, expect, it } from 'vitest';
import { buildClouds, NIGHT_FULLER } from './clouds';

describe('clouds by night', () => {
  const sky = (night: number) => ({ cloud: 0, rain: 0, storm: 0, night, glow: 0, mist: new Color('#203050'), haze: 0 });
  it('a clear night keeps more of them than a clear day, their tops moonlit and lighter than their undersides', () => {
    const c = buildClouds(72, () => 0);
    const u = (c.mesh.material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
    c.setSky(sky(0));
    const day = u.uAmount.value as number;
    c.setSky(sky(1));
    expect(u.uAmount.value as number).toBeCloseTo(day + NIGHT_FULLER);
    const top = u.uTop.value as Color;
    const low = u.uBottom.value as Color;
    const lum = (k: Color) => 0.2126 * k.r + 0.7152 * k.g + 0.0722 * k.b;
    expect(lum(top)).toBeGreaterThan(lum(low) * 1.6);
    // silver-blue, not the old dim slate that sank into the night sky
    expect(top.b).toBeGreaterThan(top.r);
    expect(lum(top)).toBeGreaterThan(lum(new Color('#46506c')));
    c.dispose();
  });
});
