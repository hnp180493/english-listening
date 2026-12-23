// Something another module drives in the 3D world each frame (engine3d.ts addExtra): Westbay's traffic, its lights and
// the patrol car (three/scene/traffic.ts). It gets what it needs to draw and to be in the way, and nothing else.
import type { Object3D, Scene } from 'three';
import type { VehicleKind } from '../../../../data/townWorld';
import type { TownSim } from '../../engine/sim';
import type { Posing } from '../detail';
import type { TownScene } from './world3d';

export interface StageExtraCtx {
  scene: Scene;
  /** The ground's height at a point of the map (tiles). */
  lift: (x: number, y: number) => number;
  mats: TownScene['mats'];
  /** The sim: the player, the residents, and `extraBodies` (what stops the player besides people). */
  sim: TownSim;
  /** The vehicle ridden and which of its colours, or null on foot. */
  rideLook: () => { kind: VehicleKind; v: number } | null;
  /** The vehicle ridden: its kind, its top speed (new) and its durability (core/town/carWear.ts); null on foot. */
  rideWear?: () => { kind: VehicleKind; top: number; durability: number } | null;
  /** The car ridden takes this much damage: it slows; at 0 the engine dies and the learner steps out. Null: not a car, or on foot. */
  scuffRide?: () => void;
  wearRide?: (damage: number) => { durability: number; wrecked: boolean } | null;
  /** Who is posed how often (../detail.ts poseEvery): the view's middle, how far people are drawn, the level's share. */
  posing?: () => Posing;
  /** The player is in a room (the world is not drawn). */
  inRoom: () => boolean;
  /** Hide the walker while they are inside the ambulance (the ride draws the van, not a body through its side). */
  hidePlayer?: (on: boolean) => void;
  /** The player throws a punch (a street fight: streets/fight.ts); nothing while riding. */
  playerPunch?: () => void;
  /** Somebody of the town (or 'player', on foot) throws a punch or takes one (the street fights). */
  personShot?: (id: string, act: 'punch' | 'hit') => void;
  /** Shake the view (a punch landed): 0..1, fading by itself. */
  jolt?: (k: number) => void;
  /** A short line over the learner (already translated). */
  say?: (text: string) => void;
  /** Put the learner in a car taken from the traffic (that look, there, facing that way). False: not now. */
  takeCar?: (kind: VehicleKind, v: number, at: { x: number; y: number }, heading: number) => boolean;
}

export interface StageExtra {
  /** Each frame, a room on screen too (`StageExtraCtx.inRoom`): seconds gone by, and how dark it is (0 day … 1 night). */
  update: (dt: number, night: number) => void;
  /** The people it draws (drivers): each one's root, so that those off the picture are left out of the frame. */
  bodies?: (each: (root: Object3D) => void) => void;
  dispose: () => void;
  /** E pressed with nothing of the town in reach: true if this took it (a car to take). */
  use?: () => boolean;
}
