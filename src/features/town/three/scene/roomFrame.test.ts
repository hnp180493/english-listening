// A frame of the real engine while the learner is in a room (only the graphics card is a stand-in): what drives itself
// outside (the traffic and its siren, a job's boat) is still told, for each has its own way of keeping quiet indoors.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CITY_PLACES, CITY_WORLD } from '../../../../data/cityWorld';
import { TownEngine3D } from './engine3d';

const S = vi.hoisted(() => ({ siren: null as boolean | null }));
vi.mock('three', async (orig) => ({
  ...(await orig<object>()),
  WebGLRenderer: class {
    shadowMap = {};
    debug = {};
    info = { render: {}, programs: [] };
    setClearColor() {}
  },
}));
vi.mock('../../sfx', async (orig) => ({ ...(await orig<object>()), setSirenSound: (on: boolean) => void (S.siren = on) }));
vi.mock('./traffic', () => ({
  TrafficLayer: class {
    postFeet = () => [];
    setVisible() {}
    setCars() {}
    setPatrol() {}
    setAmbulance() {}
    setLights() {}
    dispose() {}
  },
}));
const { StreetsWorld } = await import('../../streets/streetsWorld');
const { streets, resetStreets } = await import('../../streets/streetsStore');
const { setHeat } = await import('../../jobs/heatStore');

const quiet = { addEventListener: () => {}, removeEventListener: () => {} };
beforeEach(() => {
  vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 800, innerHeight: 600, matchMedia: () => ({ matches: false, ...quiet }), setTimeout, clearTimeout, ...quiet });
  vi.stubGlobal('requestAnimationFrame', () => 0);
  vi.stubGlobal('cancelAnimationFrame', () => {});
});
afterEach(() => {
  setHeat(0);
  resetStreets();
  vi.unstubAllGlobals();
});

it('the siren of a chase stops as the learner goes into the hideout, and the chase goes on outside', () => {
  const door = CITY_PLACES.find((p) => (p.id as string) === 'whitlock')!.door;
  const pen = new Proxy({}, { get: (_o, k) => (k === 'measureText' ? () => ({ width: 1 }) : () => {}), set: () => true });
  const canvas = { getContext: () => pen, style: {} } as unknown as HTMLCanvasElement;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const e = new TownEngine3D(canvas, canvas, null, {}, CITY_WORLD, door) as any;
  // (nothing is drawn, nobody dressed: the frame's own work is what is looked at)
  for (const k of ['render', 'syncPeople', 'updateNear', 'updateRides', 'refreshHover', 'spawnPetals', 'measure']) e[k] = () => {};
  Object.assign(e, { running: true, viewW: 800, viewH: 600 });
  let world: InstanceType<typeof StreetsWorld> | null = null;
  e.addExtra((ctx: never) => (world = new StreetsWorld(ctx)));
  let now = 1000;
  const frame = () => e.frame((now += 33));
  frame();
  frame();
  world!.offence('jack');
  world!.offence('jack');
  expect(streets.search()).not.toBeNull();
  frame();
  expect(S.siren).toBe(true);
  e.room = { update() {}, aim() {}, setNight() {} };
  frame();
  expect(S.siren).toBe(false);
  e.room = null;
  frame();
  expect(S.siren).toBe(true);
}, 60_000);
