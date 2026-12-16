// How an act of two is staged (docs/town.md §15 "Thân mật"; rules core/town/affection.ts, poses three/chars/pairPose.ts):
// how close the two stand, how long it lasts, its timeline (closing in, the act, stepping back), and where a child is
// held or thrown. Pure, shared by the stage (three/scene/engine3d.ts) and the admin sheet (`…?hug`). Distances are in
// tiles between the two bodies' middles, for the VRoid avatars (CLASSIC_SPREAD for the round code body).

import type { AffectionAct } from '../../../core/town/affection';
import type { PairAct } from '../three/chars/pairPose';

export interface ActSpec {
  pose: PairAct;
  /** The two bodies' middles apart (tiles). */
  gap: number;
  /** The act itself (s), after closing in. */
  seconds: number;
  /** Side by side (a head on the shoulder), not face to face. */
  side?: boolean;
  /** Goes on until let go (hands held, a child carried): no timeline. */
  lasting?: boolean;
  /** The moment of the act a picture shows (0…1 of `seconds`). */
  key: number;
}

export const PARTNER_SPECS: Readonly<Record<'hug' | 'cheek' | 'kiss' | 'hands' | 'lean' | 'lift' | 'five', ActSpec>> = {
  hug: { pose: 'hug', gap: 0.13, seconds: 2.6, key: 0.5 },
  cheek: { pose: 'cheek', gap: 0.12, seconds: 2.0, key: 0.5 },
  kiss: { pose: 'kiss', gap: 0.11, seconds: 2.4, key: 0.5 },
  hands: { pose: 'hands', gap: 0.2, seconds: 0, lasting: true, side: true, key: 0 },
  lean: { pose: 'lean', gap: 0.15, seconds: 3.0, side: true, key: 0.5 },
  lift: { pose: 'lift', gap: 0.11, seconds: 2.6, key: 0.5 },
  five: { pose: 'five', gap: 0.33, seconds: 1.4, key: 0.47 },
};

export const KID_SPECS: Readonly<Record<'hug' | 'carry' | 'pat' | 'five' | 'toss', ActSpec>> = {
  hug: { pose: 'kidhug', gap: 0.17, seconds: 2.4, key: 0.5 },
  carry: { pose: 'carry', gap: 0, seconds: 0, lasting: true, key: 0 },
  pat: { pose: 'pat', gap: 0.2, seconds: 1.8, key: 0.3 },
  five: { pose: 'kidfive', gap: 0.27, seconds: 1.4, key: 0.47 },
  toss: { pose: 'toss', gap: 0.16, seconds: 2.0, key: 0.5 },
};

/**
 * The partner steps back (core/town/affection declineOf): the learner comes up with arms out, they put a hand up and
 * shake their head, step well back, then turn away with arms crossed and stay so a while. In two seconds, a hand's
 * breadth back and the head turned to the learner, nobody could tell what had happened (owner 2026-12-16).
 */
export const DECLINE_SPEC: ActSpec = { pose: 'decline', gap: 0.34, seconds: 3.8, key: 0.8 };
/** How far back they step (tiles), and how far round they turn from facing the learner (radians, a side or a back). */
export const DECLINE_BACK = 0.24;
export const DECLINE_TURN = 1.35;

/** The round code body is wider (its big head): everybody stands this much further apart. */
export const CLASSIC_SPREAD = 1.45;
/** Face to face, the code body's heads (half its height across) touch at about this share of its height apart. */
export const CLASSIC_HEADS = 0.44;

/**
 * How far apart the two stand for an act (tiles between their middles): the spec's gap for avatars; the round code body
 * (`classic`) further off, face to face never nearer than its big heads allow (`tall`: its height).
 */
export function pairGap(spec: ActSpec, tall: number, classic: boolean): number {
  if (!classic) return spec.gap;
  const g = spec.gap * CLASSIC_SPREAD;
  return spec.side || spec.pose === 'carry' ? g : Math.max(g, tall * CLASSIC_HEADS);
}

/** The spec of an act with the partner or a child. */
export function specOf(kind: 'partner' | 'kid', act: AffectionAct): ActSpec {
  if (kind === 'kid') return KID_SPECS[act as keyof typeof KID_SPECS] ?? KID_SPECS.hug;
  return PARTNER_SPECS[act as keyof typeof PARTNER_SPECS] ?? PARTNER_SPECS.hug;
}

/** Closing in, and stepping back (s). */
export const ACT_IN = 0.55;
export const ACT_OUT = 0.5;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, t: number) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};

export interface ActPhase {
  /** How much of the pose shows (0…1). */
  w: number;
  /** How far through the act (0…1). */
  k: number;
  /** How far in the two have come (0 at talking distance … 1 at the act's gap). */
  near: number;
  /** All over: the two are back at talking distance. */
  done: boolean;
}

/**
 * Where an act is at `t` seconds after it began: closing in over ACT_IN (the pose easing in as they arrive), the act,
 * then the pose easing out and a step back over ACT_OUT. `hold`: stopped at its key moment (a picture). A lasting act
 * (hands, carrying) eases in and stays.
 */
export function actPhase(spec: ActSpec, t: number, hold = false): ActPhase {
  if (spec.lasting) return { w: smooth(0.1, ACT_IN, t), k: 0, near: smooth(0, ACT_IN, t), done: false };
  const at = hold ? Math.min(t, ACT_IN + spec.seconds * spec.key) : t;
  const end = ACT_IN + spec.seconds;
  const w = smooth(ACT_IN * 0.45, ACT_IN, at) * (1 - smooth(end, end + ACT_OUT * 0.7, at));
  const k = clamp01((at - ACT_IN) / Math.max(0.01, spec.seconds));
  const near = smooth(0, ACT_IN * 0.9, at) * (1 - smooth(end + ACT_OUT * 0.3, end + ACT_OUT, at));
  return { w, k, near, done: !hold && t >= end + ACT_OUT };
}

/** How high a lifted partner is (tiles over the ground, for an avatar of height `tall`): up, round, down. */
export function liftHeight(k: number, tall: number): number {
  return tall * 0.15 * smooth(0, 0.18, k) * (1 - smooth(0.82, 1, k));
}

/** How far round the two turn as one is lifted (radians): one full turn, eased. */
export function liftTurn(k: number): number {
  const e = smooth(0.12, 0.88, k);
  return e * Math.PI * 2;
}

/** How far back the one who declines has stepped (0…1), while their hand is still up. */
export function declineStep(k: number): number {
  return smooth(0.1, 0.34, k);
}

/** How far they have turned away (0…1), after the hand is down. */
export function declineAway(k: number): number {
  return smooth(0.46, 0.64, k);
}

/** How high a tossed child is over where they are held (tiles), for a grown-up of height `tall`. */
export function tossHeight(k: number, tall: number): number {
  return tall * 0.55 * Math.sin(Math.PI * clamp01(k)) ** 1.4;
}

/**
 * Where a child sits on the grown-up's forearm, in the grown-up's frame (tiles): `side` to their left, `ahead` in front,
 * `up` the seat over the ground (the child's hips), for a grown-up of height `tall`.
 */
export function carrySpot(tall: number): { side: number; ahead: number; up: number } {
  return { side: tall * 0.13, ahead: tall * 0.04, up: tall * 0.6 };
}
