// The stage engine's own methods without a renderer: what is asked while the stage leaves a room, a key or the walking
// stick held as cinema or a dip to dark comes, and a talk asked for with one of them held.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PLACE_IDS, TOWN_WORLD } from '../../../../data/townWorld';
import { DipFade } from '../../engine/dipFade';
import { TownSim } from '../../engine/sim';
import { StageTouch } from '../stageTouch';
import { TownEngine3D } from './engine3d';

/* eslint-disable @typescript-eslint/no-explicit-any */
const bare = (own: object): any => Object.assign(Object.create(TownEngine3D.prototype), { ready: true, still: false, room: null, world: TOWN_WORLD, fade: new DipFade(), pull: null, keys: { up: false, down: false, left: false, right: false } }, own);

describe('E, Enter or Space', () => {
  it('does what the page asks first (a ringing phone) before who is near or the vehicle under the player', () => {
    for (const riding of [-1, 0]) {
      let ringing = true;
      const did: string[] = [];
      const e = bare({ paused: false, cinema: false, riding, extras: new Set(), busy: () => false, nearRide: () => -1, nearNow: () => ({ kind: 'resident', placeId: 'cafe' }), dismount: () => did.push('off'), cb: { onActFirst: () => ringing && !!did.push('answer'), onTalk: () => did.push('talk') } });
      expect(e.key('KeyE', true)).toBe(true);
      ringing = false;
      // held down after the answer: one press does one thing
      expect(e.key('KeyE', true, true)).toBe(true);
      expect(did).toEqual(['answer']);
      e.key('KeyE', true);
      expect(did).toEqual(['answer', riding < 0 ? 'talk' : 'off']);
    }
  });
});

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

describe('the walking stick', () => {
  afterEach(() => void vi.useRealTimers());
  const pulled = () => {
    vi.useFakeTimers();
    const way = { now: null as unknown };
    const e = bare({ paused: false, cinema: null, staged: null, target: { x: 0, z: 0 }, t: 0, yaw: 0, yawGoal: 0, setHover: () => {}, sim: { setRun: () => {}, steer: (d: unknown) => void (way.now = d) } });
    // (as TownStage3D wires it)
    const fingers = new StageTouch({ stick: (s) => e.stick(s.way, s.run), stickEnd: () => e.stickEnd(), pinch: () => {} });
    fingers.down(1, { x: 100, y: 100 }, 0, true);
    fingers.move(1, { x: 160, y: 100 }, 20);
    /** What the engine's frame does with it. */
    const frame = () => void (e.pull && e.steerStick());
    frame();
    expect(way.now).not.toBeNull();
    return { e, way, fingers, frame };
  };

  it('held as cinema opens: the player stops at once, and nobody walks on after it', () => {
    const { e, way, fingers, frame } = pulled();
    e.setCinema(true);
    frame();
    expect(way.now).toBeNull();
    vi.advanceTimersByTime(1000); // the finger goes on asking
    frame();
    expect(way.now).toBeNull();
    fingers.up(1, 1100);
    e.setCinema(false);
    frame();
    expect(way.now).toBeNull();
  });

  it('let go while the stage is dark: the player does not walk off by themselves after it', () => {
    const { e, way, fingers, frame } = pulled();
    e.fade.dip(() => {});
    vi.advanceTimersByTime(300);
    frame();
    expect(way.now).toBeNull();
    fingers.up(1, 400);
    for (let i = 0; i < 60; i++) e.fade.step(1 / 30);
    expect(e.busy()).toBe(false);
    frame();
    expect(way.now).toBeNull();
  });

  it('still held when the stage is light again: the walk goes on', () => {
    const { e, way, frame } = pulled();
    e.fade.dip(() => {});
    vi.advanceTimersByTime(300);
    for (let i = 0; i < 60; i++) e.fade.step(1 / 30);
    vi.advanceTimersByTime(300);
    frame();
    expect(way.now).not.toBeNull();
  });
});

describe('a talk asked for on the way', () => {
  const town = () => {
    const sim = new TownSim(TOWN_WORLD, () => 0.5, undefined, { life: false });
    sim.setState({ built: [...PLACE_IDS], decorations: [] });
    let given = 0;
    const e = bare({ paused: false, cinema: null, staged: null, sim, t: 0, yaw: 0, setHover: () => {}, cb: { onTalkCancel: () => given++ } });
    for (const k of ['quiet', 'undressWedding', 'setFocus', 'dismount']) e[k] = () => {};
    const run = (seconds: number, held?: () => void) => {
      for (let i = 0; i < seconds * 30 && !(e.staged?.arrivedAt >= 0); i++) {
        if (i % 7 === 0) held?.();
        if (e.pull) e.steerStick();
        else if (e.keysHeld()) e.steerKeys();
        sim.update(1 / 30);
        e.t += 1 / 30;
      }
    };
    return { e, run, given: () => given };
  };

  it('with a walk key still down, or the stick still pulled, the player goes there all the same', () => {
    for (const how of ['nothing', 'key', 'stick']) {
      const { e, run, given } = town();
      if (how === 'key') e.key('KeyW', true);
      if (how === 'stick') e.stick({ x: 0, y: -1 }, false);
      run(0.5);
      e.talkAt('cafe', { kind: 'here' }, {}, () => {});
      // (the key repeats, the finger asks again and again)
      run(40, () => (how === 'key' ? e.key('KeyW', true, true) : how === 'stick' ? expect(e.stick({ x: 0, y: -1 }, false)).toBe(true) : undefined));
      expect(e.staged?.arrivedAt, how).toBeGreaterThan(0);
      expect(given(), how).toBe(0);
    }
  });

  it('Shift still held runs there, and runs on when a key gives the talk up; the run of the stick ends with it', () => {
    for (const how of ['shift', 'stick']) {
      const { e, run } = town();
      if (how === 'shift') e.key('ShiftLeft', true);
      else e.stick({ x: 0, y: -1 }, true);
      run(0.3);
      e.talkAt('cafe', { kind: 'here' }, {}, () => {});
      expect(e.sim.running, how).toBe(how === 'shift');
    }
  });

  it('is given up by a key pressed anew, and by the stick let go and pulled again', () => {
    for (const how of ['key', 'stick']) {
      const { e, run, given } = town();
      if (how === 'key') e.key('KeyW', true);
      else e.stick({ x: 0, y: -1 }, false);
      e.talkAt('cafe', { kind: 'here' }, {}, () => {});
      run(0.3);
      if (how === 'key') {
        e.key('KeyW', false);
        e.key('KeyW', true);
      } else {
        e.stickEnd();
        e.stick({ x: 0, y: -1 }, false);
      }
      expect(given(), how).toBe(1);
      expect(e.staged, how).toBeNull();
    }
  });
});

describe('cinema', () => {
  it('a walk key held as it opens stops the player, and one let go in it is not held after it', () => {
    let way: unknown = null;
    const e = bare({ paused: false, cinema: null, target: { x: 0, z: 0 }, t: 0, yaw: 0, yawGoal: 0, sim: { setRun: () => {}, steer: (d: unknown) => void (way = d) }, cancelWalk: () => {} });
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
