// The stage engine's own methods without a renderer: what is asked while the stage leaves a room, and a key held as
// cinema opens.
import { describe, expect, it } from 'vitest';
import { PLACE_IDS, TOWN_WORLD } from '../../../../data/townWorld';
import { DipFade } from '../../engine/dipFade';
import { TownSim } from '../../engine/sim';
import { TownEngine3D } from './engine3d';

/* eslint-disable @typescript-eslint/no-explicit-any */
const bare = (own: object): any => Object.assign(Object.create(TownEngine3D.prototype), { ready: true, still: false, room: null, world: TOWN_WORLD, fade: new DipFade() }, own);

describe('leaving a room', () => {
  const inCafe = () => {
    const sim = new TownSim(TOWN_WORLD, () => 0.5, undefined, { life: false });
    sim.setState({ built: [...PLACE_IDS], decorations: [] });
    const door = TOWN_WORLD.places.find((p) => p.id === 'cafe')!.door;
    let disposed = 0;
    const e = bare({ sim, extras: new Set(), beat: null, room: { dispose: () => disposed++ } });
    for (const k of ['quiet', 'undressWedding', 'setFocus', 'snapToPlayer', 'aim', 'dismount']) e[k] = () => {};
    e.talkOutside = (s: any) => {
      s.phase = 'outside';
      s.ready?.();
    };
    e.staged = { placeId: 'cafe', setting: { kind: 'inside', room: 'cafe' }, phase: 'room', ready: null, doorway: { door, out: 0, beside: { x: door.x + 1.5, y: door.y + 0.5 } }, spots: null };
    // (as enterRoom puts them in)
    sim.goInside('cafe', door, 600);
    const indoorsFor = () => (sim.residents.get('cafe')!.doing?.until ?? 0) - sim.time;
    e.endTalk();
    e.fade.step(1 / 30);
    return { e, indoorsFor, disposed: () => disposed, dark: () => { for (let i = 0; i < 60; i++) e.fade.step(1 / 30); } };
  };

  it('a talk asked for before the dark is staged there and its panel opens, once', () => {
    const { e, dark, disposed } = inCafe();
    let opened = 0;
    expect(e.talkAt('shop', { kind: 'outside', at: 'shop' }, {}, () => opened++)).toBe(true);
    dark();
    expect(opened).toBe(1);
    expect(e.staged?.placeId).toBe('shop');
    expect(disposed()).toBe(1);
    expect(e.room).toBeNull();
  });

  it('the one left behind is not kept indoors ten minutes when the next talk is with somebody met in the street', () => {
    const { e, dark, indoorsFor } = inCafe();
    expect(e.talkAt('shop', { kind: 'here' }, {}, () => {})).toBe(true);
    dark();
    expect(e.staged?.placeId).toBe('shop');
    expect(indoorsFor()).toBeLessThanOrEqual(8);
  });

  it('a talk asked for and given up before the dark is an ordinary way out: they come out soon, the player faces the street', () => {
    const { e, dark, disposed, indoorsFor } = inCafe();
    let opened = 0;
    e.sim.player.heading = { x: -1, y: 0 };
    e.talkAt('cafe', { kind: 'inside', room: 'cafe' }, {}, () => opened++);
    e.endTalk();
    dark();
    expect(opened).toBe(0);
    expect(e.staged).toBeNull();
    expect(e.room).toBeNull();
    expect(disposed()).toBe(1);
    expect(indoorsFor()).toBeLessThanOrEqual(8);
    expect(e.sim.player.heading.x).toBeCloseTo(1);
  });

  it('with nothing asked the stage is the street again', () => {
    const { e, dark, disposed } = inCafe();
    dark();
    expect(e.staged).toBeNull();
    expect(disposed()).toBe(1);
    expect(e.room).toBeNull();
  });
});

describe('cinema', () => {
  it('a walk key held as it opens stops the player, and one let go in it is not held after it', () => {
    let way: unknown = null;
    const e = bare({ paused: false, cinema: null, keys: { up: false, down: false, left: false, right: false }, target: { x: 0, z: 0 }, t: 0, yaw: 0, yawGoal: 0, hold: null, sim: { setRun: () => {}, steer: (d: unknown) => void (way = d) }, cancelWalk: () => {} });
    expect(e.key('KeyW', true)).toBe(true);
    expect(way).not.toBeNull();
    e.setCinema(true);
    expect(way).toBeNull();
    // (nothing walks in cinema)
    expect(e.key('KeyD', true)).toBe(false);
    e.key('KeyW', false);
    e.setCinema(false);
    expect(e.keysHeld()).toBe(false);
  });
});
