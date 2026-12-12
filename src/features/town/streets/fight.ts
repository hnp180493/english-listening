// A fist fight in Westbay's street (owner, 2026-12-12: "có đấm nhau tới mức đi bệnh viện luôn, chửi nhau chí choé",
// "đấm nhau lúc chặn xe vẫn nhẹ quá", and taking a car that is driving: "không cướp được xe đang chạy à?"). A driver
// held in the lane too long, or pulled out of their car, comes at the learner. Both throw punches: the driver every
// second or so, the learner with "Đấm" (F). Three landed on the learner and they go down (the hospital: tumble.ts
// reportBeating); three landed on the driver and they give up. Pure steps: the streets layer runs it, draws the
// driver (traffic.ts) and says the lines (data/city/brawlLines.ts).

import type { Pt } from '../../../core/town/traffic';

export type FightPhase = 'walk' | 'brawl' | 'back' | 'done';
export type FightEnd = 'won' | 'lost' | 'left' | null;

export interface Fight {
  /** The traffic car the driver came out of (it waits, pinned, while they are out). */
  carId: number;
  /** Where the car is, and its heading: the driver's door is beside it. */
  car: Pt;
  carHeading: number;
  /** Taken from them (a carjack): won, the car is the learner's. */
  jack: boolean;
  x: number;
  y: number;
  heading: number;
  phase: FightPhase;
  /** Punches the learner can still take, and the driver. */
  meHp: number;
  foeHp: number;
  /** Seconds into the driver's swing (−1: none), until their next one, until the learner's next. */
  swing: number;
  foeCool: number;
  meCool: number;
  /** How it ended (set on the frame it does). */
  end: FightEnd;
}

/** Punches the learner can take, and the driver (tougher: mashing alone does not win clean). */
export const FIGHT_HP = 3;
export const FOE_HP = 5;
/**
 * Pulled out of their seat, the driver is caught off guard (owner, 2026-12-12: "cướp éo được … bị thằng chủ xe đấm
 * sml"): fewer punches to take, a slower first swing, slower after.
 */
export const JACK_FOE_HP = 3;
export const JACK_FIRST = 1.6;
export const JACK_EVERY = 1.7;
/** The driver's hearts at the start of this fight. */
export const foeHpOf = (jack: boolean): number => (jack ? JACK_FOE_HP : FOE_HP);
/** The driver throws a punch from this near (tiles), lands it if the learner is still this near at the hit. */
export const FOE_REACH = 0.5;
export const FOE_LAND = 0.8;
/** The learner's punch reaches this far: past a knock-back (FOE_REACH + SHOVE_ME), so a punch thrown right after taking one lands (owner, 2026-12-12: "tao có đấm lại đc đâu"). */
export const MY_REACH = 1.2;
/** The driver's punches: wind up, land, recover; one about every FOE_EVERY seconds. */
export const SWING_AT = 0.3;
export const SWING_LEN = 0.62;
export const FOE_EVERY = 1.2;
/** The learner can punch again after this long. */
export const MY_COOL = 0.6;
/** Knocked back by a landed punch (tiles): the learner, the driver. */
export const SHOVE_ME = 0.6;
export const SHOVE_FOE = 0.45;
/** The driver on foot (tiles/s). */
export const FOE_SPEED = 2.7;
/** The learner went this far from the car: the driver gives up (not in a carjack: they are by their car). */
export const GIVE_UP = 4.5;

/** A beaten driver whose car was taken walks this far off (tiles), out of the road, and is gone. */
export const FLEE = 5;

/** The driver's door, on the seat's side of the car. */
export function doorOf(car: Pt, heading: number): Pt {
  return { x: car.x + Math.sin(heading) * 0.95, y: car.y - Math.cos(heading) * 0.95 };
}

/** Where a beaten driver walks off to: away from the car on the door's side. */
export function fleeTo(car: Pt, heading: number): Pt {
  return { x: car.x + Math.sin(heading) * FLEE, y: car.y - Math.cos(heading) * FLEE };
}

export function startFight(carId: number, car: Pt, heading: number, jack: boolean): Fight {
  const door = doorOf(car, heading);
  return {
    carId,
    car: { x: car.x, y: car.y },
    carHeading: heading,
    jack,
    x: door.x,
    y: door.y,
    heading,
    phase: 'walk',
    meHp: FIGHT_HP,
    foeHp: foeHpOf(jack),
    swing: -1,
    foeCool: jack ? JACK_FIRST : 0.6,
    meCool: 0,
    end: null,
  };
}

/** What happened this frame, for the sounds, the shake and the lines. */
export type FightEvent = 'swing' | 'meHit' | 'foeHit' | 'whiff' | 'miss' | 'won' | 'lost' | 'left';

export interface FightStep {
  fight: Fight;
  events: FightEvent[];
  /** Where the learner was knocked to (null: not knocked, or nowhere to go). */
  shove: Pt | null;
}

function toward(f: Fight, to: Pt, dt: number): boolean {
  const d = Math.hypot(to.x - f.x, to.y - f.y);
  if (d < 0.04) {
    f.x = to.x;
    f.y = to.y;
    return true;
  }
  const go = Math.min(d, FOE_SPEED * dt);
  f.heading = Math.atan2(to.y - f.y, to.x - f.x);
  f.x += ((to.x - f.x) / d) * go;
  f.y += ((to.y - f.y) / d) * go;
  return d - go < 0.04;
}

/**
 * One frame. `punch`: the learner threw one this frame. `fits` says whether a body may stand at a point (the
 * knock-backs use it).
 */
export function fightStep(f0: Fight, dt: number, me: Pt, punch: boolean, fits: (x: number, y: number) => boolean): FightStep {
  const f: Fight = { ...f0, car: { ...f0.car }, end: null };
  const events: FightEvent[] = [];
  let shove: Pt | null = null;
  f.meCool = Math.max(0, f.meCool - dt);
  const dist = () => Math.hypot(me.x - f.x, me.y - f.y);

  if (f.phase === 'walk' || f.phase === 'brawl') {
    // walked off (not from a car they were pulled out of): they give up
    if (!f.jack && Math.hypot(me.x - f.car.x, me.y - f.car.y) > GIVE_UP) {
      f.phase = 'back';
      f.end = 'left';
      events.push('left');
    }
  }

  if (f.phase === 'walk') {
    if (dist() <= FOE_REACH) f.phase = 'brawl';
    else toward(f, me, dt);
  }

  if (f.phase === 'brawl') {
    // the learner's punch first: it can stop a swing that has not landed yet
    if (punch && f.meCool <= 0) {
      f.meCool = MY_COOL;
      if (dist() <= MY_REACH) {
        f.foeHp -= 1;
        events.push('foeHit');
        const d = dist() || 1;
        const back = { x: f.x + ((f.x - me.x) / d) * SHOVE_FOE, y: f.y + ((f.y - me.y) / d) * SHOVE_FOE };
        if (fits(back.x, back.y)) {
          f.x = back.x;
          f.y = back.y;
        }
        // (no stun: the driver keeps swinging; a fight is never won by tapping fast alone)
      } else events.push('miss');
    }
    if (f.foeHp <= 0) {
      f.phase = 'back';
      f.swing = -1;
      f.end = 'won';
      events.push('won');
    } else {
      f.heading = Math.atan2(me.y - f.y, me.x - f.x);
      if (f.swing >= 0) {
        const was = f.swing;
        f.swing += dt;
        if (was < SWING_AT && f.swing >= SWING_AT) {
          if (dist() <= FOE_LAND) {
            f.meHp -= 1;
            events.push('meHit');
            const d = dist() || 1;
            const at = { x: me.x + ((me.x - f.x) / d) * SHOVE_ME, y: me.y + ((me.y - f.y) / d) * SHOVE_ME };
            if (fits(at.x, at.y)) shove = at;
          } else events.push('whiff');
        }
        if (f.swing >= SWING_LEN) {
          f.swing = -1;
          f.foeCool = (f.jack ? JACK_EVERY : FOE_EVERY) - SWING_LEN;
        }
      } else {
        f.foeCool -= dt;
        if (dist() > FOE_REACH) toward(f, me, dt);
        else if (f.foeCool <= 0) {
          f.swing = 0;
          events.push('swing');
        }
      }
      if (f.meHp <= 0) {
        f.phase = 'back';
        f.swing = -1;
        f.end = 'lost';
        events.push('lost');
      }
    }
  }

  if (f.phase === 'back') {
    // beaten in a carjack: off, away from the car (it is the learner's now); else back in at the door
    const to = f.jack && f.foeHp <= 0 ? fleeTo(f.car, f.carHeading) : doorOf(f.car, f.carHeading);
    if (toward(f, to, dt)) f.phase = 'done';
  }
  return { fight: f, events, shove };
}
