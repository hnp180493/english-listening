// The avatar's wedding clothes (./vrmWedding.ts): the shapes they are built from hold together, stay finite, keep
// off the body and let a stride through; the weights of what swings are proper weights; each groom keeps his suit.
import { describe, expect, it } from 'vitest';
import { brideFor, drapeVeil, folds, gownHemR, radialTable, SKIRT_DIRS, SKIRT_FALL, skirtKick, skirtPoint, skirtWeights, suitFor, tableCz, tableR, type SkirtSpec } from './vrmWedding';

/** Points on an elliptic cylinder (half-width `a` across, `c` front to back, its middle at z = `mid`). */
function cylinder(a: number, c: number, mid: number, y0: number, y1: number): { x: number[]; y: number[]; z: number[] } {
  const x: number[] = [];
  const y: number[] = [];
  const z: number[] = [];
  for (let j = 0; j <= 30; j++)
    for (let k = 0; k < 48; k++) {
      const t = (k / 48) * Math.PI * 2;
      x.push(Math.sin(t) * a);
      y.push(y0 + ((y1 - y0) * j) / 30);
      z.push(mid + Math.cos(t) * c);
    }
  return { x, y, z };
}

const spec: SkirtSpec = {
  waistY: 0.95,
  hemY: 0.005,
  cz: 0.01,
  waistR: () => 0.12,
  hipR: (a) => 0.15 + 0.01 * Math.cos(a),
  hipY: 0.82,
  gap: 0.02,
  hemR: gownHemR(0.82, 1.6),
  train: 0.45,
  foldAmp: 0.1,
  seed: 1.3,
};

describe('a body measured ring by ring', () => {
  it('reads the middle and the reach of an elliptic body at every angle', () => {
    const c = cylinder(0.14, 0.1, 0.02, 0.8, 1.4);
    const t = radialTable(c.x, c.y, c.z, c.x.length, 0.85, 1.35, 12, 40);
    expect(tableCz(t, 1.1)).toBeCloseTo(0.02, 3);
    // front and back are 0.1 off the middle, the sides 0.14 (the hull's straight edges cut a corner a little)
    expect(tableR(t, 1.1, 0)).toBeCloseTo(0.1, 2);
    expect(tableR(t, 1.1, Math.PI)).toBeCloseTo(0.1, 2);
    expect(tableR(t, 1.1, Math.PI / 2)).toBeCloseTo(0.14, 2);
    for (let a = 0; a < Math.PI * 2; a += 0.1) expect(Number.isFinite(tableR(t, 1.0, a))).toBe(true);
  });

  it('bridges a hollow, as cloth does: a ring with a notch reads as if whole', () => {
    const c = cylinder(0.12, 0.12, 0, 0.8, 1.4);
    // the front pushed in, the way the hollow between two breasts or of the spine is
    for (let i = 0; i < c.x.length; i++) if (Math.abs(c.x[i]) < 0.02 && c.z[i] > 0) c.z[i] -= 0.03;
    const t = radialTable(c.x, c.y, c.z, c.x.length, 0.85, 1.35, 12, 40);
    expect(tableR(t, 1.1, 0)).toBeGreaterThan(0.11);
  });

  it('a height nothing was measured at takes a neighbour', () => {
    const c = cylinder(0.1, 0.1, 0, 1.0, 1.2);
    const t = radialTable(c.x, c.y, c.z, c.x.length, 0.6, 1.2, 13, 24);
    expect(tableR(t, 0.62, 1)).toBeGreaterThan(0.08);
  });
});

describe("the gown's skirt", () => {
  it('is finite everywhere, starts at the waist and reaches the floor', () => {
    for (let j = 0; j <= 30; j++)
      for (let i = 0; i <= 96; i++) {
        const p = skirtPoint(spec, (i / 96) * Math.PI * 2, j / 30);
        for (const v of p) expect(Number.isFinite(v)).toBe(true);
        expect(p[1]).toBeGreaterThanOrEqual(spec.hemY - 1e-9);
        expect(p[1]).toBeLessThanOrEqual(spec.waistY + 1e-9);
      }
    expect(skirtPoint(spec, 0, 0)[1]).toBeCloseTo(spec.waistY, 6);
    expect(skirtPoint(spec, 0, SKIRT_FALL)[1]).toBeCloseTo(spec.hemY, 6);
  });

  it('never touches the hips, and folds: its radius at the hem goes in and out round it', () => {
    for (let a = 0; a < Math.PI * 2; a += 0.05) {
      const y = spec.hipY;
      const t = ((spec.waistY - y) / (spec.waistY - spec.hemY)) * SKIRT_FALL;
      const p = skirtPoint(spec, a, t);
      expect(Math.hypot(p[0], p[2] - spec.cz)).toBeGreaterThan(spec.hipR(a));
    }
    const radii = Array.from({ length: 96 }, (_, i) => {
      const p = skirtPoint(spec, (i / 96) * Math.PI * 2, SKIRT_FALL);
      return Math.hypot(p[0], p[2] - spec.cz);
    });
    expect(Math.max(...radii) - Math.min(...radii)).toBeGreaterThan(spec.hemR * 0.08);
    // the folds close round: the same at 0 and at a full turn
    expect(folds(0, 1.3)).toBeCloseTo(folds(Math.PI * 2, 1.3), 9);
  });

  it('an A-line kept clear of the seat down to `hipTo` is never narrower below it (no ledge)', () => {
    const aline: SkirtSpec = { ...spec, hemR: 0.82 * 0.25 + 1.6 * 0.035, bell: 1.25, train: 0.2, foldAmp: 0, hipTo: 0.6, hipR: () => 0.2 };
    for (let a = 0; a < Math.PI * 2; a += 0.3) {
      let last = 0;
      for (let j = 1; j <= 40; j++) {
        const p = skirtPoint(aline, a, (j / 40) * SKIRT_FALL);
        const r = Math.hypot(p[0], p[2] - aline.cz);
        if (p[1] < 0.93) expect(r).toBeGreaterThan(0.2);
        expect(r).toBeGreaterThanOrEqual(last - 1e-9);
        last = r;
      }
    }
  });

  it('a short train behind, none in front', () => {
    const front = skirtPoint(spec, 0, 1);
    const back = skirtPoint(spec, Math.PI, 1);
    expect(spec.cz - back[2]).toBeGreaterThan((front[2] - spec.cz) * 1.25);
  });

  it("a stride's foot stays inside: the hem, swung forward with the thigh, is ahead of the toes", () => {
    const tall = 1.6;
    const legLen = 0.82;
    const hemR = gownHemR(legLen, tall);
    const drop = legLen + tall * 0.045;
    const knee = legLen * 0.5;
    for (const a of [0.15, 0.3, 0.45, 0.55, 0.7]) {
      const [up, low] = skirtKick(a);
      const hem = hemR * (1 - spec.foldAmp) + drop * Math.sin(up) + knee * Math.sin(low);
      const toes = legLen * Math.sin(a) + tall * 0.04;
      expect(hem, `thigh ${a}`).toBeGreaterThan(toes);
    }
  });

  it("each point's weights are at most four of the skirt's nine bones and sum to 1", () => {
    for (let j = 0; j <= 20; j++)
      for (let i = 0; i <= 40; i++) {
        const w = skirtWeights((i / 40) * Math.PI * 2, j / 20);
        expect(w.length).toBeGreaterThan(0);
        expect(w.length).toBeLessThanOrEqual(4);
        expect(w.reduce((s, [, x]) => s + x, 0)).toBeCloseTo(1, 6);
        for (const [b, x] of w) {
          expect(b).toBeGreaterThanOrEqual(0);
          expect(b).toBeLessThan(1 + 2 * SKIRT_DIRS.length);
          expect(x).toBeGreaterThan(0);
        }
      }
    // the waist hangs from the waist's bone; the hem from the lower bones
    expect(skirtWeights(0, 0)).toEqual([[0, 1]]);
    expect(skirtWeights(0, 1).every(([b]) => b >= 5)).toBe(true);
  });
});

describe('the veil', () => {
  it('falls behind whatever is there, by its gap, and never drifts into the body where nothing holds it', () => {
    const ys = Array.from({ length: 20 }, (_, j) => 1.5 - j * 0.05);
    // a head and a back: their back-most z at x, y (nothing beyond |x| > 0.15)
    const obstacle = (x: number, y: number): number | null => (Math.abs(x) > 0.15 ? null : y > 1.3 ? -0.09 - 0.02 * Math.cos(x * 8) : -0.12);
    const xs = (_j: number, i: number) => (i / 10 - 0.5) * 0.5;
    const cap = -0.08;
    const z = drapeVeil(xs, ys, 11, () => -0.1, obstacle, 0.01, 0.002, cap);
    for (let j = 0; j < ys.length; j++)
      for (let i = 0; i < 11; i++) {
        const v = z[j * 11 + i];
        expect(Number.isFinite(v)).toBe(true);
        expect(v).toBeLessThanOrEqual(cap + 1e-6);
        const ob = obstacle(xs(j, i), ys[j]);
        if (ob !== null) expect(v).toBeLessThanOrEqual(ob - 0.01 + 1e-6);
      }
  });
});

describe("a groom's suit", () => {
  it('is the same every wedding, and the grooms do not all wear one colour', async () => {
    expect(suitFor('square')).toEqual(suitFor('square'));
    const { SUITORS } = await import('../../../../data/romance');
    const { CITY_SUITORS } = await import('../../../../data/city/romance');
    const grooms = ['player', ...[...SUITORS, ...CITY_SUITORS].filter((s) => s.courtedBy === 'female').map((s) => s.placeId)];
    expect(new Set(grooms.map((g) => suitFor(g).jacket)).size).toBeGreaterThanOrEqual(3);
    for (const g of grooms) {
      const s = suitFor(g);
      for (const c of [s.jacket, s.lapel, s.tieColor, s.vest ?? '#000000']) expect(c).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});

describe("a bride's gown", () => {
  it('Zoe and Lily wear what their drawn wedding portraits show', () => {
    // Zoe (public/portraits/cinema-wedding*): off the shoulders, a long veil, a pearl band
    expect(brideFor('cinema')).toMatchObject({ top: 'offShoulder', veil: true, tiara: true });
    // Lily (park-wedding*): short lace sleeves, a necklace, no veil, no tiara, white flowers and a sunflower
    const lily = brideFor('park');
    expect(lily).toMatchObject({ sleeves: 'short', veil: false, tiara: false, necklace: true });
    expect(lily.hair.map((h) => h.kind).sort()).toEqual(['flowers', 'sunflower']);
  });

  it('every bride has a whole style with proper colours, and anyone unknown wears the full gown', async () => {
    const { SUITORS } = await import('../../../../data/romance');
    const { CITY_SUITORS } = await import('../../../../data/city/romance');
    const brides = ['player-f', 'nobody', ...[...SUITORS, ...CITY_SUITORS].filter((s) => s.courtedBy === 'male').map((s) => s.placeId)];
    const hex = /^#[0-9a-f]{6}$/;
    for (const id of brides) {
      const st = brideFor(id);
      expect(['yoke', 'offShoulder']).toContain(st.top);
      expect(['ball', 'aline', 'short']).toContain(st.skirt);
      for (const c of [st.gown, st.gownShade, st.sash ?? '#000000', st.scarf?.color ?? '#000000', ...st.hair.map((h) => h.color)]) expect(c, id).toMatch(hex);
    }
    expect(brideFor('nobody')).toEqual(brideFor('player-f'));
    // not one gown for all
    expect(new Set(brides.map((id) => JSON.stringify(brideFor(id)))).size).toBeGreaterThanOrEqual(8);
  });
});
