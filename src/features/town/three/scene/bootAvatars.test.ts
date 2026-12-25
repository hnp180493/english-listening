// The stage's boot (behind the loading card), without a renderer: what it says and asks about the avatars.
import { afterEach, expect, it, vi } from 'vitest';
import { TOWN_WORLD } from '../../../../data/townWorld';
import { groundHalfExtent } from './cameraRig';
import { TownEngine3D } from './engine3d';

const told = vi.hoisted(() => [] as string[]);
vi.mock('../chars/vrmPeople', async (orig) => ({
  ...(await orig<object>()),
  setAvatarReach: (r: number) => void told.push('reach ' + r.toFixed(3)),
  setAvatarView: (r: number) => void told.push('view ' + r.toFixed(3)),
}));

/* eslint-disable @typescript-eslint/no-explicit-any */
/** An engine that boots with its own steps doing nothing. */
const booting = (own: object = {}): any =>
  Object.assign(Object.create(TownEngine3D.prototype), {
    running: true,
    booted: false,
    world: TOWN_WORLD,
    target: { x: 20, y: 0, z: 20 },
    dist: 20,
    pitch: 0.6,
    camera: { aspect: 1.6 },
    town: { groundSteps: () => [] },
    people: new Map(),
    sim: { player: { id: 'player', kind: 'player', x: 20, y: 20 }, residents: new Map(), folk: [] },
    personFor: () => null,
    roomSet: () => null,
    inSlices: async () => true,
    madeBackdrop: async () => true,
    precompile: async () => {},
    firstDraws: async () => {},
    aim: () => void told.push('aim'),
    frame: () => {},
    ...own,
  });

afterEach(() => {
  told.length = 0;
  vi.unstubAllGlobals();
});

it('how far out avatars go on is known before the first frame, from where the camera then rests', async () => {
  const frame = () => {};
  vi.stubGlobal('requestAnimationFrame', (run: () => void) => (run === frame ? told.push('first frame') : setTimeout(run)));
  const e = booting({ frame });
  await e.boot();
  const half = groundHalfExtent(20, 0.6, 1.6);
  const reach = (Math.max(half.across, half.deep) * 1.4 + 3).toFixed(3);
  expect(told).toEqual(['aim', 'reach ' + reach, 'view ' + reach, 'first frame']);
  expect(e.booted).toBe(true);
});
