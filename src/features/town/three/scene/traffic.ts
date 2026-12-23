// Westbay's traffic drawn (docs/town.md §28): the cars of core/town/traffic.ts as three instanced meshes (one a
// colour), a real townsperson (chars/person.ts, a passer-by look) seated at each wheel with ride='car' (hands on the
// wheel, legs out — same pose as the player), anime mode wearing their avatar through dressWhenNear (the code body at
// the wheel whenever the avatar is not on, ./driverSeats.ts one driver a car: never an empty seat), the traffic lights of core/town/streets.ts, and the patrol car of
// core/town/police.ts with its blue and red lamps. Drawing only: what moves where is decided elsewhere
// (features/town/streets/streetsWorld.ts).

import { Color, Euler, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Quaternion, SphereGeometry, Vector3, type BufferGeometry, type Object3D } from 'three';
import { carAngle, isSportsCar, SPORTS_COLOURS, SPORTS_V, type TrafficCar } from '../../../../core/town/traffic';
import { lightAt, type Light, type RoadNet } from '../../../../core/town/streets';
import { getTownUi } from '../../townUi';
import { createCharacter, passerLook, type Character3DPlus } from '../characters';
import { dressWhenNear, parkAvatar, standInWhileBare, undressNow } from '../chars/vrmPeople';
import { poseEvery } from '../detail';
import { assignDrivers } from './driverSeats';
import { Merge, shapes } from './merge';
import type { StageExtraCtx } from './stageExtra';
import { ambulanceVehicleGeometry, policeVehicleGeometry, rideScaleOf, seatPlace, vehicleGeometry } from './vehicles3d';

const MAX_CARS = 24;

/** A driver out on foot (streets/fight.ts): where, facing, walking or swinging; `noCar`: the car is the learner's now. */
export interface WalkerNow {
  carId: number;
  x: number;
  y: number;
  heading: number;
  punch: boolean;
  walking: boolean;
  noCar?: boolean;
  /** Taking a punch now. */
  hit?: boolean;
}
/** Where a post stands from its box's corner (tiles, out onto the pavement), its height and its head's. */
const POST_OUT = 0.22;
const POST_H = 1.6;
/**
 * How far a traffic driver counts, against a walker (dressWhenNear d2 × this²). Below 1: a car comes into view fast,
 * so its driver is dressed further out than a walker, before the car is seen; the drivers have a budget of their own
 * (chars/vrmPeople.ts setAvatarBudget), the nearest keep it. (The 1.7 of before left every car past about ten tiles
 * with the old body at the wheel: docs/town.md §39.)
 */
const DRIVER_FAR = 0.6;

/** The colour of a bulb lit, and dim. */
const LIT: Readonly<Record<Light, string>> = { red: '#ff3b30', amber: '#ffb31a', green: '#2fe07a' };
const DIM = '#2c2f36';
const BULBS: readonly Light[] = ['red', 'amber', 'green'];

interface Head {
  x: number;
  y: number;
  /** Which way it looks (map radians) and which traffic it is for. */
  face: number;
  axis: 'ew' | 'ns';
  junction: number;
}

export class TrafficLayer {
  private readonly group = new Group();
  private readonly cars: InstancedMesh[] = [];
  /** One townsperson a traffic car (passer-by looks), seated at the wheel. */
  private readonly drivers: Character3DPlus[] = [];
  /** Which driver of the pool is in which car (by the car's id), kept from frame to frame. */
  private seats = new Map<number, number>();
  private readonly posts: Mesh | null;
  private readonly bulbs: InstancedMesh | null;
  /** Warm headlights at night (AFK street life): two tiny bulbs a car, only when night is up. */
  private readonly headlights: InstancedMesh;
  private readonly heads: Head[] = [];
  private readonly patrol: Group;
  private readonly patrolDriver: Character3DPlus;
  private readonly lamps: [Mesh, Mesh];
  private readonly ambulance: Group;
  private readonly ambulanceDriver: Character3DPlus;
  private readonly ambLamps: [Mesh, Mesh];
  /** Drivers whose punch has been started this rage: once, as the punch begins (a one-shot started again every frame never got past its first few frames). */
  private readonly punching = new WeakSet<Character3DPlus>();
  /** Drivers taking a punch: the flinch started once, like the punch. */
  private readonly hitting = new WeakSet<Character3DPlus>();
  /** How each driver was last posed: the time and the frames since, which way, in which light, in which body. */
  private readonly posed = new WeakMap<Character3DPlus, { lag: number; frames: number; heading: number; night: number; body: Character3DPlus['update'] }>();
  private lastPhase = '';
  private t = 0;
  private readonly m = new Matrix4();
  private readonly q = new Quaternion();
  private readonly e = new Euler();
  private readonly v = new Vector3();
  private readonly s = new Vector3();
  private readonly geos: BufferGeometry[] = [];

  private readonly ctx: StageExtraCtx;
  private readonly net: RoadNet;
  /** How much bigger than their models vehicles are drawn (vehicles3d rideScaleOf). */
  private readonly scale: number;

  constructor(ctx: StageExtraCtx, net: RoadNet, scale = rideScaleOf()) {
    this.ctx = ctx;
    this.net = net;
    this.scale = scale;
    // one pool per silhouette so traffic is not three twin boxes (owner 2026-12-11)
    // (then one pool per supercar colour: core/town/traffic.ts SPORTS_V)
    for (let v = 0; v < SPORTS_V + SPORTS_COLOURS; v++) {
      const geo = v < SPORTS_V ? vehicleGeometry('car', v) : vehicleGeometry('sportscar', v - SPORTS_V);
      if (!geo) continue;
      this.geos.push(geo);
      const mesh = new InstancedMesh(geo, ctx.mats.stdMany, MAX_CARS);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.count = 0;
      mesh.frustumCulled = false;
      this.cars.push(mesh);
      this.group.add(mesh);
    }
    // the lights: four posts round each crossing's box, each head looking at the traffic it stops
    const m = new Merge();
    net.junctions.forEach((j, i) => {
      if (!j.lights) return;
      const corners: [number, number, number, 'ew' | 'ns'][] = [
        // north-west: for the eastbound (looks west); south-east: the westbound (looks east)
        [j.x - POST_OUT, j.y - POST_OUT, Math.PI, 'ew'],
        [j.x + 2 + POST_OUT, j.y + 2 + POST_OUT, 0, 'ew'],
        // north-east: for the southbound (looks north); south-west: the northbound (looks south)
        [j.x + 2 + POST_OUT, j.y - POST_OUT, -Math.PI / 2, 'ns'],
        [j.x - POST_OUT, j.y + 2 + POST_OUT, Math.PI / 2, 'ns'],
      ];
      for (const [x, y, face, axis] of corners) {
        const g = ctx.lift(x, y);
        m.add(shapes.cyl(0.035, 0.045, POST_H, 8), '#3a3d45', { x, y: g + POST_H / 2, z: y });
        const hx = x + Math.cos(face) * 0.07;
        const hy = y + Math.sin(face) * 0.07;
        m.add(shapes.box(0.12, 0.36, 0.12, 0.03, 1), '#24262d', { x: hx, y: g + POST_H + 0.1, z: hy, ry: -face });
        this.heads.push({ x: hx, y: hy, face, axis, junction: i });
      }
    });
    const geo = m.build();
    this.posts = geo ? new Mesh(geo, ctx.mats.std) : null;
    if (this.posts) {
      this.posts.castShadow = true;
      this.group.add(this.posts);
    }
    if (this.heads.length > 0) {
      const sphere = new SphereGeometry(0.045, 10, 8);
      this.geos.push(sphere);
      this.bulbs = new InstancedMesh(sphere, new MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), this.heads.length * 3);
      this.heads.forEach((h, k) => {
        const g = ctx.lift(h.x, h.y);
        BULBS.forEach((_, b) => {
          const out = 0.065;
          this.v.set(h.x + Math.cos(h.face) * out, g + POST_H + 0.21 - b * 0.11, h.y + Math.sin(h.face) * out);
          this.m.makeTranslation(this.v.x, this.v.y, this.v.z);
          this.bulbs!.setMatrixAt(k * 3 + b, this.m);
          this.bulbs!.setColorAt(k * 3 + b, new Color(DIM));
        });
      });
      this.group.add(this.bulbs);
    } else this.bulbs = null;
    const headGeo = new SphereGeometry(0.05, 6, 4);
    this.geos.push(headGeo);
    this.headlights = new InstancedMesh(headGeo, new MeshBasicMaterial({ color: '#ffe6b0', toneMapped: false }), MAX_CARS * 2);
    this.headlights.count = 0;
    this.headlights.frustumCulled = false;
    this.group.add(this.headlights);
    // a pool of townspeople for the traffic (grown when more cars drive than it has: addDriver)
    for (let i = 0; i < MAX_CARS; i++) this.addDriver();
    // the patrol car: white + navy stripe + roof lightbar (policeVehicleGeometry), officer in the seat
    this.patrol = new Group();
    const pgeo = policeVehicleGeometry();
    if (pgeo) {
      this.geos.push(pgeo);
      const body = new Mesh(pgeo, ctx.mats.std);
      body.castShadow = true;
      this.patrol.add(body);
    }
    const lampGeo = shapes.box(0.1, 0.07, 0.2, 0.02, 1);
    const blue = new Mesh(lampGeo, new MeshBasicMaterial({ color: '#2f6dff', toneMapped: false }));
    const red = new Mesh(lampGeo, new MeshBasicMaterial({ color: '#ff3040', toneMapped: false }));
    // on the roof bar (vehicles3d policeVehicleGeometry bar at y≈0.85)
    blue.position.set(-0.05, 0.93, -0.11);
    red.position.set(-0.05, 0.93, 0.11);
    this.lamps = [blue, red];
    this.patrol.add(blue, red);
    this.patrol.scale.setScalar(scale);
    this.patrol.visible = false;
    this.group.add(this.patrol);
    this.patrolDriver = createCharacter('traffic-patrol', passerLook(42)) as Character3DPlus;
    this.patrolDriver.ride = 'car';
    this.patrolDriver.setAction('sit');
    this.patrolDriver.update(1, 0);
    this.patrolDriver.root.visible = false;
    standInWhileBare(this.patrolDriver);
    ctx.scene.add(this.patrolDriver.root);
    // the hospital ambulance: parked at the bay, or out after a tumble
    this.ambulance = new Group();
    const ageo = ambulanceVehicleGeometry();
    if (ageo) {
      this.geos.push(ageo);
      const body = new Mesh(ageo, ctx.mats.std);
      body.castShadow = true;
      this.ambulance.add(body);
    }
    const ambRed = new Mesh(lampGeo, new MeshBasicMaterial({ color: '#ff3040', toneMapped: false }));
    const ambWhite = new Mesh(lampGeo, new MeshBasicMaterial({ color: '#f4f7ff', toneMapped: false }));
    ambRed.position.set(-0.02, 0.96, -0.1);
    ambWhite.position.set(-0.02, 0.96, 0.1);
    this.ambLamps = [ambRed, ambWhite];
    this.ambulance.add(ambRed, ambWhite);
    this.ambulance.scale.setScalar(scale);
    this.ambulance.visible = false;
    this.group.add(this.ambulance);
    this.ambulanceDriver = createCharacter('traffic-ambulance', passerLook(43)) as Character3DPlus;
    this.ambulanceDriver.ride = 'car';
    this.ambulanceDriver.setAction('sit');
    this.ambulanceDriver.update(1, 0);
    this.ambulanceDriver.root.visible = false;
    standInWhileBare(this.ambulanceDriver);
    ctx.scene.add(this.ambulanceDriver.root);
    ctx.scene.add(this.group);
  }

  /** One more townsperson for the pool; the sit pose settled so the first frame is not standing. */
  private addDriver(): void {
    const i = this.drivers.length;
    const ch = createCharacter(`traffic-${i}`, passerLook(1000 + i * 17)) as Character3DPlus;
    ch.ride = 'car';
    ch.setAction('sit');
    ch.update(1, 0);
    ch.root.visible = false;
    // (the code body at the wheel whenever the avatar is not on: never an empty seat)
    standInWhileBare(ch);
    this.ctx.scene.add(ch.root);
    this.drivers.push(ch);
  }

  /** Seat a driver in a car at (x, y) facing `heading` (`v`: car style — pickup cab vs bed). */
  /** The instanced pool a traffic car is drawn in: its silhouette, or its supercar colour. */
  private poolOf(v: number): number {
    const k = isSportsCar(v) ? SPORTS_V + ((v - SPORTS_V) % SPORTS_COLOURS) : v % SPORTS_V;
    return Math.min(k, this.cars.length - 1);
  }

  private putDriver(ch: Character3DPlus, x: number, y: number, heading: number, dt: number, night: number, v = 0): void {
    const kind = isSportsCar(v) ? 'sportscar' : 'car';
    const seat = seatPlace(kind, heading, v);
    const px = x + seat.x;
    const py = y + seat.y;
    const g = this.ctx.lift(px, py);
    ch.root.visible = true;
    ch.root.position.set(px, g, py);
    ch.setHeading(heading, true);
    ch.setSeatHeight(seat.h);
    ch.ride = kind;
    ch.setAction('sit');
    const anime = getTownUi().people === 'anime';
    if (anime) {
      const p = this.ctx.sim.player;
      // (penalise distance so walkers keep the avatar budget; near cars still dress)
      dressWhenNear(ch, (px - p.x) * DRIVER_FAR, (py - p.y) * DRIVER_FAR);
    } else undressNow(ch);
    this.pose(ch, px, py, heading, dt, night);
  }

  /**
   * The driver's own pose: the ones near the middle of the view every frame, as the people on foot; the others less
   * often, the time kept (../detail.ts poseEvery). Every driver of the city was posed every frame, hair and all, the
   * ones streets away too: a tenth of Westbay's frame (docs/town.md §52). They sit still, so the seat (the root, set
   * each frame) is what is seen of it; a turn, a change of body or of light is posed at once.
   */
  private pose(ch: Character3DPlus, x: number, y: number, heading: number, dt: number, night: number): void {
    const view = this.ctx.posing?.();
    const every = view ? poseEvery(view, x, y) : 1;
    ch.springs = every === 1 && (view?.springs ?? true);
    const was = this.posed.get(ch);
    if (was?.night !== night || was.body !== ch.update) ch.setNight(night);
    if (was && was.body === ch.update && was.heading === heading && was.frames + 1 < every) {
      was.lag += dt;
      was.frames++;
      was.night = night;
      return;
    }
    ch.update(dt + (was?.lag ?? 0), 0);
    this.posed.set(ch, { lag: 0, frames: 0, heading, night, body: ch.update });
  }

  /** The driver out of the car: on foot, walking to the learner, then the punches. */
  private putWalker(ch: Character3DPlus, rage: WalkerNow, dt: number, night: number): void {
    const g = this.ctx.lift(rage.x, rage.y);
    ch.root.visible = true;
    ch.root.position.set(rage.x, g, rage.y);
    ch.setHeading(rage.heading, false);
    ch.setSeatHeight(0);
    ch.ride = null;
    ch.setAction(rage.walking ? 'walk' : 'idle');
    if (!rage.punch) this.punching.delete(ch);
    else if (!this.punching.has(ch)) {
      this.punching.add(ch);
      ch.setAction('punch');
    }
    if (!rage.hit) this.hitting.delete(ch);
    else if (!this.hitting.has(ch)) {
      this.hitting.add(ch);
      ch.setAction('hit');
    }
    ch.setNight(night);
    const anime = getTownUi().people === 'anime';
    if (anime) {
      const p = this.ctx.sim.player;
      dressWhenNear(ch, (rage.x - p.x) * DRIVER_FAR, (rage.y - p.y) * DRIVER_FAR);
    } else undressNow(ch);
    // (on foot: posed every frame, and in the car again from new)
    this.posed.delete(ch);
    ch.springs = undefined;
    ch.update(dt, rage.walking ? 2.3 : 0);
  }

  /** Hide a driver that is not in a car this frame (their avatar kept for the next drive, first to go if needed). */
  private parkDriver(ch: Character3DPlus): void {
    this.posed.delete(ch);
    ch.root.visible = false;
    ch.ride = null;
    parkAvatar(ch);
  }

  /**
   * Draw the cars where they are, each with a townsperson at the wheel. `rage`: the driver of that car is out on foot
   * (a street fight); `noCar`: and the car itself is the learner's now (taken), so it is not drawn here.
   */
  setCars(cars: readonly TrafficCar[], dt: number, night: number, rage: WalkerNow | null = null): void {
    const counts = this.cars.map(() => 0);
    // (the cars drawn this frame, each with its own driver: ./driverSeats.ts)
    const drawn = cars.filter((c) => counts[this.poolOf(c.v)]++ < MAX_CARS);
    counts.fill(0);
    this.seats = assignDrivers(
      drawn.map((c) => c.id),
      this.seats,
    );
    const seen = new Set<number>();
    let heads = 0;
    const lit = night > 0.25;
    for (const c of drawn) {
      const k = this.poolOf(c.v);
      const mesh = this.cars[k];
      const heading = carAngle(c.dir);
      if (rage && rage.carId === c.id && rage.noCar) {
        const di = this.seats.get(c.id)!;
        while (this.drivers.length <= di) this.addDriver();
        seen.add(di);
        this.putWalker(this.drivers[di], rage, dt, night);
        continue;
      }
      this.e.set(0, -heading, 0);
      this.q.setFromEuler(this.e);
      this.v.set(c.x, this.ctx.lift(c.x, c.y), c.y);
      this.s.setScalar(this.scale);
      this.m.compose(this.v, this.q, this.s);
      mesh.setMatrixAt(counts[k]++, this.m);
      if (lit) {
        const fx = Math.cos(heading);
        const fy = Math.sin(heading);
        const g = this.ctx.lift(c.x, c.y) + 0.38 * this.scale;
        for (const side of [-1, 1]) {
          const px = c.x + fx * 0.55 * this.scale + (-fy) * side * 0.22 * this.scale;
          const py = c.y + fy * 0.55 * this.scale + fx * side * 0.22 * this.scale;
          this.m.makeTranslation(px, g, py);
          this.headlights.setMatrixAt(heads++, this.m);
        }
      }
      const di = this.seats.get(c.id)!;
      while (this.drivers.length <= di) this.addDriver();
      seen.add(di);
      if (rage && rage.carId === c.id) this.putWalker(this.drivers[di], rage, dt, night);
      else this.putDriver(this.drivers[di], c.x, c.y, heading, dt, night, c.v);
    }
    this.cars.forEach((mesh, k) => {
      mesh.count = counts[k];
      mesh.instanceMatrix.needsUpdate = true;
    });
    this.headlights.count = heads;
    this.headlights.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.drivers.length; i++) if (!seen.has(i)) this.parkDriver(this.drivers[i]);
  }

  /** The patrol car (null: no search), its lamps taking turns, an officer in the seat; `guard`: Bayline's guard car, the same car with no lamps. */
  setPatrol(p: { x: number; y: number; heading: number; guard?: boolean } | null, dt: number, night: number): void {
    // (the ambulance's lamps go by this clock too: it runs with no police car out)
    this.t += dt;
    this.patrol.visible = !!p && !this.ctx.inRoom();
    if (!p) {
      this.parkDriver(this.patrolDriver);
      return;
    }
    this.patrol.position.set(p.x, this.ctx.lift(p.x, p.y), p.y);
    this.patrol.rotation.y = -p.heading;
    const on = Math.floor(this.t * 4) % 2 === 0;
    this.lamps[0].visible = !p.guard && on;
    this.lamps[1].visible = !p.guard && !on;
    this.putDriver(this.patrolDriver, p.x, p.y, p.heading, dt, night);
  }

  /** The ambulance. `flash`: lights on while it is coming or carrying. Null hides it. */
  setAmbulance(p: { x: number; y: number; heading: number; flash: boolean } | null, dt: number, night: number): void {
    this.ambulance.visible = !!p && !this.ctx.inRoom();
    if (!p) {
      this.parkDriver(this.ambulanceDriver);
      return;
    }
    this.ambulance.position.set(p.x, this.ctx.lift(p.x, p.y), p.y);
    this.ambulance.rotation.y = -p.heading;
    const on = p.flash && Math.floor(this.t * 5) % 2 === 0;
    this.ambLamps[0].visible = on;
    this.ambLamps[1].visible = p.flash && !on;
    this.putDriver(this.ambulanceDriver, p.x, p.y, p.heading, dt, night);
  }

  /** The lights as the clock has them (the bulbs are written only when a phase changes). */
  setLights(nowMs: number): void {
    if (!this.bulbs) return;
    const phases = this.net.junctions.map((j) => (j.lights ? lightAt(this.net, j, nowMs) : null));
    const key = phases.map((p) => (p ? p.ew[0] + p.ns[0] : '-')).join('');
    if (key === this.lastPhase) return;
    this.lastPhase = key;
    const c = new Color();
    this.heads.forEach((h, k) => {
      const p = phases[h.junction];
      const now = p ? (h.axis === 'ew' ? p.ew : p.ns) : 'red';
      BULBS.forEach((b, i) => this.bulbs!.setColorAt(k * 3 + i, c.set(b === now ? LIT[b] : DIM)));
    });
    if (this.bulbs.instanceColor) this.bulbs.instanceColor.needsUpdate = true;
  }

  setVisible(on: boolean): void {
    this.group.visible = on;
    if (!on) {
      for (const d of this.drivers) this.parkDriver(d);
      this.parkDriver(this.patrolDriver);
      this.parkDriver(this.ambulanceDriver);
    }
  }

  /** Everybody at a wheel, or out of their car. */
  bodies(each: (root: Object3D) => void): void {
    for (const d of this.drivers) each(d.root);
    each(this.patrolDriver.root);
    each(this.ambulanceDriver.root);
  }

  dispose(): void {
    this.group.removeFromParent();
    for (const g of this.geos) g.dispose();
    this.posts?.geometry.dispose();
    for (const c of this.cars) c.dispose();
    this.bulbs?.dispose();
    this.headlights.dispose();
    for (const d of this.drivers) d.dispose();
    this.patrolDriver.dispose();
    this.ambulanceDriver.dispose();
  }

  /** Draw calls this layer adds (for the report): the car meshes, each driver (~2), the posts, the bulbs, the patrol. */
  drawCalls(): number {
    const driving = this.drivers.filter((d) => d.root.visible).length + (this.patrolDriver.root.visible ? 1 : 0) + (this.ambulanceDriver.root.visible ? 1 : 0);
    return this.cars.filter((c) => c.count > 0).length + driving * 2 + (this.posts ? 1 : 0) + (this.bulbs ? 1 : 0) + (this.headlights.count > 0 ? 1 : 0) + (this.patrol.visible ? 2 : 0) + (this.ambulance.visible ? 2 : 0);
  }

  /** The posts' feet, for the sim (a walker goes round them). */
  postFeet(): { x: number; y: number }[] {
    const seen = new Set<string>();
    const out: { x: number; y: number }[] = [];
    for (const h of this.heads) {
      const x = h.x - Math.cos(h.face) * 0.07;
      const y = h.y - Math.sin(h.face) * 0.07;
      const k = `${x.toFixed(2)},${y.toFixed(2)}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ x, y });
    }
    return out;
  }
}
