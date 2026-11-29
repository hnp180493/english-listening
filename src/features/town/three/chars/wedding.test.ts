// The wedding's clothes (./wedding.ts, ./vrmGarments.ts): who wears the gown and who the suit, and the code body's
// version holding together (a stride inside the gown, every piece on a bone, painted for the shared material).
import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three';
import { LEG, LEG_REACH } from './anim';
import { castLook, profileLook } from './looks';
import { limbRadius } from './vrmGarments';
import { classicWeddingPieces, weddingRoles } from './wedding';

describe('who wears what at the wedding', () => {
  it('a woman learner is the bride and marries a groom; a man the groom and marries a bride', () => {
    const woman = profileLook({ gender: 'female', skin: '#b47a52', hair: 'long', hairColor: '#3b2a22' });
    const man = profileLook({ gender: 'male', skin: '#f1cba9', hair: 'spiky', hairColor: '#d36f4c' });
    expect(weddingRoles(woman)).toEqual({ player: 'bride', partner: 'groom' });
    expect(weddingRoles(man)).toEqual({ player: 'groom', partner: 'bride' });
    // (a learner who never made a character is the default boy)
    expect(weddingRoles(castLook('player'))).toEqual({ player: 'groom', partner: 'bride' });
  });
});

describe("the code body's wedding clothes", () => {
  it('every piece is painted (the shared material draws vertex colours) and hangs on a bone', () => {
    for (const role of ['bride', 'groom'] as const) {
      const pieces = classicWeddingPieces(role);
      expect(pieces.length).toBeGreaterThan(2);
      for (const p of pieces) {
        expect(['hips', 'spine', 'head']).toContain(p.bone);
        expect(p.geometry.getAttribute('color')?.count).toBe(p.geometry.getAttribute('position').count);
        p.geometry.dispose();
      }
    }
  });

  it("the gown reaches the ground and a stride's foot stays inside its hem", () => {
    const gown = classicWeddingPieces('bride').filter((p) => p.bone === 'hips');
    const box = new Box3();
    for (const p of gown) {
      p.geometry.computeBoundingBox();
      box.union(p.geometry.boundingBox!);
    }
    // the hips' frame: the ground is LEG.hipY below
    expect(box.min.y + LEG.hipY).toBeLessThan(0.03);
    // a leg swung 0.55 rad forward puts the ankle this far ahead; the toes about 0.06 further
    const foot = LEG_REACH * Math.sin(0.55) + 0.06;
    expect(box.max.z).toBeGreaterThan(foot);
    expect(box.max.x).toBeGreaterThan(foot);
  });

  it('the veil is behind the face: nothing of it in front of the head', () => {
    const veil = classicWeddingPieces('bride').filter((p) => p.bone === 'head');
    for (const p of veil.slice(0, 2)) {
      p.geometry.computeBoundingBox();
      expect(p.geometry.boundingBox!.max.z).toBeLessThan(0.01);
    }
  });

  it("the groom's shirt front, bow tie and flower sit in front of the chest", () => {
    for (const p of classicWeddingPieces('groom')) {
      expect(p.bone).toBe('spine');
      p.geometry.computeBoundingBox();
      expect(p.geometry.boundingBox!.min.z).toBeGreaterThan(0.04);
    }
  });
});

describe("a limb's thickness, for the avatar's sleeves and trousers", () => {
  it('reads the radius of a cylinder of points round the axis, ignoring what lies beyond its middle', () => {
    const pts: number[] = [];
    for (let i = 0; i <= 40; i++) {
      const y = i / 40;
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        pts.push(0.3 + Math.cos(a) * 0.05, y, Math.sin(a) * 0.05);
      }
    }
    // the other leg, further off than the cap, and a shoulder beyond the end
    for (let k = 0; k < 24; k++) pts.push(-0.3, 0.5, 0, 0.3, 1.4, 0.2);
    const r = limbRadius(new Float32Array(pts), new Vector3(0.3, 0, 0), new Vector3(0.3, 1, 0), 0.12, 1);
    expect(r).toBeCloseTo(0.05, 3);
  });

  it('with nothing to measure, a fallback inside the cap', () => {
    expect(limbRadius(new Float32Array(), new Vector3(), new Vector3(0, 1, 0), 0.1)).toBeCloseTo(0.055, 5);
  });
});

// QA 2026-11-29, L2 ("the wedding clothes stay silent while the partner's avatar is not loaded"), checked case by case:
//   - the avatar is on: ch.setWedding is wrapped by ./vrmBody.ts, the gown or suit goes on the avatar;
//   - the avatar is still loading: the code body (hidden meanwhile) takes the role and its own clothes, and the avatar
//     puts them on as it arrives (vrmBody.ts `putWedding(ch.wedding)` at the end of wearVrm);
//   - the file does not load: the code body shows again, already in its wedding clothes (./person.ts setWedding), and a
//     later retry (./vrmPeople.ts, NEW-M5) puts them on the avatar as above.
// The one body with no wedding clothes is the Quaternius one (./quatBody.ts: the old and the children); nobody who can
// marry wears it, and this keeps it so.
describe('everybody who can marry wears a body with wedding clothes', () => {
  it('no suitor, of the town or of Westbay, nor the learner, is a Quaternius body', async () => {
    await import('../../city/cityLooks');
    const { SUITORS } = await import('../../../../data/romance');
    const { CITY_SUITORS } = await import('../../../../data/city/romance');
    const { vrmFor } = await import('../../../../data/townVrm');
    const { quatFor } = await import('../../../../data/townQuat');
    const ids = ['player', ...SUITORS.map((s) => s.placeId), ...CITY_SUITORS.map((s) => s.placeId)];
    expect(ids.length).toBeGreaterThan(15);
    // (the check sees the real looks: Grace in the town and the captain in Westbay do wear a Quaternius body)
    for (const old of ['home', 'odile']) {
      const who = vrmFor(old, castLook(old), '/');
      expect(quatFor(old, castLook(old), who.face, who.tall), old).not.toBeNull();
    }
    for (const id of ids) {
      const look = castLook(id);
      const who = vrmFor(id, look, '/');
      expect(id === 'player' ? null : quatFor(id, look, who.face, who.tall), id).toBeNull();
    }
  });
});
