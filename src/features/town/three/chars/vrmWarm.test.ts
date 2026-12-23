// An avatar taken off while its shaders are being made (./vrmPeople.ts setAvatarWarmUp), its person wanted again meanwhile.
import { Group } from 'three';
import { expect, it, vi } from 'vitest';
import { passerLook } from './looks';
import { dressWhenNear, parkAvatar, setAvatarBudget, setAvatarReach, setAvatarView, setAvatarWarmUp, standInWhileBare } from './vrmPeople';

// as vrmBody.ts wears one: a holder added, the code body hidden, update / dispose wrapped, what was found put back
const { wear } = vi.hoisted(() => ({
  wear: async (ch: any, _a: unknown, _b: unknown, gone: () => boolean) => {
    const { Group } = await import('three');
    if (gone()) return null;
    const pivot = ch.root.getObjectByName('pivot');
    pivot.visible = false;
    const holder = new Group();
    holder.name = 'vrm';
    holder.userData.posed = 0;
    ch.root.add(holder);
    const before = { update: ch.update, dispose: ch.dispose };
    let off = false;
    const inner = ch.update;
    ch.update = () => {
      inner();
      holder.userData.posed++;
    };
    const strip = () => {
      if (off) return;
      off = true;
      ch.root.remove(holder);
    };
    ch.dispose = () => {
      strip();
      before.dispose();
    };
    return {
      undress() {
        if (off) return;
        strip();
        ch.update = before.update;
        ch.dispose = before.dispose;
        pivot.visible = true;
      },
    };
  },
}));
vi.mock('./vrmBody', () => ({ wearVrm: wear }));
vi.mock('./quatBody', () => ({ wearQuat: (ch: unknown, q: unknown, _g: number, gone: () => boolean) => wear(ch, q, null, gone) }));

const tick = () => new Promise((r) => setTimeout(r, 30));
let n = 0;
const driver = (): any => {
  const root = new Group();
  const pivot = new Group();
  pivot.name = 'pivot';
  root.add(pivot);
  const ch: any = { id: 'd' + n++, root, animator: {}, look: passerLook(n), dispose() {}, update() {} };
  standInWhileBare(ch);
  return ch;
};

it('a driver taken off while warming and dressed again wears one avatar, the one that is posed', async () => {
  setAvatarBudget(4, 1);
  setAvatarReach(0);
  setAvatarView(10);
  const warm: (() => void)[] = [];
  setAvatarWarmUp(() => new Promise<void>((r) => warm.push(r)));
  const a = driver();
  const b = driver();
  dressWhenNear(a, 1, 0);
  await tick();
  expect(warm.length).toBe(1);
  parkAvatar(a); // its car left
  dressWhenNear(b, 1, 0); // takes the only slot
  await tick();
  parkAvatar(b);
  dressWhenNear(a, 1, 0); // a new car, before a's first warm-up ended
  await tick();
  // at the wheel in the code body meanwhile, never in two avatars
  expect(a.root.getObjectByName('pivot').visible).toBe(true);
  expect(a.root.children.filter((c: Group) => c.name === 'vrm' || c.name === 'quat').length).toBe(1);
  for (let i = 0; i < 4; i++) {
    warm.splice(0).forEach((go) => go());
    await tick();
    dressWhenNear(a, 1, 0); // asked every frame
    await tick();
  }
  const on = a.root.children.filter((c: Group) => (c.name === 'vrm' || c.name === 'quat') && c.visible);
  expect(on.length).toBe(1);
  const was = on[0].userData.posed;
  a.update();
  expect(on[0].userData.posed).toBe(was + 1);
  a.dispose();
  expect(on[0].parent).toBe(null);
  setAvatarWarmUp(null);
});
