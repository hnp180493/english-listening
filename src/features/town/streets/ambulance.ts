// The hospital ambulance (owner, 2026-12-12: "đi bệnh viện cũng không có xe cứu thương"). After a tumble it leaves
// the bay in front of Westbay Hospital, drives to the crash, and once the learner asks to go it carries them to the
// door. Drawing and the ride itself are streetsWorld; this is the step along the roads. Pure.

import { CAR_BODY_GAP, type Pt } from '../../../core/town/traffic';

export type AmbPhase = 'parked' | 'coming' | 'waiting' | 'carrying';

export interface Ambulance {
  x: number;
  y: number;
  heading: number;
  phase: AmbPhase;
  route: Pt[];
  aim: Pt | null;
}

/** Tiles/s: quicker than the traffic, a little under the patrol. */
export const AMBULANCE_SPEED = 8;
/** Close enough to the crash, or to the hospital bay, to stop. Nose stays clear of the learner (body ~1.7 long). */
export const AMBULANCE_NEAR = 1.6;
/** Drawn length of the ambulance (vehicles3d: bumper to bumper, tiles). */
export const AMB_LEN = 1.7;

export function parkedAmbulance(bay: Pt): Ambulance {
  return { x: bay.x, y: bay.y, heading: 0, phase: 'parked', route: [], aim: null };
}

/** The circles the ambulance is to a walker: its middle and both ends, along its heading. */
export function ambulanceCircles(a: Pick<Ambulance, 'x' | 'y' | 'heading'>): Pt[] {
  const k = AMB_LEN / 2 - 0.32;
  const c = Math.cos(a.heading);
  const s = Math.sin(a.heading);
  return [
    { x: a.x - c * k, y: a.y - s * k },
    { x: a.x, y: a.y },
    { x: a.x + c * k, y: a.y + s * k },
  ];
}

/** True when a walker at `p` overlaps the ambulance's circles. */
export function insideAmbulance(p: Pt, a: Pick<Ambulance, 'x' | 'y' | 'heading'>): boolean {
  return ambulanceCircles(a).some((q) => Math.hypot(q.x - p.x, q.y - p.y) < CAR_BODY_GAP);
}

/**
 * A spot beside the ambulance, clear of its body, or null when `p` is already clear. Used when the van pulls up on
 * the learner: they step to the side instead of standing in the flank.
 */
export function besideAmbulance(p: Pt, a: Pick<Ambulance, 'x' | 'y' | 'heading'>): Pt | null {
  if (!insideAmbulance(p, a)) return null;
  const side = a.heading + Math.PI / 2;
  for (const sign of [1, -1]) {
    const at = { x: p.x + Math.cos(side) * sign * 1.15, y: p.y + Math.sin(side) * sign * 1.15 };
    if (!insideAmbulance(at, a)) return at;
  }
  return { x: p.x + Math.cos(a.heading) * (AMB_LEN / 2 + 0.7), y: p.y + Math.sin(a.heading) * (AMB_LEN / 2 + 0.7) };
}

function drive(a: Ambulance, dt: number, target: Pt, route: (from: Pt, to: Pt) => readonly Pt[]): void {
  const aim = a.aim;
  if (!aim || Math.hypot(target.x - aim.x, target.y - aim.y) > 1.5 || a.route.length === 0) {
    a.route = [...route(a, target)];
    a.aim = { x: target.x, y: target.y };
  } else a.route[a.route.length - 1] = { x: target.x, y: target.y };
  let go = AMBULANCE_SPEED * dt;
  while (go > 0 && a.route.length > 0) {
    const q = a.route[0];
    const d = Math.hypot(q.x - a.x, q.y - a.y);
    if (d > 1e-6) a.heading = Math.atan2(q.y - a.y, q.x - a.x);
    if (d <= go) {
      a.x = q.x;
      a.y = q.y;
      a.route.shift();
      go -= d;
    } else {
      a.x += ((q.x - a.x) / d) * go;
      a.y += ((q.y - a.y) / d) * go;
      go = 0;
    }
  }
}

function homeward(a: Ambulance, dt: number, home: Pt, route: (from: Pt, to: Pt) => readonly Pt[]): boolean {
  drive(a, dt, home, route);
  if (Math.hypot(home.x - a.x, home.y - a.y) > AMBULANCE_NEAR) return false;
  a.x = home.x;
  a.y = home.y;
  a.phase = 'parked';
  // squared up along the street (the hospital's street runs east–west), nose whichever way it came
  a.heading = Math.cos(a.heading) >= 0 ? 0 : Math.PI;
  a.route = [];
  a.aim = null;
  return true;
}

/**
 * One frame. `crash` is the learner while the ambulance should be with them (the street beat, or the ride).
 * `board` is true once they asked to go. `arrived` is true on the frame the ride reaches the hospital bay.
 */
export function ambulanceStep(
  a0: Ambulance,
  dt: number,
  crash: Pt | null,
  home: Pt,
  board: boolean,
  route: (from: Pt, to: Pt) => readonly Pt[],
): { amb: Ambulance; arrived: boolean } {
  const a: Ambulance = { ...a0, route: [...a0.route], aim: a0.aim ? { ...a0.aim } : null };
  if (a.phase === 'parked') {
    if (!crash) return { amb: a, arrived: false };
    a.phase = 'coming';
  }
  // the call is off and nobody is waiting: back to the bay
  if (!crash && !board) {
    a.phase = 'coming';
    homeward(a, dt, home, route);
    return { amb: a, arrived: false };
  }
  if (a.phase === 'coming' && crash) {
    drive(a, dt, crash, route);
    if (Math.hypot(crash.x - a.x, crash.y - a.y) <= AMBULANCE_NEAR) {
      a.phase = board ? 'carrying' : 'waiting';
      a.route = [];
      a.aim = null;
    }
  } else if (a.phase === 'waiting' && crash) {
    if (board && Math.hypot(crash.x - a.x, crash.y - a.y) <= AMBULANCE_NEAR + 0.4) {
      a.phase = 'carrying';
      a.route = [];
      a.aim = null;
    } else if (Math.hypot(crash.x - a.x, crash.y - a.y) > AMBULANCE_NEAR + 1) a.phase = 'coming';
  }
  if (a.phase === 'carrying' && board) {
    const arrived = homeward(a, dt, home, route);
    return { amb: a, arrived };
  }
  // asked to go, but the ambulance has not reached them yet: keep coming
  if (board && crash && a.phase !== 'carrying') {
    a.phase = 'coming';
    drive(a, dt, crash, route);
    if (Math.hypot(crash.x - a.x, crash.y - a.y) <= AMBULANCE_NEAR) {
      a.phase = 'carrying';
      a.route = [];
      a.aim = null;
    }
  }
  return { amb: a, arrived: false };
}
