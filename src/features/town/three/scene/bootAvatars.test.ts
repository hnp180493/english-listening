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

const ahead = vi.hoisted(() => ({ who: [] as string[], stop: (): boolean => false }));
vi.mock('./avatarsAhead', () => ({ fetchAvatarsAhead: (people: { id: string }[], stop: () => boolean) => void Object.assign(ahead, { who: people.map((p) => p.id), stop }) }));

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

it('asks early for the files of the learner and of who is seen, the nearest first, until the first frame', async () => {
  vi.stubGlobal('requestAnimationFrame', (run: () => void) => setTimeout(run));
  const at = (id: string, x: number, own: object = {}) => ({ id, kind: 'folk', x, y: 20, ...own });
  const folk = [at('far', 60), at('second', 26), at('first', 22), at('indoors', 21, { hidden: true })];
  const home = at('resident', 24, { kind: 'resident', place: { id: 'cafe' } });
  const away = at('not here', 21, { kind: 'resident', place: { id: 'shop' } });
  const all = [...folk, home, away, { id: 'player' }];
  let during: boolean | null = null;
  const e = booting({
    people: new Map(all.map((a) => [a.id, { ch: { id: a.id } }])),
    sim: { player: { id: 'player', kind: 'player', x: 20, y: 20 }, residents: new Map([['cafe', home], ['shop', away]]), folk },
    inTown: (id: string) => id === 'cafe',
    precompile: async () => void (during = ahead.stop()),
  });
  await e.boot();
  expect(ahead.who).toEqual(['player', 'first', 'resident', 'second']);
  expect(during).toBe(false);
  expect(ahead.stop()).toBe(true);
});
