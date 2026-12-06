// The avatar's legs keep a person's rhythm whatever the ground speed (./vrmGait.ts): the owner found six and seven
// steps a second unnatural, and the speeds are to stay.
import { Euler, Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { HURRY_SPEED, PLAYER_RUN, PLAYER_SPEED, RESIDENT_SPEED } from '../../engine/sim';
import { BODY } from './anim';
import { TILE_SCALE } from './person';
import { avatarArmSwing, avatarCadence, avatarRunFist, avatarRunShare, avatarWalkReach, CADENCE_MAX, CADENCE_MIN, WALK_REACH_MAX, type ArmSwing } from './vrmGait';

/** An adult avatar's height in the world (./vrmBody.ts: 0.8 of the code body's). */
const TALL = BODY.headTop * TILE_SCALE * 0.8;

describe("the avatar's gait", () => {
  it('nobody takes more steps a second than a person does, at any speed and any height', () => {
    for (const tall of [TALL * 0.5, TALL * 0.7, TALL, TALL * 1.25])
      for (let v = 0.05; v <= 8; v += 0.05) {
        const c = avatarCadence(v, tall);
        expect(c).toBeGreaterThanOrEqual(CADENCE_MIN);
        expect(c).toBeLessThanOrEqual(CADENCE_MAX);
      }
    expect(CADENCE_MAX).toBeLessThanOrEqual(3.5);
  });

  it('standing still the legs do not go', () => {
    expect(avatarCadence(0, TALL)).toBe(0);
    expect(avatarCadence(0.01, TALL)).toBe(0);
  });

  it('a stroll is about two steps a second, the everyday pace under three, the run the quickest', () => {
    const stroll = avatarCadence(RESIDENT_SPEED, TALL);
    const everyday = avatarCadence(PLAYER_SPEED, TALL);
    const run = avatarCadence(PLAYER_RUN, TALL);
    expect(stroll).toBeGreaterThan(1.8);
    expect(stroll).toBeLessThan(2.3);
    expect(everyday).toBeGreaterThan(stroll);
    expect(everyday).toBeLessThan(3);
    expect(run).toBeGreaterThan(everyday);
    // (the first avatar gait: about 6 and 7)
    expect(run).toBeLessThanOrEqual(CADENCE_MAX);
  });

  it('the pace changes the gait, not the rhythm: every pace up to the everyday one is a walk, the run a run', () => {
    // (owner, 2026-11-27: "chạy mới vung tay nhiều chứ": the everyday pace had been an easy jog)
    expect(avatarRunShare(RESIDENT_SPEED, TALL)).toBe(0);
    expect(avatarRunShare(RESIDENT_SPEED * 1.25, TALL)).toBe(0);
    expect(avatarRunShare(HURRY_SPEED, TALL)).toBe(0);
    expect(avatarRunShare(1.55, TALL)).toBe(0);
    expect(avatarRunShare(PLAYER_SPEED, TALL)).toBe(0);
    expect(avatarRunShare((PLAYER_SPEED + PLAYER_RUN) / 2, TALL)).toBeGreaterThan(0);
    expect(avatarRunShare(PLAYER_RUN, TALL)).toBe(1);
    // never backwards as the pace grows
    let last = 0;
    for (let v = 0; v <= 6; v += 0.05) {
      const r = avatarRunShare(v, TALL);
      expect(r).toBeGreaterThanOrEqual(last);
      last = r;
    }
  });

  it('a quicker walk takes longer steps, never faster legs than before', () => {
    expect(avatarWalkReach(RESIDENT_SPEED, TALL)).toBe(1);
    const everyday = avatarWalkReach(PLAYER_SPEED, TALL);
    expect(everyday).toBeGreaterThan(1.1);
    expect(everyday).toBeLessThanOrEqual(WALK_REACH_MAX);
    let last = 1;
    for (let v = 0; v <= 6; v += 0.05) {
      const r = avatarWalkReach(v, TALL);
      expect(r).toBeGreaterThanOrEqual(last);
      last = r;
    }
  });
});

// The arms, posed as ./vrmBody.ts poses them (owner, 2026-12-07, on the run: both forearms held out in front of the
// chest, nearly still, "chạy nó vẫn đánh tay nhìn không tự nhiên?"). In the code body's frame: facing +z, the left
// side +x, the arm hanging down; the upper arm takes the swing's Euler XYZ, the forearm its elbow on top of it.
describe("the avatar's arms", () => {
  const U = 1;
  const F = 0.9;
  const DOWN = new Vector3(0, -1, 0);
  const _e = new Euler();
  const _qu = new Quaternion();
  const _qf = new Quaternion();
  /** The elbow and the hand of one arm, from its shoulder, in upper-arm lengths. */
  const posed = (a: ArmSwing): { elbow: Vector3; hand: Vector3 } => {
    _qu.setFromEuler(_e.set(a.x, a.y, a.z, 'XYZ'));
    _qf.copy(_qu).multiply(new Quaternion().setFromEuler(_e.set(a.elbow, 0, 0, 'XYZ')));
    const elbow = DOWN.clone().applyQuaternion(_qu).multiplyScalar(U);
    return { elbow, hand: elbow.clone().add(DOWN.clone().applyQuaternion(_qf).multiplyScalar(F)) };
  };
  const arm = (): ArmSwing => ({ x: 0, y: 0, z: 0, elbow: 0 });
  const cycle = (run: number, side: 1 | -1) =>
    Array.from({ length: 64 }, (_, i) => {
      const phi = (i / 64) * Math.PI * 2;
      const a = avatarArmSwing(Math.sin(phi), side, run, 1, false, arm());
      return { phi, a, ...posed(a) };
    });

  it('running, the hand goes from behind the hip to the lower ribs, never up in front of the chest', () => {
    for (const side of [1, -1] as const) {
      const c = cycle(1, side);
      const zs = c.map((p) => p.hand.z);
      // (behind the shoulder at the back of the swing: the first run's hands never got behind the hip, z ≥ 0.4)
      expect(Math.min(...zs)).toBeLessThan(-0.15);
      // a real swing fore and aft, not a hand held out still (the first run: 0.85)
      expect(Math.max(...zs) - Math.min(...zs)).toBeGreaterThan(1.2);
      // never up in front of the chest (the first run's came to half an upper arm under the shoulder)
      for (const p of c) expect(p.hand.y).toBeLessThan(-0.55);
      // the upper arm swings mostly behind the body, about 45° back to 20° forward
      const xs = c.map((p) => p.a.x);
      expect(Math.max(...xs)).toBeGreaterThan(0.65);
      expect(Math.min(...xs)).toBeGreaterThan(-0.45);
      expect(xs.reduce((s, x) => s + x, 0) / xs.length).toBeGreaterThan(0.1);
    }
  });

  it('running, the elbow is bent about a right angle, a little more going forward than back', () => {
    for (const p of cycle(1, 1)) {
      expect(-p.a.elbow).toBeGreaterThan(1.1);
      expect(-p.a.elbow).toBeLessThan(1.75);
    }
    const fwd = avatarArmSwing(-1, 1, 1, 1, false, arm());
    const back = avatarArmSwing(1, 1, 1, 1, false, arm());
    expect(fwd.x).toBeLessThan(back.x);
    expect(-fwd.elbow).toBeGreaterThan(-back.elbow);
  });

  it('running, the hands come in toward the middle going forward, not out to the sides', () => {
    for (const side of [1, -1] as const)
      for (const p of cycle(1, side)) {
        // (outward is +x on the left, -x on the right)
        const out = p.hand.x * side;
        expect(out).toBeLessThan(0.2);
        if (p.hand.z > 0.6) expect(out).toBeLessThan(0);
      }
  });

  it('the arms swing against each other and against the legs', () => {
    // (./vrmBody.ts legCycle: the left thigh is -amp·sin(gait), forward as it grows negative)
    for (let i = 0; i < 32; i++) {
      const sn = Math.sin((i / 32) * Math.PI * 2);
      if (Math.abs(sn) < 0.3) continue;
      for (const run of [0, 0.5, 1]) {
        const l = posed(avatarArmSwing(sn, 1, run, 1, false, arm())).hand.z;
        const r = posed(avatarArmSwing(sn, -1, run, 1, false, arm())).hand.z;
        // the left leg forward (sn > 0): the left hand back, the right one forward
        expect(Math.sign(r - l)).toBe(Math.sign(sn));
      }
    }
  });

  it('walking is as it was: the arms hanging nearly straight, swinging a little', () => {
    for (const reach of [1, 1.1, WALK_REACH_MAX])
      for (const elder of [false, true])
        for (let i = 0; i < 16; i++) {
          const sn = Math.sin((i / 16) * Math.PI * 2);
          for (const side of [1, -1] as const) {
            const a = avatarArmSwing(sn, side, 0, reach, elder, arm());
            const swing = (0.18 + (0.06 * (reach - 1)) / 0.22) * (elder ? 0.55 : 1);
            expect(a.x).toBeCloseTo(swing * sn * side, 10);
            expect(a.y).toBeCloseTo(0, 10);
            expect(a.z).toBeCloseTo(side * 0.06, 10);
            expect(a.elbow).toBeCloseTo(-(0.25 + 0.2 * Math.max(0, -sn * side)), 10);
          }
        }
  });

  it('the hands close loosely only running, and not when the arm is busy', () => {
    expect(avatarRunFist(0, 1, 0)).toBe(0);
    expect(avatarRunFist(1, 0, 0)).toBe(0);
    expect(avatarRunFist(1, 1, 1)).toBe(0);
    const k = avatarRunFist(1, 1, 0);
    expect(k).toBeGreaterThan(0.3);
    expect(k).toBeLessThan(0.6);
  });
});
