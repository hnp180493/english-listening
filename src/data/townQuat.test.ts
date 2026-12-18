import { describe, expect, it } from 'vitest';
import { quatFor } from './townQuat';
import { faceOf, vrmFor, type LookLike } from './townVrm';

const look = (o: Partial<LookLike> = {}): LookLike => ({ skin: '#f2d6c6', hair: { style: 'short', color: '#3a2c26' }, top: '#336699', bottom: '#222233', ...o });
const quat = (id: string, l: LookLike) => {
  const who = vrmFor(id, l, '/');
  return quatFor(id, l, who.face, who.tall);
};

describe('who wears a Quaternius body', () => {
  it('nobody wears the Quaternius kit now: the old are the VRoid elder bases, aged in the browser (2026-12-18)', () => {
    expect(quat('folk1', look())).toBeNull();
    // Grace: her own entry says old; a bun, round glasses, a woman's kit, her look's pink top
    const graceLook = look({ hair: { style: 'bun', color: '#d9d4ce' }, top: '#e2a3ae', extras: ['glasses', 'skirt'] });
    expect(quat('home', graceLook)).toBeNull();
    const grace = vrmFor('home', graceLook, '/');
    expect(grace).toMatchObject({ face: { age: 'old' }, cane: true });
    expect(grace.tall).toBeLessThan(1);
    // grey hair on anybody reads older, and is an older VRoid body without a cane
    expect(quat('folk2', look({ hair: { style: 'short', color: '#d0d0d0' } }))).toBeNull();
    expect(vrmFor('folk2', look({ hair: { style: 'short', color: '#d0d0d0' } }), '/')).toMatchObject({ face: { age: 'older' } });
    expect(vrmFor('folk2', look({ hair: { style: 'short', color: '#d0d0d0' } }), '/').cane).toBeUndefined();
    // a child and a toddler: a VRoid sample in a child's build (chars/vrmBody.ts KID_BUILD), since 2026-12-05
    expect(quat('folk5', look({ scale: 0.75, hair: { style: 'long', color: '#e6c272' }, extras: ['lashes'] }))).toBeNull();
    expect(quat('folk6', look({ scale: 0.585 }))).toBeNull();
    // (a grey-haired child is still a child)
    expect(quat('folk7', look({ scale: 0.75, hair: { style: 'short', color: '#d0d0d0' } }))).toBeNull();
    // a child's avatar is about 0.63 of a grown-up's height
    expect(vrmFor('folk5', look({ scale: 0.75 }), '/').tall).toBeCloseTo(0.63, 2);
  });

  it("Westbay's old people keep their beards and bald heads", () => {
    const hal = vrmFor('hal', look({ hair: { style: 'short', color: '#c9c4bd' }, extras: ['beard', 'apron:#4f7fb5'] }), '/');
    expect(hal.face).toMatchObject({ age: 'old', beard: 'full' });
    // (Hal, from his portrait: a white shirt base, short silver hair as a cap, ruddy cheeks, a cane)
    expect(hal.url).toContain('m-elder-shirt');
    expect(hal.crop).toBe(true);
    expect(hal.plainShirt).toBe(true);
    expect(hal.face?.blush).toBe(true);
    expect(hal.cane).toBe(true);
    const frank = vrmFor('frank', look({ hair: { style: 'bald', color: '#bdb6ae' }, extras: ['beard', 'glasses'] }), '/');
    expect(frank.bald).toBe(true);
    expect(frank.cane).toBe(true);
    expect(faceOf('frank', look())?.age).toBe('old');
  });
});
