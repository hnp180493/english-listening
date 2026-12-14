// The poses of two people together (docs/town.md §15 "Thân mật"; core/town/affection.ts): a hug, a kiss, a kiss on the
// cheek, a head on the shoulder, a lift, a high five, hands held, a child carried, patted, tossed, hugged, and the
// partner stepping back with arms crossed. Pure numbers on the code body's pose (./anim.ts), laid over whatever the body
// is doing by the Animator (Animator.pair): a VRoid avatar and a Quaternius body copy them as they copy a wave
// (./vrmBody.ts, ./quatBody.ts). Each side of an act is a role: 'a' the learner (who starts it), 'b' the other.
//
// Angles are the code body's: a shoulder's x below 0 brings the arm forward and up, z raises it to the side (+ for the
// left, − for the right), y then swings a raised arm round in front (− for the left, + for the right); an elbow's x
// below 0 bends the forearm forward / inward. The body's left is +x, its front +z.

import { C, J, clamp, lerp, smoothstep, type EyeState, type MouthState, type Pose } from './anim';

export type PairAct = 'hug' | 'cheek' | 'kiss' | 'lean' | 'lift' | 'five' | 'hands' | 'carry' | 'pat' | 'toss' | 'kidhug' | 'kidfive' | 'decline';

export interface PairPose {
  act: PairAct;
  /** 'a' the learner, 'b' the other one. */
  role: 'a' | 'b';
  /** How far through the act's key part (0…1): a pat's taps, a toss's flight, a lift's turn. */
  k: number;
  /** How much of the pose shows (0…1): eased in as the two close in, out as they part. */
  w: number;
  /**
   * The side the other one is on, for the acts side by side (lean, hands): +1 on this body's left, −1 on its right.
   * A kiss: +1 tilts the head to its left (the two tilt opposite ways).
   */
  side?: 1 | -1;
  /** Up (+) or down (−) to the other one's face, radians (a tall one bends to a short one). */
  pitch?: number;
  /**
   * Hands held (an avatar's proportions): the two bodies' middles apart and both heights (tiles), so the two hands are
   * aimed at one point between them (`handHold`). Without it, a fixed pose.
   */
  reach?: { gap: number; me: number; other: number };
}

/** An avatar's shoulder out from its middle and its arm (shoulder to hand), of its height: measured on the VRoid people. */
const SHOULDER_OUT = 0.077;
const ARM = 0.25;

/**
 * The near arm of one of two walking hand in hand: out just far enough for the hand to reach halfway between them,
 * and as far forward as the other's, so the two hands meet and close on each other. Angles of the code body (see the
 * top): the shoulder's x (forward), its z (out to the side, a positive amount), the elbow's x. Out further, or one hand
 * more forward than the other, the hands went past each other: crossed, never held (owner 2026-12-14: "tay chéo nhau
 * chứ có nắm đâu"; measured on the bones, a tenth of a tile apart). Two of different heights meet nearer the taller.
 */
export function handHold(gap: number, me: number, other: number): { x: number; z: number; el: number } {
  // the meeting point moves toward the taller one: their arm hangs nearer straight down (the hand lower), the shorter
  // one's reaches further out (the hand higher), so the two hands come to one height (measured: 0.05 tile apart)
  const shift = clamp((other - me) * 1.5, -gap * 0.3, gap * 0.3);
  const out = (gap / 2 + shift - SHOULDER_OUT * me) / (ARM * me);
  return { x: -0.22, z: Math.asin(clamp(out, 0, 0.9)), el: -0.12 };
}

const set = (p: Pose, j: number, x: number, y: number, z: number): void => {
  p[j * 3] = x;
  p[j * 3 + 1] = y;
  p[j * 3 + 2] = z;
};
const add = (p: Pose, j: number, x: number, y: number, z: number): void => {
  p[j * 3] += x;
  p[j * 3 + 1] += y;
  p[j * 3 + 2] += z;
};

/**
 * Both arms round the other one: `high` (0 round the waist … 1 round the neck), `reach` how far they wrap. The upper
 * arms reach forward past the other's sides (a little out), the forearms turn in behind their back (an elbow's z turns
 * the forearm across: − for the left, + for the right), never in front of their chest.
 */
function embrace(p: Pose, high: number, reach = 1): void {
  // (the elbows go out past the other's sides first: a forearm turned in from in front of them crossed their chest)
  const x = -lerp(1.15, 1.6, high);
  const out = lerp(0.5, 0.45, high);
  const wrap = lerp(1.25, 1.1, high) * reach;
  set(p, J.shL, x, 0, out);
  set(p, J.elL, -0.12, 0, -wrap);
  set(p, J.shR, x, 0, -out);
  set(p, J.elR, -0.12, 0, wrap);
}

/** Hands resting on the other one's upper arms (a kiss on the cheek). */
function handsOn(p: Pose): void {
  set(p, J.shL, -1.0, 0, 0.18);
  set(p, J.elL, -0.45, 0, -0.45);
  set(p, J.shR, -1.0, 0, -0.18);
  set(p, J.elR, -0.45, 0, 0.45);
}

/**
 * The pose of one side of an act, written over `p` (a copy of the body's pose: the Animator blends it in by `w`).
 * `t` is the body's own clock (a breath, a sway).
 */
export function pairLayer(p: Pose, pp: PairPose, t: number): void {
  const k = clamp(pp.k, 0, 1);
  const s = pp.side ?? 1;
  // (to a face: at most half a radian up or down; to a child's head, the arm down as far as a radian)
  const reachDown = clamp(-(pp.pitch ?? 0), 0, 1);
  const pitch = clamp(pp.pitch ?? 0, -0.5, 0.5);
  const a = pp.role === 'a';
  switch (pp.act) {
    case 'hug': {
      // the learner's arms over the shoulders, the other's round the back; heads beside each other, a gentle sway
      embrace(p, a ? 0.85 : 0.35);
      const sway = Math.sin(t * 2.2) * 0.04;
      add(p, J.spine, 0.1, sway, 0);
      p[J.head * 3] = 0.05 - pitch * 0.6;
      p[J.head * 3 + 1] = a ? 0.42 : -0.42;
      p[J.head * 3 + 2] = a ? 0.12 : -0.12;
      break;
    }
    case 'cheek': {
      if (a) {
        // leaning in, the head turned to the other one's cheek
        handsOn(p);
        add(p, J.spine, 0.18, 0, 0);
        p[J.head * 3] = -pitch * 0.8 + 0.05;
        p[J.head * 3 + 1] = 0.38;
        p[J.head * 3 + 2] = 0.15;
      } else {
        // turning the cheek a little, hands loose
        set(p, J.shL, -0.25, 0, 0.2);
        set(p, J.elL, -0.5, 0, 0);
        set(p, J.shR, -0.25, 0, -0.2);
        set(p, J.elR, -0.5, 0, 0);
        p[J.head * 3] = -pitch * 0.4;
        p[J.head * 3 + 1] = 0.3;
        p[J.head * 3 + 2] = -0.18;
      }
      break;
    }
    case 'kiss': {
      // the learner's hands on the waist, the other's on the shoulders; both lean in, heads tilted opposite ways. The
      // forearms turned further in than a hug's: at a hug's wrap a hand came out past the other one's back, seen from
      // the side (2026-12-05)
      if (a) embrace(p, 0.15, 1.2);
      else embrace(p, 0.9, 1.4);
      // the taller one bends the head down to the other, the shorter one lifts the chin: turned only as far as the
      // look up or down, her face lay on his collar and the lips never met (owner 2026-12-14: "nó có thật sự hun không")
      {
        const down = -pitch;
        add(p, J.spine, 0.1 + Math.max(0, down) * 0.45, 0, 0);
        p[J.head * 3] = clamp(down * 2.2 + (down >= 0 ? 0.18 : -0.2), -0.95, 0.95);
      }
      p[J.head * 3 + 1] = 0;
      p[J.head * 3 + 2] = (a ? 0.3 : -0.3) * s;
      break;
    }
    case 'lean': {
      // side by side: `a` here is the one leaning; the other's arm round their shoulders
      if (a) {
        // the body and the head toward the other's shoulder (a roll's + tilts the top to the body's right)
        add(p, J.spine, 0.02, 0, -0.2 * s);
        p[J.hips * 3 + 2] -= 0.05 * s;
        p[J.head * 3 + 2] -= 0.45 * s;
        p[J.head * 3] += 0.08;
      } else {
        // the near arm up over the other's shoulders, a little behind them, the hand on the far shoulder
        add(p, J.spine, 0, 0, -0.04 * s);
        p[J.head * 3 + 2] -= 0.15 * s;
        // (a raised arm's y swings it back: + for the left, − for the right; the elbow drops the hand over the shoulder)
        if (s > 0) {
          set(p, J.shL, 0, 0.42, 1.35);
          set(p, J.elL, -0.3, 0, -1.0);
        } else {
          set(p, J.shR, 0, -0.42, -1.35);
          set(p, J.elR, -0.3, 0, 1.0);
        }
      }
      break;
    }
    case 'lift': {
      if (a) {
        // arms round the other's waist, leaning back to take the weight
        embrace(p, 0.05, 1.05);
        add(p, J.spine, -0.16, 0, 0);
        p[J.head * 3] = -0.25;
        p[C.hipY] -= 0.02;
      } else {
        // arms down round the neck (up off the ground the neck is below the shoulders), the legs kicked up behind
        set(p, J.shL, -0.75, 0, 0.3);
        set(p, J.elL, -0.15, 0, -1.25);
        set(p, J.shR, -0.75, 0, -0.3);
        set(p, J.elR, -0.15, 0, 1.25);
        add(p, J.spine, 0.1, 0, 0);
        p[J.head * 3] = 0.15;
        const kick = 0.85 + 0.2 * Math.sin(k * Math.PI * 4);
        set(p, J.thL, 0.25, 0, 0.05);
        set(p, J.knL, kick + 0.25, 0, 0);
        set(p, J.anL, -0.4, 0, 0);
        set(p, J.thR, 0.05, 0, -0.05);
        set(p, J.knR, kick, 0, 0);
        set(p, J.anR, -0.4, 0, 0);
      }
      break;
    }
    case 'five':
    case 'kidfive': {
      // the right hand up to meet the other's (they meet on the line between the two); a little bounce at the clap
      const clap = smoothstep(0.35, 0.5, k) * (1 - smoothstep(0.55, 0.85, k));
      const low = pp.act === 'kidfive' && a;
      const up = pp.act === 'kidfive' && !a;
      set(p, J.shR, low ? -1.4 + reachDown * 0.6 : up ? -2.5 : -2.15, 0, low ? 0.25 : 0.32);
      set(p, J.elR, low ? -0.35 : -0.3 + clap * 0.2, 0, 0);
      if (low) add(p, J.spine, 0.18 + reachDown * 0.35, 0, 0);
      p[J.head * 3] -= low ? -0.15 : 0.12;
      if (!low) p[C.hipY] += clap * 0.012;
      break;
    }
    case 'hands': {
      // side by side, hand in hand: the near arm down and a little out, both hands as far forward, meeting halfway between
      // the two and closing on each other (pairHands). Out further, or one hand more forward, the hands went past each
      // other, crossed, never held (owner 2026-12-14: "tay chéo nhau chứ có nắm đâu"). The walk keeps the rest
      {
        const h = pp.reach ? handHold(pp.reach.gap, pp.reach.me, pp.reach.other) : { x: -0.2, z: 0.32, el: -0.14 };
        if (s > 0) {
          set(p, J.shL, h.x, 0, h.z);
          set(p, J.elL, h.el, 0, 0);
        } else {
          set(p, J.shR, h.x, 0, -h.z);
          set(p, J.elR, h.el, 0, 0);
        }
      }
      p[J.head * 3 + 1] += 0.12 * s;
      break;
    }
    case 'carry': {
      if (a) {
        // the child sits on the left forearm, the right hand across holding them. The upper arm down at the side, the
        // forearm under the child's thighs, the hand closed under their knees (pairHands); the arm held out further
        // and bent up, the forearm lay over their lap with the open hand out past their knees (2026-12-05)
        set(p, J.shL, -0.05, 0, 0.3);
        set(p, J.elL, -0.8, 0, -0.3);
        set(p, J.shR, -0.7, 0, 0.6);
        set(p, J.elR, -0.6, 0, 1.0);
        add(p, J.spine, -0.04, 0.1, -0.05);
        p[J.head * 3 + 1] += 0.35;
      } else {
        // (seated by the sit pose, turned to the grown-up: both arms up round their neck)
        embrace(p, 0.9, 0.9);
        p[J.head * 3 + 1] += 0.3;
      }
      break;
    }
    case 'pat': {
      const tap = Math.sin(k * Math.PI * 6) * smoothstep(0.1, 0.25, k) * (1 - smoothstep(0.8, 0.95, k));
      if (a) {
        // the arm down to the child's head (pitch: how far below the shoulder it is)
        set(p, J.shR, -1.45 + reachDown * 0.85, 0, -0.05);
        set(p, J.elR, -0.4 - 0.18 * tap, 0, 0);
        add(p, J.spine, 0.12 + reachDown * 0.3, 0, 0);
        p[J.head * 3] += 0.3;
      } else {
        p[J.head * 3] += 0.12 + 0.05 * tap;
        set(p, J.shL, -0.15, 0, 0.25);
        set(p, J.shR, -0.15, 0, -0.25);
      }
      break;
    }
    case 'toss': {
      // up at k 0.5 (the child highest), caught again by 1
      const up = Math.sin(k * Math.PI);
      if (a) {
        const x = lerp(-1.25, -2.65, up);
        set(p, J.shL, x, 0, 0.18);
        set(p, J.elL, lerp(-0.9, -0.15, up), 0, 0);
        set(p, J.shR, x, 0, -0.18);
        set(p, J.elR, lerp(-0.9, -0.15, up), 0, 0);
        p[J.head * 3] -= 0.35 * up;
      } else {
        set(p, J.shL, -0.3, 0, lerp(0.8, 2.3, up));
        set(p, J.elL, -0.3, 0, 0);
        set(p, J.shR, -0.3, 0, -lerp(0.8, 2.3, up));
        set(p, J.elR, -0.3, 0, 0);
        set(p, J.thL, -0.6, 0, 0.1);
        set(p, J.knL, 1.0, 0, 0);
        set(p, J.thR, -0.6, 0, -0.1);
        set(p, J.knR, 1.0, 0, 0);
      }
      break;
    }
    case 'kidhug': {
      if (a) {
        // down to the child's height, arms round them
        embrace(p, 0.1, 1.05);
        add(p, J.spine, 0.3 + reachDown * 0.2, 0, 0);
        p[J.head * 3] = -0.2;
        p[J.head * 3 + 1] = 0.35;
        p[C.hipY] -= 0.04 + reachDown * 0.05;
      } else {
        // arms up round the grown-up's neck
        set(p, J.shL, -2.0, 0, 0.3);
        set(p, J.elL, -0.2, 0, -1.0);
        set(p, J.shR, -2.0, 0, -0.3);
        set(p, J.elR, -0.2, 0, 1.0);
        p[J.head * 3] = -0.15;
        p[J.head * 3 + 1] = -0.4;
      }
      break;
    }
    case 'decline': {
      if (a) {
        // the learner reaches out and lets the arms drop again
        const reach = 1 - smoothstep(0.25, 0.6, k);
        set(p, J.shL, -0.75 * reach - 0.05, 0, 0.18);
        set(p, J.elL, -0.6 * reach - 0.15, 0, 0);
        set(p, J.shR, -0.75 * reach - 0.05, 0, -0.18);
        set(p, J.elR, -0.6 * reach - 0.15, 0, 0);
        p[J.head * 3] += 0.1 * (1 - reach);
      } else {
        // arms crossed, the chin up, the head and the shoulders turned away
        set(p, J.shL, -0.5, 0.2, 0.32);
        set(p, J.elL, -1.95, -0.65, 0);
        set(p, J.shR, -0.62, -0.2, -0.3);
        set(p, J.elR, -1.95, 0.65, 0);
        add(p, J.spine, -0.03, 0.22, 0);
        p[J.head * 3] = -0.12;
        p[J.head * 3 + 1] = 0.55;
      }
      break;
    }
  }
}

/** Which arms the pose has (left, right), 0…1 of its weight: a body moved by clips leaves those arms to it. */
export function pairArms(pp: PairPose): [number, number] {
  switch (pp.act) {
    case 'hands':
      return (pp.side ?? 1) > 0 ? [1, 0] : [0, 1];
    case 'lean':
      return pp.role === 'a' ? ((pp.side ?? 1) > 0 ? [1, 0] : [0, 1]) : (pp.side ?? 1) > 0 ? [1, 0] : [0, 1];
    case 'five':
    case 'kidfive':
      return [0, 1];
    case 'pat':
      return pp.role === 'a' ? [0, 1] : [0, 0];
    default:
      return [1, 1];
  }
}

/**
 * How far each hand (left, right) closes on what it holds, 0…1 (a body with fingers: ./vrmBody.ts, ./quatBody.ts):
 * the child carried, the arms round somebody. Open for a high five, a pat, a reach.
 */
export function pairHands(pp: PairPose): [number, number] {
  const a = pp.role === 'a';
  switch (pp.act) {
    case 'carry':
      // the hand under the child closed round their legs (open, it showed past them: 2026-12-05), the other on their back
      return a ? [0.85, 0.4] : [0.45, 0.45];
    case 'hug':
    case 'kiss':
    case 'kidhug':
    case 'lift':
      // hands on a back or round a neck: a little curved, not flat out
      return [0.35, 0.35];
    case 'hands':
      return (pp.side ?? 1) > 0 ? [0.6, 0] : [0, 0.6];
    case 'decline':
      return a ? [0, 0] : [0.5, 0.5];
    default:
      return [0, 0];
  }
}

/** How much of the legs the pose has (the rest stand on the ground as usual): a lifted partner's, a tossed child's. */
export function pairLegs(pp: PairPose): number {
  return (pp.act === 'lift' && pp.role === 'b') || (pp.act === 'toss' && pp.role === 'b') ? 1 : 0;
}

/** The face of an act: eyes closed for a kiss, happy for a hug, a frown stepping back. Null = the body's own. */
export function pairFace(pp: PairPose): { eyes: EyeState; mouth: MouthState } | null {
  switch (pp.act) {
    case 'kiss':
      return { eyes: 'closed', mouth: 'o' };
    case 'cheek':
      return pp.role === 'a' ? { eyes: 'closed', mouth: 'o' } : { eyes: 'happy', mouth: 'smile' };
    case 'hug':
    case 'kidhug':
    case 'lean':
      return { eyes: 'closed', mouth: 'smile' };
    case 'lift':
    case 'toss':
    case 'five':
    case 'kidfive':
      return { eyes: 'happy', mouth: 'grin' };
    case 'pat':
      return { eyes: 'happy', mouth: 'smile' };
    case 'decline':
      return pp.role === 'b' ? { eyes: 'half', mouth: 'neutral' } : { eyes: 'open', mouth: 'neutral' };
    default:
      return null;
  }
}

/** What the Animator lays over a body for one side of an act (Animator.pair): made by `pairDrive`. */
export interface PairDrive {
  /** Writes the pose over a copy of the body's own (blended in by `w`). */
  layer: (p: Pose, t: number) => void;
  w: number;
  /** The arms (left, right) and the legs the pose has, 0…1 (before `w`). */
  arms: [number, number];
  /** How far each hand closes (left, right), 0…1 (before `w`). */
  hands: [number, number];
  legs: number;
  face: { eyes: EyeState; mouth: MouthState } | null;
}

/** One side of an act, ready for a body's Animator (Animator.pair = pairDrive(…), null when it is over). */
export function pairDrive(pp: PairPose): PairDrive {
  return { layer: (p, t) => pairLayer(p, pp, t), w: clamp(pp.w, 0, 1), arms: pairArms(pp), hands: pairHands(pp), legs: pairLegs(pp), face: pairFace(pp) };
}
