import { describe, expect, it } from 'vitest';
import { liftOver, panelTurn } from './clothClear';

describe('a skirt over a leg', () => {
  // a cone: 0.1 at the waist, 0.3 at the hem, 1 long
  const cone = (drop: number): number => 0.1 + 0.2 * drop;

  it('does not move while the leg is under it', () => {
    expect(panelTurn([{ out: 0.05, drop: 0.5 }], cone, 1, 0.05)).toBe(0);
  });
  it('turns just enough for a foot kicked out behind', () => {
    const foot = { out: 0.5, drop: 0.7 };
    const a = panelTurn([foot], cone, 1, 0.03);
    expect(a).toBeGreaterThan(0.2);
    const out = (t: number): number => foot.out * Math.cos(t) - foot.drop * Math.sin(t) + 0.03 - cone(foot.drop * Math.cos(t) + foot.out * Math.sin(t));
    expect(out(a)).toBeLessThanOrEqual(1e-6);
    expect(out(a - 0.02)).toBeGreaterThan(0);
  });
  it('grows with the kick, never past the most', () => {
    const at = (out: number): number => panelTurn([{ out, drop: 0.6 }], cone, 1, 0.03, 0.9);
    expect(at(0.4)).toBeGreaterThan(at(0.3));
    expect(at(5)).toBeLessThanOrEqual(0.9);
  });
  it('leaves alone a leg below the hem or above the waist', () => {
    expect(panelTurn([{ out: 0.9, drop: 1.4 }, { out: 0.9, drop: -0.2 }], cone, 1, 0.03)).toBe(0);
  });
});

describe('hair over a thicker top', () => {
  // a flat sheet of cloth at z = 0, facing +z
  const cloth: number[] = [];
  const normal: number[] = [];
  for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) {
    cloth.push(x * 0.01, y * 0.01, 0);
    normal.push(0, 0, 1);
  }
  it('comes out onto the cloth where it was under it', () => {
    const off = liftOver([0, 0, -0.01], cloth, normal, 0.005, 0.03, 0.03);
    expect(off?.[2]).toBeCloseTo(0.015, 5);
  });
  it('stays where it is over the cloth, or far from it', () => {
    expect(liftOver([0, 0, 0.01, 0, 0.5, -0.01], cloth, normal, 0.005, 0.03, 0.03)).toBeNull();
  });
  it('takes the points beside it along, so a strand does not crumple', () => {
    const off = liftOver([0, 0, -0.01, 0.005, 0, 0.006], cloth, normal, 0.005, 0.03, 0.03);
    expect(off?.[5]).toBeGreaterThan(0.005);
  });
});
