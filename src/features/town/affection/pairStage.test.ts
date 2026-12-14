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
