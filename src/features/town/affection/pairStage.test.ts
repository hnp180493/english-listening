import { describe, expect, it } from 'vitest';
import { ACT_IN, ACT_OUT, actPhase, DECLINE_SPEC, KID_SPECS, pairGap, PARTNER_SPECS } from './pairStage';
import { pairDrive, type PairAct } from '../three/chars/pairPose';
import { Animator, CHANNELS, C } from '../three/chars/anim';

const SPECS = [...Object.values(PARTNER_SPECS), ...Object.values(KID_SPECS), DECLINE_SPEC];

describe('the timeline of an act of two', () => {
  it('eases in, holds, eases out and ends at talking distance', () => {
    for (const spec of SPECS.filter((s) => !s.lasting)) {
      expect(actPhase(spec, 0).w).toBe(0);
      expect(actPhase(spec, 0).near).toBe(0);
      const mid = actPhase(spec, ACT_IN + spec.seconds / 2);
      expect(mid.w).toBe(1);
      expect(mid.near).toBe(1);
      const end = actPhase(spec, ACT_IN + spec.seconds + ACT_OUT);
      expect(end.w).toBe(0);
      expect(end.near).toBe(0);
      expect(end.done).toBe(true);
      // held for a picture: stays at its key moment
      const held = actPhase(spec, 60, true);
      expect(held.done).toBe(false);
      expect(held.k).toBeCloseTo(spec.key, 6);
    }
  });
  it('a lasting act (hands, carrying) never ends by itself', () => {
    expect(actPhase(PARTNER_SPECS.hands, 600).done).toBe(false);
    expect(actPhase(KID_SPECS.carry, 600).w).toBe(1);
  });
  it('the round code body stands face to face no nearer than its heads allow', () => {
    expect(pairGap(PARTNER_SPECS.kiss, 0.8, false)).toBe(PARTNER_SPECS.kiss.gap);
    expect(pairGap(PARTNER_SPECS.kiss, 0.8, true)).toBeGreaterThanOrEqual(0.8 * 0.44);
  });
});

describe('the poses of two', () => {
  it('give a finite pose on every body, every role, every moment, and say which arms they hold', () => {
    const acts = [...new Set(SPECS.map((s) => s.pose))] as PairAct[];
    for (const act of acts) {
      for (const role of ['a', 'b'] as const) {
        for (const k of [0, 0.3, 0.5, 1]) {
          const an = new Animator({ seed: 3 });
          an.pair = pairDrive({ act, role, k, w: 1, side: -1, pitch: -0.4 });
          an.update(1 / 60, 0);
          an.update(0, 0);
          for (let i = 0; i < CHANNELS; i++) expect(Number.isFinite(an.pose[i])).toBe(true);
          expect(an.pose[C.holdL] + an.pose[C.holdR]).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
  it('shuts the eyes for a kiss', () => {
    const an = new Animator({ seed: 3 });
    an.pair = pairDrive({ act: 'kiss', role: 'a', k: 0.5, w: 1 });
    an.update(1 / 60, 0);
    expect(an.face.eyes).toBe('closed');
  });
});

describe('hands held and a kiss: the two meet (owner 2026-12-14, measured on the avatars\' bones)', () => {
  it('the two near arms reach out alike to one point between them; the one who reaches lower bends the elbow', async () => {
    const { handHold } = await import('../three/chars/pairPose');
    const gap = PARTNER_SPECS.hands.gap;
    // measured on the avatars: the learner (short arm) and Lily (shorter, a longer arm)
    const him = { up: 0.499, out: 0.045, len: 0.152 };
    const her = { up: 0.476, out: 0.036, len: 0.18 };
    const a = handHold(gap, him, her);
    const b = handHold(gap, her, him);
    expect(Math.abs(a.z - b.z)).toBeLessThan(0.2);
    expect(a.z).toBeGreaterThan(0.2);
    expect(b.el).toBeLessThan(a.el);
    expect(b.el).toBeGreaterThanOrEqual(-1.3);
  });

  it('on the cheek she turns her face aside and he bends to it', async () => {
    const { pairLayer } = await import('../three/chars/pairPose');
    const { J } = await import('../three/chars/anim');
    const pose = (role: 'a' | 'b', pitch: number) => {
      const p = new Float32Array(CHANNELS);
      pairLayer(p as never, { act: 'cheek', role, k: 0.5, w: 1, pitch }, 0);
      return p;
    };
    expect(pose('b', 0.2)[J.head * 3 + 1]).toBeGreaterThan(0.6);
    expect(pose('a', -0.2)[J.head * 3]).toBeGreaterThan(0.4);
    expect(PARTNER_SPECS.cheek.gap).toBeLessThanOrEqual(0.13);
  });

  it('in a kiss the taller one bends the head down and the shorter one lifts the chin', async () => {
    const { pairLayer } = await import('../three/chars/pairPose');
    const { J } = await import('../three/chars/anim');
    const head = (pitch: number) => {
      const p = new Float32Array(CHANNELS);
      pairLayer(p as never, { act: 'kiss', role: 'a', k: 0.5, w: 1, side: 1, pitch }, 0);
      return p[J.head * 3];
    };
    expect(head(-0.25)).toBeGreaterThan(0.4);
    expect(head(0.25)).toBeLessThan(-0.4);
  });
});

describe('the refusal: learner stops short, people sulk differently', () => {
  const learner = { up: 0.5, out: 0.045, len: 0.21 };
  const slim = { up: 0.46, out: 0.033, len: 0.17 };
  const broad = { up: 0.52, out: 0.058, len: 0.2 };

  it('the learner’s open hands stop short of the partner’s chest, on slim and broad partners', async () => {
    const { declineGap } = await import('./pairStage');
    const { armFK, armParts, LEARNER_OPEN } = await import('../three/chars/foldArms');
    for (const partner of [slim, broad]) {
      const gap = declineGap(learner, partner);
      const hand = armFK(learner, LEARNER_OPEN);
      const tip = Math.max(hand.hand[2], hand.wrist[2]) + armParts(learner).hand * 0.5;
      // the open hand ends clear of the partner's chest, and of their own hands put up to stop it
      expect(gap - armParts(partner).chest - tip).toBeGreaterThan(0.04);
      expect(gap - 0.8 * partner.len - tip).toBeGreaterThan(0.01);
    }
    // a longer-armed learner stands further off
    expect(declineGap({ ...learner, len: 0.27 }, slim)).toBeGreaterThan(declineGap(learner, slim));
  });

  it('the four styles are all in use among the courtable partners, one person always sulks the same way', async () => {
    const { sulkStyleOf, sulkOf } = await import('./pairStage');
    const ids = ['cafe', 'friend', 'office', 'clinic', 'park', 'cinema', 'square', 'shop', 'station', 'board', 'school'];
    const styles = new Set(ids.map(sulkStyleOf));
    expect(styles.size).toBe(4);
    expect(sulkOf('cafe', 'quarrel').style).toBe(sulkOf('cafe', 'apart').style);
    // Westbay's people get one of the four, always the same
    expect(sulkStyleOf('city-someone')).toBe(sulkStyleOf('city-someone'));
  });

  it('the reason changes the face, the shake and the turn', async () => {
    const { sulkOf } = await import('./pairStage');
    expect(sulkOf('cafe', 'quarrel').face).toBe('angry');
    expect(sulkOf('cafe', 'apart').face).toBe('hurt');
    expect(sulkOf('cafe', 'cold').face).not.toBe(sulkOf('cafe', 'apart').face);
    expect(sulkOf('cafe', 'quarrel').shake).toBeGreaterThan(sulkOf('cafe', 'apart').shake);
  });

  it('the men keep their teeth covered: little angry, mostly sad; Daniel hurt; the women keep the common mix', async () => {
    const { sulkOf } = await import('./pairStage');
    for (const id of ['square', 'shop', 'station', 'board']) {
      const m = sulkOf(id, 'quarrel').mix!;
      expect(m.angry!).toBeLessThanOrEqual(0.3);
      expect(m.sad!).toBeGreaterThan(m.angry!);
    }
    const d = sulkOf('school', 'quarrel').mix!;
    expect(d.sad!).toBeGreaterThanOrEqual(0.8);
    expect(d.angry!).toBeLessThan(0.15);
    for (const id of ['cafe', 'clinic', 'friend', 'park', 'office', 'cinema']) expect(sulkOf(id, 'quarrel').mix).toBeUndefined();
  });
});

describe('a sulk on the body', () => {
  it('puts the face of why on the avatar (its own presets) and takes it off with the act', async () => {
    const { sulkArms } = await import('../three/chars/foldArms');
    const size = { up: 0.5, out: 0.04, len: 0.19 };
    const an = new Animator({ seed: 3 });
    an.feel = 'happy';
    an.pair = pairDrive({ act: 'decline', role: 'b', k: 0.8, w: 1, side: 1, sulk: { style: 'fold', arms: sulkArms('fold', size), face: 'angry', shake: 1 } });
    an.update(1 / 60, 0);
    expect(an.feelNow).toBe('angry');
    an.pair = null;
    expect(an.feelNow).toBe('happy');
    // every style gives a finite pose through the whole act
    for (const style of ['fold', 'hug', 'hips', 'stop'] as const) {
      for (const k of [0, 0.1, 0.3, 0.5, 0.95]) {
        const b = new Animator({ seed: 4 });
        b.pair = pairDrive({ act: 'decline', role: 'b', k, w: 1, side: -1, sulk: { style, arms: sulkArms(style, size, 1), face: 'hurt', shake: 0.5, raised: 1 } });
        b.update(1 / 60, 0);
        for (let i = 0; i < CHANNELS; i++) expect(Number.isFinite(b.pose[i])).toBe(true);
      }
    }
  });
});

describe('turning away, face still seen', () => {
  it('turns to the camera’s side, nearly to it, never less than the least and never past 2.3', async () => {
    const { turnAway } = await import('./pairStage');
    // camera beside them (a quarter turn): a turn of about that much
    const a = turnAway(0, 1.2, 0.9);
    expect(a.side).toBe(1);
    expect(a.turn).toBeCloseTo(0.9, 5);
    // camera behind the learner (the way they face): still a clear turn away
    expect(turnAway(0, 0.1, 0.9).turn).toBe(0.9);
    // camera on the other side, well round
    const b = turnAway(0, -2.6, 0.9);
    expect(b.side).toBe(-1);
    expect(b.turn).toBeCloseTo(2.15, 5);
    expect(turnAway(0, 3.0, 0.9).turn).toBeLessThanOrEqual(2.3);
    // the heading they end at is within a radian of the camera, for every camera direction
    for (let cam = -3.1; cam <= 3.1; cam += 0.3) {
      const t = turnAway(0.4, cam, 0.9);
      const end = 0.4 + t.side * t.turn;
      let e = cam - end;
      e = Math.atan2(Math.sin(e), Math.cos(e));
      expect(Math.abs(e)).toBeLessThan(1.0);
    }
  });
});
