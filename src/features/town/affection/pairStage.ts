// How an act of two is staged (docs/town.md §15 "Thân mật"; rules core/town/affection.ts, poses three/chars/pairPose.ts):
// how close the two stand, how long it lasts, its timeline (closing in, the act, stepping back), and where a child is
// held or thrown. Pure, shared by the stage (three/scene/engine3d.ts) and the admin sheet (`…?hug`). Distances are in
// tiles between the two bodies' middles, for the VRoid avatars (CLASSIC_SPREAD for the round code body).

import type { AffectionAct, DeclineWhy } from '../../../core/town/affection';
import type { FaceMood } from '../../../core/town/faceMood';
import { armFK, armParts, LEARNER_OPEN, type FitSize, type SulkStyle } from '../three/chars/foldArms';
import type { PairAct } from '../three/chars/pairPose';
import type { VrmFeel } from '../three/chars/feelFace';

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

/**
 * How far apart the two stand for a refusal (tiles between their middles), worked out from the two bodies: the learner's
 * open hands reach this far ahead of them; the partner's front is the chest, or their own hands put up to stop them (about
 * 0.8 of an arm from the middle), whichever is further; a hair of air between. A fixed gap put a long-armed learner's hand
 * into the chest of a slim partner before the block (owner 2026-12-17: Mia, Ben).
 */
export const DECLINE_MARGIN = 0.03;
export const STOP_REACH = 0.8;
export function declineGap(learner: FitSize, partner: FitSize): number {
  const reach = armFK(learner, LEARNER_OPEN);
  // (the hand's far end, and the lean of the body into the offer)
  const ahead = Math.max(reach.hand[2], reach.wrist[2]) + armParts(learner).hand * 0.5 + 0.1 * learner.len;
  const front = Math.max(armParts(partner).chest, STOP_REACH * partner.len);
  return Math.max(0.22, ahead + front + DECLINE_MARGIN);
}

/** How a person sulks: the style of arms and body, the face, how firmly the head is shaken, how far round they turn. */
export interface Sulk {
  style: SulkStyle;
  face: FaceMood;
  shake: number;
  /** How far round they turn from facing the learner (radians). */
  turn: number;
  /** Presets to mix in place of pairPose's SULK_MIX, for an avatar whose `angry` preset bares its teeth (the men). */
  mix?: Partial<VrmFeel>;
}

/**
 * The style a person sulks in, by who they are (the courtable residents: owner's cast, 2026-12-17): Kim, Sarah and Tom go
 * cold with arms crossed; Mia and Zoe huff with fists on the hips; Emma, Lily and Daniel are hurt and hug themselves;
 * Leo, Ben and Sam stand firm with a palm up. Anybody else (Westbay's people) by a fixed pick from their id.
 */
const STYLE_OF: Readonly<Record<string, SulkStyle>> = {
  clinic: 'fold',
  office: 'fold',
  board: 'fold',
  friend: 'hips',
  cinema: 'hips',
  cafe: 'hug',
  park: 'hug',
  school: 'hug',
  square: 'stop',
  shop: 'stop',
  station: 'stop',
};
const STYLES: readonly SulkStyle[] = ['fold', 'hug', 'hips', 'stop'];

export function sulkStyleOf(placeId: string): SulkStyle {
  const known = STYLE_OF[placeId];
  if (known) return known;
  let h = 7;
  for (let i = 0; i < placeId.length; i++) h = (h * 31 + placeId.charCodeAt(i)) >>> 0;
  return STYLES[h % STYLES.length];
}

/** The face, the shake and the turn each reason gives (the style is the person's, the mood is the day's). */
const WHY: Readonly<Record<DeclineWhy, { face: FaceMood; shake: number; turn: number }>> = {
  quarrel: { face: 'angry', shake: 1.1, turn: 1.2 },
  texts: { face: 'angry', shake: 0.9, turn: 1.3 },
  cold: { face: 'pout', shake: 0.6, turn: 1.5 },
  distance: { face: 'pout', shake: 0.5, turn: 1.45 },
  cool: { face: 'sad', shake: 0.35, turn: 1.0 },
  filing: { face: 'hurt', shake: 0.3, turn: 1.35 },
  apart: { face: 'hurt', shake: 0.3, turn: 1.1 },
};

/**
 * Which way and how far somebody turns away from the learner, so that their face still shows to the camera: `base` is the
 * way they faced (to the learner), `cam` the direction from them to the camera (both radians on the ground). They turn
 * to the camera's side, nearly all the way to it (the head turns on a little further), never less than `least` (a clear
 * turn away from the learner) nor more than 2.3. Turned the usual fixed amount, a camera behind the learner saw their
 * back (owner 2026-12-17: "mặt đối tác bị khuất").
 */
export function turnAway(base: number, cam: number, least: number): { side: 1 | -1; turn: number } {
  let d = cam - base;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  const side: 1 | -1 = Math.sin(d) >= 0 ? 1 : -1;
  return { side, turn: Math.min(2.3, Math.max(least, Math.abs(d) - 0.45)) };
}

export function sulkOf(placeId: string, why: DeclineWhy | null): Sulk {
  const w = WHY[why ?? 'quarrel'];
  return { style: sulkStyleOf(placeId), face: w.face, shake: w.shake, turn: w.turn, mix: MEN.has(placeId) ? MEN_MIX[placeId === 'school' ? 'hurt' : w.face] : undefined };
}

/**
 * The five men's avatars (Leo, Ben, Sam, Tom, Daniel): their `angry` preset opens the mouth on the teeth, so they get
 * only a little of it over the sadness (brows and eyes cross, the mouth shut: these faces have just the `Fcl_ALL_*`
 * presets, none for the brows alone). Daniel (school) is hurt, whatever the reason.
 */
const MEN: ReadonlySet<string> = new Set(['square', 'shop', 'station', 'board', 'school']);
export const MEN_MIX: Readonly<Partial<Record<FaceMood, Partial<VrmFeel>>>> = {
  angry: { angry: 0.18, sad: 0.5 },
  pout: { angry: 0.15, sad: 0.48 },
  hurt: { angry: 0.04, sad: 0.8 },
  sad: { angry: 0.05, sad: 0.85 },
};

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
