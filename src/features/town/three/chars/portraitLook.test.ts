// The portrait kept for a look of the learner is that look's (./portrait.ts), however fast the looks were clicked.
import { PerspectiveCamera, Scene } from 'three';
import { expect, it, vi } from 'vitest';
import { playerLookKey, profileLook, setPlayerLook } from './looks';
import { renderPortrait } from './portrait';

const h = vi.hoisted(() => ({ st: null as unknown, load: [] as (() => void)[] }));
vi.mock('../offscreen', () => ({
  canDraw3d: () => true,
  canvasOf: (width: number, height: number) => ({ width, height, of: '' }),
  charStudio: () => (h.st ??= { scene: new Scene(), camera: new PerspectiveCamera() }),
  compileStudio: async () => undefined,
  paint: (st: { scene: Scene }, out: { of: string }) => {
    const p = st.scene.children.find((c) => c.userData.hairOf);
    out.of = p ? (p.userData.hairOf as string) : 'code';
    return true;
  },
}));
vi.mock('./vrmBody', () => ({
  wearVrm: async (ch: { root: { userData: Record<string, unknown> }; look: { hair: { style: string } } }) => {
    await new Promise<void>((r) => h.load.push(r));
    ch.root.userData.hairOf = ch.look.hair.style;
    return { undress() {} };
  },
}));
const tick = () => new Promise((r) => setTimeout(r, 30));
const wear = (hair: 'short' | 'curly' | 'bob') => {
  setPlayerLook(profileLook({ gender: 'male', skin: '#f1cba9', hair, hairColor: '#2a2224' }));
  return playerLookKey();
};
const ask = () => (renderPortrait('player', 64, 'neutral', { ask: true }) as unknown as { of: string }).of;
const finish = async () => {
  for (let i = 0; i < 6; i++) {
    h.load.splice(0).forEach((go) => go());
    await tick();
  }
};

it('hair styles clicked quickly in the character panel each show their own hair, also when chosen again', async () => {
  wear('short');
  ask();
  await tick();
  wear('curly');
  ask();
  wear('bob');
  ask();
  await finish();
  expect(ask()).toBe('bob');
  wear('curly');
  ask();
  await finish();
  expect(ask()).toBe('curly');
});
