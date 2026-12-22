import { Group, Mesh, Object3D, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { hideBare, sleepBare, whileDrawing } from './lean';

/** hips → spine → head (a hat on it), hips → leg → foot. */
const body = () => {
  const root = new Group();
  const [hips, spine, head, leg, foot] = ['hips', 'spine', 'head', 'leg', 'foot'].map((n) => Object.assign(new Object3D(), { name: n }));
  root.add(hips);
  hips.add(spine, leg);
  spine.add(head);
  leg.add(foot);
  for (const o of [spine, head, leg, foot]) o.position.y = 1;
  head.add(new Mesh());
  return { root, hips, spine, head, leg, foot };
};
const shown = (o: Object3D | null): boolean => !o || (o.visible && shown(o.parent));

describe('bare nodes of an avatar', () => {
  it('are hidden, never the ones above something drawn', () => {
    const b = body();
    hideBare(b.root);
    expect([b.root, b.hips, b.spine, b.head].every((o) => o.visible)).toBe(true);
    expect([b.leg, b.foot].some((o) => o.visible)).toBe(false);
  });

  it('show again, with all above them, when something is hung there', () => {
    const b = body();
    hideBare(b.root);
    const cup = new Group();
    cup.add(new Mesh());
    b.foot.add(cup);
    expect(shown(cup.children[0])).toBe(true);
    // (taken off and hung again)
    cup.removeFromParent();
    b.foot.add(cup);
    expect(shown(cup)).toBe(true);
  });

  it('a thing hidden on purpose stays so', () => {
    const b = body();
    b.leg.visible = false;
    hideBare(b.root);
    b.leg.add(new Mesh());
    expect(b.leg.visible).toBe(false);
  });

  it('sleep only while a picture is drawn, and only where nothing drawn hangs', () => {
    const b = body();
    hideBare(b.root);
    let worn = false;
    sleepBare(b.hips, () => worn);
    const y = (o: Object3D) => new Vector3().setFromMatrixPosition(o.matrixWorld).y;
    b.root.position.y = 1;
    whileDrawing(() => b.root.updateMatrixWorld());
    expect(y(b.head)).toBe(3);
    expect(y(b.foot)).toBe(0);
    // asked for a place, it is right
    expect(b.foot.getWorldPosition(new Vector3()).y).toBe(3);
    b.root.position.y = 2;
    worn = true;
    whileDrawing(() => b.root.updateMatrixWorld());
    expect(y(b.foot)).toBe(4);
    worn = false;
    b.root.position.y = 3;
    b.root.updateMatrixWorld();
    expect(y(b.foot)).toBe(5);
    expect(() => whileDrawing(() => { throw new Error('lost context'); })).toThrow();
    b.root.position.y = 4;
    b.root.updateMatrixWorld();
    expect(y(b.foot)).toBe(6);
  });
});
