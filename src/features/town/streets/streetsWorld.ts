// Westbay's streets at play (docs/town.md §28; docs/gta-plan.md M2): one controller driven by the 3D stage each frame
// (engine3d addExtra). It moves the traffic (core/town/traffic.ts), tells the sim what stands in the player's way
// (the cars, the patrol, the posts of the lights), notices an offence while the learner rides (a red light run, a car
// or a thing of the street hit; hard enough, now and then a tumble: ./tumble.ts), raises the heat (the jobs' heat: ../jobs/heatStore.ts), runs a search when the heat
// is high (core/town/police.ts) and says what the police know on the scanner (core/town/scanner.ts → ./streetsStore).
// Everything lives in memory: a reload forgets it (nothing stored, nothing synced; a fine is paid through town-progress).

import type { Object3D } from 'three';
import { CITY_PLACES, CITY_ROWS, CITY_WORLD } from '../../../data/cityWorld';
import { dispatchPlace } from '../../../data/city/dispatch/places';
import { placeVi } from '../../../data/city/dispatch/names';
import { FURNITURE_SIZE } from '../../../core/town/colliders';
import { makeRoutes } from '../../../core/town/dispatchRoads';
import { COOL_EVERY, heatAfterLost, heatAfterOffence, PATROL_AT, patrolStart, policeStep, sameLook, startSearch, UNITS, type Look, type Offence, type Search, type Seen } from '../../../core/town/police';
import { outfitColour, scanLines, vehicleColour, type ScanFacts, type ScanKind } from '../../../core/town/scanner';
import { compassOf, junctionAt, lightAt, ranRed, streetAt, westbayNet, type RoadNet } from '../../../core/town/streets';
import { blockersFor, CAR_BODY_GAP, carAngle, carCircles, heldByBody, isSportsCar, seedTraffic, SPORTS_V, stepTraffic, type TrafficCar } from '../../../core/town/traffic';
import { loadTownProgress } from '../../../core/town/store';
import { lookView } from '../../../core/town/wardrobe';
import type { Body, Resident } from '../engine/sim';
import { TrafficLayer } from '../three/scene/traffic';
import type { StageExtra, StageExtraCtx } from '../three/scene/stageExtra';
import { rideScaleOf } from '../three/scene/vehicles3d';
import { getHeat, setHeat } from '../jobs/heatStore';
import { coolStep, jobPatrolStep, patrolPath, startJobPatrol, type JobPatrolRun } from '../../../core/town/jobPatrol';
import type { Pt } from '../../../core/town/traffic';
import { linesDue, settleJobPatrol, takeJobPatrol, type JobScanLine } from './jobPolice';
import { streets } from './streetsStore';
import { trafficPace } from '../../../core/town/skyRules';
import { wetSoon } from '../../../core/town/skyNow';
import { releaseTrafficSource, setTrafficSource, type TrafficSnapshot } from '../../../core/town/radioTraffic';
import { crashSpeed, freshPace, headOn, hitting, paceReset, paceStep, touching, wallSlam, type Pace } from './pace';
import { hospitalCrash, onlyScolded } from '../../../core/town/accident';
import { damageFor, impactOf, isDurable, wearNotice } from '../../../core/town/carWear';
import { tr } from '../../../i18n';
import { bodyFits, PLAYER_RADIUS } from '../engine/sim';
import { reportBeating, reportCrash, tumbleNow } from './tumble';
import { ambulanceCircles, ambulanceStep, besideAmbulance, parkedAmbulance, type Ambulance } from './ambulance';
import { ambulanceArrived, ambulanceAsk, clearAmbulanceAsk } from './ambulanceRide';
import { BLOCK_OUT, blockShout, type BlockShout } from '../../../data/city/blockShouts';
import { horseShout } from '../../../data/city/horseShouts';
import { FOE_GIVES_CAR, FOE_GIVES_UP, FOE_HURT, FOE_LANDS, FOE_WINS, nth, STREET_BRAWL_TURNS, YOU_SAY } from '../../../data/city/brawlLines';
import { RAGE_AFTER } from './roadRage';
import { fightStep, startFight, type Fight } from './fight';
import { brawlStep, startBrawl, type Brawl } from './streetBrawl';
import { setFightView, setJackable, takeJack, takePunch } from './fightStore';
import { clearBlockShout, sayBlockShout } from './laneHold';

/** How near (tiles) the learner must be to hear a passer-by's fight: a few steps, not the street. */
export const BRAWL_HEAR = 5;
import { patrolWantsSiren, playSfx, setSirenSound } from '../sfx';
import { getTownUi } from '../townUi';

/** How many cars drive Westbay (AFK-feel night life; capped by TrafficLayer MAX_CARS). */
export const TRAFFIC_CARS = 24;
/** A walker's gap from a post of the lights (tiles, centre to centre). */
const POST_GAP = 0.3;
/** The same offence at the same thing is counted again only after this long (s). */
const AGAIN_AFTER = 8;

const placeNames = CITY_PLACES.filter((p) => dispatchPlace(p.id as string)).map((p) => ({ id: p.id as string, x: p.door.x + 0.5, y: p.door.y + 0.5 }));

/** Seconds from a carjack to the driver's call reaching the police. */
export const JACK_REPORT = 15;

/**
 * The bay the ambulance parks on: beside the hospital door, up against the building, out of the lane (owner,
 * 2026-12-12: parked on the door's tile it stood in the lane, cars drove through it and Dr Osei stood in its bonnet).
 */
function hospitalBay(): { x: number; y: number } {
  const door = CITY_PLACES.find((p) => (p.id as string) === 'osei')?.door;
  // (the hospital stands right on the street, no pavement: the bay is the grass across the road, facing its door)
  return door ? { x: door.x + 1, y: door.y + 2.55 } : { x: 80, y: 32.55 };
}

/** Where the learner stands when the ambulance lets them off: the door itself. */
function hospitalDoor(): { x: number; y: number } {
  const door = CITY_PLACES.find((p) => (p.id as string) === 'osei')?.door;
  return door ? { x: door.x + 0.5, y: door.y + 0.5 } : { x: 60.5, y: 24.5 };
}

/** The place with a spoken name nearest a point (within 12 tiles). */
function nearPlace(x: number, y: number): string | null {
  let best: string | null = null;
  let bd = 12;
  for (const p of placeNames) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bd) {
      bd = d;
      best = p.id;
    }
  }
  return best;
}

export class StreetsWorld implements StageExtra {
  readonly net: RoadNet = westbayNet();
  private cars: TrafficCar[];
  private readonly layer: TrafficLayer;
  private readonly route = makeRoutes(CITY_ROWS);
  private readonly posts: Body[];
  /** The learner's speed and the "hit at speed" window (./pace.ts): started afresh after every jump. */
  private pace: Pace = freshPace();
  /** The hospital ambulance: parked at the bay until a tumble calls it. */
  private amb: Ambulance;
  /** Seconds each car has been held by the learner in its lane. */
  private readonly held = new Map<number, number>();
  private readonly shouted = new Map<number, number>();
  /** The line this car said last, so the next shout is a different one. */
  private readonly lastLine = new Map<number, string>();
  /** A street fight going on (./fight.ts): a driver held too long, or one whose car the learner goes for. */
  private fight: Fight | null = null;
  private fightCool = 0;
  /** Seconds each resident has stood in a lane holding a car up (./clearTheLane). */
  private npcHeld = new Map<string, number>();
  /** A driver's fight with a passer-by, for the learner to watch (./streetBrawl.ts), and seconds to the next one by chance. */
  private brawl: Brawl | null = null;
  private brawlIn = 45;
  /** Which lines the next street fight says (./brawlLine). */
  private brawlN = 0;
  /** Seconds left of the fighting driver taking the learner's punch. */
  private foeHurt = 0;
  /** A carjack the driver has yet to phone in: when, and how the learner was seen driving off. */
  private jackReport: { at: number; seen: Seen } | null = null;
  /** A car taken in a carjack won, out of the traffic, while its driver walks off (drawn without its car). */
  private taken: TrafficCar | null = null;
  /** Taken cars' places in the traffic, each given back once the learner is far from it (a fresh car, the same look). */
  private giveBack: TrafficCar[] = [];
  /** The learner landed a punch in this fight (the police hear of it). */
  private landed = false;
  /** When the last fight line was said, and which comes next. */
  private lineAt = -9;
  private lineN = 0;
  /** The horse's scoldings (./scoldRider): when the last was said, which one, and the count. */
  private scoldAt = -9;
  private scoldLast: string | null = null;
  private scoldN = 0;
  private hurtKey = 0;
  private landKey = 0;
  /** A job's patrol is driving this frame (offences wait). */
  private jobNow = false;
  private t = 0;
  private cool = 0;
  private look: Look = { on: 'foot', colour: null, outfit: null };
  private lookIn = 0;
  private readonly marks = new Map<string, number>();
  private seed = 1;
  private turn = 0;
  /** A panel is over the stage (a talk, the stop): the police wait, the traffic does not. */
  frozen = false;
  /** A job drives the learner (its ride step): what the vehicle runs into is not their offence, and the police wait. A crash still hurts. */
  driven = false;
  /** The police car out at the last frame (a search's or a job's), for Bay FM's traffic. */
  private patrolSeen: Pt | null = null;
  private readonly source = (): TrafficSnapshot => this.trafficNow();

  private readonly ctx: StageExtraCtx;

  constructor(ctx: StageExtraCtx) {
    this.ctx = ctx;
    this.cars = seedTraffic(this.net, TRAFFIC_CARS, Math.floor(Date.now() / 1000));
    this.layer = new TrafficLayer(ctx, this.net, rideScaleOf());
    this.posts = this.layer.postFeet().map((p) => ({ ...p, gap: POST_GAP }));
    this.amb = parkedAmbulance(hospitalBay());
    streets.attach(this);
    setTrafficSource(this.source);
  }

  /** Westbay's roads as Bay FM reads them now (core/town/radioTraffic.ts): the cars, the patrol's street, the wet. */
  trafficNow(): TrafficSnapshot {
    const p = this.patrolSeen;
    return {
      streets: this.net.streets.filter((s) => s.cars).map((s) => ({ id: s.id, name: s.name })),
      cars: this.cars.map((c) => ({ street: c.street, dir: c.dir, speed: c.speed })),
      ...(p ? { patrol: streetAt(this.net, p.x, p.y)?.name ?? null } : {}),
      wet: wetSoon(Date.now()),
    };
  }

  private rnd = (): number => (this.seed = (this.seed * 48271) % 2147483647) / 2147483647;

  /** How the learner looks now (the vehicle ridden and its colour, the top worn: read every second). */
  private lookNow(): Look {
    if (this.lookIn <= 0) {
      this.lookIn = 1;
      const ride = this.ctx.rideLook();
      let outfit: string | null = null;
      try {
        outfit = outfitColour(lookView(loadTownProgress()).outfit?.id);
      } catch {
        outfit = null;
      }
      this.look = ride ? { on: ride.kind, colour: vehicleColour(ride.kind, ride.v), outfit } : { on: 'foot', colour: null, outfit };
    }
    return this.look;
  }

  /** The learner as the police would put it. */
  seen(): Seen {
    const p = this.ctx.sim.player;
    const { prev, speed } = this.pace;
    const heading = prev && speed > 0.3 ? compassOf(p.x - prev.x, p.y - prev.y) : null;
    const road = streetAt(this.net, p.x, p.y, heading);
    return { x: p.x, y: p.y, look: this.lookNow(), road: road ? road.name : null, heading, near: nearPlace(p.x, p.y) };
  }

  facts(s: Seen, offence: Offence, thing: string | null, unit: number): ScanFacts {
    const near = s.near ? (dispatchPlace(s.near)?.en ?? null) : null;
    return { unit, look: s.look, road: s.road, heading: s.heading, near, nearVi: s.near ? placeVi(s.near) : null, offence, thing };
  }

  private say(kind: ScanKind, f: ScanFacts): void {
    streets.bulletin(scanLines(kind, f, this.turn++));
  }

  /** An offence: the heat goes up, and over the line a patrol sets out (or the search starts again from here). */
  offence(o: Offence, thing: string | null = null, at: Seen | null = null): void {
    const heat = heatAfterOffence(getHeat(), o);
    setHeat(heat);
    streets.noteOffence(o);
    // (`at`: where they were seen, when the report comes in later than the offence: a carjack)
    const me = at ?? this.seen();
    const search = streets.search();
    if (search) {
      const s: Search = { ...search, look: me.look, offence: o, thing, last: me, unseen: 0 };
      streets.setSearch(s);
      this.say('start', this.facts(me, o, thing, s.unit));
      return;
    }
    if (heat < PATROL_AT) return;
    const from = patrolStart(
      me,
      this.net.junctions.filter((j) => j.lights).map((j) => ({ x: j.x + 1, y: j.y + 1 })),
      Math.floor(this.rnd() * 100),
    );
    const unit = UNITS[Math.floor(this.rnd() * UNITS.length) % UNITS.length];
    streets.setSearch(startSearch(me, o, thing, from, unit));
    this.say('start', this.facts(me, o, thing, unit));
  }

  /** Somewhere to cool down (a hideout): the search is called off and the heat is gone. */
  coolDown(): void {
    this.jackReport = null;
    const s = streets.search();
    if (s) this.say('lost', this.facts(s.last, s.offence, s.thing, s.unit));
    streets.setSearch(null);
    setHeat(0);
  }

  /**
   * The learner hit something riding at `speed` (tiles/s): the vehicle's side first (core/town/carWear.ts: a scrape is a
   * bump, a hit costs a car durability, at 0 the engine dies), then whether the rider could be hurt (hospitalCrash: a
   * scooter or motorbike in a hard crash; a car only head-on at nearly its top speed; a horse never: scoldRider).
   */
  private crash(speed: number, head: boolean): void {
    const sound = getTownUi().sound;
    const w = this.ctx.rideWear?.() ?? null;
    if (!w) {
      reportCrash(true, speed);
      return;
    }
    const scrape = impactOf(speed) === 'scrape';
    playSfx(scrape || !isDurable(w.kind) ? 'bump' : 'crunch', sound);
    this.ctx.jolt?.(scrape ? 0.15 : Math.min(1, 0.4 + speed / 20));
    if (scrape && isDurable(w.kind)) this.ctx.scuffRide?.();
    if (isDurable(w.kind) && !scrape) {
      const r = this.ctx.wearRide?.(damageFor(speed, head));
      const note = r ? wearNotice(w.durability, r.durability) : null;
      if (note) this.ctx.say?.(tr(note));
    }
    reportCrash(true, speed, Math.random(), hospitalCrash({ riding: true, kind: w.kind, speed, top: w.top, headOn: head }));
  }

  /**
   * A horse ridden into something: nobody is hurt and the police hear nothing, somebody shouts (owner, 2026-12-23:
   * "cưỡi ngựa ở thành phố thì không bị chấn thương chỉ bị chửi"). `car`: the one hit, its driver shouts; null: a thing of
   * the street or a wall, a passer-by does. Not over a street fight's lines, nor over the last scolding, nor while a job
   * rides (`driven`: the learner does not steer).
   */
  private scoldRider(car: TrafficCar | null): void {
    if (this.driven || this.fight || this.t - this.scoldAt < 2.4) return;
    this.scoldAt = this.t;
    const n = this.scoldN++;
    const l = horseShout(!!car, n + Math.floor(this.rnd() * 2), this.scoldLast);
    this.scoldLast = l.id;
    clearBlockShout();
    sayBlockShout(l, car ? { voice: `scene-driver-${car.id}`, gender: car.id % 2 ? 'female' : 'male' } : { voice: `scene-npc-passer-${n % 4}`, gender: n % 2 ? 'female' : 'male' });
    if (car) {
      // that was this car's first shout: still in its way, the next is the harder one (shoutIfBlocked)
      this.held.set(car.id, Math.max(this.held.get(car.id) ?? 0, 0.7));
      this.shouted.set(car.id, Math.max(this.shouted.get(car.id) ?? 0, 1));
    }
  }

  private once(key: string): boolean {
    const last = this.marks.get(key);
    if (last !== undefined && this.t - last < AGAIN_AFTER) return false;
    this.marks.set(key, this.t);
    return true;
  }

  /** A job's patrol (./jobPolice.ts): it drives even while the learner is in a room, where it never sees them. */
  private jobRun: { run: JobPatrolRun; lines: readonly JobScanLine[]; said: number; guard: boolean } | null = null;

  private stepJobPatrol(dt: number): Pt | null {
    if (!this.jobRun) {
      const take = takeJobPatrol();
      if (!take) return null;
      const path = patrolPath(this.net, take.spec);
      if (!path) {
        settleJobPatrol(false);
        return null;
      }
      this.jobRun = { run: startJobPatrol(path, take.spec.seconds), lines: take.spec.lines ?? [], said: 0, guard: take.spec.by === 'bayline' };
      streets.setJobPatrol(true);
    }
    const p = this.ctx.sim.player;
    const step = jobPatrolStep(this.jobRun.run, dt, { x: p.x, y: p.y, indoors: this.ctx.inRoom() });
    const due = linesDue(this.jobRun.lines, this.jobRun.said, step.run.t);
    if (due.due.length > 0) void streets.say(due.due, { force: true, open: true });
    this.jobRun = { ...this.jobRun, run: step.run, said: due.next };
    if (step.done) {
      const seen = step.run.seen;
      this.jobRun = null;
      streets.setJobPatrol(false);
      settleJobPatrol(seen);
      return null;
    }
    return step.at;
  }

  update(dt: number, night = 0): void {
    const jobAt = this.stepJobPatrol(dt);
    const jobHeading = this.jobRun ? this.jobRun.run.path.heading : 0;
    const jobGuard = !!this.jobRun?.guard;
    if (this.ctx.inRoom()) {
      this.layer.setVisible(false);
      // (a dip into a room or "Đến ngay": the next open-world frame must not treat the jump as a red-light run, nor as
      // a ride at speed: the window is shut too, QA 2026-11-29 NEW-M7)
      this.pace = paceReset(this.pace, this.ctx.sim.placed);
      // indoors: cut the siren (update returns before the chase wiring below)
      setSirenSound(false, getTownUi().sound);
      return;
    }
    this.layer.setVisible(true);
    this.t += dt;
    this.lookIn -= dt;
    if (this.jackReport && this.t >= this.jackReport.at) {
      const r = this.jackReport;
      this.jackReport = null;
      this.offence('jack', null, r.seen);
    }
    const now = Date.now();
    const p = this.ctx.sim.player;
    // a teleport / "Đến ngay" / leaving a room / a job placing the learner: skip offence checks this frame (prev → p
    // would cross half the map) and start the speed afresh, the "hit at speed" window shut (./pace.ts)
    this.pace = paceStep(this.pace, p, this.t, dt, this.ctx.sim.placed);
    const prev = this.pace.prev;
    const riding = !!this.ctx.rideLook();
    // while a job's patrol drives, the heat and the ordinary search wait (and its car is not drawn)
    const paused = !!jobAt;
    const search = paused ? null : streets.search();
    // the traffic: it stops for the player, the residents and the patrol
    const patrolNow = jobAt ?? (search ? search.patrol : null);
    this.patrolSeen = patrolNow ? { x: patrolNow.x, y: patrolNow.y } : null;
    // (the ambulance too, parked or not: cars stop behind it instead of driving through it)
    const ambBodies = ambulanceCircles(this.amb);
    // (a car whose driver is out fighting a passer-by stays put: a body just ahead of it)
    const brawlCar = this.brawl ? this.cars.find((c) => c.id === this.brawl?.carId) : null;
    const pin = brawlCar ? [{ x: brawlCar.x + Math.cos(carAngle(brawlCar.dir)) * 1.0, y: brawlCar.y + Math.sin(carAngle(brawlCar.dir)) * 1.0 }] : [];
    const bodies = [{ x: p.x, y: p.y }, ...[...this.ctx.sim.residents.values()].map((r) => ({ x: r.x, y: r.y })), ...(patrolNow ? [patrolNow] : []), ...ambBodies, ...pin];
    // (slower on wet roads: core/town/skyRules.ts trafficPace)
    this.cars = stepTraffic(this.cars, dt, { net: this.net, nowMs: now, bodies, rnd: this.rnd, pace: trafficPace(wetSoon(now)) });
    this.jobNow = paused;
    this.clearTheLane(dt);
    this.stepBrawl(dt, p);
    // (never while the learner still drives it: the same car twice)
    const back = this.giveBack.filter((c) => Math.hypot(c.x - p.x, c.y - p.y) > 18 && !this.drivesTaken(c));
    if (back.length > 0) {
      this.cars = [...this.cars, ...back];
      this.giveBack = this.giveBack.filter((c) => !back.includes(c));
    }
    if (this.fight) {
      const held = this.cars.find((c) => c.id === this.fight!.carId);
      if (held) {
        held.x = this.fight.car.x;
        held.y = this.fight.car.y;
        held.speed = 0;
      }
    }
    // what stands in the player's way: never anything they are already inside (a car turning across them, the patrol
    // pulling up), so nothing that moves can shut them in (core/town/traffic.ts blockersFor)
    const solid = blockersFor(p, this.cars, patrolNow, this.posts);
    // the ambulance is a body too, unless the learner is already inside it (the ride puts them there)
    if (this.amb.phase !== 'parked') {
      const circles = ambulanceCircles(this.amb).map((q) => ({ ...q, gap: CAR_BODY_GAP }));
      if (!circles.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < b.gap - 0.05)) solid.push(...circles);
    }
    this.ctx.sim.extraBodies = solid;
    this.shoutIfBlocked(p, dt);
    // offences, riding: a red light; a car or a thing of the street hit at speed
    if (riding && prev && !paused) {
      // (a horse: a scolding, never the heat nor the hospital)
      const horse = onlyScolded(this.ctx.rideLook()?.kind);
      // (its head and rump touch things too, not only the rider)
      const parts = this.ctx.sim.rideParts();
      const j = ranRed(this.net, prev, p, now);
      if (j && !this.driven && this.once(`red:${j.id}`)) this.offence('red');
      if (hitting(this.pace, this.t)) {
        for (const c of this.cars)
          if (carCircles(c).some((q) => touching(p, PLAYER_RADIUS, parts, q, CAR_BODY_GAP + 0.12)) && this.once(`car:${c.id}`)) {
            if (horse) this.scoldRider(c);
            else if (!this.driven) this.offence('car');
            // the car takes the damage, the rider rarely the hospital (./tumble.ts). The peak, because the hit brakes the ride.
            const hit = carCircles(c).reduce((a, q) => (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? q : a));
            this.crash(crashSpeed(this.pace, this.t), headOn(prev, p, hit));
            break;
          }
        ;(CITY_WORLD.furniture ?? []).forEach((f, i) => {
          const s = FURNITURE_SIZE[f.kind];
          const r = 'r' in s ? s.r : Math.max(s.x1 - s.x0, s.z1 - s.z0) / 2;
          if (touching(p, PLAYER_RADIUS, parts, f, r + 0.42) && this.once(`thing:${i}`)) {
            if (horse) this.scoldRider(null);
            else if (!this.driven) this.offence('thing', f.kind);
            this.crash(crashSpeed(this.pace, this.t), headOn(prev, p, f));
          }
        });
      }
      // a wall never "hits" (the sim brakes before it). A hard stop against one is still a crash.
      if (riding && prev && this.pace.peak >= 7) {
        const yaw = this.ctx.sim.player.yaw ?? 0;
        const world = this.ctx.sim.world;
        // (a horse's head is what meets the wall: looked for that much further on)
        const nose = Math.max(0, ...parts.map((q) => Math.hypot(q.x - p.x, q.y - p.y)));
        const nx = Math.cos(yaw) * nose;
        const ny = Math.sin(yaw) * nose;
        if (wallSlam(prev, p, yaw, this.pace.peak, dt, (x, y) => !bodyFits(x + nx, y + ny, PLAYER_RADIUS, world)) && this.once('wall')) {
          if (horse) this.scoldRider(null);
          this.crash(this.pace.peak, true);
        }
      }
    }
    this.pace = { ...this.pace, prev: { x: p.x, y: p.y } };
    // the search
    const carrying = this.amb.phase === 'carrying';
    const s = paused || carrying ? null : streets.search();
    if (s && !this.frozen && !this.driven) {
      const me = this.seen();
      const r = policeStep(s, dt, me, (a, b) => this.route(a, b));
      for (const e of r.events) {
        if (e === 'bulletin' && r.search) this.say('update', this.facts(r.search.last, r.search.offence, r.search.thing, r.search.unit));
        if (e === 'spotted') this.say('spotted', this.facts(me, s.offence, s.thing, s.unit));
        if (e === 'lost') {
          const looksElse = !sameLook(s.look, me.look) && Math.hypot(me.x - s.patrol.x, me.y - s.patrol.y) < 12;
          this.say(looksElse ? 'lostLook' : 'lost', this.facts({ ...s.last, look: s.look }, s.offence, s.thing, s.unit));
          setHeat(heatAfterLost(getHeat()));
          streets.gotAway();
        }
        if (e === 'caught') streets.caught(s, this.facts(me, s.offence, s.thing, s.unit));
      }
      streets.setSearch(r.search);
    }
    // without a search the heat cools (held still while a job's patrol drives)
    const cooled = coolStep(getHeat(), this.cool, dt, !!streets.search(), paused, COOL_EVERY);
    this.cool = cooled.cool;
    if (cooled.heat !== getHeat()) setHeat(cooled.heat);
    // draw (each car a townsperson at the wheel)
    const f = this.fight;
    const b = this.brawl;
    this.foeHurt = Math.max(0, this.foeHurt - dt);
    const walker = f
      ? { carId: f.carId, x: f.x, y: f.y, heading: f.heading, punch: f.swing >= 0, hit: this.foeHurt > 0, walking: f.phase === 'walk' || f.phase === 'back', noCar: this.taken?.id === f.carId }
      : b
        ? { carId: b.carId, x: b.x, y: b.y, heading: b.heading, punch: b.punch > 0, hit: b.hurt > 0, walking: b.phase === 'out' || b.phase === 'back' }
        : null;
    this.layer.setCars(this.taken ? [...this.cars, this.taken] : this.cars, dt, night, walker);
    const sNow = streets.search();
    // job guard cars stay silent; a real search gets the siren (owner 2026-12-12 "đéo có còi hú")
    this.stepAmbulance(dt);
    const ambOut = this.amb.phase === 'coming' || this.amb.phase === 'carrying';
    const police = patrolWantsSiren(!!sNow, !!jobAt);
    // a chase keeps the police yelp; the ambulance alone gets its own slower hi-lo
    setSirenSound(police || ambOut, getTownUi().sound, police ? 'police' : 'ambulance');
    this.layer.setPatrol(jobAt ? { ...jobAt, heading: jobHeading, guard: jobGuard } : sNow ? sNow.patrol : null, dt, night);
    this.layer.setAmbulance({ x: this.amb.x, y: this.amb.y, heading: this.amb.heading, flash: ambOut || this.amb.phase === 'waiting' }, dt, night);
    this.layer.setLights(now);
  }

  /** Called, waiting, or carrying the learner to the hospital door. Indoors it waits where it is. */
  private stepAmbulance(dt: number): void {
    if (this.ctx.inRoom()) return;
    const p = this.ctx.sim.player;
    const ask = ambulanceAsk();
    // the visit still owed is a walk (or the ride just ended): the ambulance stays at the bay unless it was called
    const crash = (!!tumbleNow() || ask === 'board') && ask !== 'arrived' ? { x: p.x, y: p.y } : null;
    const before = this.amb.phase;
    const step = ambulanceStep(this.amb, this.frozen ? 0 : dt, crash, hospitalBay(), ask === 'board', (a, b) => this.route(a, b));
    this.amb = step.amb;
    if (this.amb.phase === 'carrying') {
      this.ctx.sim.steer(null);
      this.ctx.sim.placePlayer({ x: this.amb.x, y: this.amb.y }, this.amb.heading);
      this.ctx.hidePlayer?.(true);
    } else this.ctx.hidePlayer?.(false);
    // pulled up on the learner: they step to the side, not into the flank
    if (before !== 'waiting' && this.amb.phase === 'waiting') {
      const beside = besideAmbulance(p, this.amb);
      if (beside) this.ctx.sim.placePlayer(beside, p.yaw ?? this.amb.heading);
    }
    if (step.arrived) {
      const door = hospitalDoor();
      this.ctx.hidePlayer?.(false);
      this.ctx.sim.placePlayer(door, Math.PI / 2);
      ambulanceArrived();
    } else if (before === 'carrying' && this.amb.phase !== 'carrying' && ask === 'board') {
      this.ctx.hidePlayer?.(false);
      ambulanceArrived();
    }
  }

  /**
   * Somebody of the town standing in a car's lane and holding it up steps off onto the kerb after a moment (owner,
   * 2026-12-12: "sao mấy thằng npc chặn đường người khác không bị đấm?": a resident stood in the lane and the cars
   * waited behind them for ever, while the learner gets shouted at and pulled out). Only one standing still, not one
   * crossing, talking to the learner, seated or inside.
   */
  private clearTheLane(dt: number): void {
    const live = new Set<string>();
    for (const r of this.ctx.sim.residents.values()) {
      if (r.hidden || r.engaged || r.seat || r.path.length > 0) continue;
      const body = { x: r.x, y: r.y };
      if (!this.cars.some((c) => heldByBody(c, this.cars, body, this.net))) continue;
      live.add(r.id);
      const t = (this.npcHeld.get(r.id) ?? 0) + dt;
      this.npcHeld.set(r.id, t);
      if (t < 1.2) continue;
      // the driver gets out to settle it, when the learner is near enough to see
      if (!this.brawl && !this.fight && Math.hypot(r.x - this.ctx.sim.player.x, r.y - this.ctx.sim.player.y) < 16) {
        const c = this.cars.find((c) => heldByBody(c, this.cars, body, this.net));
        if (c) {
          this.beginBrawl(c, r.id);
          this.npcHeld.delete(r.id);
          continue;
        }
      }
      this.stepAside(r);
      this.npcHeld.delete(r.id);
    }
    for (const id of [...this.npcHeld.keys()]) if (!live.has(id)) this.npcHeld.delete(id);
  }

  /** A resident off the car lane they stand in, to the nearer kerb (else the other one). */
  private stepAside(r: Resident): void {
    {
      const s = streetAt(this.net, r.x, r.y);
      if (!s) return;
      const tx = Math.floor(r.x);
      const ty = Math.floor(r.y);
      // the nearer kerb, else the other one
      const sides =
        s.axis === 'x'
          ? (ty === s.at ? [s.at - 1, s.at + 2] : [s.at + 2, s.at - 1]).map((y) => ({ x: tx, y }))
          : (tx === s.at ? [s.at - 1, s.at + 2] : [s.at + 2, s.at - 1]).map((x) => ({ x, y: ty }));
      const to = sides.find((q) => bodyFits(q.x + 0.5, q.y + 0.5, PLAYER_RADIUS, this.ctx.sim.world));
      if (!to) return;
      r.path = [to];
    }
  }

  /** The learner is driving this car taken from the traffic (its look). */
  private drivesTaken(c: TrafficCar): boolean {
    const r = this.ctx.rideLook();
    if (!r) return false;
    return isSportsCar(c.v) ? r.kind === 'sportscar' && r.v === c.v - SPORTS_V : r.kind === 'car' && r.v === c.v;
  }

  private beginBrawl(c: TrafficCar, rid: string): void {
    this.brawlN += 1 + Math.floor(this.rnd() * 3);
    this.brawl = startBrawl(c.id, rid, { x: c.x, y: c.y }, carAngle(c.dir));
    this.brawlLine(0);
  }

  /**
   * A line of the passer-by's fight, heard only by a learner close by (BRAWL_HEAR), never over the learner's own. At 12
   * tiles it was heard from across the block (owner, 2026-12-20: "đi đâu cũng nghe được người ta chửi nhau hết nó loạn
   * quá, … chỉ khi tới gần mới nghe thấy").
   */
  private brawlLine(i: number): void {
    const b = this.brawl;
    if (!b || this.fight) return;
    if (Math.hypot(b.x - this.ctx.sim.player.x, b.y - this.ctx.sim.player.y) > BRAWL_HEAR) return;
    // each fight its own lines: the turn's n-th, n going round by fight, set a little apart per turn
    const l = nth(STREET_BRAWL_TURNS[i], this.brawlN + i * 3);
    clearBlockShout();
    const h = [...b.rid].reduce((a, ch) => a + ch.charCodeAt(0), 0);
    sayBlockShout(l, l.who === 'them' ? { voice: `scene-npc-${b.rid}`, gender: h % 2 ? 'female' : 'male' } : { voice: `scene-driver-${b.carId}`, gender: b.carId % 2 ? 'female' : 'male' });
  }

  /** The fight between a driver and a passer-by; now and then, one by chance near the learner. */
  private stepBrawl(dt: number, p: Pt): void {
    if (!this.brawl) {
      this.brawlIn -= dt;
      if (this.brawlIn > 0 || this.fight || this.frozen || this.ctx.inRoom()) return;
      this.brawlIn = 60 + this.rnd() * 60;
      // somebody walking by a car stopped in the traffic, near the learner
      for (const c of this.cars) {
        if (c.speed > 0.2 || Math.hypot(c.x - p.x, c.y - p.y) > 12) continue;
        const r = [...this.ctx.sim.residents.values()].find((r) => !r.hidden && !r.engaged && !r.seat && Math.hypot(r.x - c.x, r.y - c.y) < 2.6);
        if (r) {
          this.beginBrawl(c, r.id);
          break;
        }
      }
      return;
    }
    const r = this.ctx.sim.residents.get(this.brawl.rid as never);
    const them = r && !r.hidden ? { x: r.x, y: r.y } : null;
    if (r && (this.brawl.phase === 'out' || this.brawl.phase === 'fight')) {
      // held there, turned to the driver
      r.path = [];
      const a = Math.atan2(this.brawl.y - r.y, this.brawl.x - r.x);
      r.want = (((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8);
    }
    const s = brawlStep(this.brawl, this.frozen ? 0 : dt, them);
    const b = s.brawl;
    this.brawl = b;
    // the punches carry a little further than the words
    const near = Math.hypot(b.x - p.x, b.y - p.y) < BRAWL_HEAR + 3;
    const sound = getTownUi().sound;
    for (const e of s.events) {
      if (e === 'squareUp') this.brawlLine(1);
      else if (e === 'driverPunch') {
        if (near) playSfx('punch', sound);
        this.ctx.personShot?.(b.rid, 'hit');
        if (b.swings === 1) this.brawlLine(2);
      } else if (e === 'theirPunch') {
        this.ctx.personShot?.(b.rid, 'punch');
        if (near) playSfx('punch', sound);
        if (b.swings === 2) this.brawlLine(3);
      } else if (e === 'over') {
        if (them) this.brawlLine(4);
        if (r) this.stepAside(r);
      } else if (e === 'done') this.brawl = null;
    }
  }

  /** A car stopped by the learner shouts once, then a harder line. Held long enough, the driver gets out to fight. */
  private shoutIfBlocked(p: Pt, dt: number): void {
    if (this.fightCool > 0) this.fightCool -= dt;
    if (takeJack()) this.use();
    if (this.fight) {
      setJackable(false);
      this.stepFight(p, dt);
      return;
    }
    setJackable(!!this.jackTarget(p));
    if (this.frozen || this.amb.phase === 'carrying' || tumbleNow()) {
      this.held.clear();
      return;
    }
    const live = new Set<number>();
    for (const c of this.cars) {
      // held by the ambulance as well: not the learner's doing, no shout and no fight
      if (!heldByBody(c, this.cars, p, this.net, ambulanceCircles(this.amb))) continue;
      live.add(c.id);
      const t = (this.held.get(c.id) ?? 0) + dt;
      this.held.set(c.id, t);
      const said = this.shouted.get(c.id) ?? 0;
      if (t >= 0.7 && said < 1) {
        const line = blockShout(c.id, this.lastLine.get(c.id) ?? null);
        this.lastLine.set(c.id, line.id);
        this.shouted.set(c.id, 1);
        sayBlockShout(line);
      } else if (t >= 3.6 && said < 2) {
        const line = blockShout(c.id + 3, this.lastLine.get(c.id) ?? null);
        this.lastLine.set(c.id, line.id);
        this.shouted.set(c.id, 2);
        clearBlockShout();
        sayBlockShout(line);
      }
      // (only at a learner on foot: one sitting in a car is shouted at, not pulled out)
      if (t >= RAGE_AFTER && this.fightCool <= 0 && !this.ctx.rideLook()) {
        this.startFight(c, false);
        this.line(BLOCK_OUT, true);
        return;
      }
    }
    for (const id of [...this.held.keys()]) if (!live.has(id)) {
      this.held.delete(id);
      this.shouted.delete(id);
    }
  }

  private startFight(c: TrafficCar, jack: boolean): void {
    this.fight = startFight(c.id, { x: c.x, y: c.y }, carAngle(c.dir), jack);
    this.landed = false;
    this.held.clear();
    this.shouted.clear();
  }

  /** A fight line (./laneHold.ts, said by ./LaneShout.tsx in the driver's own voice); not over the last one too soon. */
  private line(l: BlockShout, must = false): void {
    if (!must && this.t - this.lineAt < 2.4) return;
    this.lineAt = this.t;
    clearBlockShout();
    const c = this.fight?.carId ?? 0;
    sayBlockShout(l, l.who === 'you' ? null : { voice: `scene-driver-${c}`, gender: c % 2 ? 'female' : 'male' });
  }

  /** The driving car the learner could take (E, "Cướp xe"): on foot, beside its flank, nothing else going on. */
  private jackTarget(p: Pt): TrafficCar | null {
    if (this.fight || this.frozen || this.jobNow || this.ctx.rideLook() || this.ctx.inRoom() || tumbleNow() || this.amb.phase === 'carrying' || this.fightCool > 0) return null;
    let best: TrafficCar | null = null;
    let bd = CAR_BODY_GAP + 0.8;
    for (const c of this.cars) {
      const d = Math.min(...carCircles(c).map((q) => Math.hypot(q.x - p.x, q.y - p.y)));
      if (d < bd) {
        bd = d;
        best = c;
      }
    }
    return best;
  }

  /** E with nothing of the town in reach: go for the driving car beside the learner (the driver gets out to fight). */
  use(): boolean {
    // pulled out and the learner is in at once (owner, 2026-12-12: "thằng chủ xe xuống rồi thì phải có chỗ cho tao lên
    // xe chứ nó cứ dí đấm tao?"): the driver lands on the road, shouts and walks off; no fight for the seat
    const c = this.jackTarget(this.ctx.sim.player);
    if (!c) return false;
    this.startFight(c, true);
    const f = this.fight;
    if (!f) return false;
    f.foeHp = 0;
    f.phase = 'back';
    this.takeCar(f);
    if (!this.taken) {
      this.fight = null;
      return false;
    }
    this.line(FOE_GIVES_CAR, true);
    // the driver phones it in: the police hear of it JACK_REPORT seconds later, of where the car was taken (owner,
    // 2026-12-12: "cướp xe sao cảnh sát tới ngay vậy còn chưa nóng đít")
    this.jackReport = { at: this.t + JACK_REPORT, seen: { ...this.seen(), look: this.lookNow() } };
    setJackable(false);
    setFightView(null);
    return true;
  }

  /** One frame of the fight: the punches, the knocks, the lines, and how it ends. */
  private stepFight(p: Pt, dt: number): void {
    const f0 = this.fight;
    if (!f0) return;
    const onFoot = !this.ctx.rideLook();
    const punch = takePunch() && onFoot && f0.phase === 'brawl';
    if (punch) this.ctx.playerPunch?.();
    const step = fightStep(f0, this.frozen ? 0 : dt, p, punch, (x, y) => bodyFits(x, y, PLAYER_RADIUS, this.ctx.sim.world));
    const f = step.fight;
    this.fight = f;
    const sound = getTownUi().sound;
    for (const e of step.events) {
      if (e === 'meHit') {
        this.ctx.personShot?.('player', 'hit');
        this.hurtKey += 1;
        this.ctx.jolt?.(1);
        playSfx('hurt', sound);
        if (step.shove) this.ctx.sim.placePlayer(step.shove, Math.atan2(p.y - step.shove.y, p.x - step.shove.x));
        if (f.meHp > 0) this.line(nth(FOE_LANDS, this.lineN++));
      } else if (e === 'foeHit') {
        this.foeHurt = 0.6;
        this.landKey += 1;
        this.landed = true;
        this.ctx.jolt?.(0.4);
        playSfx('punch', sound);
        if (f.foeHp > 0) this.line(this.lineN % 2 ? nth(YOU_SAY, this.lineN++) : nth(FOE_HURT, this.lineN++));
      } else if (e === 'won') {
        this.line(f.jack ? FOE_GIVES_CAR : FOE_GIVES_UP, true);
        if (f.jack) {
          this.takeCar(f);
          if (this.taken) this.offence('jack');
        }
        else if (!this.jobNow) this.offence('fight');
      } else if (e === 'lost') {
        this.line(FOE_WINS, true);
        if (this.landed && !f.jack && !this.jobNow) this.offence('fight');
        // (on a horse by then: shouted at, not hurt)
        if (!onlyScolded(this.ctx.rideLook()?.kind)) reportBeating();
      }
    }
    if (f.phase === 'done') {
      this.fight = null;
      this.fightCool = 10;
      if (this.taken) this.giveBack.push({ ...this.taken, speed: 0 });
      this.taken = null;
      setFightView(null);
      return;
    }
    setFightView(f.phase === 'walk' || f.phase === 'brawl' ? { meHp: f.meHp, foeHp: f.foeHp, jack: f.jack, hurtKey: this.hurtKey, landKey: this.landKey } : null);
  }

  /** A carjack won: the car leaves the traffic and the learner is put in it (the engine's ride of the same look). */
  private takeCar(f: Fight): void {
    const c = this.cars.find((x) => x.id === f.carId);
    if (!c) return;
    const sports = isSportsCar(c.v);
    if (!this.ctx.takeCar?.(sports ? 'sportscar' : 'car', sports ? c.v - SPORTS_V : c.v, { x: c.x, y: c.y }, carAngle(c.dir))) return;
    this.cars = this.cars.filter((x) => x.id !== c.id);
    this.taken = c;
  }

  /** For the headless checks: the lights of a junction now. */
  lightOf(id: string) {
    const j = this.net.junctions.find((x) => x.id === id);
    return j ? lightAt(this.net, j, Date.now()) : null;
  }

  /** For the headless checks (window.__streets in dev). */
  debug() {
    const p = this.ctx.sim.player;
    return { cars: this.cars.map((c) => ({ x: +c.x.toFixed(2), y: +c.y.toFixed(2), dir: c.dir, speed: +c.speed.toFixed(2) })), player: { x: p.x, y: p.y }, inJunction: junctionAt(this.net, p.x, p.y)?.id ?? null, drawCalls: this.layer.drawCalls(), heat: getHeat(), search: streets.search(), bulletin: streets.lastBulletin(), stop: streets.stopNow(), ambulance: { x: +this.amb.x.toFixed(2), y: +this.amb.y.toFixed(2), phase: this.amb.phase }, fight: this.fight ? { phase: this.fight.phase, x: +this.fight.x.toFixed(2), y: +this.fight.y.toFixed(2), meHp: this.fight.meHp, foeHp: this.fight.foeHp, jack: this.fight.jack, carId: this.fight.carId } : null, taken: this.taken?.id ?? null };
  }

  bodies(each: (root: Object3D) => void): void {
    this.layer.bodies(each);
  }

  dispose(): void {
    setSirenSound(false, false);
    clearAmbulanceAsk();
    clearBlockShout();
    setFightView(null);
    setJackable(false);
    this.ctx.hidePlayer?.(false);
    // the page left during a job's patrol: it is over, and nobody was seen
    if (this.jobRun) {
      this.jobRun = null;
      streets.setJobPatrol(false);
      settleJobPatrol(false);
    }
    this.ctx.sim.extraBodies = [];
    this.layer.dispose();
    streets.detach(this);
    releaseTrafficSource(this.source);
  }
}
