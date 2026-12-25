// The living part of the town, without any drawing: where the player, the residents and the cat are, how they walk
// along a path, when a resident wanders, and "walk there, then call back". Plain TypeScript; time comes in as `dt`
// seconds and randomness as a function, so tests can run it step by step.
//
// How people move (docs/town.md §7 "Motion"): speeds are GROUND speeds (tiles per second, the same whichever way on
// the screen); a click walk follows the A* path pulled straight wherever the way is clear (smoothPath), so a walk
// across the plaza is one line, not a staircase; the walk cycle is driven by the distance covered (`phase`, one cycle
// per `stride` tiles), so the feet do not slide; a walk eases in and out; a person turns 45° at a time (`oct` →
// `want`), never in one frame, and a direction needs a clear lead, or a moment, before the body turns
// (hysteresis); the last stride is fitted so the step lands as the body stops (`land`); walks go round people and a
// resident waits for somebody in the way (`giveWay`). The player moves by rules of their own (docs/town.md §7 "Moving
// about"): steered directly (any direction, no tiles), a circle that slides along walls and round people (`moveCircle`,
// `wayAlong`, `TownSim.move`).

import type { MoodSign } from '../../../core/town/moodEffects';
import { BODY_RADIUS, distanceTo, inside as isInside, pushOut, walkWorld, type WalkState } from '../../../core/town/colliders';
import type { CropStage } from '../../../core/town/farm';
import { rideAhead, rideGo, rideTurn, RideView, type RideAim } from './rideMove';
import { canStep, findPath, lineFits, nearestWalkable, NEIGHBOURS, onDeck, onLand, sameTile, shoreStop, solidsNear, STEP_STRAIGHT, walkable, WATER, waterEdge } from '../../../core/town/map';
import { GROW_ALL, standStep } from '../../../core/town/grow';
import { TOWN_WORLD, type ActivitySpot, type Collider, type ActivitySpotId, type PlaceId, type Seat, type Tile, type TownWorld, type WorldPlace } from '../../../data/townWorld';
import { extraDecorSpots } from './extraDecor';
import { GARAGE_DECOR, GARAGE_HALF } from '../../../data/city/garageShop';
import { HIDEOUT_HALF, HIDEOUT_HOME, HIDEOUT_LET } from '../../../data/city/hideout';
import { HOME_BUILT, HOME_FOR_SALE, HOME_HALF } from '../../../data/townHomeSite';
import { STATUE_HALF, STATUE_TIERS, statueId } from '../../../data/motivationSites';
import { CAT_STRIDE, personStride } from './gait';
import { activitySeconds, dayPart, folkCount, kidsOut, lifeMinutes, pickActivity, type Activity } from './life';
import type { TownTheme } from './palette';

/**
 * What floats over a resident's tag: 'new' lines not understood yet, 'repeat' only repeats left, 'heart' all
 * understood on the first listen; 'story' an episode of "Chuyện ở thị trấn" to hear, 'relisten' one due again.
 */
/** The player ("Bạn") and one resident per place. */
export type CharacterId = 'player' | PlaceId;

/** What the player wears and who follows them (loot ids of data/townGame LOOT; an outfit may be a hex colour). */
export interface PlayerLook {
  hat?: string;
  outfit?: string;
  pet?: string;
}

/** 'delivery': the lodger whose order the learner carries stands out on the plaza until it is handed over (docs/town.md §18). */
export type Marker = 'new' | 'repeat' | 'heart' | 'story' | 'relisten' | 'delivery' | 'gold';
// ('gold': a small golden key, the person's private episode is open tonight: docs/town.md §45)

/** Everything the stage is told from outside: plain data the game shell computes. */
/** A child of the learner's character who walks behind them (docs/town.md §15). */
export interface StageKid {
  id: string;
  /** Looks: a seeded child look with the player's skin and a parent's hair colour; smaller while a toddler. */
  skin: string;
  hair: string;
  toddler: boolean;
}

export interface StageState {
  /** Ids of the places that are built (the others are empty lots, and their residents are not in town). */
  built: readonly string[];
  /**
   * Empty lots shown as construction sites (with their price): the next ones the learner works toward. The others
   * are plain nature until they come up. Left out = every empty lot is a site.
   */
  sites?: readonly string[];
  /** Ids of the decorations bought. */
  decorations: readonly string[];
  /** Per place, 0..1: how much of its windows glow (the share of its lines understood). */
  lit: Readonly<Record<string, number>>;
  /** Per place: what floats over its resident's head. */
  marker: Readonly<Record<string, Marker>>;
  /** Per place: how its resident feels about the learner, where it shows from outside (docs/mood.md). */
  moods?: Readonly<Record<string, MoodSign>>;
  /**
   * Where a resident with a waiting episode already stands: the talk's own spot (the plaza when that episode is
   * told there). Left out = stand by their door, or in the inn yard for a lodger.
   */
  meet?: Readonly<Record<string, Tile>>;
  theme: TownTheme;
  /** What the player wears and who follows them. Left out = nothing worn, nobody following. */
  look?: PlayerLook;
  /** The learner's own character (three/chars/looks playerLookKey): a new key rebuilds the player's model. */
  body?: string;
  /** Their character's name over their head (default "Bạn"). */
  playerName?: string;
  /** Their children old enough to walk (docs/town.md §15): they follow the player, the youngest last. */
  kids?: readonly StageKid[];
  /** Ids of town "projects" decorations to draw (engine/extraDecor.ts knows where each one stands; unknown ids are skipped). */
  extraDecor?: readonly string[];
  /**
   * The steps the town has grown with the xu earned (core/town/grow.ts): scenery, hero buildings and sea landmarks of a
   * later step are not there yet. Left out = all of them.
   */
  grown?: number;
  /**
   * Steps up to here are drawn together; each later one (up to `grown`) is drawn on its own, so it can rise out of the
   * ground (engine grow) without rebuilding the rest. Left out = `grown` (all together).
   */
  risen?: number;
  /**
   * The farm field's crops, one per planting spot (core/town/farm.ts fieldLook: the learner's review cards as seedlings,
   * growing, ripe or wilting crops). Left out = a calm field of young plants.
   */
  farm?: readonly CropStage[];
}

export type ActorKind = 'player' | 'resident' | 'cat' | 'folk';

export interface Actor {
  id: string;
  kind: ActorKind;
  /** Others keep at least this far from its middle (tiles) when it is more than a body: a part of a horse ridden. */
  gap?: number;
  /** Position on the tile grid (the centre of tile (3,4) is (3.5, 4.5)). */
  x: number;
  y: number;
  /** The tile it stands on (while walking: the tile under it). */
  tile: Tile;
  /** Points still to walk to, in order (tile centres; a click walk keeps only the corners of its path). */
  path: Tile[];
  /** Full pace, ground tiles per second. */
  speed: number;
  /** Pace now (eases up from a stand and down to a stop), tiles per second. */
  v: number;
  /** Ground tiles one walk cycle covers (gait.ts). */
  stride: number;
  /** Where it walks or looks, as a step on the tile grid (any length): (1, 1) = towards the viewer. */
  heading: Tile;
  /** 1 = looks right on the screen, -1 = left. */
  facing: 1 | -1;
  /** The way the body faces: an octant of the tile grid (OCTANTS: 0 = +x = SE on the screen, 1 = S …). */
  oct: number;
  /** The octant it is turning to, one 45° step at a time (TURN_STEP). */
  want: number;
  /** Seconds until the next 45° step of a turn. */
  turnIn: number;
  /** Walking: a new nearest octant that is not clearly ahead yet, and how long it has been nearest (`look`). */
  pend: number;
  pendFor: number;
  /** On its way along a path (the body may still be turning before it sets off). */
  moving: boolean;
  /** The body stopped, the legs still close the step (the walk cycle runs on to legs-together). */
  stepping: boolean;
  /** Grows with the distance walked: drives the walk cycle (2π per stride). */
  phase: number;
  /**
   * The last stride of a walk: the cycle is stretched or squeezed a little (by the distance left) so that the step
   * lands, legs together (`target`, a multiple of π), just as the body stops at `end`.
   */
  land: { end: Tile; left0: number; phase0: number; target: number } | null;
  /** Setting off: the legs lift at a least cadence while the body is still slow (no gliding on closed legs). */
  starting: boolean;
  /** Seconds it has waited for somebody in the way (residents and the cat). */
  waited: number;
  /** Seconds standing since the last walk. */
  rest: number;
  /** Sim time this stand began: the idle loop starts there. */
  restSince: number;
  /** Turn three-quarters to the viewer once it has stood SETTLE_AFTER seconds (set at the end of a walk). */
  autoSettle: boolean;
  /**
   * The body's direction, radians on the tile grid (atan2(dy, dx)): walking, it steers along the path (corners as
   * arcs) and the walk follows it; standing, it eases to `oct`. Left out (tests), it is taken from `oct`.
   */
  yaw?: number;
  /** Seconds it still stands after the gap rule stopped it, and seconds stopped so in this walk (BUMP_WAIT). */
  bump?: number;
  bumped?: number;
  /** Seconds it has had pace but no way on (advance re-plans the walk). */
  stuck?: number;
  /** Kept to one side for somebody coming the other way (TownSim.passOncoming): who, and until when (sim time). */
  veer?: { with: string; until: number };
  /**
   * Standing, the body keeps the free direction it stopped in (the player under direct control) instead of easing to
   * its octant, until it is asked to turn (face, settle).
   */
  holdYaw?: boolean;
}

export interface Resident extends Actor {
  kind: 'resident';
  place: WorldPlace;
  /** Seconds until the next little walk (or the walk back home). */
  wanderIn: number;
  /** Seconds until they look round (or back to the front) while standing. */
  lookIn: number;
  /** Held in place (the player is coming to talk, or is talking). */
  engaged: boolean;
  /** A heading (octant) a stroll was given up on, not tried again until `until` (sim time). */
  avoid: { oct: number; until: number } | null;
  /** Seconds standing too near somebody else (they move off after a moment). */
  closeFor: number;
  /** Where they live: their place's spot, or (life, their place not built yet) a spot in the boarding house's yard. */
  home: Tile;
  /** Lodging at the boarding house: their place is not built yet (life). */
  lodger: boolean;
  /** What they are doing (life); null = nothing planned yet. */
  doing: Doing | null;
  /** Inside, behind a lit window (life): not drawn, in nobody's way, cannot be clicked. */
  hidden: boolean;
  /** Seated on this seat (life). */
  seat: Seat | null;
  /** Seconds until they may wave at the player again. */
  waveIn: number;
  /** The player was close last frame (they wave when the player comes close, not all the time). */
  sawPlayer: boolean;
  /** Their order in the town (their liking, life.ts). */
  index: number;
}

/** A resident's activity (life): where to, what to face there, until when, with whom. */
export interface Doing {
  kind: Activity;
  /** Where to stand (null: a seat, or nowhere in particular). */
  at: Tile | null;
  /** Which way to face there (an octant), null = settle to the viewer. */
  oct: number | null;
  /** Sim time it ends (set when they get there; a jog: when it began). */
  until: number;
  arrived: boolean;
  /** Where they stood when they got there (an activity with something in the hands is done only right there: doingHere). */
  spot?: Pt2;
  /** Fishing: the point at the water's edge they walk on to (`at` is null then); arrive checks they got there. */
  edge?: Pt2;
  seat?: Seat;
  /** What it holds (a seat, a chat spot, a place to stand): nobody else takes it meanwhile. */
  claim?: string;
  /** Chatting with this resident; the one who began the chat leads (it says when somebody speaks). */
  mate?: PlaceId;
  lead?: boolean;
  /** When the next one speaks in a chat (sim time). */
  sayAt?: number;
  /** The jog's next point (index into WORLD_LIFE.jog). */
  leg?: number;
  /** The pace to go back to after a jog. */
  speed?: number;
  /** In front of a seat, turned round: the sim time they sit down. */
  sitAt?: number;
}

/** Two seats of the same bench (on the same tile). */
function sameBench(a: Seat, b: Seat): boolean {
  return Math.floor(a.x) === Math.floor(b.x) && Math.floor(a.y) === Math.floor(b.y);
}

/** In front of a seat, turned round, a person waits this long (s) before sitting down; getting up takes RISE_TIME. */
const SIT_TURN_PAUSE = 0.25;
const RISE_TIME = 0.6;

/**
 * Where a person stands to sit on a seat: right in front of it (the way it faces), at the edge of the tile they come
 * from, never on the seat's own tile; sitting down they back onto it, getting up they step forward to here.
 */
export function seatFront(seat: Seat): { x: number; y: number } {
  const o = OCTANTS[seat.oct];
  const l = Math.hypot(o.x, o.y);
  const x = seat.x + (o.x / l) * 0.55;
  const y = seat.y + (o.y / l) * 0.55;
  return Math.floor(x) === seat.from.x && Math.floor(y) === seat.from.y ? { x, y } : centre(seat.from);
}

/** A passer-by (life): a townsperson with no name, with a seeded look of its own (three/characters passerLook). */
export interface Folk extends Actor {
  kind: 'folk';
  /** Whose pace and stride it walks with (a resident of FOLK_BASES). */
  base: CharacterId;
  /** Index into the engine's looks (colours, a child's size). */
  look: number;
  kid: boolean;
  /** Not in town right now (gone off the island's edge, or not come yet). */
  hidden: boolean;
  /** Points still to walk past, the last one the street's end it leaves by. */
  route: Tile[];
  /** Seconds it stands at a point before walking on. */
  pauseIn: number;
  /** Seconds before it comes back into town. */
  spawnIn: number;
}

/** What happened in the sim that the engine shows: a wave at the player, a nod in a chat, a "…" bubble. */
export interface SimEvent {
  kind: 'wave' | 'nod' | 'say';
  id: string;
}

export interface Cat extends Actor {
  kind: 'cat';
  /** Seconds it keeps sitting. */
  sitFor: number;
  /** 0 = standing … 1 = seated: sitting down and getting up take CAT_SIT_TIME (drawn with the `down` frames). */
  sit: number;
  /** Sim time it finished sitting down (the tail's loop starts there). */
  sitSince: number;
  /** Seconds somebody has stood right by it while it sits (it gets up and goes after a moment). */
  closeFor: number;
}

export type Arrival = { kind: 'talk'; placeId: PlaceId } | { kind: 'lot'; placeId: PlaceId } | { kind: 'tile'; tile: Tile } | { kind: 'activity'; id: ActivitySpotId };

/** Options of the sim. `life`: everyday life (docs/town.md §7 "Life"); off, the town of before (tests). */
export interface SimOptions {
  life?: boolean;
  /** Minutes since midnight of the game's clock (life.ts lifeMinutes): what the residents feel like doing. */
  clock?: () => number;
}

/** A jog is this much faster than a stroll. */
const JOG_SPEED = 1.55;
/** A child's pace (tiles a second) and size (the stride is this much shorter). */
export const KID_SCALE = 0.74;
const KID_SPEED = 0.75;
/** The passers-by: how many there are at most, and which of them are children. */
const FOLK_POOL = 7;
const FOLK_KIDS = new Set([5, 6]);
/** Whose stride each passer-by walks with. */
export const FOLK_BASES: readonly CharacterId[] = ['shop', 'office', 'home', 'cinema', 'station', 'friend', 'school'];
/** Within this (world px on the screen) a resident notices the player coming and waves (now and then). */
const WAVE_NEAR = 112;

interface Errand {
  target: Tile;
  /** The exact point the walk ends on, on `target` (a talk's spot beside somebody), when it is not that tile's centre. */
  at?: Pt2;
  arrival: Arrival;
  then?: () => void;
}

/**
 * Ground speeds, tiles per second: the player walks and runs a long click walk (or with Shift held), residents stroll
 * (each ±10%), the cat pads along. The legs set the cadence (chars/anim.ts stepLength). The player's pace is for
 * exploring a 44-tile town under direct control (2026-11-21, after the owner found 1.05 / 2.1 sluggish and the keys
 * "delayed"): responsiveness first, the cadence follows.
 */
export const PLAYER_SPEED = 1.6;
export const PLAYER_RUN = 2.8;
/**
 * The player's own motion (docs/town.md §7 "Moving about"): full pace in PLAYER_ACCEL seconds, a stop in PLAYER_STOP
 * (keys let go) or PLAYER_ARRIVE (the end of a click walk, braking on the distance left), the body turning at
 * PLAYER_TURN rad/s (90° in about 0.1 s) and the walk following the body, a circle of PLAYER_RADIUS against walls.
 */
export const PLAYER_ACCEL = 0.09;
export const PLAYER_STOP = 0.07;
export const PLAYER_ARRIVE = 0.14;
export const PLAYER_TURN = 16;
export const PLAYER_RADIUS = BODY_RADIUS;
/** A held key pushing into somebody standing in the way this long (s): they step aside. */
const PUSH_ASIDE = 0.4;
/** A click walk making (almost) no way this long (s): it looks for another way, or asks somebody to step aside. */
const STALL_REPATH = 0.3;
/** A click walk longer than this (tiles of path) is run; the run turns back into a walk this far from its end. */
export const RUN_FAR = 7;
const RUN_UNTIL = 2.2;
export const RESIDENT_SPEED = 0.7;
/**
 * The cat's pace (tiles a second). 0.65 until 2026-12-05, set beside the round code body: since the pets are drawn half
 * their size beside the avatars (three/characters.ts petScale) a cat at that pace ran its little legs twice as fast as
 * they were made for, a scurry (owner: "con mèo thì di chuyển không tự nhiên"). About a cat's stroll at its size now.
 */
export const CAT_SPEED = 0.38;
/** Nobody steps nearer the cat than this (tiles, middle to middle): it is a small body, not a person (MIN_GAP). */
export const CAT_GAP = 0.2;
/** From standing to full pace, and from full pace to a stop, seconds. */
export const START_TIME = 0.14;
export const STOP_TIME = 0.28;
/** A turn takes this long per 45° (the first step at once): walking (or about to), and standing (an easy turn). */
export const TURN_STEP = 0.07;
export const TURN_STEP_STAND = 0.12;
/**
 * Standing this long after a walk (still), a person turns three-quarters to the viewer: not at once (a robot), only
 * once they have plainly stopped there.
 */
export const SETTLE_AFTER = 1.5;
/**
 * The body's own direction (`yaw`, radians on the grid) while walking: it steers toward a point CARROT tiles on along
 * the path (corners become arcs), turning at a rate of YAW_GAIN × the error, never quicker than a turn of TURN_RADIUS
 * at this pace (on the spot: YAW_STAND rad/s); the walk follows the body, and slows while the body is off its way
 * (no walking sideways or backwards). Standing, the yaw eases to the octant the person faces.
 */
const CARROT = 0.45;
const YAW_GAIN = 14;
const TURN_RADIUS = 0.28;
const YAW_STAND = 7;
/** A path point this near (tiles) with more of the path after it counts as passed (the arc goes inside it). */
const PASSED = 0.3;
/** After being stopped by the gap rule (MIN_GAP), a walker stands this long before it moves again (no creeping). */
const BUMP_WAIT = 0.35;
/** A resident or passer-by stopped this often by the gap rule (seconds stopped in one walk) finds another way. */
const BUMP_GIVE_UP = 0.9;
/**
 * Walking, the body changes direction at once when the way lies more than HYSTERESIS degrees past the edge of its
 * octant; nearer the edge, only once the new octant has been the nearest for HYSTERESIS_TIME seconds (no flicker on a
 * zig-zag, and no walking crabwise along a long straight line either).
 */
const HYSTERESIS = 12;
export const HYSTERESIS_TIME = 0.14;
/** Legs close the step at this many cycles per second after the body stopped (only when the last stride could not land). */
const CLOSE_RATE = 2.4;
/** A stride less than this far begun (share of a step) when the body stops goes back down instead of on. */
const CLOSE_BACK = 0.3;
/** Setting off, the legs move at least this many cycles per second while the body is still slow. */
const START_CADENCE = 0.6;
/**
 * Setting off from a stand the other way, a person turns on the spot first, this long per 45° (the first step at
 * once), and walks once the way is within 45°: no spinning while already sliding off.
 */
export const TURN_STEP_START = 0.09;
/**
 * A tile within this (tiles) of a person costs a path finder detour: a walker on its centre would come nearer them
 * than MIN_GAP and a little air. It was 0.6 with the old body (BODY_RADIUS 0.22), scaled with it (2026-12-05).
 */
const PERSONAL = 0.35;
/**
 * A path finder takes a detour of up to about four steps round somebody standing on its way (in open ground that is
 * one step); a longer one, it goes that way and they step aside when the walker comes (TownSim.stepAside). In the
 * path finder's own units, screen px (map.ts findPath `extra`): it was once 8 px, under a quarter of a step, so
 * walks went straight through the tile where somebody stood and shoved them aside even on the open plaza.
 */
const DETOUR = 4 * STEP_STRAIGHT;
/**
 * A straight line of a walk passes nobody nearer than this (tiles). Kept at MIN_GAP so a path only detours when bodies
 * would really meet — larger values made people look far apart yet still force a walk around (owner, 2026-12-04: "xa
 * lắc xa lơ mà vẫn phải đi đường vòng"; 0.4 with the old body).
 */
export const PASS = 0.28;
/**
 * Somebody within LOOK tiles ahead, and less than SIDE to the side of the way: a walker slows to a stand and waits
 * (stopping about half a tile short of them). A resident or the cat gives the walk up after WAIT_STILL seconds behind
 * somebody standing, WAIT_MOVING behind somebody walking (they will pass). (0.75 / 0.35 with the old body.)
 */
const LOOK = 0.6;
const SIDE = 0.25;
/**
 * Nobody ever steps nearer than this (tiles) to somebody else (TownSim.step): 2 × BODY_RADIUS (0.12) and a few
 * centimetres, about 0.7 m between two middles at the avatars' size. It was 0.4 (2 × 0.22, the round code body), and
 * two avatars, each about 0.14 wide, could not come nearer than two shoulder widths of empty air (owner, 2026-12-05:
 * "hitbox vẫn lớn quá").
 */
export const MIN_GAP = 0.28;
/** A walk does not end nearer somebody than this (tiles): they are seen this far past its end. (0.45 with the old body.) */
const END_ROOM = 0.33;
/** How far ahead in time (seconds) a walker sees somebody walking across its way. */
const AHEAD = 0.4;
const WAIT_STILL = 0.4;
/** Those who come to talk aside (talkAside) are at their spots this many seconds later at the latest. */
const ASIDE_BY = 6;
const WAIT_MOVING = 1.2;
/**
 * The player's click walk has waited this long (seconds) behind somebody with no way round them and nobody stepping
 * aside (a one-tile road with people in it): it squeezes past that one person instead of standing there for good.
 */
const SQUEEZE_AFTER = 1.5;
/** A heading a walk was given up on is not tried again for this long (seconds): no turn, freeze, turn back loop. */
const AVOID_FOR = 4;
/** The hard gap between two bodies: MIN_GAP between people, CAT_GAP when one of them is the cat. */
function gapOf(a: Actor, b: Actor): number {
  return Math.max(a.kind === 'cat' || b.kind === 'cat' ? CAT_GAP : MIN_GAP, a.gap ?? 0, b.gap ?? 0);
}

/**
 * Something long ridden (a horse): its body as circles along the way the rider faces, `along` tiles ahead of the
 * rider's middle (behind: negative), of radius `r`. The rider's own circle (PLAYER_RADIUS) stays the one that moves;
 * these keep its head and rump out of hedges and walls, and the people about out of its flanks (owner 2026-12-19:
 * the horse's head went through a hedge, a resident's legs stood under its belly).
 */
export interface RidePart {
  along: number;
  r: number;
}

/** Turning, a long body ridden is moved off what its head and rump sweep into at this pace at most (tiles a second). */
const RIDE_GIVE = 3.5;
/** How far before its head it looks (tiles): this, and as much again as it covers in RIDE_LOOK_FOR seconds. */
const RIDE_LOOK = 0.35;
const RIDE_LOOK_FOR = 0.14;
/** How quickly it bears off for something ahead, and comes back to the way asked for past it (radians a second). */
const RIDE_BEAR = 9;
const RIDE_BACK = 3;
/** …eased: about this long to settle on it, and to start turning (s). */
const RIDE_EASE = 0.05;
const RIDE_EASE_IN = 0.03;
/** It reaches its full pace in this many seconds (a horse gathers itself; the feet's PLAYER_ACCEL was a jerk at 7 tiles/s). */
const RIDE_ACCEL = 0.3;
/** Held by something, it slows to what it really covers over about this many seconds. */
const RIDE_CHECK = 0.12;
/** A long body ridden that has not moved for this long while there is a way on is let out (TownSim.rideOut)… */
const RIDE_STUCK = 0.3;
/** …at this pace at most (tiles a second). */
const RIDE_OUT_PACE = 1.6;
/** The ways a stuck ride tries, off the way asked for (radians, nearest first), and how far on it must fit (tiles). */
const RIDE_OUT_TURNS = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05];
const RIDE_OUT_AHEAD = [0.4, 0.8, 1.2, 1.6];
/** A way out is given up after this many seconds. */
const RIDE_OUT_MAX = 1.5;
/** Where somebody rests (a stroll's end, the cat's seat), nobody else stands nearer than this (tiles). (0.7 with the old body.) */
const SPACE = 0.5;
/**
 * Standing this near somebody else (tiles) for a moment, a resident (or the cat) moves off. Under TALK_GAP: two people
 * talking are not too close. (0.55 with the old body.)
 */
const TOO_CLOSE = 0.4;
/** Closer than this to one of a talk's two speakers is standing inside them (sim.unstack). */
const OVERLAP = 0.55;
/** While the town has just opened (sim seconds), a new suggested resident further than HINT_HOME_FAR tiles is put by their door. */
const HINT_HOME_UNTIL = 1;
const HINT_HOME_FAR = 7;
/** A resident walking to a staged talk (gather) goes at least this fast (tiles/s): a brisk walk, not a jog. */
export const HURRY_SPEED = 1.25;
/**
 * Two people talking stand this far apart (tiles): close enough to talk, apart on the screen. About 1.3 m between the
 * two middles at the avatars' size: a little more than an arm's length. It was 1.05 (about 2.7 m), set for the round
 * code body, and two avatars talking stood with a whole paving slab of empty air between them (owner, 2026-12-05).
 */
export const TALK_GAP = 0.5;
/**
 * Two people who stand (a chat, a wait, idling by a door) are never nearer than this, centre to centre: about a talking
 * distance, so neither stands inside the other on the screen whatever way the camera turns (spreadOut).
 */
export const STAND_APART = 0.46;
/** Tiles round a waiting talk's own, nearest first, for the next one who waits there (waitStands). */
const WAIT_SPREAD: readonly (readonly [number, number])[] = [
  [0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2],
];
/** Two people walking at each other see each other this far ahead (tiles) and keep to their left (passOncoming). */
const ONCOMING_FAR = 3.5;
/** Already this far (tiles) to each other's left, two walking at each other keep that side instead of crossing over. */
const VEER_SWAP = 0.2;
/** Ways tried in turn to ease away from somebody (radians off straight away): a wall behind turns it aside. */
const SPREAD_TURNS: readonly number[] = [0, 0.9, -0.9, 1.6, -1.6];
/** How fast somebody standing too close eases away (tiles a second: a small step, not a slide across the square). */
const SPREAD_SPEED = 0.5;
/** How fast the player steps in to an act of two, and back out of it (tiles a second: a slow step). */
export const CLOSE_SPEED = 0.9;
/** A conversation that begins with the resident further than this (tiles) from the player brings them over at once. */
export const ENGAGE_FAR = 2.5;
/** The cat sits down or gets up in this many seconds. */
export const CAT_SIT_TIME = 0.5;
/** How far the walker keeps from blocked tiles when a path is pulled straight (tiles). */
const CLEARANCE = 0.22;

/** The eight octants of the tile grid, by angle: 0 = +x (SE on the screen), 1 = +x+y (S), … 7 = +x−y (E). */
export const OCTANTS: readonly Tile[] = [
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
  { x: -1, y: 1 },
  { x: -1, y: 0 },
  { x: -1, y: -1 },
  { x: 0, y: -1 },
  { x: 1, y: -1 },
];
/** Octants that show a face (SE, S, SW). */
const FRONT = [0, 1, 2];

const centre = (t: Tile) => ({ x: t.x + 0.5, y: t.y + 0.5 });
/** The tile a point of the grid lies on (a path point need not be a tile centre: cutLastCorner). */
const tileOf = (p: { x: number; y: number }): Tile => ({ x: Math.floor(p.x), y: Math.floor(p.y) });

/**
 * The tile a walker now counts as standing on: the one under it, unless that is a water tile (its dry strip by the
 * drawn shore, where somebody fishing stands): then the tile it came from, so a walk on from there starts on land.
 */
const tileUnder = (a: { tile: Tile }, x: number, y: number, world: TownWorld): Tile => {
  const t = { x: Math.floor(x), y: Math.floor(y) };
  return world.rows[t.y]?.[t.x] === '~' ? a.tile : t;
};

/** Screen distance (world pixels) between two points of the tile grid. */
export function gridDistance(ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.hypot((dx - dy) * 32, (dx + dy) * 16);
}

/** The octant of a step on the tile grid. */
export function octantOf(dx: number, dy: number): number {
  return ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
}

/** The octant of a step, keeping `current` while the step is within HYSTERESIS degrees past its edge. */
export function octantSticky(dx: number, dy: number, current: number): number {
  const a = (Math.atan2(dy, dx) * 180) / Math.PI;
  const off = Math.abs(((a - current * 45 + 540) % 360) - 180);
  return off <= 22.5 + HYSTERESIS ? current : octantOf(dx, dy);
}

/** Signed steps from octant a to b, the short way (−4 for half a turn). */
function ringStep(a: number, b: number): number {
  return ((b - a + 12) % 8) - 4;
}

/** Turning a half turn: round through the side that passes the front (the face), not the back of the head. */
function halfTurnSign(from: number): number {
  for (let k = 1; k <= 3; k++) if ((from + k) % 8 === 1) return 1;
  return -1;
}

/**
 * Turn towards `want`, one octant per TURN_STEP: the first step at once, unless the last step of a turn was less
 * than TURN_STEP ago (two turns in a row never make two steps in two frames).
 */
export function turn(a: Actor, dt: number): void {
  a.turnIn -= dt;
  if (a.oct === a.want) {
    a.turnIn = Math.max(0, a.turnIn);
    return;
  }
  while (a.turnIn <= 0 && a.oct !== a.want) {
    let d = ringStep(a.oct, a.want);
    if (d === -4) d = 4 * halfTurnSign(a.oct);
    a.oct = (a.oct + Math.sign(d) + 8) % 8;
    // walking: quick; about to set off (or waiting) on the spot: a little slower; standing about: an easy turn
    a.turnIn += a.moving ? (a.v > 0 ? TURN_STEP : TURN_STEP_START) : TURN_STEP_STAND;
  }
}

function makeActor(id: string, kind: ActorKind, tile: Tile, speed: number, stride: number): Actor {
  return {
    id,
    kind,
    ...centre(tile),
    tile: { ...tile },
    path: [],
    speed,
    v: 0,
    stride,
    heading: { x: 1, y: 1 },
    facing: 1,
    oct: 1,
    want: 1,
    turnIn: 0,
    pend: 1,
    pendFor: 0,
    moving: false,
    stepping: false,
    phase: 0,
    land: null,
    starting: false,
    waited: 0,
    rest: 0,
    restSince: 0,
    autoSettle: false,
    yaw: octAngle(1),
    bump: 0,
    bumped: 0,
  };
}

/**
 * A step of a walk to (nx, ny) heading for point c: onto open ground, or onto c's own tile (a bench is walked onto),
 * or anywhere when it stands on blocked ground already (it walks off it).
 */
function mayStep(a: Actor, nx: number, ny: number, c: Pt2, world: TownWorld): boolean {
  if (openAt(nx, ny, world) || !openAt(a.x, a.y, world)) return true;
  return Math.floor(nx) === Math.floor(c.x) && Math.floor(ny) === Math.floor(c.y);
}

/** People near a walker (advance): reused every call, no garbage. */
const NEAR: Pt2[] = [];

/** The direction of an octant, radians on the tile grid. */
export function octAngle(oct: number): number {
  const o = OCTANTS[((oct % 8) + 8) % 8];
  return Math.atan2(o.y, o.x);
}

/** Shortest signed angle from a to b (radians). */
function angleTo(a: number, b: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Where a walker heads for: a point CARROT tiles on along its path (round a corner of it already), when the straight
 * line there is clear; otherwise the next point of the path itself.
 */
function carrot(a: Actor, world: TownWorld, people: readonly Pt2[]): Pt2 {
  for (let k = 0; k < 2; k++) {
    let left = k === 0 ? CARROT : CARROT * 0.5;
    let px = a.x;
    let py = a.y;
    let found = false;
    for (const t of a.path) {
      const cx = t.x + 0.5;
      const cy = t.y + 0.5;
      const l = Math.hypot(cx - px, cy - py);
      if (l >= left) {
        AIM.x = px + ((cx - px) * left) / l;
        AIM.y = py + ((cy - py) * left) / l;
        found = true;
        break;
      }
      left -= l;
      px = cx;
      py = cy;
    }
    if (!found) {
      AIM.x = px;
      AIM.y = py;
    }
    if (lineClear(a.x, a.y, AIM.x, AIM.y, world, people)) return AIM;
  }
  AIM.x = a.path[0].x + 0.5;
  AIM.y = a.path[0].y + 0.5;
  return AIM;
}

/** The point a walker heads for (carrot): one shared object, read straight away (no garbage every frame). */
const AIM: Pt2 = { x: 0, y: 0 };

// ───────────────────────── straight lines through the grid ─────────────────────────

/** A point of the tile grid is on a walkable tile. */
function openAt(x: number, y: number, world: TownWorld): boolean {
  if (walkable({ x: Math.floor(x), y: Math.floor(y) }, world)) return true;
  // planks that hang past the last map tile (harbour jetty tip)
  return onDeck(world, x, y);
}

/**
 * The straight line from (ax, ay) to (bx, by) stays on walkable tiles with CLEARANCE to spare on both sides (so it
 * never grazes the corner of a house or cuts between two blocked tiles that touch at a corner), or it is a squeeze the
 * path finder takes: within one tile or one diagonal step it allows (map.ts canStep: between two trees standing corner
 * to corner, a body fits), with a body's room to spare from the real colliders (map.ts lineFits).
 */
export function lineClear(ax: number, ay: number, bx: number, by: number, world: TownWorld = TOWN_WORLD, people: readonly Pt2[] = []): boolean {
  const len = Math.hypot(bx - ax, by - ay);
  if (len < 1e-9) return openAt(ax, ay, world);
  if (!tilesClear(ax, ay, bx, by, len, world) && !squeezeClear(ax, ay, bx, by, world)) return false;
  if (people.length === 0) return true;
  // nobody walks through (or brushes past) a person: PASS to spare; somebody the walker already stands beside: the
  // line may go on past them, but never nearer. Only the people within PASS of the line are looked at (in the city's
  // crowd every sample against everybody made one walk's path cost up to a tenth of a second)
  const x0 = Math.min(ax, bx) - PASS;
  const x1 = Math.max(ax, bx) + PASS;
  const y0 = Math.min(ay, by) - PASS;
  const y1 = Math.max(ay, by) + PASS;
  const ux = (bx - ax) / len;
  const uy = (by - ay) / len;
  let near: Pt2[] | null = null;
  for (const p of people) {
    if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
    // further than PASS from the line through the two ends: never within PASS of any point of it
    if (Math.abs((p.x - ax) * uy - (p.y - ay) * ux) >= PASS) continue;
    (near ??= []).push(p);
  }
  if (!near) return true;
  const n = Math.ceil(len / 0.05);
  const from = near.map((p) => Math.hypot(p.x - ax, p.y - ay));
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    const x = ax + (bx - ax) * k;
    const y = ay + (by - ay) * k;
    for (let j = 0; j < near.length; j++) {
      const d = Math.hypot(near[j].x - x, near[j].y - y);
      if (d < PASS && !(from[j] < PASS && d >= from[j] - 0.02)) return false;
    }
  }
  return true;
}

/** The line stays on walkable tiles with CLEARANCE to spare on both sides (the ends: the tiles only). */
function tilesClear(ax: number, ay: number, bx: number, by: number, len: number, world: TownWorld): boolean {
  const nx = -(by - ay) / len;
  const ny = (bx - ax) / len;
  const n = Math.ceil(len / 0.05);
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const x = ax + (bx - ax) * k;
    const y = ay + (by - ay) * k;
    if (!openAt(x, y, world)) return false;
    if (i > 0 && i < n && (!openAt(x + nx * CLEARANCE, y + ny * CLEARANCE, world) || !openAt(x - nx * CLEARANCE, y - ny * CLEARANCE, world))) return false;
  }
  return true;
}

/** Within one tile, or one diagonal step canStep allows, and a body fits along the line among the real colliders. */
function squeezeClear(ax: number, ay: number, bx: number, by: number, world: TownWorld): boolean {
  const ta = { x: Math.floor(ax), y: Math.floor(ay) };
  const dx = Math.floor(bx) - ta.x;
  const dy = Math.floor(by) - ta.y;
  if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || (dx !== 0 && dy === 0) || (dx === 0 && dy !== 0)) return false;
  if (!walkable(ta, world)) return false;
  if ((dx !== 0 || dy !== 0) && !canStep(ta, { x: dx, y: dy }, world)) return false;
  return lineFits(world, ax, ay, bx, by, PLAYER_RADIUS);
}

/** A point of the tile grid. */
interface Pt2 {
  x: number;
  y: number;
}

/**
 * A path of tiles as the points to walk to from (x, y): every tile that can be skipped on a clear straight line is
 * dropped ("string pulling"), so the walker goes straight across open ground instead of zig-zagging along the
 * tile grid. When even the first tile cannot be reached in a straight line, the walker first goes to the centre of
 * the tile it stands on.
 */
export function smoothPath(x: number, y: number, tiles: readonly Tile[], world: TownWorld = TOWN_WORLD, people: readonly Pt2[] = []): Tile[] {
  const out: Tile[] = [];
  if (tiles.length === 0) return out;
  let ax = x;
  let ay = y;
  let i = 0;
  const here = { x: Math.floor(x), y: Math.floor(y) };
  // (standing on a closed tile, beside a post: straight on to the first tile, never back to that tile's centre)
  if (walkable(here, world) && !lineClear(ax, ay, tiles[0].x + 0.5, tiles[0].y + 0.5, world, people)) {
    if (Math.abs(x - here.x - 0.5) > 1e-6 || Math.abs(y - here.y - 0.5) > 1e-6) out.push(here);
    ax = here.x + 0.5;
    ay = here.y + 0.5;
  }
  while (i < tiles.length) {
    let far = i;
    for (let k = i + 1; k < tiles.length; k++) {
      if (lineClear(ax, ay, tiles[k].x + 0.5, tiles[k].y + 0.5, world, people)) far = k;
      else break;
    }
    out.push({ ...tiles[far] });
    ax = tiles[far].x + 0.5;
    ay = tiles[far].y + 0.5;
    i = far + 1;
  }
  cutLastCorner(x, y, out, world, people);
  return out;
}

/**
 * The last corner of a walk (along a row, then a 90° turn for the last tile): cut it, turning off the second-to-last
 * line as early as the way to the end is clear. The corner point is then not a tile centre (a path point is any
 * point of the grid, given as the tile whose centre it would be: x − 0.5, y − 0.5).
 */
function cutLastCorner(x: number, y: number, out: Tile[], world: TownWorld, people: readonly Pt2[]): void {
  const n = out.length;
  if (n < 2) return;
  const a = n >= 3 ? centre(out[n - 3]) : { x, y };
  const b = centre(out[n - 2]);
  const c = centre(out[n - 1]);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < 0.3) return;
  for (let s = 0; s < len - 0.15; s += 0.1) {
    const px = a.x + ((b.x - a.x) * s) / len;
    const py = a.y + ((b.y - a.y) * s) / len;
    if (!lineClear(px, py, c.x, c.y, world, people)) continue;
    if (s < 1e-6) out.splice(n - 2, 1);
    else out[n - 2] = { x: px - 0.5, y: py - 0.5 };
    return;
  }
}

/**
 * Somebody ahead walking the same way (within 60°): follow at their pace, not stop and start behind them. The pace
 * cap, or null (they stand, or cross the way: wait).
 */
function following(a: Actor, b: Actor): number | null {
  if (b.v < 0.05 || a.path.length === 0) return null;
  const g = centre(a.path[0]);
  const ax = g.x - a.x;
  const ay = g.y - a.y;
  const al = Math.hypot(ax, ay);
  const bd = wayOf(b);
  if (al < 1e-9 || !bd) return null;
  if ((ax * bd.x + ay * bd.y) / al < 0.5) return null;
  // closer than half a tile: let them get ahead
  return Math.hypot(b.x - a.x, b.y - a.y) < 0.6 ? 0 : b.v * 0.95;
}

/**
 * Which way somebody walking is going (a unit vector): towards the first point of its path at least 0.3 tile off (a
 * last few hundredths to a tile centre say nothing about it). Null = not walking anywhere.
 */
function wayOf(b: { x: number; y: number; path: readonly Tile[] }): Pt2 | null {
  for (const t of b.path) {
    const c = centre(t);
    const l = Math.hypot(c.x - b.x, c.y - b.y);
    if (l >= 0.3) return { x: (c.x - b.x) / l, y: (c.y - b.y) / l };
  }
  return null;
}

/** How near (tiles) a walk from where `a` stands along `path` comes to point `o`. */
export function passes(a: Pt2, path: readonly Tile[], o: Pt2): number {
  let best = Infinity;
  let ax = a.x;
  let ay = a.y;
  for (const t of path) {
    const b = centre(t);
    const dx = b.x - ax;
    const dy = b.y - ay;
    const l2 = dx * dx + dy * dy;
    const k = l2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((o.x - ax) * dx + (o.y - ay) * dy) / l2));
    best = Math.min(best, Math.hypot(ax + dx * k - o.x, ay + dy * k - o.y));
    ax = b.x;
    ay = b.y;
  }
  return best;
}

/** Ground distance left along an actor's path. */
function pathLeft(a: Actor): number {
  let d = 0;
  let x = a.x;
  let y = a.y;
  for (const t of a.path) {
    const c = centre(t);
    d += Math.hypot(c.x - x, c.y - y);
    x = c.x;
    y = c.y;
  }
  return d;
}

/**
 * Move an actor along its path for `dt` seconds. Speeds are ground speeds (a step up the screen covers as much
 * ground as a step across it). It eases in from a stand and out to a stop at the end of its path, unless `more`
 * (held keys) gives the next tile when the path runs out: then it walks on without slowing, carrying over the
 * distance left in the frame. Before setting off the other way it turns on the spot (more than 90° off: no walking
 * sideways or backwards). `cap` limits the pace (0: somebody is in the way, it slows to a stand and waits, legs
 * closing). The last stride is fitted so the step lands just as the body stops (`land`). Returns true when it
 * reached the end of its path during this call.
 */
export function advance(a: Actor, dt: number, more?: () => Tile | null, cap = Infinity, world: TownWorld = TOWN_WORLD, people: readonly Pt2[] = []): boolean {
  if (a.path.length === 0 && more) {
    const n = more();
    if (n) a.path.push(n);
  }
  if (a.path.length === 0) {
    a.moving = false;
    a.v = 0;
    return false;
  }
  if (!a.moving) {
    a.moving = true;
    a.starting = true;
    a.land = null;
    // a walk starts with the legs together, unless the last step is still closing
    if (!a.stepping) a.phase = Math.round(a.phase / Math.PI) * Math.PI;
    a.stepping = false;
    a.bumped = 0;
    if (a.yaw === undefined) a.yaw = octAngle(a.oct);
  }
  // only those near enough to matter for the next stretch of the way
  NEAR.length = 0;
  for (const o of people) if (Math.abs(o.x - a.x) < 1.6 && Math.abs(o.y - a.y) < 1.6) NEAR.push(o);
  people = NEAR;
  // points already passed (the arc round a corner goes inside them) are done with
  while (a.path.length >= 2) {
    const p0 = centre(a.path[0]);
    const p1 = centre(a.path[1]);
    const d0 = Math.hypot(p0.x - a.x, p0.y - a.y);
    const ahead = (a.x - p0.x) * (p1.x - p0.x) + (a.y - p0.y) * (p1.y - p0.y) > 0;
    // (never when the way on from here would brush past somebody: then it goes to the point itself)
    if (d0 > 1e-6 && !((d0 < PASSED || (d0 < 0.8 && ahead)) && lineClear(a.x, a.y, p1.x, p1.y, world, people))) break;
    a.path.shift();
  }
  // held keys: the next tile is asked for before this one is reached (the turn into it is an arc too); none (a
  // wall, somebody in the way): this is the last tile, and the walk eases to a stop on it, never an abrupt halt
  let last = false;
  if (more && a.path.length === 1) {
    const n = more();
    if (n && !sameTile(n, a.path[0])) {
      const c = centre(a.path[0]);
      if (Math.hypot(c.x - a.x, c.y - a.y) < CARROT) a.path.push(n);
    } else if (!n) last = true;
  }
  // which way: towards the next point, with hysteresis on the body's direction
  let g = centre(a.path[0]);
  while (Math.hypot(g.x - a.x, g.y - a.y) < 1e-9 && a.path.length > 0) {
    a.tile = tileOf(g);
    a.path.shift();
    if (a.path.length === 0 && more) {
      const n = more();
      if (n) a.path.push(n);
    }
    if (a.path.length === 0) break;
    g = centre(a.path[0]);
  }
  if (a.path.length > 0) look(a, g.x - a.x, g.y - a.y, dt);
  turn(a, dt);
  // the body steers toward a point a little way on along the path, never quicker than a tight turn at this pace
  let yaw = a.yaw ?? octAngle(a.oct);
  let off = 0;
  let aim: Pt2 | null = null;
  if (a.path.length > 0) {
    aim = carrot(a, world, people);
    const way = Math.atan2(aim.y - a.y, aim.x - a.x);
    const err = angleTo(yaw, way);
    const most = Math.max(YAW_STAND, a.v / TURN_RADIUS) * dt;
    yaw = angleTo(0, yaw + Math.max(-most, Math.min(most, err * (1 - Math.exp(-YAW_GAIN * dt)))));
    off = Math.abs(angleTo(yaw, way));
  }
  a.yaw = yaw;
  // the walk goes the way the body faces: well off its way it slows (a sharp turn), half a turn off it turns on the spot
  const gate = Math.max(0, Math.min(1, (Math.cos(off) - 0.2) / 0.7));
  let top = Math.min(cap, a.speed * gate);
  // somebody in the way: no stride is fitted to a stop that is not the end of the walk (the legs close the step)
  if (cap === 0) a.land = null;
  const before = more && !last ? Infinity : pathLeft(a);
  if (!more || last) top = Math.min(top, Math.max(a.speed * 0.3, Math.sqrt((2 * a.speed * before) / STOP_TIME)));
  if (a.v < top) a.v = Math.min(top, a.v + (a.speed / START_TIME) * dt);
  else a.v = Math.max(top, a.v - (a.speed / STOP_TIME) * dt * 1.5);
  // the last stride: fit the cycle so that it reaches "legs together" exactly at the end of the path
  if (!more && a.path.length > 0 && cap > 0) {
    const end = a.path[a.path.length - 1];
    if (a.land && (!sameTile(a.land.end, end) || before > a.land.left0 + 1e-6)) a.land = null;
    if (!a.land && before <= a.stride && before > 1e-6) {
      const per = (Math.PI * 2) / a.stride;
      const natural = a.phase + before * per;
      let target = Math.round(natural / Math.PI) * Math.PI;
      if (target <= a.phase + 1e-6) target += Math.PI;
      // no more than about a quarter faster or slower than the walk (a short walk may close its step after it)
      const k = (target - a.phase) / (before * per);
      if (k >= 0.6 && k <= 1.6) a.land = { end: { ...end }, left0: before, phase0: a.phase, target };
    }
  } else {
    a.land = null;
  }
  let left = a.v * dt;
  let moved = 0;
  while (left > 0 && a.path.length > 0) {
    const c = centre(a.path[0]);
    const d = Math.hypot(c.x - a.x, c.y - a.y);
    // along the body's direction (an arc round a corner); the last few hundredths straight onto the end point
    const ux = Math.cos(yaw);
    const uy = Math.sin(yaw);
    const along = (c.x - a.x) * ux + (c.y - a.y) * uy;
    if (d > left && (a.path.length > 1 || d > 0.12) && along > 0) {
      const nx = a.x + ux * left;
      const ny = a.y + uy * left;
      // (grazing a corner: along the clear line to the point aimed at instead, never a step sideways)
      const al = aim ? Math.hypot(aim.x - a.x, aim.y - a.y) : 0;
      const ax = aim && al > 1e-6 ? a.x + ((aim.x - a.x) * left) / al : nx;
      const ay = aim && al > 1e-6 ? a.y + ((aim.y - a.y) * left) / al : ny;
      const ok = mayStep(a, nx, ny, c, world) ? 1 : al > left && mayStep(a, ax, ay, c, world) ? 2 : 0;
      if (ok > 0) {
        a.x = ok === 1 ? nx : ax;
        a.y = ok === 1 ? ny : ay;
        moved += left;
        left = 0;
        a.tile = tileUnder(a, a.x, a.y, world);
        break;
      }
    }
    // the point is behind (the arc went past it): on to the next one; the end of the walk: no walking backwards,
    // the body turns to it first
    if (along <= 0 && d > 0.12) {
      if (a.path.length > 1) {
        a.path.shift();
        continue;
      }
      left = 0;
      break;
    }
    if (d <= left) {
      a.x = c.x;
      a.y = c.y;
      a.tile = tileUnder(a, c.x, c.y, world);
      a.path.shift();
      left -= d;
      moved += d;
      if (a.path.length === 0 && more) {
        const n = more();
        if (n) {
          a.path.push(n);
          look(a, n.x + 0.5 - a.x, n.y + 0.5 - a.y, 0);
        }
      }
    } else {
      const nx = a.x + ((c.x - a.x) * left) / d;
      const ny = a.y + ((c.y - a.y) * left) / d;
      // never onto a blocked tile: grazing a corner, it slides along the edge (one axis at a time)
      for (const [sx, sy] of [
        [nx, ny],
        [nx, a.y],
        [a.x, ny],
      ]) {
        if (!mayStep(a, sx, sy, c, world)) continue;
        moved += Math.hypot(sx - a.x, sy - a.y);
        a.x = sx;
        a.y = sy;
        a.tile = tileUnder(a, a.x, a.y, world);
        break;
      }
      left = 0;
    }
  }
  if (a.starting && a.v >= a.speed * 0.6) a.starting = false;
  // pace, facing the way, but (almost) no way on (an arc that came too near a corner: a slide along a wall at a
  // crawl): after a moment the rest of the walk is found afresh
  if (a.v > 0.05 && off < 0.5 && moved < 0.3 * a.v * dt && a.path.length > 0) {
    a.stuck = (a.stuck ?? 0) + dt;
    if (a.stuck > 0.25) {
      a.stuck = 0;
      const end = a.path[a.path.length - 1];
      const tiles = findPath(a.tile, tileOf(centre(end)), world);
      if (tiles.length > 0) {
        const again = smoothPath(a.x, a.y, tiles, world);
        // the end may be a point off its tile's centre (a seat's front, a talk spot): kept as it was
        again[again.length - 1] = end;
        // (smoothPath goes first to the middle of the tile it stands on only when the way on is not clear from here)
        a.path = again;
      }
    }
  } else a.stuck = 0;
  if (a.land) {
    a.phase = a.land.target - (a.land.target - a.land.phase0) * (pathLeft(a) / a.land.left0);
  } else {
    let step = (moved * Math.PI * 2) / a.stride;
    // setting off: the first step lifts as the body starts to move, not after it has glided a while
    if (a.starting && moved > 0) step = Math.max(step, START_CADENCE * Math.PI * 2 * dt);
    if (moved === 0 && a.v === 0) step = closeStep(a, dt);
    a.phase += step;
  }
  if (a.path.length === 0) {
    stopHere(a);
    return true;
  }
  return false;
}

/** A walk is over (its path ran out, or it was given up): the body stands, the legs close the step if they must. */
function stopHere(a: Actor): void {
  a.moving = false;
  a.v = 0;
  a.land = null;
  a.starting = false;
  // the legs close the step: on to the next "legs together" (a multiple of π), unless the last stride landed it
  a.stepping = a.phase % Math.PI > 0.05 && Math.PI - (a.phase % Math.PI) > 0.05;
  if (!a.stepping) a.phase = Math.round(a.phase / Math.PI) * Math.PI;
  a.rest = 0;
  a.restSince = Number.NaN;
  a.autoSettle = true;
  a.waited = 0;
}

/**
 * Where the player may stand to talk to somebody, as steps from them on the tile grid: the eight neighbours, and the
 * spots two tiles off that still stand apart on the screen.
 */
export const TALK_SPOTS: readonly Tile[] = [
  ...NEIGHBOURS,
  { x: 2, y: -1 },
  { x: 1, y: -2 },
  { x: -2, y: 1 },
  { x: -1, y: 2 },
  { x: 2, y: 0 },
  { x: 0, y: 2 },
  { x: -2, y: 0 },
  { x: 0, y: -2 },
];

/**
 * Walking up to somebody to talk, the extra cost (in path steps) of standing at `d` from them. A person is about 29
 * world px wide; the two must stand apart on the screen, never one partly hiding the other:
 * - side by side across the screen (a diagonal step: 64 px apart, level): best;
 * - two tiles off, a little up or down the screen (96 px across, 16 down or up): next, nearer the viewer first;
 * - two tiles along a row or a column (64 px across, 32 down or up);
 * - one tile along a row or a column (32 px across, 16 down or up: the figures overlap): only when nothing else is free;
 * - straight in front or behind on the screen (a diagonal the other way): last of all.
 */
export function talkSpotCost(d: Tile): number {
  const near = d.x + d.y > 0;
  const far = Math.max(Math.abs(d.x), Math.abs(d.y)) === 2;
  if (d.x === -d.y && !far) return 0;
  if (far && Math.abs(d.x) + Math.abs(d.y) === 3) return near ? 1.5 : 2;
  if (far) return near ? 2.2 : 2.8;
  if (d.x === d.y) return 10;
  return near ? 7 : 8;
}

/** Standing in place mid-stride (waiting, turning on the spot): the phase to add to close the step. */
function closeStep(a: Actor, dt: number): number {
  const to = closeTarget(a.phase);
  const d = to - a.phase;
  if (Math.abs(d) < 1e-6) return d;
  const most = dt * CLOSE_RATE * Math.PI * 2;
  return Math.sign(d) * Math.min(Math.abs(d), most);
}

/**
 * Where the legs close to when the body stands mid-stride: the next "legs together" (a multiple of π), or back to the
 * last one when the stride has barely begun (a foot just lifted goes back down; no whole step taken on the spot).
 */
export function closeTarget(phase: number): number {
  const base = Math.floor(phase / Math.PI) * Math.PI;
  return phase - base < CLOSE_BACK * Math.PI ? base : base + Math.PI;
}

/**
 * Walking: look (and face) the way of the step (dx, dy). The body takes a new octant at once when the way is
 * clearly in it, otherwise once it has been the nearest for HYSTERESIS_TIME (`dt` = the time this way has held).
 */
function look(a: Actor, dx: number, dy: number, dt: number): void {
  if (Math.abs(dx) + Math.abs(dy) < 1e-9) return;
  a.heading = { x: dx, y: dy };
  const sdx = dx - dy;
  if (sdx > 1e-6) a.facing = 1;
  else if (sdx < -1e-6) a.facing = -1;
  const near = octantOf(dx, dy);
  if (near === a.want) {
    a.pendFor = 0;
    return;
  }
  if (octantSticky(dx, dy, a.want) !== a.want) {
    a.want = near;
    a.pendFor = 0;
    return;
  }
  if (a.pend !== near) {
    a.pend = near;
    a.pendFor = 0;
  }
  a.pendFor += dt;
  if (a.pendFor >= HYSTERESIS_TIME - 1e-9) {
    a.want = near;
    a.pendFor = 0;
  }
}

/**
 * Standing (or at the end of every frame): the turn goes on, the legs close the step, the stand is timed and the
 * person settles to face the viewer. `now` = sim time.
 */
export function standTick(a: Actor, dt: number, now: number): void {
  // walking, advance() turns them
  if (a.moving) return;
  // the player stopped in a free direction keeps it until asked to turn
  if (a.holdYaw && a.want !== a.oct) a.holdYaw = false;
  turn(a, dt);
  // the body eases round to the octant it faces (a turn on the spot, never a snap)
  const goal = octAngle(a.oct);
  const yaw = a.yaw ?? goal;
  const err = angleTo(yaw, goal);
  const most = YAW_STAND * dt;
  if (!a.holdYaw) a.yaw = Math.abs(err) < 1e-4 ? goal : angleTo(0, yaw + Math.max(-most, Math.min(most, err * (1 - Math.exp(-YAW_GAIN * 0.6 * dt)))));
  if (a.stepping) {
    a.phase += closeStep(a, dt);
    if (Math.abs(a.phase - Math.round(a.phase / Math.PI) * Math.PI) < 1e-9) {
      a.phase = Math.round(a.phase / Math.PI) * Math.PI;
      a.stepping = false;
    }
    return;
  }
  if (Number.isNaN(a.restSince)) a.restSince = now;
  a.rest += dt;
  if (a.autoSettle && a.rest >= SETTLE_AFTER) {
    a.autoSettle = false;
    settle(a);
  }
}

/**
 * Look at a point of the tile grid (`facing` does not change when it is straight above or below on the screen). The
 * person turns there 45° at a time.
 */
export function face(a: Actor, x: number, y: number): void {
  a.autoSettle = false;
  const sdx = x - a.x - (y - a.y);
  // standing, a person turns three-quarters towards the viewer on that side (a step of +x or +y on the grid):
  // a straight side view hides the face behind the hair
  if (sdx > 0.05) {
    a.facing = 1;
    a.heading = { x: 1, y: 0 };
  } else if (sdx < -0.05) {
    a.facing = -1;
    a.heading = { x: 0, y: 1 };
  } else if (x + y > a.x + a.y + 0.05) {
    a.heading = { x: 1, y: 1 };
  } else {
    // straight above on the screen: never the back of the head, three-quarters on the side it already looks to
    settle(a);
    return;
  }
  a.want = octantOf(a.heading.x, a.heading.y);
}

/** Beyond this angle (radians) between the body and somebody it looks at, the body turns too (the head does the rest). */
export const HEAD_REACH = (70 * Math.PI) / 180;

/**
 * Look at a point, the way a person does: the head turns (the engine), the body only when the point lies further
 * round than HEAD_REACH from where the body faces (no turning to and fro as somebody walks past).
 */
export function faceIfFar(a: Actor, x: number, y: number): void {
  const to = Math.atan2(y - a.y, x - a.x);
  if (Math.abs(angleTo(octAngle(a.want), to)) <= HEAD_REACH) return;
  face(a, x, y);
}

/**
 * Standing still, a person turns three-quarters towards the viewer on the side they look to (SE or SW): with these
 * blocky heads a back view is a box of hair, so nobody rests with their back to the camera.
 */
export function settle(a: Actor): void {
  a.autoSettle = false;
  a.heading = a.facing === 1 ? { x: 1, y: 0 } : { x: 0, y: 1 };
  a.want = octantOf(a.heading.x, a.heading.y);
}

/** For an emote (rendered three-quarters only): somebody facing straight at the viewer turns to SE / SW first. */
export function threeQuarter(a: Actor): void {
  if (a.want === 1 || a.oct === 1) settle(a);
}

/**
 * Arrow keys / WASD → a step on the tile grid. The keys mean SCREEN directions: up = away from the viewer
 * (x-1, y-1), right = across the screen (x+1, y-1). Two keys give a step along a row or a column.
 */
export function keysToDelta(k: { up: boolean; down: boolean; left: boolean; right: boolean }): Tile {
  const v = (k.down ? 1 : 0) - (k.up ? 1 : 0);
  const h = (k.right ? 1 : 0) - (k.left ? 1 : 0);
  return { x: Math.sign(v + h), y: Math.sign(v - h) };
}

// ───────────────────────── the player's body: a circle among walls and people ─────────────────────────

/** Somebody the player keeps clear of: where they stand and how near the player may come (centre to centre). */
export interface Body {
  x: number;
  y: number;
  gap: number;
}

/**
 * The solid things a walker's centre stands inside (it was put there, or something was built round it): left alone
 * by its moves, so it walks off them. Null = none (the usual case).
 */
type Inside = readonly Collider[] | null;

function insideAt(x: number, y: number, world: TownWorld): Inside {
  let out: Collider[] | null = null;
  solidsNear(world, x, y, x, y, (c) => {
    if (c.what !== WATER && isInside(c, x, y)) (out ??= []).push(c);
  });
  // put in the water (it should not happen): it walks out, as off anything it stands inside
  if (!onLand(world, x, y)) (out ??= []).push(IN_WATER);
  return out;
}

/** In `Inside`: the walker's middle is in the drawn water, which is then left alone like a thing it stands inside. */
const IN_WATER: Collider = { kind: 'circle', x: 0, y: 0, r: 0, what: 'in-water' };

/**
 * Push a circle (centre x, y; radius r) out of every solid thing it overlaps (core/town/colliders.ts: a post, a trunk,
 * a house, the water's tiles…): along a wall it slides, round a corner or a post it rounds it. What the circle started
 * inside (`inside`) is left alone: it walks off it.
 */
function outOfWalls(x: number, y: number, r: number, world: TownWorld, inside: Inside): Pt2 {
  for (let iter = 0; iter < 3; iter++) {
    let moved = false;
    const ax = x;
    const ay = y;
    solidsNear(world, ax - r, ay - r, ax + r, ay + r, (c) => {
      // the water stops a body at its drawn edge (below), not at its tiles
      if (c.what === WATER || (inside && inside.includes(c))) return;
      const to = pushOut(c, x, y, r);
      if (!to) return;
      x = to.x;
      y = to.y;
      moved = true;
    });
    if (!(inside && inside.includes(IN_WATER))) {
      const dry = shoreStop(world, x, y);
      if (dry) {
        x = dry.x;
        y = dry.y;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return { x, y };
}

/** The circle overlaps nothing solid (but what it stood inside). */
function wallsFree(x: number, y: number, r: number, world: TownWorld, inside: Inside): boolean {
  let free = true;
  solidsNear(world, x - r, y - r, x + r, y + r, (c) => {
    if (free && c.what !== WATER && !(inside && inside.includes(c)) && distanceTo(c, x, y) < r - 1e-6) free = false;
  });
  if (free && !(inside && inside.includes(IN_WATER)) && !onLand(world, x, y)) free = false;
  return free;
}

/** A body of radius `r` fits at (x, y): nothing solid under it (core/town/colliders.ts). */
export function bodyFits(x: number, y: number, r: number, world: TownWorld = TOWN_WORLD): boolean {
  return wallsFree(x, y, r, world, null);
}

/**
 * The nearest point to (x, y) where a body of radius `r` fits (something was built or bought where it stood): rings
 * of points round it, closest first. (x, y) itself when it fits already; null when nothing fits within 4 tiles.
 */
export function nearestFit(x: number, y: number, r: number, world: TownWorld = TOWN_WORLD): Pt2 | null {
  if (wallsFree(x, y, r, world, null)) return { x, y };
  for (let d = 0.05; d <= 4; d += 0.05) {
    const n = Math.max(8, Math.ceil((Math.PI * 2 * d) / 0.05));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d;
      if (wallsFree(px, py, r, world, null)) return { x: px, y: py };
    }
  }
  return null;
}

/** The activities done with something in the hands (a rod, a watering can, a book): only right on their spot. */
export const HELD_ACTIVITIES: ReadonlySet<Activity> = new Set<Activity>(['fish', 'tend', 'read']);
/** How far off its spot (tiles) a held activity is still done there (a nudge by a passer-by is not a move). */
export const SPOT_SLACK = 0.3;

/** A resident with something in the hands who is no longer where they got to (moved off it since). */
function heldOffSpot(r: Resident): boolean {
  const d = r.doing;
  return !!d && d.arrived && HELD_ACTIVITIES.has(d.kind) && !!d.spot && Math.hypot(r.x - d.spot.x, r.y - d.spot.y) > SPOT_SLACK;
}

/**
 * Where a spot remembered from an earlier visit (features/town/townSpot.ts) puts the player in the world as it is NOW
 * (docs/town.md §7 "Moving about"), or null when it is no good any more: off the map, in the drawn water, inside
 * something solid (a house or a construction site put there since: never pushed out of a whole building), or with no
 * room for a body within a tile (a decoration bought beside it is stepped round, as when something is built: nearestFit).
 * Checked against the world given, never trusted from what was stored.
 */
export function spotFits(world: TownWorld, x: number, y: number): Pt2 | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  const rows = world.rows;
  if (y < 0.5 || y > rows.length - 0.5 || x < 0.5 || x > (rows[0]?.length ?? 0) - 0.5) return null;
  if (!onLand(world, x, y) || insideAt(x, y, world)) return null;
  const fit = nearestFit(x, y, PLAYER_RADIUS, world);
  return fit && Math.hypot(fit.x - x, fit.y - y) <= 1 ? fit : null;
}

/**
 * Move a circle of radius `r` by (dx, dy): it slides along walls and round corners and round people (never nearer to
 * anybody than their `gap`, or than it already was), and never into a wall. Pure: the same on the screen and in tests.
 */
export function moveCircle(x: number, y: number, dx: number, dy: number, r: number, world: TownWorld = TOWN_WORLD, people: readonly Body[] = []): Pt2 {
  const inside = insideAt(x, y, world);
  const len = Math.hypot(dx, dy);
  const n = Math.max(1, Math.ceil(len / 0.1));
  let px = x;
  let py = y;
  for (let k = 0; k < n; k++) {
    const sx = px;
    const sy = py;
    let at = outOfWalls(px + dx / n, py + dy / n, r, world, inside);
    // people: pushed out to their gap (never nearer than this sub-step began), then out of the walls again
    for (let pass = 0; pass < 2; pass++) {
      let pushed = false;
      for (const o of people) {
        const was = Math.hypot(o.x - sx, o.y - sy);
        const limit = Math.min(o.gap, was);
        const ox = at.x - o.x;
        const oy = at.y - o.y;
        const d = Math.hypot(ox, oy);
        if (d >= limit - 1e-9) continue;
        if (d < 1e-9) continue;
        at = { x: o.x + (ox / d) * (limit + 1e-6), y: o.y + (oy / d) * (limit + 1e-6) };
        pushed = true;
      }
      if (!pushed) break;
      at = outOfWalls(at.x, at.y, r, world, inside);
    }
    // squeezed between a wall and somebody: this sub-step is not taken
    const bad = people.some((o) => {
      const d = Math.hypot(o.x - at.x, o.y - at.y);
      return d < Math.min(o.gap, Math.hypot(o.x - sx, o.y - sy)) - 1e-9;
    });
    if (bad || !wallsFree(at.x, at.y, r, world, inside)) break;
    // a slide never goes further than the step asked (a push round somebody adds no pace)
    const want = len / n;
    const got = Math.hypot(at.x - sx, at.y - sy);
    if (got > want + 1e-9) {
      const k = want / got;
      const cx = sx + (at.x - sx) * k;
      const cy = sy + (at.y - sy) * k;
      if (wallsFree(cx, cy, r, world, inside) && people.every((o) => Math.hypot(o.x - cx, o.y - cy) >= Math.min(o.gap, Math.hypot(o.x - sx, o.y - sy)) - 1e-9)) at = { x: cx, y: cy };
    }
    px = at.x;
    py = at.y;
  }
  return { x: px, y: py };
}

/**
 * Where a walker of radius `r` really goes when it heads along `u` (a unit vector) from (x, y): `u` itself on open
 * ground; along the wall or round the person it would meet (a slide); and, pressed head-on against a wall's end with
 * a way past just beside it (a corner, a gate), a sidestep into that way (`face` half way between: a step round the
 * corner, never a sideways shuffle).
 */
export function wayAlong(x: number, y: number, u: Pt2, r: number, world: TownWorld = TOWN_WORLD, people: readonly Body[] = [], prefer = 0): { move: Pt2; face: Pt2; blocked: boolean; round?: number } {
  const L = 0.16;
  const px = -u.y;
  const py = u.x;
  const inside = insideAt(x, y, world);
  // already rounding something (`prefer`): on with that until the walk runs free past it. One open step is not
  // that: backing out of the hollow between a bush and a stone, the walk saw the step ahead open and went back in
  if (prefer !== 0) {
    const on = wayRound(x, y, u, r, world, people, prefer, true);
    if (on && on.way) return { move: on.way, face: halfWay(on.way, u), blocked: false, round: on.side };
    prefer = 0;
  }
  // somebody about to be met nearly head on: round them, on the side the walker already leans to (a slide off a
  // circle met straight on would only creep)
  let who: Body | null = null;
  for (const o of people) {
    const ox = o.x - x;
    const oy = o.y - y;
    const d = Math.hypot(ox, oy);
    if (d < o.gap + L && (ox * u.x + oy * u.y) / Math.max(1e-6, d) > 0.7 && (!who || d < Math.hypot(who.x - x, who.y - y))) who = o;
  }
  if (who) {
    const ox = who.x - x;
    const oy = who.y - y;
    const d = Math.max(1e-6, Math.hypot(ox, oy));
    // which side of the way they stand (+ = to the left of it)
    const lean = ox * px + oy * py;
    const sides = Math.abs(lean) > 1e-3 ? [-Math.sign(lean)] : [1, -1];
    for (const side of [...sides, -sides[0]]) {
      // only a side with room to pass them (the body fits beside them there)
      const bx = who.x + px * side * (who.gap + 0.02);
      const by = who.y + py * side * (who.gap + 0.02);
      if (!wallsFree(bx, by, r, world, inside) || people.some((o) => o !== who && Math.hypot(o.x - bx, o.y - by) < o.gap)) continue;
      // the tangent round them on that side, a little forward
      const tx = (-oy / d) * side;
      const ty = (ox / d) * side;
      const k = Math.hypot(tx + u.x * 0.2, ty + u.y * 0.2);
      const mv = { x: (tx + u.x * 0.2) / k, y: (ty + u.y * 0.2) / k };
      const go = moveCircle(x, y, mv.x * L, mv.y * L, r, world, people);
      if (Math.hypot(go.x - x, go.y - y) > 0.5 * L) return { move: mv, face: mv, blocked: false };
    }
  }
  const to = moveCircle(x, y, u.x * L, u.y * L, r, world, people);
  const mx = to.x - x;
  const my = to.y - y;
  const m = Math.hypot(mx, my);
  // free, or a slide (along a wall, round somebody): the body faces the way it really goes. Nearly head-on into a wall
  // (under a third of the way left) is no slide: it stands rather than shoot off along the wall
  if (m > 0.3 * L) {
    // a slide that turns the walk far aside (a round thing met nearly head on) may only lead into the hollow between
    // two things: the way round that really runs free again wins when there is one. A walk already rounding
    // something (`prefer`) keeps to that until the way is plainly open: a gentle slide back toward the hollow it
    // just left would undo it at every other step
    const along = (mx * u.x + my * u.y) / m;
    const open = m > 0.98 * L && along > 0.995;
    if (!open && (prefer !== 0 || along < 0.8)) {
      const round = wayRound(x, y, u, r, world, people, prefer);
      if (round && round.way) return { move: round.way, face: halfWay(round.way, u), blocked: false, round: round.side };
    }
    return { move: { x: mx / m, y: my / m }, face: { x: mx / m, y: my / m }, blocked: false };
  }
  // head on into something small standing in the open (a trunk, a stone, a well, a bench, a clump of them): round it,
  // as anybody would (owner, 2026-11-25: "nhìn thoáng mà đi vào lại bị kẹt"; a walk straight at a tree stood still
  // one time in five). Before the sidestep below: the two chose opposite sides on alternate steps
  const round = wayRound(x, y, u, r, world, people, prefer);
  if (round && round.way) return { move: round.way, face: halfWay(round.way, u), blocked: false, round: round.side };
  // head on into a wall: a way past a little to one side (the corner of a house, a gap in a fence)? Only one that
  // really runs free from there: a sidestep toward a gap too narrow for the body, with the way round on the other
  // side, shuffled left and right on the spot
  for (const s of [0.1, 0.2, 0.3, 0.4]) {
    for (const side of [1, -1]) {
      const ox = x + px * side * s;
      const oy = y + py * side * s;
      if (!wallsFree(ox, oy, r, world, inside) || people.some((o) => Math.hypot(o.x - ox, o.y - oy) < o.gap)) continue;
      // the sidestep itself must be clear, and from there the way on
      const side1 = moveCircle(x, y, px * side * s, py * side * s, r, world, people);
      if (Math.hypot(side1.x - ox, side1.y - oy) > 0.02) continue;
      if (!runsFree(ox, oy, u, r, world, people)) continue;
      const k = Math.hypot(px * side + u.x * 0.35, py * side + u.y * 0.35);
      const move = { x: (px * side + u.x * 0.35) / k, y: (py * side + u.y * 0.35) / k };
      // the body turns half way into the sidestep (a step round the corner, not a sideways shuffle)
      const f = Math.hypot(move.x + u.x, move.y + u.y);
      return { move, face: { x: (move.x + u.x) / f, y: (move.y + u.y) / f }, blocked: false };
    }
  }
  return { move: u, face: u, blocked: true };
}

/**
 * Where the body looks while it steps along `way` round something, heading for `u`: half way between the two (a
 * step round, not a turn away and back). The feet go exactly along `way`: the way round was tried out step by step,
 * and a body that first had to turn onto it overshot and circled.
 */
function halfWay(way: Pt2, u: Pt2): Pt2 {
  const x = way.x + u.x;
  const y = way.y + u.y;
  const k = Math.hypot(x, y);
  return k > 0.2 ? { x: x / k, y: y / k } : way;
}

/**
 * A wall: what a walker stands at instead of rounding it. The water and the map's edge, and anything big (a house, a
 * site's fence, the pavilion, the lighthouse); a lamp post, a pot or a bench by a house's door is not, whoever owns it.
 */
function isWall(c: Collider): boolean {
  if (c.what === 'ground' || c.what === 'edge' || c.what === WATER) return true;
  return c.kind === 'circle' ? c.r > ROUND_MOST : Math.max(c.x1 - c.x0, c.y1 - c.y0) > ROUND_LONG;
}
/** The biggest round thing a walk rounds by itself (tiles, its radius): a boulder is 0.78, the pavilion 0.97. */
const ROUND_MOST = 0.8;
/** The longest box it rounds (tiles): a bench is 0.74, a market stall under 1.2; the bus shelter (1.4) is a building. */
const ROUND_LONG = 1.25;

/** A walker's probing step (tiles), as wayAlong's. */
const PROBE = 0.16;
/** How far to the side a walk goes to round what is in its way (tiles): a boulder or a clump of trees, not a house. */
const ROUND_REACH = 1.6;
/** How far back a walk goes to get round (tiles). */
const ROUND_BACK = 0.8;

/** Two steps straight along `u` from (x, y) are open (nothing pushes the body aside). */
function runsFree(x: number, y: number, u: Pt2, r: number, world: TownWorld, people: readonly Body[]): boolean {
  for (let i = 0; i < 2; i++) {
    const on = moveCircle(x, y, u.x * PROBE, u.y * PROBE, r, world, people);
    if ((on.x - x) * u.x + (on.y - y) * u.y < 0.9 * PROBE || Math.abs((on.x - x) * -u.y + (on.y - y) * u.x) > 0.02) return false;
    x = on.x;
    y = on.y;
  }
  return true;
}

/**
 * The way round what stops a walker heading along `u` (a unit vector), or null: a thing that stands in the open (when
 * only walls are in the way (isWall: a house, a site's fence, the water, the map's edge), the walker stands), and only when
 * the walk really runs free again past it, within ROUND_REACH to the side and ROUND_BACK back. The walk is tried
 * out: straight on where that is open, else along the thing with it on the other hand, turning as far as it must
 * (round a clump, out of the hollow between a tree and a stone). The side the thing does not lean to first, so a walk
 * a little left of a trunk goes round its left; `prefer` (the side a walk is already rounding by, ±1) goes before
 * that, so a walk between two things does not change its mind at every step. `going` = the walk is already on its
 * way round: tried out even when the next step is open (the thing may be a step further on), and `way` null means
 * the way on now runs free.
 */
function wayRound(x: number, y: number, u: Pt2, r: number, world: TownWorld, people: readonly Body[], prefer = 0, going = false): { way: Pt2 | null; side: number } | null {
  const L = PROBE;
  const px = -u.y;
  const py = u.x;
  // what stands in the way one step on
  const ax = x + u.x * L;
  const ay = y + u.y * L;
  let lean = 0;
  let small = false;
  solidsNear(world, ax - r, ay - r, ax + r, ay + r, (c) => {
    if (distanceTo(c, ax, ay) >= r) return;
    if (isWall(c)) return;
    small = true;
    const cx = c.kind === 'circle' ? c.x : (c.x0 + c.x1) / 2;
    const cy = c.kind === 'circle' ? c.y : (c.y0 + c.y1) / 2;
    lean += (cx - x) * px + (cy - y) * py;
  });
  if (!small && !going) return null;
  const first = prefer > 0 ? 1 : prefer < 0 ? -1 : Math.abs(lean) > 1e-3 ? -Math.sign(lean) : 1;
  for (const side of [first, -first]) {
    // along the thing, turning further from the way when a nearer turn is shut: 79°, 90°, 117°, 135°, 160° to that
    // side (the last backs out of a hollow that opens only the way the walk came)
    const turns: Pt2[] = [0.2, 0, -0.5, -1, -2.75].map((f) => {
      const k = Math.hypot(px * side + u.x * f, py * side + u.y * f);
      return { x: (px * side + u.x * f) / k, y: (py * side + u.y * f) / k };
    });
    let qx = x;
    let qy = y;
    let free = 0;
    let begin: Pt2 | null = null;
    let ok = false;
    for (let i = 0; i < 48; i++) {
      const on = moveCircle(qx, qy, u.x * L, u.y * L, r, world, people);
      if ((on.x - qx) * u.x + (on.y - qy) * u.y > 0.9 * L) {
        qx = on.x;
        qy = on.y;
        if (++free >= 3 && (qx - x) * u.x + (qy - y) * u.y > 0.3) {
          ok = true;
          break;
        }
        continue;
      }
      free = 0;
      let went = false;
      for (const d of turns) {
        const to = moveCircle(qx, qy, d.x * L, d.y * L, r, world, people);
        if (Math.hypot(to.x - qx, to.y - qy) < 0.6 * L) continue;
        begin ??= d;
        qx = to.x;
        qy = to.y;
        went = true;
        break;
      }
      if (!went || Math.abs((qx - x) * px + (qy - y) * py) > ROUND_REACH || (qx - x) * u.x + (qy - y) * u.y < -ROUND_BACK) break;
    }
    if (ok && (begin || going)) return { way: begin, side: begin ? side : 0 };
  }
  return null;
}

/**
 * Cut a walk short: stop at the next tile centre ahead (a resident called to talk, keys taking over a click walk),
 * or at the point being walked to. Only a centre AHEAD on the way (within 45° of it) will do: the tile under the
 * walker is still the one it is leaving for the first part of a step, and its centre lies behind (turning round to
 * walk back to it, then round again, was a jerky about-face).
 */
function stopAhead(a: Actor, world: TownWorld): void {
  if (a.path.length === 0) return;
  const c = centre(a.path[0]);
  const d = Math.hypot(c.x - a.x, c.y - a.y);
  if (d <= 0.75) {
    a.path.length = 1;
    return;
  }
  const ux = (c.x - a.x) / d;
  const uy = (c.y - a.y) / d;
  for (let s = 0.25; s < d - 0.25; s += 0.25) {
    const t = { x: Math.floor(a.x + ux * s), y: Math.floor(a.y + uy * s) };
    const along = (t.x + 0.5 - a.x) * ux + (t.y + 0.5 - a.y) * uy;
    const side = Math.abs((t.x + 0.5 - a.x) * uy - (t.y + 0.5 - a.y) * ux);
    if (along < 0.1 || side > along) continue;
    if (walkable(t, world) && lineClear(a.x, a.y, t.x + 0.5, t.y + 0.5, world)) {
      a.path = [t];
      return;
    }
  }
  a.path = [a.path[0]];
}

/** How big each town project's piece is on the ground (three/scene/props3d.ts buildProject); none on the water. */
const PROJECT_HALF: Readonly<Record<string, { x: number; y0: number; y1: number }>> = {
  'proj-clock-tower': { x: 0.35, y0: -0.35, y1: 0.35 },
  'proj-festival': { x: 0.8, y0: -0.5, y1: 0.5 },
  'proj-garden': { x: 0.9, y0: -0.9, y1: 0.9 },
  // Westbay's hideout (data/city/hideout.ts), shut or lived in: its walls
  [HIDEOUT_LET]: HIDEOUT_HALF,
  [HIDEOUT_HOME]: HIDEOUT_HALF,
  // Westbay's repair garage (data/city/garageShop.ts)
  [GARAGE_DECOR]: GARAGE_HALF,
  // the learner's house (data/townHomeSite.ts): its walls, or the fence round the lot for sale
  [HOME_FOR_SALE]: HOME_HALF,
  [HOME_BUILT]: HOME_HALF,
  // the statue of "Thử thách tuần" (data/motivationSites.ts): its pedestal
  ...Object.fromEntries(STATUE_TIERS.map((t) => [statueId(t), STATUE_HALF])),
};

/** The colliders of the town projects built and of Westbay's own pieces (engine/extraDecor.ts extraDecorSpots). */
export function projectColliders(ids: readonly string[] | undefined): Collider[] {
  const out: Collider[] = [];
  for (const id of ids ?? []) {
    const h = PROJECT_HALF[id];
    if (!h) continue;
    (extraDecorSpots(id) ?? []).forEach((s, i) => out.push({ kind: 'box', x0: s.at.x - h.x, y0: s.at.y + h.y0, x1: s.at.x + h.x, y1: s.at.y + h.y1, what: `proj:${id}:${i}` }));
  }
  return out;
}

/** The tiles ("x,y") whose centre is nearer than `near` to any of these people. */
export function crowdedTiles(people: readonly Pt2[], near: number): Set<string> {
  const out = new Set<string>();
  for (const o of people)
    for (let y = Math.floor(o.y - near - 0.5); y <= Math.ceil(o.y + near); y++)
      for (let x = Math.floor(o.x - near - 0.5); x <= Math.ceil(o.x + near); x++) if (Math.hypot(o.x - x - 0.5, o.y - y - 0.5) < near) out.add(`${x},${y}`);
  return out;
}

export class TownSim {
  /** The town as it stands now (core/town/colliders.ts walkWorld: what is built and bought blocks the way). */
  world: TownWorld;
  /** The town as given, before any state. */
  private readonly base: TownWorld;
  private readonly rng: () => number;
  readonly player: Actor;
  /**
   * Things the player keeps clear of that the sim does not move (Westbay's traffic and the posts of its lights:
   * features/town/streets): set each frame by whoever moves them. Bodies, so they stop the player as people do.
   */
  extraBodies: readonly Body[] = [];
  /** Who walks this frame (passOncoming): one array, refilled, not a new one every frame. */
  private readonly oncomingScratch: Actor[] = [];
  /** Residents in town (built places only), by place id. */
  readonly residents = new Map<PlaceId, Resident>();
  cat: Cat | null = null;
  /** Seconds since the sim began (the idle loops start from it). */
  time = 0;
  private built = new Set<string>();
  private sites: Set<string> | null = null;
  private errand: Errand | null = null;
  /** The way the keys steer the player (a unit vector on the tile grid), null = no key held. */
  private steerDir: Pt2 | null = null;
  /** The player's intended pace along the body (tiles/s; `player.v` is the pace really made). */
  private drive = 0;
  /** Seconds a held key has pushed into somebody standing in the way; seconds a click walk has made no way. */
  private pushFor = 0;
  private stallFor = 0;
  /** The side (±1) the player is rounding something by (wayAlong `round`); 0 while the way is straight. */
  private roundSide = 0;
  /** Where the player is walking to (for the marker on the ground), if anywhere. */
  goal: Tile | null = null;
  /** The resident in a conversation with the player: the others keep their distance and stop strolling. */
  private talking: PlaceId | null = null;
  /** Sim time the player's click walk last looked for a way round somebody in it. */
  private repathAt = -Infinity;
  /** Somebody the player's click walk squeezes past (SQUEEZE_AFTER): not in its way, and no gap kept to them. */
  private squeeze: Actor | null = null;
  /** Shift held (run), and the click walk being long enough to run (RUN_FAR). */
  private running = false;
  /** The pace while riding (setRideSpeed); null = on foot. */
  private rideSpeed: number | null = null;
  /** The body of what is ridden, when it is long (setRideBody); null = the rider's circle is all. */
  private rideBody: readonly RidePart[] | null = null;
  /** Where its parts are, as bodies the others keep clear of (othersOf): set as the player moves. */
  private rideActors: Actor[] = [];
  /** How a vehicle ridden holds the road (setGrip: core/town/skyRules.ts rideGrip, wet roads). Walking ignores it. */
  private grip = { turn: 1, stop: 0 };
  private errandRun = false;
  /** Everyday life (docs/town.md §7 "Life"): everybody in town from the first day, schedules, passers-by. */
  readonly life: boolean;
  private readonly clock: () => number;
  /** What the engine shows of the sim's life this frame (waves, nods, "…" bubbles); it empties the list. */
  readonly events: SimEvent[] = [];
  /** The passers-by (life). */
  readonly folk: Folk[] = [];
  /** What is held: seats, chat spots, places to stand, by key → who holds it. */
  private claims = new Map<string, string>();
  private decorations = new Set<string>();
  /** The steps the town has grown (core/town/grow.ts): nobody stands at a stall of a corner not come yet. */
  private grown = GROW_ALL;
  /** The resident the main button suggests: never goes inside (the player is sent to them). */
  private hinted: PlaceId | null = null;
  /** Per place: what floats over their head (story / relisten → they wait at the talk's spot, not out on an errand). */
  private markers: Readonly<Record<string, Marker>> = {};
  /** Tile a waiting episode's resident already stands on (the talk), when the page knows it. */
  private meet: Readonly<Record<string, Tile>> = {};
  /** Residents placed at their first activity at once (the town is already alive when the page opens). */
  private seeded = false;
  /** Residents hurrying to a staged talk (gather), with the pace they had before. */
  private readonly hurried = new Map<string, number>();

  constructor(world: TownWorld = TOWN_WORLD, rng: () => number = Math.random, start?: Tile, opts: SimOptions = {}) {
    this.world = world;
    this.base = world;
    this.rng = rng;
    this.life = !!opts.life && !!world.life;
    this.clock = opts.clock ?? (() => lifeMinutes());
    const at = start && walkable(start, world) ? start : world.start;
    this.player = makeActor('player', 'player', at, PLAYER_SPEED, personStride('player'));
    if (this.life) {
      for (let i = 0; i < FOLK_POOL; i++) {
        const base = FOLK_BASES[i % FOLK_BASES.length];
        const kid = FOLK_KIDS.has(i);
        const f: Folk = {
          ...makeActor(`folk${i}`, 'folk', world.start, kid ? KID_SPEED : RESIDENT_SPEED * (1 + this.rng() * 0.25), personStride(base) * (kid ? KID_SCALE : 1)),
          kind: 'folk',
          base,
          look: i,
          kid,
          hidden: true,
          route: [],
          pauseIn: 0,
          spawnIn: 0,
        };
        this.folk.push(f);
      }
    }
  }

  /** The resident the main button suggests (life: they stay out on the street to be found). */
  setHint(id: PlaceId | null): void {
    this.hinted = id;
    const r = id ? this.residents.get(id) : null;
    if (r && r.doing?.kind === 'inside') this.endDoing(r);
    // the town just opened: the suggested resident is found by their own door, not across the island on an errand
    // (easy to find; the camera only follows the player)
    if (r && this.time < HINT_HOME_UNTIL && !r.hidden && !r.engaged && Math.hypot(r.x - this.player.x, r.y - this.player.y) > HINT_HOME_FAR) {
      this.endDoing(r);
      this.begin(r, 'home', true);
    }
    // a waiting episode: keep them at the door where it is told (owner 2026-12-01: not street talk out on a path)
    if (r && (this.storyWaiting(r.place.id) || this.markers[r.place.id] === 'delivery')) this.keepAtStoryDoor(r);
  }

  /** An episode or re-listen waits: they must be found where that talk happens, not halfway across town. */
  private storyWaiting(id: string): boolean {
    const m = this.markers[id];
    return m === 'story' || m === 'relisten';
  }

  /** Kept on a stand of their own (findWaitStands): an episode waits, or a lodger the order carried is for (the plaza). */
  private waitsOut(r: Resident): boolean {
    return this.storyWaiting(r.place.id) || (r.lodger && this.markers[r.place.id] === 'delivery');
  }

  /** Keep a waiting resident on the talk's tile. Already there: stay. Anywhere else: put there at once (no walk). */
  private keepAtStoryDoor(r: Resident): void {
    if (r.engaged) return;
    if (r.hidden || r.doing?.kind === 'inside') this.endDoing(r);
    const stand = this.storyStandTile(r);
    const at = { x: stand.x + 0.5, y: stand.y + 0.5 };
    const there = sameTile(r.tile, stand) && Math.hypot(r.x - at.x, r.y - at.y) < 0.2 && (!r.doing || r.doing.kind === 'home');
    if (there) {
      if (r.doing?.kind === 'home' && r.doing.at && !sameTile(r.doing.at, stand)) r.doing.at = { ...stand };
      return;
    }
    this.endDoing(r);
    this.begin(r, 'home', true);
  }

  /**
   * Where a waiting-episode resident stands so the talk still stages at the door, without piling every lodger on
   * the same tile (owner 2026-12-01: "đứng một đống… chồng chéo overlap").
   */
  private storyStandTile(r: Resident): Tile {
    const waits = this.waitStands().get(r.place.id);
    return waits ? { ...waits } : (r.lodger ? this.lodgerStand(r) : { ...r.place.door });
  }

  /**
   * Where everybody with a waiting episode stands, each on a tile of their own (owner, 2026-12-05, a picture of two
   * lodgers standing inside each other at the inn, "Sarah · ở nhà trọ"): the talk's own tile (StageState.meet, already
   * spread by staging.ts assignStands), or a free one round it when it is taken; a resident at home by their door; a
   * lodger with nothing pinned on the inn's yard and ring, by their order, never one somebody else waits on. The same
   * answer every frame (nothing here looks at where anybody stands now), so nobody hops from spot to spot.
   */
  private waitStands(): Map<string, Tile> {
    // (worked out once a step: each of those waiting asks, every step)
    if (this.waits && this.waits.at === this.time && this.waits.markers === this.markers && this.waits.meet === this.meet && this.waits.world === this.world && this.waits.n === this.residents.size) return this.waits.stands;
    const stands = this.findWaitStands();
    this.waits = { at: this.time, markers: this.markers, meet: this.meet, world: this.world, n: this.residents.size, stands };
    return stands;
  }
  private waits: { at: number; markers: unknown; meet: unknown; world: unknown; n: number; stands: Map<string, Tile> } | null = null;

  private findWaitStands(): Map<string, Tile> {
    const out = new Map<string, Tile>();
    const used = new Set<string>();
    const key = (t: Tile) => `${t.x},${t.y}`;
    const take = (id: string, t: Tile) => {
      out.set(id, { ...t });
      used.add(key(t));
    };
    const waiting = [...this.residents.values()].filter((r) => this.storyWaiting(r.place.id)).sort((a, b) => a.index - b.index);
    for (const r of waiting) {
      const pinned = this.meet[r.place.id];
      if (!pinned || !walkable(pinned, this.world)) continue;
      const free = WAIT_SPREAD.map(([dx, dy]) => ({ x: pinned.x + dx, y: pinned.y + dy })).find((t) => !used.has(key(t)) && walkable(t, this.world));
      if (free) take(r.place.id, free);
    }
    for (const r of waiting) {
      if (out.has(r.place.id) || r.lodger) continue;
      take(r.place.id, r.place.door);
    }
    // a lodger with an order in hand stands out on the plaza, not in the boarding house (owner 2026-12-13)
    const plaza = this.world.plaza;
    const outside = [...this.residents.values()].filter((r) => r.lodger && this.markers[r.place.id] === 'delivery').sort((a, b) => a.index - b.index);
    for (const r of outside) {
      const free = WAIT_SPREAD.map(([dx, dy]) => ({ x: Math.floor(plaza.x) + dx, y: Math.floor(plaza.y) + dy })).find((t) => !used.has(key(t)) && walkable(t, this.world));
      if (free) take(r.place.id, free);
    }
    const stands = this.innStands();
    for (const r of waiting) {
      if (out.has(r.place.id) || !r.lodger || stands.length === 0) continue;
      for (let i = 0; i < stands.length; i++) {
        const t = stands[(r.index + i) % stands.length];
        if (used.has(key(t))) continue;
        take(r.place.id, t);
        break;
      }
    }
    return out;
  }

  /** A lodger whose waiting talk is not at the inn (they stand at that talk, so the tag does not say "nhà trọ"). */
  waitsAwayFromInn(id: string): boolean {
    const t = this.meet[id];
    const door = this.world.life?.inn.door;
    if (!t || !door) return false;
    return Math.hypot(t.x - door.x, t.y - door.y) > 6;
  }

  /**
   * Residents appear with their place and leave with it (life: everybody is in town, lodging until then); the cat
   * comes when bought. What is built and bought blocks the way from now on (walkWorld); whoever stood where it went up
   * steps out to the nearest free spot (`makeRoom`).
   */
  setState(state: Pick<StageState, 'built' | 'decorations' | 'sites' | 'extraDecor' | 'meet' | 'grown'> & { marker?: StageState['marker'] }): void {
    this.built = new Set(state.built);
    this.sites = state.sites ? new Set(state.sites) : null;
    this.decorations = new Set(state.decorations);
    this.grown = state.grown ?? GROW_ALL;
    if (state.marker) this.markers = state.marker;
    if (state.meet) this.meet = state.meet;
    const walk: WalkState = { built: state.built, sites: state.sites, decorations: state.decorations, extraDecor: state.extraDecor, grown: state.grown };
    const was = this.world;
    // (no blocks over the woods any more: a tree stops a body at its trunk only, and a body passes between any two,
    // colliders.ts TREE_R. Until 2026-11-25 a tree beside another shut its whole tile, unseen: "nhìn thoáng mà kẹt")
    this.world = walkWorld(this.base, walk, projectColliders(state.extraDecor));
    if (this.world !== was) this.makeRoom();
    // (a guest: somebody here without a place of their own, TownWorld.guests: always here, never a lodger)
    const places = this.world.places;
    const everyone = this.world.guests?.length ? [...places, ...this.world.guests] : places;
    everyone.forEach((p, index) => {
      const guest = index >= places.length;
      const has = this.residents.has(p.id);
      const here = guest || this.life || this.built.has(p.id);
      if (here && !has) {
        const lodger = !guest && !this.built.has(p.id);
        const home = lodger ? this.yardSpot(index) : p.spot;
        const r: Resident = {
          ...makeActor(p.id, 'resident', home, RESIDENT_SPEED * (0.9 + this.rng() * 0.2), personStride(p.id)),
          kind: 'resident',
          place: p,
          wanderIn: 3 + this.rng() * 8,
          lookIn: 2 + this.rng() * 4,
          engaged: false,
          avoid: null,
          closeFor: 0,
          home,
          lodger,
          doing: null,
          // (a staying guest away when the town opens: WorldPlace.away, TownSim.setAway)
          hidden: !!(guest && p.stay && p.away),
          seat: null,
          waveIn: 2 + this.rng() * 6,
          sawPlayer: false,
          index,
        };
        // everybody breathes at their own moment
        r.restSince = this.time - this.rng() * 1.3;
        // look towards the middle of town
        face(r, this.world.plaza.x, this.world.plaza.y);
        r.oct = r.want;
        this.residents.set(p.id, r);
      } else if (!here && has) {
        this.residents.delete(p.id);
      } else if (has) {
        const r = this.residents.get(p.id)!;
        const lodger = !guest && !this.built.has(p.id);
        if (r.lodger !== lodger) {
          // their house was built: they move in (and the other way, a reset: back to the boarding house)
          r.lodger = lodger;
          r.home = lodger ? this.yardSpot(index) : p.spot;
          if (r.doing && !r.engaged) this.endDoing(r);
        }
      }
    });
    if (this.life && !this.seeded) {
      this.seedLife();
      this.seeded = true;
    }
    // after lodger / home are up to date: anybody whose episode is due already stands where that talk happens
    for (const r of this.residents.values()) {
      if (this.waitsOut(r)) this.keepAtStoryDoor(r);
    }
    const wantsCat = state.decorations.includes('cat');
    if (wantsCat && !this.cat) {
      const spot = this.world.decorations.cat[0] ?? centre(this.world.start);
      const tile = nearestWalkable({ x: Math.floor(spot.x), y: Math.floor(spot.y) }, this.world) ?? this.world.start;
      this.cat = { ...makeActor('cat', 'cat', tile, CAT_SPEED, CAT_STRIDE), kind: 'cat', sitFor: 2, sit: 1, sitSince: this.time - this.rng() * 2, closeFor: 0 };
      this.cat.oct = this.cat.want = 0;
    } else if (!wantsCat) {
      this.cat = null;
    }
  }

  /**
   * Something went up (a house built, a decoration bought): nobody is left inside it. The player's body steps out to
   * the nearest spot it fits and a click walk through it is planned again; a resident, the cat or a passer-by on a
   * tile now closed steps to the nearest open one and starts afresh (a walk through it is dropped). Seated people and
   * those inside stay.
   */
  private makeRoom(): void {
    const p = this.player;
    const fit = nearestFit(p.x, p.y, PLAYER_RADIUS, this.world);
    if (fit && (fit.x !== p.x || fit.y !== p.y)) {
      p.x = fit.x;
      p.y = fit.y;
      p.tile = tileOf(fit);
    }
    const shut = (t: Tile) => !openAt(t.x + 0.5, t.y + 0.5, this.world);
    if (p.path.some(shut)) {
      const e = this.errand;
      const path = e ? this.playerPathTo(e.target, e.at ?? null) : [];
      if (path.length > 0) p.path = path;
      else {
        p.path = [];
        this.cancelErrand();
      }
    }
    const others: Actor[] = [...this.residents.values(), ...this.folk];
    if (this.cat) others.push(this.cat);
    for (const a of others) {
      if ((a as Resident).hidden || (a as Resident).seat) continue;
      const blocked = !openAt(a.x, a.y, this.world);
      if (!blocked && !a.path.some(shut)) continue;
      if (blocked) {
        const t = nearestWalkable(tileOf({ x: a.x, y: a.y }), this.world, tileOf({ x: a.x, y: a.y }));
        if (t) {
          a.x = t.x + 0.5;
          a.y = t.y + 0.5;
          a.tile = { ...t };
        }
      }
      a.path = [];
      a.moving = false;
      a.v = 0;
      a.land = null;
      a.stepping = false;
      const r = a as Resident;
      if (r.kind === 'resident' && r.doing && !r.engaged) this.endDoing(r);
    }
  }

  isBuilt(id: string): boolean {
    return this.built.has(id);
  }

  /** An empty lot shown as a construction site (one of the next to build): it can be clicked and built from the world. */
  isSite(id: string): boolean {
    return !this.built.has(id) && (this.sites === null || this.sites.has(id));
  }

  actor(id: string): Actor | null {
    if (id === 'player') return this.player;
    if (id === 'cat') return this.cat;
    if (id.startsWith('folk')) return this.folk.find((f) => f.id === id && !f.hidden) ?? null;
    const r = this.residents.get(id as PlaceId);
    return r && !r.hidden ? r : null;
  }

  // ───────────────────────── the player ─────────────────────────

  /** Walk to a tile (or to the nearest walkable one; somebody standing there: the nearest free tile by them). `at`: exact point on the pier past the last tile. */
  walkToTile(tile: Tile, then?: () => void, at?: Pt2): boolean {
    let target = nearestWalkable(tile, this.world, this.player.tile);
    if (!target) return false;
    if (this.occupied(target, this.player)) {
      // never walk onto a person: the free neighbour nearest to the player
      const p = this.player;
      let best: Tile | null = null;
      let bestD = Infinity;
      for (const d of NEIGHBOURS) {
        const c = { x: target.x + d.x, y: target.y + d.y };
        if (!walkable(c, this.world) || this.occupied(c, p)) continue;
        const dist = Math.hypot(c.x + 0.5 - p.x, c.y + 0.5 - p.y);
        if (dist < bestD) {
          best = c;
          bestD = dist;
        }
      }
      if (best) target = best;
    }
    this.release();
    const deck = at && onDeck(this.world, at.x, at.y) && bodyFits(at.x, at.y, BODY_RADIUS, this.world) ? at : undefined;
    return this.send(target, { kind: 'tile', tile: target }, then, deck);
  }

  /**
   * Walk up to a resident and stop beside them. The resident waits. `then` runs once, on arrival (at once when the
   * player already stands next to them). False when the resident is not in town or cannot be reached.
   */
  walkToResident(id: PlaceId, then?: () => void): boolean {
    const r = this.residents.get(id);
    if (!r) return false;
    this.release();
    // whatever they were doing waits: up from the bench, out of the door
    this.wake(r);
    r.engaged = true;
    // the resident finishes the step they are in and stays there
    stopAhead(r, this.world);
    const at = tileOf(centre(r.path[r.path.length - 1] ?? r.tile));
    // where they will stand (not always a tile centre: a stroll given up halfway stops where it was)
    const stand = r.path.length > 0 ? centre(r.path[r.path.length - 1]) : { x: r.x, y: r.y };
    const from = this.from();
    let best: Tile | null = null;
    let bestLen = Infinity;
    for (const d of TALK_SPOTS) {
      const c = { x: at.x + d.x, y: at.y + d.y };
      if (!walkable(c, this.world)) continue;
      // a spot whose centre is right by them (they stand near the edge of their tile): the player could not get there
      // without walking into them (step keeps MIN_GAP), and would wait there for good
      if (Math.hypot(c.x + 0.5 - stand.x, c.y + 0.5 - stand.y) < 0.85) continue;
      const here = sameTile(c, from);
      // never a spot somebody else stands on (two people in one spot read as one with two heads)
      if (!here && this.occupied(c, this.player, id)) continue;
      const steps = here ? 0 : findPath(from, c, this.world).length || Infinity;
      // nor a spot whose way leads past them (they wait for the talk: they would not step aside)
      if (!here && steps < bestLen && passes(this.player, this.playerPath(c), centre(at)) < PASS) continue;
      // where the two stand apart on the screen (talkSpotCost); away from the others; already standing there, stay
      const len = steps + talkSpotCost(d) + (!here && this.crowded(c, id) ? 6 : 0);
      if (len < bestLen) {
        best = c;
        bestLen = len;
      }
    }
    if (!best) {
      r.engaged = false;
      return false;
    }
    if (!this.send(best, { kind: 'talk', placeId: id }, then)) return false;
    this.closeIn(stand, id);
    return true;
  }

  /**
   * Walk to an activity's spot (the pier, the farm field, the egg kiosk, the boarding house's door, the notice board)
   * and look at it; `then` runs on arrival. Whoever stands right there makes way. False when there is no way.
   */
  walkToActivity(id: ActivitySpotId, then?: () => void): boolean {
    const spot: ActivitySpot | undefined = this.world.activities?.[id];
    if (!spot) return false;
    this.release();
    for (const o of this.othersOf(this.player)) {
      if (Math.hypot(o.x - spot.stand.x - 0.5, o.y - spot.stand.y - 0.5) >= 0.8) continue;
      if (o.kind === 'resident') this.endDoing(o as Resident);
      if (o.path.length === 0) this.stepAside(o, this.player, [spot.stand]);
    }
    const look = () => {
      face(this.player, spot.look.x, spot.look.y);
      // an activity is done looking at it, even with the back to the viewer
      this.player.want = octantOf(spot.look.x - this.player.x, spot.look.y - this.player.y);
      then?.();
    };
    return this.send(spot.stand, { kind: 'activity', id }, look);
  }

  /** Walk to the door of a place (an empty lot's gate). */
  walkToDoor(id: PlaceId, then?: () => void): boolean {
    const p = this.world.places.find((q) => q.id === id);
    if (!p) return false;
    this.release();
    return this.send(p.door, { kind: this.built.has(id) ? 'talk' : 'lot', placeId: id }, then);
  }

  /**
   * Keys held: the way to go, any direction on the tile grid (the engine turns the screen's arrows with the camera),
   * null (or zero) = no key. The player goes that way at once, continuously (no tile to tile), and stops where they
   * are when it is let go. Taking the keys cancels a click walk at once.
   */
  steer(dir: Pt2 | null): void {
    const l = dir ? Math.hypot(dir.x, dir.y) : 0;
    if (!dir || l < 1e-6) {
      this.steerDir = null;
      return;
    }
    this.steerDir = { x: dir.x / l, y: dir.y / l };
    if (this.errand || this.player.path.length > 0) {
      this.cancelErrand();
      this.player.path = [];
    }
  }

  /** The keys as a step on the tile grid (keysToDelta): steer that way. */
  hold(delta: Tile): void {
    this.steer(delta.x === 0 && delta.y === 0 ? null : delta);
  }

  /** The way the keys steer now (a unit vector), or null. */
  get steering(): Pt2 | null {
    return this.steerDir;
  }

  /** Riding (engine3d: a bike, a scooter, a car, a horse): the player's pace whatever the walk (tiles/s); null = on foot. */
  /** Wet roads (core/town/skyRules.ts rideGrip): a vehicle ridden turns slower and takes longer to stop. */
  setGrip(g: { turn: number; stop: number }): void {
    this.grip = { turn: Math.max(0.2, Math.min(1, g.turn)), stop: Math.max(0, Math.min(2, g.stop)) };
  }

  setRideSpeed(speed: number | null): void {
    this.rideSpeed = speed;
  }

  /** Riding something long (a horse): its body (RidePart); null = on foot, or on something the rider's circle covers. */
  setRideBody(parts: readonly RidePart[] | null): void {
    this.rideBody = parts && parts.length > 0 ? parts : null;
    this.placeRideActors();
  }

  /** Whether the body ridden fits with the rider at (x, y) facing `yaw`: clear of walls and of `bodies`. */
  private rideFits(x: number, y: number, yaw: number, bodies: readonly Body[]): boolean {
    const parts = this.rideBody;
    if (!parts) return true;
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    for (const q of parts) {
      const px = x + c * q.along;
      const py = y + s * q.along;
      if (!wallsFree(px, py, q.r, this.world, null)) return false;
      // (a body's gap is between two middles of people: from a part, its own radius instead of a body's)
      for (const o of bodies) if (Math.hypot(o.x - px, o.y - py) < o.gap - BODY_RADIUS + q.r) return false;
    }
    return true;
  }

  /** Where the parts of the long body ridden are now, with their radii (setRideBody); none on foot or on anything short. */
  rideParts(): { x: number; y: number; r: number }[] {
    return this.rideActors.map((a) => ({ x: a.x, y: a.y, r: (a.gap ?? BODY_RADIUS) - BODY_RADIUS }));
  }

  /** The body ridden's parts where the player is now, for the others to keep clear of. */
  private placeRideActors(): void {
    const parts = this.rideBody;
    if (!parts) {
      this.rideActors = [];
      return;
    }
    const p = this.player;
    const yaw = p.yaw ?? octAngle(p.oct);
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    this.rideActors = parts.map((q, i) => ({ ...p, id: `${p.id}:ride${i}`, x: p.x + c * q.along, y: p.y + s * q.along, path: [], gap: q.r + BODY_RADIUS }));
  }

  /** Shift held: the player runs (keys and clicks). */
  setRun(on: boolean): void {
    this.running = on;
  }

  /**
   * The last point of a walk up to somebody standing at `at`: moved in along the way to TALK_GAP from them (two
   * people talking stand about a tile apart), when that spot is open and the way there clear (of walls, and of
   * resident `who` standing at `at` and everybody else: a last leg through them could never be walked).
   */
  private closeIn(at: Pt2, who: PlaceId): void {
    const p = this.player;
    const e = this.errand;
    const last = p.path[p.path.length - 1];
    if (!e || !last) return;
    const c = centre(last);
    const d = Math.hypot(c.x - at.x, c.y - at.y);
    if (d <= TALK_GAP + 0.02) return;
    const x = at.x + ((c.x - at.x) * TALK_GAP) / d;
    const y = at.y + ((c.y - at.y) * TALK_GAP) / d;
    const prev = p.path.length > 1 ? centre(p.path[p.path.length - 2]) : { x: p.x, y: p.y };
    const t = tileOf({ x, y });
    const people = [...this.peopleExcept(p, who), at];
    if (!walkable(t, this.world) || !lineClear(prev.x, prev.y, x, y, this.world, people)) return;
    p.path[p.path.length - 1] = { x: x - 0.5, y: y - 0.5 };
    e.target = t;
    e.at = { x, y };
    this.goal = t;
  }

  /** Let go of the resident being talked to: they wander again (at their own pace: a staged walk hurried them). */
  release(): void {
    for (const r of this.residents.values()) r.engaged = false;
    for (const [id, speed] of this.hurried) {
      const r = this.residents.get(id as PlaceId);
      if (r) r.speed = speed;
    }
    this.hurried.clear();
  }

  /** Another resident (not `except`) stands on or next to this tile, or the cat sits within SPACE of it. */
  private crowded(t: Tile, except: PlaceId): boolean {
    for (const o of this.residents.values()) {
      if (o.place.id === except || o.hidden) continue;
      const at = tileOf(centre(o.path[o.path.length - 1] ?? o.tile));
      if (Math.abs(at.x - t.x) <= 1 && Math.abs(at.y - t.y) <= 1) return true;
    }
    const c = this.cat;
    if (c && Math.hypot(c.x - t.x - 0.5, c.y - t.y - 0.5) < SPACE) return true;
    return false;
  }

  /** Somebody (not `a`, not resident `skip`) stands within PERSONAL of this tile's centre. */
  private occupied(t: Tile, a: Actor, skip: PlaceId | null = null): boolean {
    return this.peopleExcept(a, skip).some((o) => Math.hypot(o.x - t.x - 0.5, o.y - t.y - 0.5) < PERSONAL);
  }

  /**
   * Hold a resident where they are (a conversation is open; null = it closed). While it lasts nobody else strolls.
   * The people already standing by the pair stay: a talk does not clear the square.
   */
  engage(id: PlaceId | null): void {
    this.release();
    const r = id ? this.residents.get(id) : null;
    this.talking = r ? r.place.id : null;
    if (!r) return;
    this.wake(r);
    r.engaged = true;
    stopAhead(r, this.world);
    face(r, this.player.x, this.player.y);
    face(this.player, r.x, r.y);
  }

  /**
   * A conversation began with the resident far from the player (further than ENGAGE_FAR: a link straight to it, or no
   * way to walk there): they are put beside the player at once, on the best free talk spot (talkSpotCost), so the two
   * stand together. Nothing happens when they are near already. Call after engage().
   */
  bringOver(id: PlaceId): void {
    const r = this.residents.get(id);
    if (!r || r.hidden || Math.hypot(r.x - this.player.x, r.y - this.player.y) <= ENGAGE_FAR) return;
    const p = this.player.tile;
    let best: Tile | null = null;
    let cost = Infinity;
    for (const d of TALK_SPOTS) {
      // TALK_SPOTS are where the player stands from the resident: the resident stands the other way round
      const c = { x: p.x - d.x, y: p.y - d.y };
      if (!walkable(c, this.world) || this.occupied(c, r, r.place.id)) continue;
      const k = talkSpotCost(d);
      if (k < cost) {
        cost = k;
        best = c;
      }
    }
    if (!best) return;
    r.path = [];
    const pl = this.player;
    const bx = best.x + 0.5 - pl.x;
    const by = best.y + 0.5 - pl.y;
    const bl = Math.hypot(bx, by) || 1;
    const near = { x: pl.x + (bx / bl) * TALK_GAP, y: pl.y + (by / bl) * TALK_GAP };
    const at = walkable(tileOf(near), this.world) ? near : centre(best);
    r.x = at.x;
    r.y = at.y;
    r.tile = tileOf(at);
    r.v = 0;
    r.moving = false;
    r.stepping = false;
    r.land = null;
    face(r, this.player.x, this.player.y);
    face(this.player, r.x, r.y);
  }

  // ───────────────────────── two close together: "Thân mật" (features/town/affection) ─────────────────────────

  /**
   * An act of two going on (a hug, a kiss, a pat on a child's head): the player glides to `at` (an exact point) facing
   * `yaw`, and resident `id` (null: a child, who is the stage's) stands still. Only THIS pair may stand nearer than
   * MIN_GAP, for as long as it lasts (othersOf); afterwards they are out of each other's way until MIN_GAP apart again.
   */
  private close: { id: PlaceId | null; at: Pt2; yaw: number } | null = null;
  /** The resident walking hand in hand with the player, at `gap` on their right. */
  private hand: { id: PlaceId; gap: number } | null = null;
  /** Just parted from an act of two: not in the player's way until they stand MIN_GAP apart. */
  private apart: PlaceId | null = null;

  /**
   * Start or go on with an act of two (call every frame with where the player is to stand, `at`, and face, `yaw`).
   * False when `id` is not in town. The first call stops the player and the resident (a walk, what they were doing).
   */
  closeTo(id: PlaceId | null, at: Pt2, yaw: number): boolean {
    const r = id ? this.residents.get(id) : null;
    if (id && (!r || r.hidden)) return false;
    if (!this.close || this.close.id !== id) {
      const p = this.player;
      this.cancelErrand();
      this.steerDir = null;
      p.path = [];
      this.drive = 0;
      if (this.hand?.id === id) this.hand = null;
      if (r) {
        if (r.doing || r.seat) this.endDoing(r);
        stopAhead(r, this.world);
        r.path = [];
      }
    }
    this.close = { id, at: { x: at.x, y: at.y }, yaw };
    return true;
  }

  /** The act of two is over (or given up by a key): the two are out of each other's way until MIN_GAP apart. */
  closeEnd(): void {
    if (this.close?.id) this.apart = this.close.id;
    this.close = null;
  }

  /** Who the player is in an act of two with now ('' for a child), or null (none, or a key ended it). */
  closeWith(): PlaceId | '' | null {
    return this.close ? (this.close.id ?? '') : null;
  }

  /** Hand in hand with resident `id` (null: let go). They walk at `gap` on the player's right; false when not in town. */
  holdHand(id: PlaceId | null, gap = 0.34): boolean {
    if (!id) {
      if (this.hand) this.apart = this.hand.id;
      this.hand = null;
      return true;
    }
    const r = this.residents.get(id);
    if (!r || r.hidden) return false;
    if (r.doing || r.seat) this.endDoing(r);
    r.path = [];
    this.hand = { id, gap };
    return true;
  }

  /** Who walks hand in hand with the player, or null. */
  handWith(): PlaceId | null {
    return this.hand?.id ?? null;
  }

  /** The player glides to the act's spot (a slow step, not a walk), turning to face the other one. */
  private glideClose(dt: number): number {
    const p = this.player;
    const c = this.close!;
    const dx = c.at.x - p.x;
    const dy = c.at.y - p.y;
    const d = Math.hypot(dx, dy);
    const step = Math.min(d, CLOSE_SPEED * dt);
    if (d > 1e-5 && step > 0) {
      p.x += (dx / d) * step;
      p.y += (dy / d) * step;
      p.tile = tileOf(p);
    }
    const yaw = p.yaw ?? octAngle(p.oct);
    const most = PLAYER_TURN * dt;
    const err = angleTo(yaw, c.yaw);
    p.yaw = dt > 0 ? angleTo(0, yaw + Math.max(-most, Math.min(most, err))) : c.yaw;
    p.oct = p.want = octantOf(Math.cos(p.yaw), Math.sin(p.yaw));
    p.holdYaw = true;
    p.v = dt > 0 ? step / dt : 0;
    p.moving = step > 1e-4;
    p.phase += (step * Math.PI * 2) / p.stride;
    p.stepping = false;
    p.land = null;
    return step;
  }

  /** The partner hand in hand: on the player's right at hand's reach, in step; behind them where there is no room. */
  private glueHand(dt: number): void {
    const p = this.player;
    const h = this.hand!;
    const r = this.residents.get(h.id);
    if (!r || r.hidden) {
      this.hand = null;
      return;
    }
    const yaw = p.yaw ?? octAngle(p.oct);
    // (the body's right on the ground: three/chars turn a body by π/2 − heading, its left is +x)
    let tx = p.x - Math.sin(yaw) * h.gap;
    let ty = p.y + Math.cos(yaw) * h.gap;
    if (!bodyFits(tx, ty, BODY_RADIUS * 0.8, this.world)) {
      tx = p.x - Math.cos(yaw) * h.gap;
      ty = p.y - Math.sin(yaw) * h.gap;
      if (!bodyFits(tx, ty, BODY_RADIUS * 0.8, this.world)) {
        tx = r.x;
        ty = r.y;
      }
    }
    // at hand's reach: held there exactly (eased, she trailed a tenth of a tile behind at a walk, half the gap, and his
    // hand ended on her back: 2026-12-14); eased only over a jump (a wall in the way, a turn round)
    const off = Math.hypot(tx - r.x, ty - r.y);
    if (off > 3 || off < 0.35) {
      r.x = tx;
      r.y = ty;
    } else {
      const k = dt > 0 ? 1 - Math.exp(-16 * dt) : 1;
      r.x += (tx - r.x) * k;
      r.y += (ty - r.y) * k;
    }
    r.tile = tileOf(r);
    r.path = [];
    r.v = p.v;
    r.moving = p.moving && p.v > 0.05;
    r.yaw = yaw;
    r.holdYaw = true;
    r.oct = r.want = p.oct;
    r.heading = { ...p.heading };
    r.facing = p.facing;
    r.phase = p.phase;
    r.stepping = false;
    r.land = null;
  }

  // ───────────────────────── staging (engine/staging.ts) ─────────────────────────

  /**
   * A talk is staged somewhere (docs/town.md §7 "Staging"): the resident is held for it (nobody else strolls) and,
   * given `residentAt`, walks there at a brisk pace (HURRY_SPEED); the
   * player walks to `playerAt`, and `then` runs when they get there (at once when already there). Both points are
   * exact points of the grid, not tile centres. With `residentAt` null the resident stays where they are (a talk in a
   * room: a resident inside a house stays inside). False when the player cannot get there (nothing changes then).
   */
  gather(id: PlaceId, residentAt: Pt2 | null, playerAt: Pt2, then?: () => void): boolean {
    const r = this.residents.get(id);
    if (!r) return false;
    const target = tileOf(playerAt);
    if (!walkable(target, this.world)) return false;
    this.release();
    // the way is planned with the resident where they will stand for the talk (the spot is beside them, often on
    // their own tile: the last leg must not run through them)
    const people = [...this.peopleExcept(this.player, id), residentAt ?? { x: r.x, y: r.y }];
    if (!this.send(target, { kind: 'talk', placeId: id }, then, { x: playerAt.x, y: playerAt.y }, people)) return false;
    this.talking = id;
    r.engaged = true;
    if (residentAt) {
      if (r.doing || r.hidden || r.seat) this.endDoing(r);
      this.walkResident(r, residentAt);
    } else if (!r.hidden) {
      if (r.doing || r.seat) this.endDoing(r);
      stopAhead(r, this.world);
    }
    return true;
  }

  /** The resident walks to an exact point at a brisk pace (a stage's walk to a talk); false when there is no way. */
  private walkResident(r: Resident, at: Pt2): boolean {
    // already at the talk (they were stood there while it waited): no run across the square
    if (Math.hypot(r.x - at.x, r.y - at.y) < 0.6) {
      r.x = at.x;
      r.y = at.y;
      r.tile = tileOf(at);
      r.path = [];
      if (!this.hurried.has(r.place.id)) this.hurried.set(r.place.id, r.speed);
      r.speed = Math.max(r.speed, HURRY_SPEED);
      return true;
    }
    const t = tileOf(at);
    const end = { x: at.x - 0.5, y: at.y - 0.5 };
    let path: Tile[];
    if (sameTile(r.tile, t)) path = [end];
    else {
      path = walkable(t, this.world) ? this.walkPath(r, t) : [];
      if (path.length === 0) return false;
      path[path.length - 1] = end;
    }
    r.path = path;
    if (!this.hurried.has(r.place.id)) this.hurried.set(r.place.id, r.speed);
    r.speed = Math.max(r.speed, HURRY_SPEED);
    r.waited = 0;
    r.bumped = 0;
    return true;
  }

  /** A staged walk of the resident stopped short (given up behind somebody): set off again. */
  hurryOn(id: PlaceId, at: Pt2): boolean {
    const r = this.residents.get(id);
    if (!r || r.hidden) return false;
    if (Math.hypot(r.x - at.x, r.y - at.y) < 0.05) return true;
    return this.walkResident(r, at);
  }

  // ───────────────────────── a scene heard from a seat (docs/town.md §19) ─────────────────────────

  /** The seat the PLAYER sits on (a bench, the café's stool: a "cảnh nghe"), or null. Residents keep off it. */
  playerSeat: Seat | null = null;
  /** The residents talking to each other nearby while the player listens (they face one another, not the player). */
  private aside: PlaceId[] = [];
  /** Whom those aside have it out with (the ones dated at once): the two turn to each other, not to the player. */
  private rival: PlaceId | null = null;
  /** Where each of those aside stands, and by when they are there at the latest. */
  private readonly asideAt = new Map<PlaceId, { at: Pt2; by: number }>();

  /**
   * The player sits down on `seat` (they stand in front of it already: the thing's spot). False when a resident
   * sits there. Any walk or key gets them up again (update).
   */
  sitPlayer(seat: Seat): boolean {
    // the bench is the player's while they listen: whoever sits on it gets up (two seats of a bench are a hand apart,
    // and a neighbour sitting down against the player hid them)
    for (const r of this.residents.values()) if (r.seat && sameBench(r.seat, seat)) this.endDoing(r);
    const p = this.player;
    this.cancelErrand();
    this.steerDir = null;
    p.path = [];
    p.moving = false;
    p.v = 0;
    this.drive = 0;
    p.x = seat.x;
    p.y = seat.y;
    p.tile = tileOf(p);
    p.oct = p.want = seat.oct;
    p.yaw = octAngle(seat.oct);
    this.playerSeat = seat;
    return true;
  }

  /** The player gets up: back to the spot in front of the seat. */
  standPlayer(): void {
    const seat = this.playerSeat;
    if (!seat) return;
    this.playerSeat = null;
    const f = seatFront(seat);
    const p = this.player;
    p.x = f.x;
    p.y = f.y;
    p.tile = tileOf(p);
  }

  /**
   * Two (or more) residents come and talk to each other at `spots`: put at `from` (out of the way, a few tiles
   * off) and walking in, or at their spot at once where there is no way. They stay, turned to one another, until
   * endAside. Whoever is not in town is left out.
   */
  talkAside(ids: readonly PlaceId[], spots: readonly Pt2[], from: readonly (Pt2 | null)[], rival: PlaceId | null = null): void {
    this.endAside();
    this.rival = rival;
    ids.forEach((id, i) => {
      const r = this.residents.get(id);
      const at = spots[i];
      if (!r || !at) return;
      const start = from[i];
      this.jumpResident(id, start ?? at);
      r.engaged = true;
      if (start && !this.walkResident(r, at)) this.jumpResident(id, at);
      this.aside.push(id);
      this.asideAt.set(id, { at: { x: at.x, y: at.y }, by: this.time + ASIDE_BY });
    });
  }

  /**
   * Those aside get to their spots: a walk given up behind another of them (giveWay) is taken up again, and whoever is
   * not there in time is stood there. Before (owner, 2026-12-22: "cãi nhau mà sao lily nó toàn đứng xa vậy") they stayed
   * where the walk ended, up to a few tiles off, for the whole scene.
   */
  private asideArrive(): void {
    for (const [id, way] of this.asideAt) {
      const r = this.residents.get(id);
      if (!r || !this.aside.includes(id)) {
        this.asideAt.delete(id);
        continue;
      }
      if (Math.hypot(r.x - way.at.x, r.y - way.at.y) < 0.12) {
        if (r.path.length === 0) this.asideAt.delete(id);
      } else if (this.time > way.by) {
        this.jumpResident(id, way.at);
        this.asideAt.delete(id);
      } else if (r.path.length === 0 && r.v === 0) {
        r.path = [{ x: way.at.x - 0.5, y: way.at.y - 0.5 }];
      }
    }
  }

  /** The two are in one staged talk (those aside, the one they have it out with, the player): no waiting for each other. */
  private inOneTalk(a: Actor, b: Actor): boolean {
    const inIt = (o: Actor) => o.kind === 'player' || (o.kind === 'resident' && (o as Resident).engaged);
    return a.kind === 'resident' && this.aside.includes((a as Resident).place.id) && inIt(b);
  }

  /** Those talking aside now (talkAside), in order. */
  asideNow(): readonly PlaceId[] {
    return this.aside;
  }

  /** This resident is one of those talking aside (the stage names them and shows who speaks). */
  inAside(id: string): boolean {
    return (this.aside as readonly string[]).includes(id);
  }

  /** Those who left a talk before its end and walk home (leaveAside), with when they may look for a way again and the ways tried. */
  private readonly leaving = new Map<PlaceId, { at: number; tries: number }>();

  /**
   * One of those talking aside is done and goes, while the others talk on: home, in at their own door. (A talk holds
   * everybody else where they are, and whoever stands by the player waits for them: without a walk of their own they stayed.)
   */
  leaveAside(id: PlaceId): void {
    const r = this.residents.get(id);
    if (!r || !this.aside.includes(id)) return;
    this.aside = this.aside.filter((x) => x !== id);
    r.engaged = false;
    r.path = [];
    this.leaving.set(id, { at: 0, tries: 0 });
  }

  /** The next bit of a leaver's way home; false when they are not leaving (any more). */
  private leaveOn(r: Resident): boolean {
    const id = r.place.id;
    const way = this.leaving.get(id);
    if (!way) return false;
    // (a dozen ways tried: they wait where they got to, a few steps off)
    if (r.engaged || r.hidden || way.tries > 12) {
      this.leaving.delete(id);
      return false;
    }
    if (Math.hypot(r.x - r.place.door.x - 0.5, r.y - r.place.door.y - 0.5) < 0.8) {
      this.leaving.delete(id);
      this.goInside(id, r.place.door, 15 + this.rng() * 20);
      return true;
    }
    if (this.time < way.at) return true;
    way.at = this.time + 0.5;
    way.tries++;
    let path = this.walkPath(r, r.place.door);
    // the two who talk on stand in the way: out to the side first, clear of everybody
    if (path.length === 0 || this.blocker(r, path) || this.othersOf(r).some((o) => Math.hypot(o.x - r.x, o.y - r.y) < 1.4)) path = this.clearWay(r) ?? path;
    if (path.length > 0) {
      r.path = path;
      this.unstacking.add(id);
    }
    return true;
  }

  /** A free walk of a few tiles from here, ending as far from everybody near as it can; null when there is none. */
  private clearWay(r: Resident): Tile[] | null {
    const near = this.othersOf(r).filter((o) => Math.hypot(o.x - r.x, o.y - r.y) < 6);
    const ends: { t: Tile; room: number }[] = [];
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) {
        const t = { x: r.tile.x + dx, y: r.tile.y + dy };
        const c = centre(t);
        if ((!dx && !dy) || !walkable(t, this.world) || !bodyFits(c.x, c.y, BODY_RADIUS, this.world)) continue;
        const room = Math.min(...near.map((o) => Math.hypot(o.x - c.x, o.y - c.y)));
        if (room > 1.5) ends.push({ t, room });
      }
    for (const { t } of ends.sort((a, b) => b.room - a.room)) {
      const path = this.walkPath(r, t);
      if (path.length > 0 && !this.blocker(r, path)) return path;
    }
    return null;
  }

  /** The talk aside is over: they go back to their day. */
  endAside(): void {
    for (const id of this.aside) {
      const r = this.residents.get(id);
      if (r) r.engaged = false;
    }
    this.aside = [];
    this.asideAt.clear();
    this.rival = null;
  }

  /**
   * The resident is put at `at` at once, with `path` left to walk (the stage skips the part of a walk nobody sees);
   * with no walk left they face the player.
   */
  jumpResident(id: PlaceId, at: Pt2, path: readonly Tile[] = []): void {
    const r = this.residents.get(id);
    if (!r) return;
    if (r.doing || r.hidden || r.seat) this.endDoing(r);
    this.leaving.delete(id);
    r.x = at.x;
    r.y = at.y;
    r.tile = tileOf(at);
    r.path = path.map((t) => ({ ...t }));
    r.v = 0;
    r.moving = false;
    r.stepping = false;
    r.land = null;
    r.bump = 0;
    r.bumped = 0;
    if (r.path.length === 0) {
      face(r, this.player.x, this.player.y);
      r.oct = r.want;
      r.yaw = octAngle(r.want);
    }
  }

  /** Where a resident's walk goes now (tile corners; the last point may be an exact point). */
  pathOf(id: PlaceId): readonly Tile[] {
    return this.residents.get(id)?.path ?? [];
  }

  /** How long (seconds, at their pace now) a resident's walk under way still takes; 0 with none. */
  walkSecondsLeft(id: PlaceId): number {
    const r = this.residents.get(id);
    return r && r.path.length > 0 ? pathLeft(r) / Math.max(0.1, r.speed) : 0;
  }

  /**
   * The resident goes into a room with the player (`door`: the tile in front of it): hidden in there for `seconds`,
   * then everyday life brings them out of that door again.
   */
  goInside(id: PlaceId, door: Tile, seconds: number): void {
    const r = this.residents.get(id);
    if (!r) return;
    if (r.seat || (r.doing && !r.hidden)) this.endDoing(r);
    r.doing = { kind: 'inside', at: { ...door }, oct: null, until: this.time + seconds, arrived: true };
    r.hidden = true;
    r.path = [];
    r.x = door.x + 0.5;
    r.y = door.y + 0.5;
    r.tile = { ...door };
    r.v = 0;
    r.moving = false;
    r.stepping = false;
    r.land = null;
  }

  /**
   * A spot remembered from an earlier visit: the player stands there, facing `heading`, when it is still good in the town
   * as it is now (spotFits, against the world with what is built); false (and nothing moves) when not.
   */
  restorePlayer(at: Pt2, heading: number): boolean {
    const fit = spotFits(this.world, at.x, at.y);
    if (!fit) return false;
    this.placePlayer(fit, Number.isFinite(heading) ? heading : 0);
    return true;
  }

  /**
   * The activity a resident is doing right where it is done, for the engine to pose (fishing, watering, reading, a
   * chat's lines): arrived, standing still with no walk ahead, on the spot they got to, not held for a talk with the
   * player and not hurried to one. Null otherwise: then nothing is held and the pose is the usual one.
   */
  doingHere(r: Resident): Activity | null {
    const d = r.doing;
    if (!d || !d.arrived || r.moving || r.path.length > 0 || r.engaged || this.talking === r.place.id || this.hurried.has(r.place.id)) return null;
    return heldOffSpot(r) ? null : d.kind;
  }

  /** The player is put at a point at once (out of a room's door), facing `heading` (radians on the grid). */
  placePlayer(at: Pt2, heading: number): void {
    this.cancelErrand();
    this.putPlayer(at, heading);
  }

  /** Ground distance (tiles) left on the player's click walk; null with no click walk under way. */
  walkLeft(): number | null {
    return this.errand ? pathLeft(this.player) : null;
  }

  /**
   * "Đến ngay" during a click walk (docs/town.md §7 "Moving about"): the walk is over at once. The player stands where it
   * ends, facing the way they were going (a talk: the two face each other), and its `then` runs as on arrival. False
   * with no click walk under way.
   */
  finishWalk(): boolean {
    const e = this.errand;
    const p = this.player;
    if (!e) return false;
    const end = p.path.length > 0 ? centre(p.path[p.path.length - 1]) : { x: p.x, y: p.y };
    const heading = Math.hypot(end.x - p.x, end.y - p.y) > 1e-3 ? Math.atan2(end.y - p.y, end.x - p.x) : (p.yaw ?? octAngle(p.oct));
    this.putPlayer(end, heading);
    this.errand = null;
    this.goal = null;
    this.squeeze = null;
    if (e.arrival.kind === 'talk') {
      const r = this.residents.get(e.arrival.placeId);
      if (r) {
        face(p, r.x, r.y);
        face(r, p.x, p.y);
      }
    }
    e.then?.();
    return true;
  }

  /**
   * How many times the player was put somewhere at once (placePlayer, "Đến ngay"): a move that is not a walk or a ride
   * (streets/pace.ts: never a speed, never a hit).
   */
  placed = 0;

  /** The player stands at a point at once, facing `heading` (radians on the grid); whatever they were doing stays. */
  private putPlayer(at: Pt2, heading: number): void {
    this.placed++;
    const p = this.player;
    p.path = [];
    p.x = at.x;
    p.y = at.y;
    p.tile = tileOf(at);
    p.v = 0;
    p.moving = false;
    p.stepping = false;
    p.land = null;
    p.yaw = heading;
    p.oct = p.want = octantOf(Math.cos(heading), Math.sin(heading));
    p.heading = { ...OCTANTS[p.oct] };
    p.holdYaw = true;
    p.autoSettle = false;
    p.rest = 0;
    p.restSince = this.time;
    this.drive = 0;
  }

  /** The player's walk stops where they are (a talk being walked to given up with Esc). */
  halt(): void {
    this.cancelErrand();
    stopAhead(this.player, this.world);
  }

  /**
   * The same with no way to a stop: the player (their car) stands where they are at once. For a job given up while it
   * drives them (features/town/jobs): even the last tile of a halt could roll over a red light that is now theirs.
   */
  stopDead(): void {
    const p = this.player;
    this.placePlayer({ x: p.x, y: p.y }, p.yaw ?? octAngle(p.oct));
  }

  /** The staged talk is over (or given up): nobody is held, the resident walks at their own pace again. */
  endGather(): void {
    this.talking = null;
    this.release();
  }

  /** Before an emote (rendered three-quarters only): somebody facing the viewer straight on turns a little. */
  turnForEmote(id: string): void {
    const a = this.actor(id);
    if (a && a.kind !== 'cat') threeQuarter(a);
  }

  /**
   * The tile the player's walks start from: the one under them, or, when the body stands on a tile closed to the
   * path finder (right by a lamp post, a trunk, a bench: the body is free to stand there), the open tile beside it
   * nearest the body.
   */
  private from(): Tile {
    const p = this.player;
    if (walkable(p.tile, this.world)) return { ...p.tile };
    let best: Tile | null = null;
    let bestD = Infinity;
    for (const d of NEIGHBOURS) {
      const c = { x: p.tile.x + d.x, y: p.tile.y + d.y };
      if (!walkable(c, this.world)) continue;
      const dist = Math.hypot(c.x + 0.5 - p.x, c.y + 0.5 - p.y);
      if (dist < bestD) {
        best = c;
        bestD = dist;
      }
    }
    return best ?? { ...p.tile };
  }

  /** A walk from where `a` stands to `to`, round the people standing about and never through them; [] = no way. */
  private walkPath(a: Actor, to: Tile): Tile[] {
    const people = this.peopleExcept(a);
    // a passer-by goes round a conversation (two tiles clear of the pair), not through it
    const pair = a.kind === 'folk' ? this.pairTiles() : null;
    const near = (t: Tile) => !!pair && pair.some((q) => Math.max(Math.abs(q.x - t.x), Math.abs(q.y - t.y)) <= 2);
    // the tiles whose centre is within PERSONAL of somebody, marked once (not every person for every tile the path
    // finder looks at: in the city's crowd that was most of a walk's cost)
    const size = this.world.size;
    const crowded = new Set<number>();
    for (const o of people) {
      for (let ty = Math.floor(o.y - PERSONAL - 0.5); ty <= Math.floor(o.y + PERSONAL - 0.5) + 1; ty++) {
        for (let tx = Math.floor(o.x - PERSONAL - 0.5); tx <= Math.floor(o.x + PERSONAL - 0.5) + 1; tx++) {
          if (tx >= 0 && ty >= 0 && tx < size && ty < size && Math.hypot(o.x - tx - 0.5, o.y - ty - 0.5) < PERSONAL) crowded.add(ty * size + tx);
        }
      }
    }
    const path = findPath(a.tile, to, this.world, (t) => (crowded.has(t.y * size + t.x) ? DETOUR : 0) + (near(t) ? DETOUR * 2 : 0));
    return path.length > 0 ? smoothPath(a.x, a.y, path, this.world, people) : [];
  }

  /** Everybody else (the player, the residents, the cat), but `a` and resident `skip`. */
  private othersOf(a: Actor, skip: PlaceId | null = null): Actor[] {
    const out: Actor[] = [];
    if (a !== this.player) out.push(this.player, ...this.rideActors);
    // (the one in an act of two with the player, hand in hand with them, or just parted from them is not in their way)
    const mine = a === this.player ? [this.close?.id, this.hand?.id, this.apart] : [];
    for (const r of this.residents.values()) if (r !== a && r.place.id !== skip && !r.hidden && !mine.includes(r.place.id)) out.push(r);
    if (this.cat && this.cat !== a) out.push(this.cat);
    for (const f of this.folk) if (f !== a && !f.hidden) out.push(f);
    return out;
  }

  /** Where everybody else stands (the player, the residents, the cat), but `a` and resident `skip`. */
  private peopleExcept(a: Actor, skip: PlaceId | null = null): Pt2[] {
    return this.othersOf(a, skip).map((o) => ({ x: o.x, y: o.y }));
  }

  /**
   * The first person in the way of `a` walking along `path` (from where it stands): within LOOK ahead along the way
   * (round its corners too; up to END_ROOM past its end), less than SIDE to the side; or somebody walking who will be
   * there in a moment (AHEAD). Null = the way is free.
   */
  private blocker(a: Actor, path: readonly Tile[], ignore: Actor | null = null, predict = true): Actor | null {
    if (path.length === 0) return null;
    const way = wayOf({ x: a.x, y: a.y, path });
    // where `a` will be in a moment at its full pace (somebody crossing its way is seen before they are in it). Not at
    // its pace now: that made a see-saw, the walker slowing for somebody it then no longer saw, speeding up, seeing
    // them again, its speed going up and down every frame
    const fx = a.x + (way?.x ?? 0) * a.speed * AHEAD;
    const fy = a.y + (way?.y ?? 0) * a.speed * AHEAD;
    let best: Actor | null = null;
    let bestAt = Infinity;
    for (const o of this.othersOf(a)) {
      if (o === ignore || this.inOneTalk(a, o)) continue;
      // along the way, segment by segment
      let px = a.x;
      let py = a.y;
      let done = 0;
      let at = Infinity;
      for (let k = 0; k < path.length && done < LOOK; k++) {
        const c = centre(path[k]);
        const len = Math.hypot(c.x - px, c.y - py);
        if (len < 1e-9) continue;
        const ux = (c.x - px) / len;
        const uy = (c.y - py) / len;
        const along = (o.x - px) * ux + (o.y - py) * uy;
        const side = Math.abs((o.x - px) * uy - (o.y - py) * ux);
        const reach = Math.min(LOOK - done, len + (k === path.length - 1 ? END_ROOM : 0));
        if (along > (k === 0 ? 0.05 : -SIDE / 2) && along < reach && side < SIDE) {
          at = done + Math.max(0, along);
          break;
        }
        done += len;
        px = c.x;
        py = c.y;
      }
      if (at === Infinity && predict && o.v > 0.05 && way) {
        // the two a moment from now: the other walking on along its own way
        const ow = wayOf(o);
        if (ow) {
          const ox = o.x + ow.x * o.v * AHEAD;
          const oy = o.y + ow.y * o.v * AHEAD;
          const fAlong = (ox - a.x) * way.x + (oy - a.y) * way.y;
          if (fAlong > 0.05 && fAlong < LOOK + a.speed * AHEAD && Math.hypot(ox - fx, oy - fy) < TOO_CLOSE) at = fAlong;
        }
      }
      if (at < bestAt) {
        best = o;
        bestAt = at;
      }
    }
    return best;
  }

  /**
   * A resident (or the cat) walking: somebody within LOOK ahead on its way makes it slow to a stand and wait (the idle
   * loop plays while it waits, legs together); it gives the walk up after WAIT_STILL seconds behind somebody standing,
   * WAIT_MOVING behind somebody walking, and does not try that way again for AVOID_FOR seconds. Returns the pace cap
   * for advance().
   */
  private giveWay(a: Actor, dt: number): number {
    if (a.path.length === 0) return Infinity;
    const b = this.blocker(a, a.path);
    if (!b) {
      a.waited = 0;
      return Infinity;
    }
    const behind = following(a, b);
    if (behind !== null) {
      a.waited = 0;
      return behind;
    }
    // the wait begins: the idle loop (engine pose) starts from here
    if (a.waited === 0) a.restSince = this.time;
    a.waited += dt;
    const still = b.v < 0.05;
    if (a.v === 0 && a.waited > (still ? WAIT_STILL : WAIT_MOVING)) {
      // never left standing on a doorstep: whoever stands in the way there makes room instead
      if (a.kind !== 'cat' && this.world.places.some((q) => sameTile(q.door, a.tile))) {
        if (still) this.stepAside(b, a);
        a.waited = 0;
        return 0;
      }
      // a curve round them, when there is one clear of everybody; else the walk is given up
      if (a.kind !== 'cat') {
        const end = a.path[a.path.length - 1];
        const round = this.walkPath(a, tileOf(centre(end)));
        if (round.length > 0 && passes(a, round, b) >= SIDE && !this.blocker(a, round)) {
          a.path = round;
          a.waited = 0;
          return Infinity;
        }
      }
      this.giveUp(a);
    }
    return 0;
  }

  /**
   * Two people walking at each other (within about 45° of head-on, ONCOMING_FAR ahead, less than TALK_GAP to the side)
   * see each other coming and both keep to their left (Westbay drives on the left), each moving over half of what it
   * takes to pass at TALK_GAP; with the player, only the other one gives way (the whole of it); one who cannot (a wall
   * on that side, a corner, the walk ending before they meet) leaves it all to the other. Already a little to the left
   * of each other (VEER_SWAP), they keep that side instead of crossing over. Done once per meeting (`veer`), by two
   * points put into the walk: over early, and back after they have passed. Before this (2026-12-05) the two walked on
   * until the gap rule stopped them nose to nose at MIN_GAP, and stood there up to ~2.5 s before one went round.
   */
  private passOncoming(): void {
    const walkers = this.oncomingScratch;
    walkers.length = 0;
    const pair = [this.close?.id, this.hand?.id, this.apart];
    for (const r of this.residents.values()) if (!r.hidden && !r.seat && r.path.length > 0 && r.v > 0.05 && !pair.includes(r.place.id)) walkers.push(r);
    for (const f of this.folk) if (!f.hidden && f.path.length > 0 && f.v > 0.05) walkers.push(f);
    if (walkers.length === 0) return;
    const p = this.player;
    const pWay = p.v > 0.05 ? (wayOf(p) ?? (p.path.length === 0 ? { x: Math.cos(p.yaw ?? octAngle(p.oct)), y: Math.sin(p.yaw ?? octAngle(p.oct)) } : null)) : null;
    const n = walkers.length;
    for (let i = 0; i < n + (pWay ? 1 : 0); i++) {
      const a = i < n ? walkers[i] : p;
      const ua = i < n ? wayOf(a) : pWay;
      if (!ua) continue;
      for (let j = i < n ? i + 1 : 0; j < n; j++) {
        const b = walkers[j];
        if (b === a) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        if (Math.abs(dx) > ONCOMING_FAR || Math.abs(dy) > ONCOMING_FAR) continue;
        const ub = wayOf(b);
        if (!ub || ua.x * ub.x + ua.y * ub.y > -0.7) continue;
        const along = dx * ua.x + dy * ua.y;
        if (along < 0.6 || along > ONCOMING_FAR || -(dx * ub.x + dy * ub.y) < 0.6) continue;
        // b to the side of a's way, + = on a's left (left of (x, y) on the grid is (y, −x): the camera does not mirror)
        const side = dx * ua.y - dy * ua.x;
        if (Math.abs(side) >= TALK_GAP - 0.04) continue;
        const now = this.time;
        if ((a.veer && a.veer.with === b.id && now < a.veer.until) || (b.veer && b.veer.with === a.id && now < b.veer.until)) continue;
        // keep left (each to its own left); already a little left of each other: that side, no crossing over
        const sign = side > VEER_SWAP ? -1 : 1;
        const need = sign > 0 ? side + TALK_GAP : TALK_GAP - side;
        const va = Math.max(0.3, a === p ? a.v : a.speed);
        const vb = Math.max(0.3, b.speed);
        const ma = (along * va) / (va + vb);
        const mb = (along * vb) / (va + vb);
        const tries: [number, number][] = a === p ? [[0, need]] : [[need / 2, need / 2], [need, 0], [0, need]];
        for (const [sa, sb] of tries) {
          const pa = a === p ? null : this.veerPath(a, ua, ma, sa, sign, b);
          const pb = this.veerPath(b, ub, mb, sb, sign, a);
          if ((a !== p && !pa) || !pb) continue;
          const until = now + (ma + mb) / Math.min(va, vb) + 1.5;
          if (pa && sa > 0) {
            a.path = pa;
            a.veer = { with: b.id, until };
          }
          if (sb > 0) {
            b.path = pb;
            b.veer = { with: a.id, until };
          }
          break;
        }
      }
    }
  }

  /**
   * The walk of `x` (going way `u`, meeting somebody `m` tiles on) moved `s` tiles to its left (`sign` 1) or right
   * (−1) over the meeting: a point over early and one after they have passed, then the walk as it was. Null = it
   * cannot (the walk turns or ends before then, a wall or somebody else on that side). `s` 0: the walk as it is.
   */
  private veerPath(x: Actor, u: Pt2, m: number, s: number, sign: number, other: Actor): Tile[] | null {
    if (s <= 0.01) return x.path;
    const f1 = Math.max(0.3, Math.min(0.8, m - 0.6));
    const f2 = Math.max(f1 + 0.4, m + 0.6);
    let k = 0;
    for (; k < x.path.length; k++) {
      const c = centre(x.path[k]);
      const al = (c.x - x.x) * u.x + (c.y - x.y) * u.y;
      if (al > f2 + 0.3) break;
      // (a turn before they have passed: no veer, the walk's own rules)
      if (Math.abs((c.x - x.x) * u.y - (c.y - x.y) * u.x) > 0.25) return null;
    }
    if (k >= x.path.length) return null;
    const nx = sign * u.y * s;
    const ny = -sign * u.x * s;
    const w1x = x.x + u.x * f1 + nx;
    const w1y = x.y + u.y * f1 + ny;
    const w2x = x.x + u.x * f2 + nx;
    const w2y = x.y + u.y * f2 + ny;
    const c = centre(x.path[k]);
    const people = this.othersOf(x).filter((o) => o !== other).map((o) => ({ x: o.x, y: o.y }));
    if (!bodyFits(w1x, w1y, BODY_RADIUS, this.world) || !bodyFits(w2x, w2y, BODY_RADIUS, this.world)) return null;
    if (!lineClear(x.x, x.y, w1x, w1y, this.world, people) || !lineClear(w1x, w1y, w2x, w2y, this.world, people) || !lineClear(w2x, w2y, c.x, c.y, this.world, people)) return null;
    return [{ x: w1x - 0.5, y: w1y - 0.5 }, { x: w2x - 0.5, y: w2y - 0.5 }, ...x.path.slice(k)];
  }

  /** A walk given up (somebody in the way): it stands here, and that heading is left alone a while. */
  private giveUp(a: Actor): void {
    const since = a.restSince;
    const oct = a.want;
    a.path = [];
    stopHere(a);
    // it was already standing (legs together, the idle loop on): the loop goes on, no restart
    if (!a.stepping) a.restSince = since;
    if (a.kind === 'resident') {
      const r = a as Resident;
      r.avoid = { oct, until: this.time + AVOID_FOR };
      r.wanderIn = 1.5 + this.rng() * 1.5;
    } else if (a.kind === 'cat') {
      (a as Cat).sitFor = 1.5 + this.rng() * 2;
    }
  }

  /**
   * Everybody the player keeps clear of, near enough to matter this frame, with their gap (MIN_GAP); not the one a
   * click walk squeezes past (SQUEEZE_AFTER).
   */
  private bodiesNear(): Body[] {
    const p = this.player;
    const out: Body[] = [];
    for (const o of this.othersOf(p)) {
      if (o === this.squeeze) continue;
      if (Math.abs(o.x - p.x) > 2 || Math.abs(o.y - p.y) > 2) continue;
      out.push({ x: o.x, y: o.y, gap: gapOf(p, o) });
    }
    for (const b of this.extraBodies) if (Math.abs(b.x - p.x) <= 2.5 && Math.abs(b.y - p.y) <= 2.5) out.push(b);
    return out;
  }

  /** How long the long body ridden has stood while told to go (rideOut). */
  private rideStill = 0;
  /** What it does about what is ahead of it (rideMove.ts), and whether it turned in the last frame. */
  private rideAim: RideAim = { side: 0, off: 0, shut: false };
  private rideBear = 0;
  private rideBearing = 0;
  /** Where it was last let out of a tight place, and the way asked for then. */
  private rideTried: { x: number; y: number; asked: number } | null = null;
  private rideTurned = false;
  /** The way out it is taking: its heading, the way that was asked for, the seconds left. */
  private rideWay: { yaw: number; asked: number; left: number } | null = null;

  /**
   * A horse with its head or rump against something could not turn on the spot, so it stood there whatever way it was
   * told to go (owner, 2026-12-23: "nhấn giữ màn hình nhân vật không di chuyển nữa"). Stuck for RIDE_STUCK, it takes the
   * heading nearest to the one asked for along which, a little further on, the whole of it fits, and until it is there
   * only the rider's circle is held to the walls. No such heading (ridden straight at a wall): it stands, as before.
   * Returns the way to go this frame; `rideWay` is set while it is getting out.
   */
  private rideOut(want: Pt2, dt: number, bodies: readonly Body[], shut: boolean): Pt2 {
    const p = this.player;
    const asked = Math.atan2(want.y, want.x);
    const out = this.rideWay;
    if (out) {
      out.left -= dt;
      const yaw = p.yaw ?? octAngle(p.oct);
      const there = Math.abs(angleTo(yaw, out.yaw)) < 0.1 && this.rideFits(p.x, p.y, yaw, bodies);
      if (there || out.left <= 0 || Math.abs(angleTo(out.asked, asked)) > 0.6) this.rideWay = null;
    } else {
      this.rideStill = p.v < 0.15 && !this.rideTurned ? this.rideStill + dt : 0;
      if (this.rideStill >= RIDE_STUCK) {
        this.rideStill = 0;
        // straight at a wall, where nobody on foot would get on either, it stands; and once let out here that way, not
        // again (out along something, back into it, out again)
        const last = this.rideTried;
        if (last && Math.hypot(last.x - p.x, last.y - p.y) < 0.6 && Math.abs(angleTo(last.asked, asked)) < 0.5) return want;
        if (shut && !this.walksOn(want, bodies)) return want;
        this.rideTried = { x: p.x, y: p.y, asked };
        for (const turn of RIDE_OUT_TURNS) {
          const yaw = asked + turn;
          const c = Math.cos(yaw);
          const s = Math.sin(yaw);
          const fits = RIDE_OUT_AHEAD.some((d) => {
            const at = moveCircle(p.x, p.y, c * d, s * d, PLAYER_RADIUS, this.world, bodies);
            return Math.hypot(at.x - p.x, at.y - p.y) > d * 0.9 && this.rideFits(at.x, at.y, yaw, bodies);
          });
          if (!fits) continue;
          this.rideWay = { yaw, asked, left: RIDE_OUT_MAX };
          break;
        }
      }
    }
    const way = this.rideWay;
    return way ? { x: Math.cos(way.yaw), y: Math.sin(way.yaw) } : want;
  }

  /** Somebody on foot going `want` from here gets on past where a ride's head reaches (a wall ahead: they do not). */
  private walksOn(want: Pt2, bodies: readonly Body[]): boolean {
    let at: Pt2 = this.player;
    let side = 0;
    const nose = Math.max(PLAYER_RADIUS, ...(this.rideBody ?? []).map((q) => q.along + q.r));
    for (let i = 0; i < 12; i++) {
      const way = wayAlong(at.x, at.y, want, PLAYER_RADIUS, this.world, bodies, side);
      if (way.blocked) return false;
      side = way.round ?? 0;
      at = moveCircle(at.x, at.y, way.move.x * 0.16, way.move.y * 0.16, PLAYER_RADIUS, this.world, bodies);
      if ((at.x - this.player.x) * want.x + (at.y - this.player.y) * want.y > nose + 0.1) return true;
    }
    return false;
  }

  /**
   * The player's own motion (docs/town.md §7 "Moving about"), for the keys and a click walk alike: `want` is the way to
   * go (a unit vector; null = stop where you are), `top` the pace, `brake` a cap on it (the distance left of a click
   * walk). The body turns toward where it will really go (along a wall, round somebody: `wayAlong`) at PLAYER_TURN, the
   * walk goes the way the body faces (no crab walk; a sharp turn slows it, a half turn turns on the spot), the pace
   * reaches full in PLAYER_ACCEL and a stop takes PLAYER_STOP. Returns the ground covered this frame.
   */
  private move(dt: number, want: Pt2 | null, top: number, brake: number, reach: number, keys: boolean, aimAt = Infinity): number {
    const p = this.player;
    const bodies = this.bodiesNear();
    let yaw = p.yaw ?? octAngle(p.oct);
    let dir: Pt2 = { x: Math.cos(yaw), y: Math.sin(yaw) };
    let goal = 0;
    if (this.rideSpeed !== null || this.rideBody) return this.moveLong(dt, want, top, brake, reach, keys, bodies, aimAt);
    if (want) {
      const way = wayAlong(p.x, p.y, want, PLAYER_RADIUS, this.world, bodies, this.roundSide);
      this.roundSide = way.round ?? 0;
      const to = Math.atan2(way.face.y, way.face.x);
      const err = angleTo(yaw, to);
      const most = PLAYER_TURN * (this.rideSpeed !== null ? this.grip.turn : 1) * dt;
      yaw = angleTo(0, yaw + Math.max(-most, Math.min(most, err)));
      const off = Math.abs(angleTo(yaw, to));
      // within 60° of the way: full pace; a half turn (past ~127°): on the spot first
      const gate = Math.max(0, Math.min(1, (Math.cos(off) + 0.6) / 1.1));
      goal = way.blocked ? 0 : Math.min(top * gate, brake);
      // a click walk aiming at a point close by: never faster than the body can turn onto it (no circling round it)
      if (aimAt < Infinity) goal = Math.min(goal, (PLAYER_TURN * aimAt) / (2 * Math.max(0.05, Math.abs(Math.sin(angleTo(yaw, Math.atan2(want.y, want.x)))))));
      // along the body; a sidestep past a corner goes the way past it, the body still facing ahead; the last few
      // tenths of a click walk go straight onto its end
      const side = way.move.x !== way.face.x || way.move.y !== way.face.y;
      dir = side || reach < 0.4 ? way.move : { x: Math.cos(yaw), y: Math.sin(yaw) };
      if (way.blocked && keys) this.pushInto(want, dt);
      else this.pushFor = 0;
    } else {
      this.pushFor = 0;
      this.roundSide = 0;
    }
    // the pace: up quickly; down quickly for a turn or the end of a click walk; let go, a stop at once
    const fast = Math.max(top, this.drive);
    // (a vehicle on a wet road stops later: setGrip)
    const slide = this.rideSpeed !== null ? this.grip.stop : 0;
    const rate = !want ? fast / (PLAYER_STOP + slide) : goal < this.drive ? fast / ((brake < Infinity ? PLAYER_STOP : PLAYER_ARRIVE) + slide) : top / PLAYER_ACCEL;
    this.drive = goal > this.drive ? Math.min(goal, this.drive + rate * dt) : Math.max(goal, this.drive - rate * dt);
    if (this.drive < 1e-4) this.drive = 0;
    p.yaw = yaw;
    let moved = 0;
    if (this.drive > 0) {
      const len = Math.min(this.drive * dt, reach);
      const to = moveCircle(p.x, p.y, dir.x * len, dir.y * len, PLAYER_RADIUS, this.world, bodies);
      moved = Math.hypot(to.x - p.x, to.y - p.y);
      p.x = to.x;
      p.y = to.y;
      p.tile = tileOf(to);
    }
    this.afterMove(dt, moved, yaw, !!want);
    return moved;
  }

  /**
   * The same for something long (a horse, setRideBody): the whole of it goes as one body, looks ahead by its own length
   * and bears off before it touches, slides along what it does touch, and only straight at a wall does it stand
   * (rideMove.ts; owner, 2026-12-24: "tông vào cảnh vật này nọ nó cứ giật giật khó chịu quá").
   */
  private moveLong(dt: number, want: Pt2 | null, top: number, brake: number, reach: number, keys: boolean, bodies: readonly Body[], aimAt: number): number {
    const p = this.player;
    const from = { x: p.x, y: p.y };
    const parts = this.rideBody ?? [];
    let yaw = p.yaw ?? octAngle(p.oct);
    if (want) want = this.rideOut(want, dt, bodies, this.rideAim.shut);
    else {
      this.rideStill = 0;
      this.rideWay = null;
      this.rideAim = { side: 0, off: 0, shut: false };
      this.rideBear = this.rideBearing = 0;
      this.rideTried = null;
    }
    // (on its way out of a tight place, its head and rump may brush what is there: rideOut)
    const out = this.rideWay !== null;
    const rider: RidePart = { along: 0, r: PLAYER_RADIUS };
    const body = out ? [rider] : [rider, ...parts];
    const nose = out ? PLAYER_RADIUS : Math.max(...body.map((q) => q.along + q.r));
    let view: RideView | null = null;
    let goal = 0;
    let way = yaw;
    let room = Infinity;
    if (want) {
      const asked = Math.atan2(want.y, want.x);
      const look = RIDE_LOOK + top * RIDE_LOOK_FOR;
      // (round people, not round a car: a car ridden into is hit, streets/streetsWorld.ts)
      view = new RideView(p.x, p.y, body, look, this.world, bodies, this.rideBody ? bodies.filter((b) => !this.extraBodies.includes(b)) : []);
      // (the last few tenths of a click walk go straight onto its end)
      const end = reach < 0.4;
      this.rideAim = end ? { side: 0, off: 0, shut: false } : rideAhead(view, asked, nose, look, this.rideAim);
      const aim = this.rideAim;
      const more = Math.abs(aim.off) > Math.abs(this.rideBear) || aim.off * this.rideBear < 0;
      const most0 = more ? RIDE_BEAR : RIDE_BACK;
      // (eased into and out of: a turn that began and ended at once read as a twitch)
      const pull = Math.max(-most0, Math.min(most0, (aim.off - this.rideBear) / RIDE_EASE));
      this.rideBearing += (pull - this.rideBearing) * (1 - Math.exp(-dt / RIDE_EASE_IN));
      this.rideBear += this.rideBearing * dt;
      // (straight on again: the next thing is gone round by whichever side is nearer)
      if (aim.off === 0 && Math.abs(this.rideBear) < 0.05) this.rideAim = { ...aim, side: 0 };
      const to = asked + this.rideBear;
      const err = angleTo(yaw, to);
      const most = PLAYER_TURN * this.grip.turn * (out ? 0.35 : 1) * dt;
      const turn = Math.max(-most, Math.min(most, err));
      // straight at a wall it stands as it came, unless it is told another way altogether
      if (!aim.shut || Math.abs(err) > 1.2) {
        const at = rideTurn(view, p.x, p.y, yaw, turn, RIDE_GIVE * dt);
        this.rideTurned = Math.abs(at.yaw - yaw) > 0.02 * dt * 60;
        yaw = angleTo(0, at.yaw);
        p.x = at.x;
        p.y = at.y;
      } else this.rideTurned = false;
      const off = Math.abs(angleTo(yaw, to));
      const gate = Math.max(0, Math.min(1, (Math.cos(off) + 0.6) / 1.1));
      goal = Math.min((out ? Math.min(top, RIDE_OUT_PACE) : top) * gate, brake);
      // (a click walk aiming at a point close by: never faster than it can turn onto it, as on foot)
      if (aimAt < Infinity) goal = Math.min(goal, (PLAYER_TURN * aimAt) / (2 * Math.max(0.05, Math.abs(Math.sin(angleTo(yaw, asked))))));
      way = end ? asked : yaw;
      if (aim.shut) {
        // up to what is there, and no slide along it
        room = Math.max(0, view.free(yaw, nose + look) + Math.max(...body.map((q) => q.r)) - nose);
        if (room < 0.01) goal = 0;
        if (keys) this.pushInto(want, dt);
      } else this.pushFor = 0;
    } else this.pushFor = 0;
    // (a vehicle on a wet road stops later: setGrip)
    const fast = Math.max(top, this.drive);
    const rate = !want ? fast / (PLAYER_STOP + this.grip.stop) : goal < this.drive ? fast / ((brake < Infinity ? PLAYER_STOP : PLAYER_ARRIVE) + this.grip.stop) : top / RIDE_ACCEL;
    this.drive = goal > this.drive ? Math.min(goal, this.drive + rate * dt) : Math.max(goal, this.drive - rate * dt);
    if (this.drive < 1e-4) this.drive = 0;
    p.yaw = yaw;
    if (this.drive > 0) {
      const len = Math.min(this.drive * dt, reach, room);
      if (len > 0) {
        view ??= new RideView(p.x, p.y, body, len + 0.2, this.world, bodies, []);
        const at = rideGo(view, p.x, p.y, yaw, way, len);
        const went = Math.hypot(at.x - p.x, at.y - p.y);
        // held by what it slides along: the pace comes down to what it covers, and gathers again from there
        if (went < len * 0.95 && dt > 0) this.drive += (went / dt - this.drive) * (1 - Math.exp(-dt / RIDE_CHECK));
        p.x = at.x;
        p.y = at.y;
      }
    }
    p.tile = tileOf(p);
    const moved = Math.hypot(p.x - from.x, p.y - from.y);
    this.afterMove(dt, moved, yaw, !!want);
    this.placeRideActors();
    return moved;
  }

  /** The body after a frame's motion (move, moveLong): its pace, its legs' phase, the octant it faces, whether it stands. */
  private afterMove(dt: number, moved: number, yaw: number, want: boolean): void {
    const p = this.player;
    p.v = dt > 0 ? moved / dt : 0;
    p.phase += (moved * Math.PI * 2) / p.stride;
    const was = p.moving;
    p.moving = this.drive > 0 || want;
    p.stepping = false;
    p.land = null;
    p.starting = false;
    if (p.moving) {
      // the octant (for whatever still asks it) follows the body
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      p.oct = p.want = octantOf(c, s);
      p.heading = { x: c, y: s };
      if (c - s > 1e-6) p.facing = 1;
      else if (c - s < -1e-6) p.facing = -1;
      p.holdYaw = true;
      p.autoSettle = false;
      p.rest = 0;
      p.waited = 0;
    } else if (was) {
      // stopped: the body keeps the way it faced; after a while standing it turns three-quarters to the viewer (SETTLE_AFTER)
      p.rest = 0;
      p.restSince = Number.NaN;
      p.holdYaw = true;
      p.autoSettle = true;
    }
  }

  /**
   * A held key pushing into somebody standing right in the way (no slide round them: a narrow way): after PUSH_ASIDE
   * they step aside out of the next three tiles that way.
   */
  private pushInto(u: Pt2, dt: number): void {
    const p = this.player;
    let who: Actor | null = null;
    for (const o of this.othersOf(p)) {
      const dx = o.x - p.x;
      const dy = o.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d < MIN_GAP + 0.25 && (dx * u.x + dy * u.y) / Math.max(1e-6, d) > 0.5 && o.v < 0.05) who = o;
    }
    if (!who) {
      this.pushFor = 0;
      return;
    }
    this.pushFor += dt;
    if (this.pushFor < PUSH_ASIDE) return;
    this.pushFor = 0;
    const way: Tile[] = [];
    for (let k = 1; k <= 3; k++) {
      const t = tileOf({ x: p.x + u.x * k, y: p.y + u.y * k });
      if (!walkable(t, this.world)) break;
      way.push(t);
    }
    if (way.length > 0) this.stepAside(who, p, way);
  }

  /**
   * A click walk this frame: the way to the point a little on along the path (`carrot`: corners are arcs), and the
   * distance left. Points passed are dropped; at the end the player stands exactly there and the path is empty.
   */
  private followPath(): { want: Pt2 | null; left: number; aimAt: number } {
    const p = this.player;
    const near = this.bodiesNear();
    while (p.path.length >= 2) {
      const p0 = centre(p.path[0]);
      const p1 = centre(p.path[1]);
      const d0 = Math.hypot(p0.x - p.x, p0.y - p.y);
      const ahead = (p.x - p0.x) * (p1.x - p0.x) + (p.y - p0.y) * (p1.y - p0.y) > 0;
      // (standing on it: passed, whoever is about; the body slides round them)
      if (!(d0 < 0.12 || ((d0 < PASSED || (d0 < 0.8 && ahead)) && lineClear(p.x, p.y, p1.x, p1.y, this.world, near)))) break;
      p.path.shift();
    }
    // the last point taken by somebody standing on it (a resident at their spot): there as near as the gap lets
    if (p.path.length === 1) {
      const end = centre(p.path[0]);
      if (Math.hypot(end.x - p.x, end.y - p.y) < MIN_GAP + 0.3 && near.some((o) => Math.hypot(o.x - end.x, o.y - end.y) < 0.35)) {
        p.path = [];
        return { want: null, left: 0, aimAt: 0 };
      }
    }
    const left = pathLeft(p);
    if (left < 0.02) {
      const end = centre(p.path[p.path.length - 1]);
      if (wallsFree(end.x, end.y, PLAYER_RADIUS * 0.5, this.world, null) && near.every((o) => Math.hypot(o.x - end.x, o.y - end.y) >= Math.min(o.gap, Math.hypot(o.x - p.x, o.y - p.y)))) {
        p.x = end.x;
        p.y = end.y;
        p.tile = tileOf(end);
      }
      p.path = [];
      return { want: null, left: 0, aimAt: 0 };
    }
    const aim = carrot(p, this.world, near);
    let ax = aim.x - p.x;
    let ay = aim.y - p.y;
    let l = Math.hypot(ax, ay);
    if (l < 1e-6) {
      // standing on the point aimed at: on to the end
      const end = centre(p.path[p.path.length - 1]);
      ax = end.x - p.x;
      ay = end.y - p.y;
      l = Math.max(1e-6, Math.hypot(ax, ay));
    }
    return { want: { x: ax / l, y: ay / l }, left, aimAt: l };
  }

  /**
   * A click walk making (almost) no way: somebody stands in it or the body caught on a corner. Now and then it looks
   * for a way round (or asks them to step aside); near the end, it is there; after SQUEEZE_AFTER behind somebody who
   * cannot make way, it squeezes past them.
   */
  private unstall(dt: number, moved: number): void {
    const p = this.player;
    const e = this.errand;
    if (!e || p.path.length === 0 || moved > 0.3 * p.speed * dt) {
      this.stallFor = 0;
      return;
    }
    this.stallFor += dt;
    if (this.stallFor < STALL_REPATH) return;
    // within reach of the end: it is there
    if (pathLeft(p) < 0.35) {
      p.path = [];
      this.stallFor = 0;
      return;
    }
    const b = this.blocker(p, p.path, this.squeeze, false);
    if (this.stallFor > SQUEEZE_AFTER + STALL_REPATH && b) {
      this.squeeze = b;
      this.stallFor = 0;
      return;
    }
    if (this.time - this.repathAt < 0.35) return;
    this.repathAt = this.time;
    // (to the walk's exact end when it has one: a talk spot moved in beside somebody)
    const path = this.playerPathTo(e.target, e.at ?? null);
    if (path.length > 0 && (!b || passes(p, path, b) >= SIDE)) p.path = path;
    else if (b && b.v < 0.05) this.stepAside(b, p);
  }

  /**
   * Somebody standing in the player's only way (a narrow path by a house) steps aside: to the nearest free tile next
   * to them that is clear of the player's walk, and later home again. Nobody held for a conversation moves.
   */
  private stepAside(o: Actor, p: Actor, way: readonly Tile[] = p.path): void {
    if (o.kind === 'player' || o.path.length > 0) return;
    if (o.kind === 'resident' && ((o as Resident).engaged || (o as Resident).place.id === this.talking || (o as Resident).seat)) return;
    // whatever they were doing there ends (they come back to it later)
    if (o.kind === 'resident' && (o as Resident).doing) this.endDoing(o as Resident);
    const here = tileOf(o);
    let best: Tile[] | null = null;
    let bestLen = Infinity;
    // the nearest free spot clear of the player's walk; in a narrow way that may be a few tiles on, out of it
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const t = { x: here.x + dx, y: here.y + dy };
        if ((dx === 0 && dy === 0) || !walkable(t, this.world) || this.world.places.some((q) => sameTile(q.door, t))) continue;
        if (passes(p, way, centre(t)) < 1 || this.spaceAt(t, o) < TOO_CLOSE) continue;
        const tiles = findPath(here, t, this.world);
        if (tiles.length === 0 || tiles.length > 6 || tiles.length >= bestLen) continue;
        let walk = this.walkPath(o, t);
        // not first back to the centre of its own tile (a few hundredths, maybe towards the one it makes way for)
        if (walk.length > 1 && Math.hypot(centre(walk[0]).x - o.x, centre(walk[0]).y - o.y) < 0.35) walk = walk.slice(1);
        // never by squeezing past the player (no nearer them than where it stands, or SIDE)
        if (walk.length > 0 && passes(o, walk, p) >= Math.min(SIDE, Math.hypot(o.x - p.x, o.y - p.y)) - 0.02 && !this.blocker(o, walk)) {
          best = walk;
          bestLen = tiles.length;
        }
      }
    }
    if (!best) return;
    o.path = best;
    if (o.kind === 'resident') (o as Resident).wanderIn = 4 + this.rng() * 3;
    if (o.kind === 'cat') (o as Cat).closeFor = 0;
  }

  /** The player's walk to `target` round the people about (the one walked up to as well), never through them. */
  private playerPath(target: Tile, people: readonly Pt2[] = this.peopleExcept(this.player)): Tile[] {
    const p = this.player;
    const from = this.from();
    // (the tiles people stand at, marked once: asked of everybody for every step tried, a click across Westbay cost 0.1 s)
    const taken = crowdedTiles(people, PERSONAL);
    const path = findPath(from, target, this.world, (t) => (taken.has(`${t.x},${t.y}`) ? DETOUR : 0));
    // standing by a post on a closed tile: first onto the open tile the walk starts from
    if (path.length > 0 && !sameTile(from, p.tile)) path.unshift(from);
    return path.length > 0 ? smoothPath(p.x, p.y, path, this.world, people) : [];
  }

  /**
   * The player's walk to `target` ending on the exact point `at` (on that tile; null = its centre, playerPath). A talk's
   * spot lies beside the one talked to, often on their own tile (owner, 2026-12-07: clicking Leo by his pavilion, the
   * player walked round and round near him and the talk never began): the walk was planned to that tile, whose centre
   * is where they stand, and only its last point moved to the spot, so the last leg could run straight through them;
   * the tile before it was then never passed (the way on not clear: followPath) and the player circled it for good.
   * Now the last leg must be clear (lineClear: of walls, and PASS from everybody); when it is not, the walk comes onto
   * the spot from the neighbouring tile with the shortest clear way to it. [] = no way (or already standing there).
   */
  private playerPathTo(target: Tile, at: Pt2 | null, people: readonly Pt2[] = this.peopleExcept(this.player)): Tile[] {
    if (!at) return this.playerPath(target, people);
    const p = this.player;
    const from = this.from();
    const end = { x: at.x - 0.5, y: at.y - 0.5 };
    const onIt = sameTile(from, target);
    if (onIt && Math.hypot(at.x - p.x, at.y - p.y) <= 1e-3) return [];
    const path = onIt ? [end] : this.playerPath(target, people);
    if (path.length === 0) return [];
    path[path.length - 1] = end;
    const prev = path.length > 1 ? centre(path[path.length - 2]) : { x: p.x, y: p.y };
    if (lineClear(prev.x, prev.y, at.x, at.y, this.world, people)) return path;
    let best: Tile[] | null = null;
    let bestLen = Infinity;
    for (const d of NEIGHBOURS) {
      const n = { x: target.x + d.x, y: target.y + d.y };
      if (!walkable(n, this.world)) continue;
      const c = centre(n);
      if (!lineClear(c.x, c.y, at.x, at.y, this.world, people)) continue;
      // standing on that tile already: straight on when the way is clear from here, else by its centre
      const way = sameTile(from, n) ? (lineClear(p.x, p.y, at.x, at.y, this.world, people) ? [] : [n]) : this.playerPath(n, people);
      if (way.length === 0 && !sameTile(from, n)) continue;
      let len = 0;
      let x = p.x;
      let y = p.y;
      for (const t of [...way, end]) {
        const q = centre(t);
        len += Math.hypot(q.x - x, q.y - y);
        x = q.x;
        y = q.y;
      }
      if (len < bestLen) {
        best = [...way, end];
        bestLen = len;
      }
    }
    // (no clear way onto it from anywhere: as planned, the gap rules end it as near as they let)
    return best ?? path;
  }

  private cancelErrand(): void {
    this.errand = null;
    this.goal = null;
    this.squeeze = null;
    this.release();
  }

  /**
   * The player sets off for `target` (to the exact point `at` on it when given: playerPathTo, round `people`, by
   * default everybody where they stand).
   */
  private send(target: Tile, arrival: Arrival, then?: () => void, at?: Pt2, people?: readonly Pt2[]): boolean {
    const p = this.player;
    const from = this.from();
    if (at) {
      const path = this.playerPathTo(target, at, people);
      if (path.length === 0 && !sameTile(from, target)) {
        if (arrival.kind === 'talk') this.release();
        return false;
      }
      p.path = path;
    } else if (sameTile(from, target)) {
      // already on that tile: to its centre (no path when already there)
      p.path = Math.hypot(target.x + 0.5 - p.x, target.y + 0.5 - p.y) > 1e-6 ? [{ ...target }] : [];
    } else {
      // round the people standing about (the one walked up to as well), never through them
      const path = this.playerPath(target);
      if (path.length === 0) {
        if (arrival.kind === 'talk') this.release();
        return false;
      }
      p.path = path;
    }
    this.repathAt = this.time;
    this.squeeze = null;
    this.stallFor = 0;
    this.errandRun = pathLeft(p) > RUN_FAR;
    this.errand = at ? { target, at: { x: at.x, y: at.y }, arrival, then } : { target, arrival, then };
    this.goal = target;
    return true;
  }

  // ───────────────────────── time ─────────────────────────

  /** Advance everything by `dt` seconds. Returns what the player reached during this step (at most one thing). */
  update(dt: number): Arrival | null {
    this.time += dt;
    if (this.asideAt.size > 0) this.asideArrive();
    const p = this.player;
    const keys = this.steerDir !== null;
    // seated (a "cảnh nghe"): the first key or click walk gets them up
    if (this.playerSeat && (keys || this.errand || p.path.length > 0)) this.standPlayer();
    // the keys always win over a click walk
    if (keys && (this.errand || p.path.length > 0)) {
      this.cancelErrand();
      p.path = [];
    }
    // a long click walk is run, back to a walk for its last tiles; Shift runs whatever the walk
    p.speed = this.rideSpeed ?? (this.running || (this.errand !== null && this.errandRun && pathLeft(p) > RUN_UNTIL) ? PLAYER_RUN : PLAYER_SPEED);
    // past the one a click walk squeezed by: the usual rules again
    if (this.squeeze && (!this.errand || Math.hypot(this.squeeze.x - p.x, this.squeeze.y - p.y) > LOOK + 0.5)) this.squeeze = null;
    let want: Pt2 | null = this.steerDir;
    let brake = Infinity;
    let reach = Infinity;
    let aimAt = Infinity;
    if (!keys && p.path.length > 0) {
      const f = this.followPath();
      want = f.want;
      aimAt = f.aimAt;
      if (want) {
        // braking on the distance left: it stands still exactly at the end
        brake = Math.sqrt((2 * p.speed * f.left) / PLAYER_ARRIVE);
        if (p.path.length === 1) reach = f.left;
      } else this.drive = 0;
    }
    // an act of two (features/town/affection): the keys end it; else the player glides to the act's spot
    if (this.close && (keys || this.errand)) this.closeEnd();
    const moved = this.close ? this.glideClose(dt) : dt > 0 ? this.move(dt, want, p.speed, brake, reach, keys, aimAt) : 0;
    if (!keys && !this.close) this.unstall(dt, moved);
    standTick(p, dt, this.time);
    if (this.hand) this.glueHand(dt);
    if (this.apart) {
      const o = this.residents.get(this.apart);
      if (!o || o.hidden || Math.hypot(o.x - p.x, o.y - p.y) >= MIN_GAP + 0.05) this.apart = null;
    }

    let arrived: Arrival | null = null;
    if (this.errand && p.path.length === 0) {
      const e = this.errand;
      this.errand = null;
      this.goal = null;
      this.squeeze = null;
      arrived = e.arrival;
      if (e.arrival.kind === 'talk') {
        const r = this.residents.get(e.arrival.placeId);
        if (r) {
          face(p, r.x, r.y);
          face(r, p.x, p.y);
        }
      }
      e.then?.();
    }

    if (dt > 0) this.passOncoming();
    for (const r of this.residents.values()) this.updateResident(r, dt);
    if (this.cat) this.updateCat(this.cat, dt);
    if (this.life) this.updateFolk(dt);
    this.spreadOut(dt);
    return arrived;
  }

  /**
   * People who stand keep a talking distance (owner, 2026-12-05, a picture of the plaza: "sao nhân vật chồng chéo nhau
   * vầy? đứng sát nhau quá"). MIN_GAP is only the floor a WALK may not cross; somebody standing nearer than STAND_APART
   * to somebody else (a walk given up behind them, a stroll's end, a step aside, a lodger home by the inn, one put by a
   * door) eases back a small step at a time, never through a wall. Who holds a spot stays and the other one moves: the
   * player, somebody seated, held for a talk or a scene, waiting by a door for an episode, fishing; the pair in an act
   * of two (features/town/affection) is left alone.
   */
  private spreadOut(dt: number): void {
    if (dt <= 0) return;
    const pair = [this.close?.id, this.hand?.id, this.apart];
    const near: Actor[] = [];
    const held = new Set<Actor>();
    for (const r of this.residents.values()) {
      if (r.hidden || r.seat) continue;
      near.push(r);
      // (somebody walking, or waiting a moment behind somebody with their walk still ahead, goes on by the walk's own
      // rules: they are not slid about; somebody who passes by shoves nobody)
      const fixed = r.engaged || this.inAside(r.place.id) || pair.includes(r.place.id) || this.waitsOut(r) || r.doing?.kind === 'fish' || r.doing?.kind === 'sit' || r.v > 0.05 || r.path.length > 0;
      if (fixed) held.add(r);
    }
    for (const f of this.folk) {
      if (f.hidden) continue;
      near.push(f);
      if (f.v > 0.05 || f.path.length > 0) held.add(f);
    }
    const p = this.player;
    const most = SPREAD_SPEED * dt;
    for (const a of near) {
      if (held.has(a)) continue;
      let px = 0;
      let py = 0;
      const push = (o: Actor, k: number) => {
        const dx = a.x - o.x;
        const dy = a.y - o.y;
        const d = Math.hypot(dx, dy);
        if (d >= STAND_APART) return;
        // (exactly on top of each other: apart along a fixed way, the same on every run)
        const ux = d > 1e-4 ? dx / d : a.id < o.id ? 1 : -1;
        const uy = d > 1e-4 ? dy / d : 0;
        px += ux * (STAND_APART - d) * k;
        py += uy * (STAND_APART - d) * k;
      };
      for (const o of near) if (o !== a && o.v <= 0.05) push(o, held.has(o) ? 1 : 0.5);
      if (!pair.includes((a as Resident).place?.id) && p.v <= 0.05) push(p, 1);
      const len = Math.hypot(px, py);
      if (len < 1e-4) continue;
      const step = Math.min(len, most);
      // straight away from them, or (a wall that way) off to one side
      let to: Pt2 | null = null;
      for (const turn of SPREAD_TURNS) {
        const c = Math.cos(turn);
        const sn = Math.sin(turn);
        const x = a.x + ((px * c - py * sn) / len) * step;
        const y = a.y + ((px * sn + py * c) / len) * step;
        if (bodyFits(x, y, BODY_RADIUS, this.world)) {
          to = { x, y };
          break;
        }
      }
      if (!to) continue;
      const nx = to.x;
      const ny = to.y;
      a.x = nx;
      a.y = ny;
      a.tile = tileOf(a);
      if (a.kind === 'resident' && (a as Resident).doing?.spot) (a as Resident).doing!.spot = { x: nx, y: ny };
    }
  }

  /**
   * advance() with one hard rule over whatever the planning decided: a step that would bring `a` nearer than
   * MIN_GAP to somebody (and nearer than it was) is not taken: the body, the legs and the path stay as they were, and
   * it stands there (giveWay then waits, goes round or asks them to step aside). Nobody walks into anybody. (The
   * player moves on its own rules: TownSim.move, moveCircle.)
   */
  private step(a: Actor, dt: number, more?: () => Tile | null, cap = Infinity): boolean {
    // stopped by the gap rule a moment ago: it stands a little (no creeping into them again frame after frame)
    if ((a.bump ?? 0) > 0) {
      a.bump = Math.max(0, (a.bump ?? 0) - dt);
      cap = 0;
    }
    const before = { x: a.x, y: a.y, tile: a.tile, phase: a.phase, path: a.path.slice(), land: a.land, starting: a.starting };
    const others = this.othersOf(a);
    const done = advance(a, dt, more, cap, this.world, others);
    if (a.x === before.x && a.y === before.y) return done;
    for (const o of others) {
      // the player squeezing past somebody who could not make way (SQUEEZE_AFTER), and they by the player
      if (this.squeeze && ((a === this.player && o === this.squeeze) || (a === this.squeeze && o === this.player))) continue;
      const now = Math.hypot(o.x - a.x, o.y - a.y);
      if (now >= gapOf(a, o) || now >= Math.hypot(o.x - before.x, o.y - before.y)) continue;
      Object.assign(a, before);
      a.v = 0;
      a.land = null;
      a.bump = BUMP_WAIT;
      a.bumped = (a.bumped ?? 0) + BUMP_WAIT;
      // a point of the path just by it (a tile centre a few hundredths back towards them) is passed over
      if (a.path.length > 0 && Math.hypot(centre(a.path[0]).x - a.x, centre(a.path[0]).y - a.y) < 0.35) a.path.shift();
      a.moving = a.path.length > 0;
      if (!a.moving) stopHere(a);
      // standing there, the legs close the step (never a stride held mid-air)
      else a.phase += closeStep(a, dt);
      return false;
    }
    return done;
  }

  /**
   * Stopped again and again by the gap rule on one walk (two people brushing past each other on a narrow way): it
   * takes a way round (a curve clear of them), or, with none, gives the walk up and stands. Never a creep.
   */
  private unbump(a: Actor): void {
    if ((a.bumped ?? 0) < BUMP_GIVE_UP || (a.bump ?? 0) > 0) return;
    a.bumped = 0;
    const end = a.path[a.path.length - 1];
    const round = this.walkPath(a, tileOf(centre(end)));
    if (round.length > 0 && !this.blocker(a, round)) {
      a.path = round;
      return;
    }
    if (a.kind === 'folk') {
      a.path = [];
      stopHere(a);
      (a as Folk).pauseIn = 0.8 + this.rng();
    } else this.giveUp(a);
  }

  /** Standing (not `a`, the player aside): somebody else stands nearer than TOO_CLOSE. */
  /** A resident standing in one of the talk's two (closer than OVERLAP): a step to the nearest free tile around. */
  private unstack(r: Resident): void {
    // (one who joined the talk stands close on purpose: the step off took them a tile away, for the whole scene)
    if (r.seat || r.stepping || this.aside.includes(r.place.id)) return;
    const other = this.talking ? this.residents.get(this.talking) : null;
    const pair = [this.player, other].filter((a): a is Actor => !!a);
    if (!pair.some((a) => Math.hypot(a.x - r.x, a.y - r.y) < OVERLAP)) return;
    let best: Tile | null = null;
    let bestD = Infinity;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const t = { x: r.tile.x + dx, y: r.tile.y + dy };
        const c = centre(t);
        if (!bodyFits(c.x, c.y, BODY_RADIUS, this.world)) continue;
        // clear of both speakers and of everybody else
        if (pair.some((a) => Math.hypot(a.x - c.x, a.y - c.y) < 0.9)) continue;
        if ([...this.othersOf(r)].some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 0.6)) continue;
        const d = Math.hypot(c.x - r.x, c.y - r.y);
        if (d < bestD) {
          bestD = d;
          best = t;
        }
      }
    if (best) {
      r.path = [best];
      this.unstacking.add(r.place.id);
    }
  }

  /** Residents taking unstack's one step, or leaving a talk for good (a talk's "no walking away" lets them through). */
  private readonly unstacking = new Set<string>();

  private tooClose(a: Actor): boolean {
    for (const o of this.othersOf(a)) {
      if (o === this.player || o.v > 0.05) continue;
      if (Math.hypot(o.x - a.x, o.y - a.y) < TOO_CLOSE) return true;
    }
    return false;
  }

  private updateResident(r: Resident, dt: number): void {
    // held still for an act of two, or walking hand in hand (glueHand moves them)
    if (!r.hidden && (this.close?.id === r.place.id || this.hand?.id === r.place.id)) return;
    if (r.hidden) {
      // a staying guest who is away (TownSim.setAway): nowhere in town, nothing to do (one gone indoors has a `doing`)
      if (!r.place.stay || r.doing) this.lifeInside(r, dt);
      return;
    }
    if (r.path.length === 0) this.unstacking.delete(r.place.id);
    if (r.path.length > 0) {
      // a talk: a walk that takes them away from the pair stops here, so they do not leave and come back into view
      if (this.talking && this.talking !== r.place.id && !this.unstacking.has(r.place.id) && !this.aside.includes(r.place.id) && this.walksAway(r)) {
        this.giveUp(r);
        standTick(r, dt, this.time);
        return;
      }
      // somebody in the way: slow to a stand and wait for them (a resident never walks through anybody)
      const cap = this.giveWay(r, dt);
      if (r.path.length > 0) this.step(r, dt, undefined, cap);
      if (r.path.length > 0) this.unbump(r);
      standTick(r, dt, this.time);
      return;
    }
    standTick(r, dt, this.time);
    if (r.stepping) return;
    if (this.leaveOn(r)) return;
    if (this.talking && this.talking !== r.place.id) {
      // stay where they are: a talk does not send the people beside it off (owner, 2026-12-12)
      if (r.wanderIn > 0 && r.wanderIn < 1) r.wanderIn = Math.max(0, r.wanderIn - dt);
      // …but one standing INSIDE a speaker steps to the next free tile (owner, 2026-12-12: "sao thằng da đen này nhảy
      // vào người người khác?")
      this.unstack(r);
      return;
    }
    if (this.life && !r.place.stay) {
      this.lifeTick(r, dt);
      return;
    }
    const near = gridDistance(r.x, r.y, this.player.x, this.player.y) < 78;
    if (r.engaged || near) {
      // somebody is close: look at them (now and then, not every frame: no flicker as the player passes) and wait
      r.lookIn -= dt;
      if (near && r.lookIn <= 0) {
        faceIfFar(r, this.player.x, this.player.y);
        r.lookIn = 0.35;
      }
      return;
    }
    const home = r.home;
    // standing right by somebody (a walk given up beside them, the cat at their feet): away from home, they go
    // home in a moment; at home, the other one moves
    if (this.tooClose(r) && !sameTile(r.tile, home)) {
      r.closeFor += dt;
      if (r.closeFor > 0.6) r.wanderIn = Math.min(r.wanderIn, 0);
    } else {
      r.closeFor = 0;
    }
    // standing about: now and then a look round, then back to the front
    r.lookIn -= dt;
    if (r.lookIn <= 0 && r.oct === r.want && r.rest > 1) {
      const front = r.facing > 0 ? 0 : 2;
      if (r.want !== front) {
        settle(r);
        r.lookIn = 6 + this.rng() * 8;
      } else {
        // straight at the viewer, or across to the other side (still a face, never the back of the head)
        r.want = this.rng() < 0.6 ? 1 : FRONT[2 - front];
        r.lookIn = 2.5 + this.rng() * 3;
      }
    }
    r.wanderIn -= dt;
    if (r.wanderIn > 0) return;
    if (!sameTile(r.tile, home)) {
      // a stroll ends where it began: back by the door, and a long wait there
      r.wanderIn = 6 + this.rng() * 8;
      const back = this.walkPath(r, home);
      if (back.length > 0 && this.canSetOff(r, back)) r.path = back;
      else {
        // somebody standing in the way home (a narrow way): they step aside, and this one goes in a moment
        const b = back.length > 0 ? this.blocker(r, back) : null;
        if (b && b.v < 0.05) this.stepAside(b, r, back);
        r.wanderIn = 1 + this.rng() * 1.5;
      }
      return;
    }
    // a stroll of a few tiles round the spot where they wait (never onto a doorstep, never by somebody), a short
    // stand there, then home
    const options: Tile[] = [];
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 2) continue;
        const c = { x: home.x + dx, y: home.y + dy };
        if (!walkable(c, this.world)) continue;
        if (this.world.places.some((q) => sameTile(q.door, c))) continue;
        if (this.crowded(c, r.place.id) || this.spaceAt(c, r) < SPACE) continue;
        options.push(c);
      }
    }
    r.wanderIn = 2 + this.rng() * 3;
    // a few tries: a stroll that would set off straight into somebody (or the way just given up) is not begun
    for (let tries = 0; tries < 4 && options.length > 0 && r.path.length === 0; tries++) {
      const i = Math.min(options.length - 1, Math.floor(this.rng() * options.length));
      const to = options.splice(i, 1)[0];
      const path = findPath(r.tile, to, this.world);
      if (path.length === 0 || path.length > 5) continue;
      const walk = this.walkPath(r, to);
      if (walk.length > 0 && this.canSetOff(r, walk)) r.path = walk;
    }
    if (r.path.length === 0) r.wanderIn = 1 + this.rng() * 2;
  }

  /** A walk can begin: nobody right in its way, and not the heading a walk was just given up on. */
  private canSetOff(a: Actor, path: readonly Tile[]): boolean {
    const g = centre(path[0]);
    if (this.blocker(a, path)) return false;
    const avoid = a.kind === 'resident' ? (a as Resident).avoid : null;
    if (avoid && this.time < avoid.until && octantOf(g.x - a.x, g.y - a.y) === avoid.oct) return false;
    return true;
  }

  /** How far the nearest other person (or where a walking resident is going) is from the centre of tile `t`. */
  private spaceAt(t: Tile, a: Actor): number {
    let d = Infinity;
    const cx = t.x + 0.5;
    const cy = t.y + 0.5;
    for (const o of this.othersOf(a)) {
      d = Math.min(d, Math.hypot(o.x - cx, o.y - cy));
      const end = o.path[o.path.length - 1];
      if (end) d = Math.min(d, Math.hypot(end.x + 0.5 - cx, end.y + 0.5 - cy));
    }
    return d;
  }

  /** The walk's end is farther from the player than the walker is now: finishing it takes them out of the talk's view. */
  private walksAway(a: Actor): boolean {
    const end = a.path[a.path.length - 1];
    if (!end) return false;
    const p = this.player;
    const now = Math.hypot(a.x - p.x, a.y - p.y);
    const then = Math.hypot(end.x + 0.5 - p.x, end.y + 0.5 - p.y);
    return then > now + 0.4;
  }

  /** Where the two in a conversation stand (or are walking to), null when nobody is talking. */
  private pairTiles(): Tile[] | null {
    const other = this.talking ? this.residents.get(this.talking) : null;
    if (!other) return null;
    return [this.player.path[this.player.path.length - 1] ?? this.player.tile, other.path[other.path.length - 1] ?? other.tile].map((t) => tileOf(centre(t)));
  }

  // ───────────────────────── everyday life (docs/town.md §7 "Life") ─────────────────────────

  /** A lodger's spot in the boarding house's yard (by their order, so two lodgers rarely share one). */
  private yardSpot(index: number): Tile {
    return this.lodgerStandAt(index);
  }

  /**
   * Unique stand near the inn for lodger `index` (yard first, then a ring around the door). Without the ring, more
   * lodgers than yard tiles wrapped onto the same spots and stacked.
   */
  private lodgerStandAt(index: number): Tile {
    const spots = this.innStands();
    return spots.length > 0 ? { ...spots[index % spots.length] } : { ...this.world.start };
  }

  /** Prefer a free inn stand for this lodger (their index first, then the next free). */
  private lodgerStand(r: Resident): Tile {
    const spots = this.innStands();
    if (spots.length === 0) return { ...this.world.start };
    for (let i = 0; i < spots.length; i++) {
      const t = spots[(r.index + i) % spots.length];
      if (this.spaceAt(t, r) >= 0.85) return { ...t };
    }
    return { ...spots[r.index % spots.length] };
  }

  /** Yard tiles plus walkable neighbours of the inn door (enough unique stands for every resident lodging). */
  private innStands(): Tile[] {
    const L = this.world.life;
    if (!L) return [];
    const door = L.inn.door;
    const seen = new Set<string>();
    const out: Tile[] = [];
    const add = (t: Tile) => {
      const k = `${t.x},${t.y}`;
      if (seen.has(k) || !walkable(t, this.world)) return;
      seen.add(k);
      out.push({ ...t });
    };
    for (const t of L.inn.yard) add(t);
    // ring around the door (skip the door itself — that is the talk staging point, not a permanent stand)
    for (const [dx, dy] of [
      [0, 1],
      [1, 0],
      [-1, 0],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
      [2, 1],
      [-2, 1],
      [1, 2],
      [-1, 2],
    ] as const) {
      add({ x: door.x + dx, y: door.y + dy });
    }
    return out;
  }

  private freeKey(key: string, who: string): boolean {
    const h = this.claims.get(key);
    return !h || h === who;
  }

  /** A tile to go and stand on: walkable, nobody on it or about to be, and not held by somebody else. */
  private standable(t: Tile, r: Actor, key?: string): boolean {
    // and not crowding the player: they walk about here, the town keeps a little room round them
    const p = this.player;
    return walkable(t, this.world) && (!key || this.freeKey(key, r.id)) && this.spaceAt(t, r) >= 0.9 && Math.hypot(t.x + 0.5 - p.x, t.y + 0.5 - p.y) >= (this.seeded ? 1.6 : 2.6);
  }

  private pick<T>(list: readonly T[]): T | undefined {
    return list.length > 0 ? list[Math.min(list.length - 1, Math.floor(this.rng() * list.length))] : undefined;
  }

  /**
   * A guest who stays about their spot (WorldPlace.stay: the Westbay spouse down for the Saturday) is away (not drawn,
   * in nobody's way, not to be clicked) or here again at their spot. The world is not built again for it (QA NEW-H1).
   */
  setAway(id: string, away: boolean): void {
    const r = this.residents.get(id as PlaceId);
    if (!r || !r.place.stay || r.hidden === away) return;
    r.hidden = away;
    if (away) return;
    r.x = r.home.x + 0.5;
    r.y = r.home.y + 0.5;
    r.tile = { ...r.home };
    r.path = [];
  }

  /** The residents (and passers-by) placed at their first activity at once: the town is alive when the page opens. */
  private seedLife(): void {
    // (a guest who stays about their spot, WorldPlace.stay, is not sent anywhere)
    const order = [...this.residents.values()].filter((r) => !r.place.stay).sort(() => this.rng() - 0.5);
    for (const r of order) {
      if (r.doing) continue;
      const a = pickActivity(dayPart(this.clock()), this.rng, { index: r.index, not: this.notNow(r) });
      if (!this.begin(r, a, true)) this.begin(r, 'home', true);
    }
    const part = dayPart(this.clock());
    let adults = folkCount(part);
    for (const f of this.folk) {
      if (f.kid ? !kidsOut(part) : adults-- <= 0) {
        f.spawnIn = 2 + this.rng() * 8;
        continue;
      }
      this.spawnFolk(f, true);
    }
  }

  /** What a resident may not choose now. */
  private notNow(r: Resident): Set<Activity> {
    const not = new Set<Activity>();
    if (this.hinted === r.place.id) not.add('inside');
    // a waiting episode: stay by the door (owner 2026-12-01: quest to meet them must not become a street chat)
    if (this.waitsOut(r)) {
      for (const a of ['inside', 'sit', 'chat', 'tend', 'fish', 'read', 'shop', 'jog', 'stroll'] as const) not.add(a);
    }
    if (dayPart(this.clock()) !== 'morning') not.add('jog');
    return not;
  }

  /**
   * Begin an activity: find where (a free seat, a chat spot and somebody to chat with, a place to stand), hold it, and
   * walk there (or, `instant`, be there already). False when there is no such place free now.
   */
  private begin(r: Resident, kind: Activity, instant: boolean): boolean {
    const L = this.world.life;
    if (!L) return false;
    const id = r.place.id;
    const has = (needs?: string) => !needs || this.decorations.has(needs);
    // (a stall or a planter of a corner of the village not grown yet: core/town/grow.ts standStep)
    const grown = this.grown;
    const there = (at: Tile) => grown >= GROW_ALL || standStep(this.base, at) <= grown;
    let d: Doing | null = null;
    let mate: { q: Resident; d: Doing } | null = null;
    switch (kind) {
      case 'home': {
        // waiting episode: near the door where the talk is staged (each lodger their own yard/ring spot — not one pile)
        if (this.waitsOut(r)) {
          d = { kind, at: this.storyStandTile(r), oct: null, until: 0, arrived: false };
          break;
        }
        // (never a tile somebody waits on for an episode: waitStands)
        const waits = [...this.waitStands().values()];
        const spots = r.lodger ? this.innStands().filter((t) => this.standable(t, r) && !waits.some((w) => sameTile(w, t))) : [r.home];
        const at = this.pick(spots) ?? (r.lodger ? this.lodgerStand(r) : r.home);
        d = { kind, at: { ...at }, oct: null, until: 0, arrived: false };
        break;
      }
      case 'inside':
        // lodgers still walk to the inn door to step "inside" (then hide); built places use their own door
        d = { kind, at: { ...(r.lodger ? L.inn.door : r.place.door) }, oct: null, until: 0, arrived: false };
        break;
      case 'sit': {
        const free = L.seats.map((s, i) => ({ s, i })).filter(({ s, i }) => has(s.needs) && this.freeKey(`seat:${i}`, id) && !(this.playerSeat && sameBench(s, this.playerSeat)) && walkable(s.from, this.world) && this.spaceAt({ x: Math.floor(s.x), y: Math.floor(s.y) }, r) >= 0.3);
        const c = this.pick(free);
        if (!c) return false;
        d = { kind, at: { ...c.s.from }, oct: c.s.oct, seat: c.s, claim: `seat:${c.i}`, until: 0, arrived: false };
        break;
      }
      case 'chat': {
        const pairs = L.chats.map((p, i) => ({ p, i })).filter(({ p, i }) => this.freeKey(`chat:${i}`, id) && p.every((t) => this.standable(t, r)));
        const c = this.pick(pairs);
        if (!c) return false;
        const mid = { x: (c.p[0].x + c.p[1].x) / 2 + 0.5, y: (c.p[0].y + c.p[1].y) / 2 + 0.5 };
        let best: Resident | null = null;
        let bestD = Infinity;
        for (const q of this.residents.values()) {
          if (q === r || q.hidden || q.engaged || q.seat || q.path.length > 0 || q.place.id === this.talking) continue;
          if (q.doing && q.doing.kind !== 'home' && q.doing.kind !== 'stroll') continue;
          const dist = Math.hypot(q.x - mid.x, q.y - mid.y);
          if (dist < bestD && (instant || dist < 12)) {
            best = q;
            bestD = dist;
          }
        }
        if (!best) return false;
        // the left one on the screen (smaller x − y) looks SE, the right one SW: the two face each other
        const [left, right] = c.p[0].x - c.p[0].y < c.p[1].x - c.p[1].y ? [c.p[0], c.p[1]] : [c.p[1], c.p[0]];
        const rLeft = Math.hypot(r.x - left.x - 0.5, r.y - left.y - 0.5) <= Math.hypot(best.x - left.x - 0.5, best.y - left.y - 0.5);
        d = { kind, at: { ...(rLeft ? left : right) }, oct: rLeft ? 0 : 2, mate: best.place.id, lead: true, claim: `chat:${c.i}`, until: 0, arrived: false };
        this.endDoing(best);
        mate = { q: best, d: { kind, at: { ...(rLeft ? right : left) }, oct: rLeft ? 2 : 0, mate: id, lead: false, until: 0, arrived: false } };
        break;
      }
      case 'tend':
      case 'fish':
      case 'read':
      case 'shop': {
        const free = L[kind].map((s, i) => ({ s, i })).filter(({ s, i }) => has(s.needs) && there(s.at) && this.standable(s.at, r, `${kind}:${i}`));
        const c = this.pick(free);
        if (!c) return false;
        d = { kind, at: { ...c.s.at }, oct: c.s.oct, claim: `${kind}:${c.i}`, until: 0, arrived: false };
        break;
      }
      case 'jog': {
        let leg = 0;
        L.jog.forEach((t, i) => {
          if (Math.hypot(t.x + 0.5 - r.x, t.y + 0.5 - r.y) < Math.hypot(L.jog[leg].x + 0.5 - r.x, L.jog[leg].y + 0.5 - r.y)) leg = i;
        });
        d = { kind, at: { ...L.jog[leg] }, oct: null, leg, speed: r.speed, until: this.time + activitySeconds('jog', this.rng), arrived: false };
        r.speed = JOG_SPEED;
        break;
      }
      case 'stroll': {
        const options: Tile[] = [];
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 2) continue;
            const t = { x: r.tile.x + dx, y: r.tile.y + dy };
            if (this.standable(t, r) && !this.world.places.some((q) => sameTile(q.door, t))) options.push(t);
          }
        }
        const at = this.pick(options);
        if (!at) return false;
        d = { kind, at, oct: null, until: 0, arrived: false };
        break;
      }
    }
    if (!d) return false;
    if (d.claim) this.claims.set(d.claim, id);
    r.doing = d;
    if (mate) mate.q.doing = mate.d;
    const go = (a: Resident, dd: Doing): boolean => {
      const at = dd.at!;
      if (instant) {
        a.x = at.x + 0.5;
        a.y = at.y + 0.5;
        a.tile = { ...at };
        a.path = [];
        this.arrive(a);
        return true;
      }
      if (sameTile(a.tile, at)) {
        a.path = Math.hypot(at.x + 0.5 - a.x, at.y + 0.5 - a.y) > 1e-6 ? [{ ...at }] : [];
        return true;
      }
      const path = this.walkPath(a, at);
      if (path.length === 0) return false;
      a.path = path;
      return true;
    };
    if (!go(r, d) || (mate && !go(mate.q, mate.d))) {
      this.endDoing(r);
      return false;
    }
    if (d.kind === 'fish' && d.at && d.oct !== null) {
      // on from the stand to the water's edge it looks over, in one walk: the line goes into the water, not onto grass
      const e = waterEdge(this.world, d.at.x + 0.5, d.at.y + 0.5, OCTANTS[d.oct]);
      if (e && instant) {
        r.x = e.x;
        r.y = e.y;
        r.tile = tileUnder(r, e.x, e.y, this.world);
        d.edge = { x: e.x, y: e.y };
      } else if (e) {
        d.at = null;
        // (kept: a walk given up on the way, somebody in it, is not "there": arrive checks this point)
        d.edge = { x: e.x, y: e.y };
        r.path.push({ x: e.x - 0.5, y: e.y - 0.5 });
      }
    }
    if (d.kind === 'sit' && d.seat) {
      // on to the spot in front of the seat in one walk (no stop on the tile before it)
      const f = seatFront(d.seat);
      d.at = null;
      if (instant) {
        r.x = f.x;
        r.y = f.y;
        r.oct = r.want = d.seat.oct;
        r.yaw = octAngle(d.seat.oct);
      } else r.path.push({ x: f.x - 0.5, y: f.y - 0.5 });
    }
    return true;
  }

  /** Got where the activity is (or a walk there was given up: then it ends). */
  private arrive(r: Resident): void {
    const d = r.doing;
    if (!d) return;
    // not where it is done (a walk given up on the way: somebody in it, often the player): no activity here. A fishing
    // walk's `at` is null on its way to the water's edge, so its edge is checked (until 2026-11-28 it was not, and a
    // resident whose walk to the water was given up fished on the paving: "con emma này cầm cần câu đi linh tinh")
    const goal = d.edge ?? (d.at ? { x: d.at.x + 0.5, y: d.at.y + 0.5 } : null);
    if (goal && Math.hypot(r.x - goal.x, r.y - goal.y) > 0.45) {
      this.endDoing(r);
      r.wanderIn = 1 + this.rng() * 2;
      return;
    }
    if (d.kind === 'jog') {
      const L = this.world.life!;
      if (this.time >= d.until) {
        this.endDoing(r);
        r.wanderIn = 0.5 + this.rng();
        return;
      }
      // on round the plaza
      d.leg = ((d.leg ?? 0) + 1) % L.jog.length;
      d.at = { ...L.jog[d.leg] };
      const path = this.walkPath(r, d.at);
      if (path.length === 0) {
        this.endDoing(r);
        r.wanderIn = 1;
      } else r.path = path;
      return;
    }
    if (d.kind === 'sit' && d.seat && d.at) {
      // the last steps: to the spot right in front of the seat (never onto the bench's own tile)
      d.at = null;
      const f = seatFront(d.seat);
      r.path = [{ x: f.x - 0.5, y: f.y - 0.5 }];
      return;
    }
    if (d.kind === 'sit' && d.seat && !r.seat) {
      // (a walk there given up on the way: no sitting down from afar)
      const f = seatFront(d.seat);
      if (Math.hypot(r.x - f.x, r.y - f.y) > 0.3) {
        this.endDoing(r);
        r.wanderIn = 1 + this.rng() * 2;
        return;
      }
      // there: turn round, the back to the seat, a moment, then sit down (the engine backs them onto it)
      r.want = d.seat.oct;
      r.facing = d.seat.oct === 2 ? -1 : 1;
      r.autoSettle = false;
      const turned = r.oct === r.want && Math.abs(angleTo(r.yaw ?? octAngle(r.oct), octAngle(r.want))) < 0.2;
      if (!turned) {
        d.sitAt = undefined;
        return;
      }
      d.sitAt ??= this.time + SIT_TURN_PAUSE;
      if (this.time < d.sitAt) return;
    }
    d.arrived = true;
    d.spot = { x: r.x, y: r.y };
    d.until = this.time + activitySeconds(d.kind, this.rng);
    r.autoSettle = false;
    if (d.kind === 'sit' && d.seat) {
      r.seat = d.seat;
      r.x = d.seat.x;
      r.y = d.seat.y;
      r.oct = r.want = d.seat.oct;
      r.facing = d.seat.oct === 2 ? -1 : 1;
      r.restSince = this.time;
      return;
    }
    if (d.kind === 'inside') {
      r.hidden = true;
      return;
    }
    if (d.kind === 'chat') d.sayAt = this.time + 0.6 + this.rng() * 1.2;
    if (d.oct !== null) {
      const o = OCTANTS[d.oct];
      r.heading = { ...o };
      r.facing = o.x - o.y > 0 ? 1 : -1;
      r.want = d.oct;
    } else settle(r);
  }

  /** An activity being done: its time runs out, a chat's lines and nods. */
  private perform(r: Resident): void {
    const d = r.doing!;
    if (d.kind === 'chat') {
      const m = d.mate ? this.residents.get(d.mate) : undefined;
      if (!m || m.doing?.kind !== 'chat' || m.doing.mate !== r.place.id) {
        this.endDoing(r);
        r.wanderIn = 1 + this.rng() * 2;
        return;
      }
      if (!d.lead) return;
      if (m.doing.arrived && this.time >= (d.sayAt ?? 0)) {
        const speaker = this.rng() < 0.5 ? r : m;
        const other = speaker === r ? m : r;
        this.events.push({ kind: 'say', id: speaker.id });
        if (this.rng() < 0.4) this.events.push({ kind: 'nod', id: other.id });
        d.sayAt = this.time + 2.2 + this.rng() * 2.6;
      }
      if (!m.doing.arrived) d.until = Math.max(d.until, this.time + 1);
    }
    if (this.time >= d.until && (d.kind !== 'chat' || d.lead)) {
      const seat = r.seat;
      if (seat) {
        // up off the seat, forward onto the spot in front of it (the engine eases it), and a moment standing before
        // the next walk begins
        r.seat = null;
        this.endDoing(r);
        const f = seatFront(seat);
        r.x = f.x;
        r.y = f.y;
        r.tile = { ...seat.from };
        r.path = [];
        r.restSince = this.time;
        r.wanderIn = RISE_TIME + this.rng() * 2.5;
        return;
      } else this.endDoing(r);
      r.wanderIn = 0.5 + this.rng() * 2.5;
      return;
    }
    if (d.kind === 'home' || d.kind === 'stroll') this.lookRound(r);
  }

  /** Standing about: now and then a look round, then back to the front (never the back of the head). */
  private lookRound(r: Resident): void {
    if (r.lookIn > 0 || r.oct !== r.want || r.rest <= 1) return;
    const front = r.facing > 0 ? 0 : 2;
    if (r.want !== front) {
      settle(r);
      r.lookIn = 6 + this.rng() * 8;
    } else {
      r.want = this.rng() < 0.6 ? 1 : FRONT[2 - front];
      r.lookIn = 2.5 + this.rng() * 3;
    }
  }

  /** What they were doing ends: the seat and spot are let go, up from the bench, out of the door, a chat partner free. */
  endDoing(r: Resident): void {
    const d = r.doing;
    r.doing = null;
    if (d?.claim && this.claims.get(d.claim) === r.place.id) this.claims.delete(d.claim);
    if (d?.speed) r.speed = d.speed;
    if (r.seat) {
      const f = r.seat.from;
      r.x = f.x + 0.5;
      r.y = f.y + 0.5;
      r.tile = { ...f };
      r.seat = null;
      r.restSince = this.time;
      settle(r);
      r.oct = r.want;
    }
    if (r.hidden) {
      r.hidden = false;
      const door = d?.at ?? r.place.door;
      r.x = door.x + 0.5;
      r.y = door.y + 0.5;
      r.tile = { ...door };
      r.path = [];
      r.restSince = this.time;
      settle(r);
      r.oct = r.want;
    }
    if (d?.kind === 'chat' && d.mate) {
      const m = this.residents.get(d.mate);
      if (m?.doing?.kind === 'chat' && m.doing.mate === r.place.id) {
        this.endDoing(m);
        m.wanderIn = 1 + this.rng() * 2;
      }
    }
  }

  /** Before talking to them: whatever they do stops (up from the bench, out of the door). */
  private wake(r: Resident): void {
    if (r.doing || r.hidden || r.seat) this.endDoing(r);
  }

  /** At home behind a window: out again when the time is up (at night they mostly stay in), or when the player is sent to them. */
  private lifeInside(r: Resident, dt: number): void {
    const d = r.doing;
    r.wanderIn -= dt;
    if (d && this.time < d.until && this.hinted !== r.place.id) return;
    const part = dayPart(this.clock());
    if (d && this.hinted !== r.place.id && (part === 'night' || part === 'late') && this.rng() < 0.8) {
      d.until = this.time + activitySeconds('inside', this.rng);
      return;
    }
    // nobody stepping out of the door into the player standing at it
    const door = d?.at ?? r.place.door;
    if (Math.hypot(this.player.x - door.x - 0.5, this.player.y - door.y - 0.5) < 0.8) {
      if (d) d.until = this.time + 1.5;
      return;
    }
    this.endDoing(r);
    r.wanderIn = 0.4 + this.rng();
  }

  /** A resident standing (life): waves at the player coming close, looks at them, does what they do, plans the next thing. */
  private lifeTick(r: Resident, dt: number): void {
    const p = this.player;
    const dist = gridDistance(r.x, r.y, p.x, p.y);
    const d = r.doing;
    r.waveIn -= dt;
    r.lookIn -= dt;
    // waiting episode: stay on their personal stand (do not wander off and pile on the shared inn door)
    if (this.waitsOut(r)) this.keepAtStoryDoor(r);
    const close = dist < WAVE_NEAR && !this.talking;
    const free = !d || d.kind === 'home' || d.kind === 'stroll' || (d.kind === 'shop' && d.arrived);
    if (close && !r.sawPlayer && r.waveIn <= 0 && !r.seat && !r.engaged && free && this.time > 1.5) {
      face(r, p.x, p.y);
      this.events.push({ kind: 'wave', id: r.id });
      r.waveIn = 30 + this.rng() * 30;
    }
    r.sawPlayer = close;
    if (r.engaged && this.aside.includes(r.place.id)) {
      // talking to somebody else nearby (a scene the player overhears): turned to them once there
      const mate = (this.rival && this.residents.get(this.rival)) || this.aside.map((id) => this.residents.get(id)).find((o) => o && o !== r);
      if (mate && !r.moving && r.path.length === 0 && r.lookIn <= 0) {
        face(r, mate.x, mate.y);
        r.lookIn = 0.5;
      }
      return;
    }
    if (r.engaged) {
      const foe = r.place.id === this.rival && this.aside[0] ? this.residents.get(this.aside[0]) : undefined;
      if (foe) {
        if (r.lookIn <= 0) {
          face(r, foe.x, foe.y);
          r.lookIn = 0.35;
        }
        return;
      }
      if (dist < 78 && r.lookIn <= 0) {
        faceIfFar(r, p.x, p.y);
        r.lookIn = 0.35;
      }
      return;
    }
    if (d && !d.arrived) {
      this.arrive(r);
      return;
    }
    if (dist < 78 && (!d || d.kind === 'home' || d.kind === 'stroll')) {
      // somebody close: the head follows them (the engine), the body turns only when they are well round to the side
      if (r.lookIn <= 0) {
        faceIfFar(r, p.x, p.y);
        r.lookIn = 0.35;
      }
      if (d) d.until += dt;
      return;
    }
    // something in the hands (a rod, a can, a book) only right where it is done: moved off it for any reason (a step
    // aside, a push, a walk), it is put away and the activity ends (owner, 2026-11-28: Emma "cầm cần câu đi linh tinh")
    if (d && heldOffSpot(r)) {
      this.endDoing(r);
      r.wanderIn = 1 + this.rng() * 2;
      return;
    }
    if (!d) {
      r.wanderIn -= dt;
      if (r.wanderIn > 0) {
        this.lookRound(r);
        return;
      }
      const a = pickActivity(dayPart(this.clock()), this.rng, { index: r.index, not: this.notNow(r) });
      if (!this.begin(r, a, false) && !this.begin(r, 'home', false)) r.wanderIn = 1 + this.rng() * 2;
      return;
    }
    this.perform(r);
  }

  /** A place was just built: its resident comes out of its door, theirs now, and stands by it. */
  moveIn(id: PlaceId): void {
    const r = this.residents.get(id);
    if (!r) return;
    this.endDoing(r);
    r.lodger = false;
    r.home = { ...r.place.spot };
    r.path = [];
    const door = r.place.door;
    r.x = door.x + 0.5;
    r.y = door.y + 0.5;
    r.tile = { ...door };
    r.doing = { kind: 'home', at: { ...r.home }, oct: null, until: 0, arrived: false };
    const path = this.walkPath(r, r.home);
    if (path.length > 0) r.path = path;
    else this.arrive(r);
  }

  // ───────────────────────── passers-by ─────────────────────────

  /** A passer-by comes into town at a street's end (or, `mid`, already on its way), with a few points to walk past. */
  private spawnFolk(f: Folk, mid: boolean): void {
    const L = this.world.life;
    if (!L) return;
    const route: Tile[] = [];
    if (f.kid) {
      // children run round the plaza for a while
      const k = Math.floor(this.rng() * L.jog.length);
      const n = 3 + Math.floor(this.rng() * 4);
      for (let i = 0; i < n; i++) route.push({ ...L.jog[(k + i * (this.rng() < 0.5 ? 1 : 2)) % L.jog.length] });
    } else {
      const n = 1 + Math.floor(this.rng() * 2);
      for (let i = 0; i < n; i++) route.push({ ...this.pick(L.via)! });
    }
    const from = mid ? route.shift()! : this.pick(L.ends)!;
    const out = this.pick(L.ends.filter((e) => !sameTile(e, from))) ?? L.ends[0];
    route.push({ ...out });
    if (!this.standable(from, f) || this.spaceAt(from, f) < 1) {
      f.spawnIn = 1 + this.rng() * 2;
      return;
    }
    f.hidden = false;
    f.x = from.x + 0.5;
    f.y = from.y + 0.5;
    f.tile = { ...from };
    f.path = [];
    f.route = route;
    f.pauseIn = mid ? this.rng() * 2 : 0;
    f.v = 0;
    f.moving = false;
    f.restSince = this.time - this.rng();
  }

  private updateFolk(dt: number): void {
    const part = dayPart(this.clock());
    const want = folkCount(part);
    let adults = this.folk.filter((f) => !f.hidden && !f.kid).length;
    for (const f of this.folk) {
      if (f.hidden) {
        // nobody new walks in while a talk is open: they would pop into the frame once dressed
        if (this.talking) continue;
        f.spawnIn -= dt;
        if (f.spawnIn > 0) continue;
        if (f.kid ? kidsOut(part) : adults < want) {
          this.spawnFolk(f, false);
          if (!f.kid && !f.hidden) adults++;
        } else f.spawnIn = 2 + this.rng() * 4;
        continue;
      }
      if (f.path.length > 0) {
        if (this.talking && this.walksAway(f)) {
          this.giveUp(f);
          standTick(f, dt, this.time);
          continue;
        }
        const cap = this.giveWay(f, dt);
        if (f.path.length > 0) this.step(f, dt, undefined, cap);
        if (f.path.length > 0) this.unbump(f);
        standTick(f, dt, this.time);
        continue;
      }
      standTick(f, dt, this.time);
      if (f.stepping) continue;
      // a talk holds the street: nobody sets off, and nobody at the street's end walks out of town
      if (this.talking) continue;
      // a stop of its route by the conversation is skipped (not the street's end it leaves by); one already standing
      // there finishes the pause, it is not sent off (owner, 2026-12-12)
      const pair = this.pairTiles();
      if (pair && f.route.length > 1 && pair.some((q) => Math.max(Math.abs(q.x - f.route[0].x), Math.abs(q.y - f.route[0].y)) <= 2)) f.route.shift();
      const next = f.route[0];
      if (!next) {
        // the street's end: gone on out of town, back later
        f.hidden = true;
        f.spawnIn = 3 + this.rng() * 10;
        continue;
      }
      if (Math.hypot(f.x - next.x - 0.5, f.y - next.y - 0.5) < 0.6) {
        f.route.shift();
        f.pauseIn = f.route.length > 1 ? (f.kid ? 0.2 + this.rng() * 0.6 : 0.8 + this.rng() * 2.5) : 0;
        continue;
      }
      f.pauseIn -= dt;
      if (f.pauseIn > 0) continue;
      const path = this.walkPath(f, next);
      if (path.length > 0 && this.canSetOff(f, path)) f.path = path;
      else {
        f.pauseIn = 0.5 + this.rng();
        // a point nobody can get to now: skip it
        if (path.length === 0 || this.rng() < 0.2) f.route.shift();
      }
    }
  }

  /**
   * The cat: it sits (the tail sways), gets up (CAT_SIT_TIME, the `down` frames backwards) before a walk, and after
   * one turns to the front standing, then sits down: it never turns while seated, nor pops from standing to seated.
   * It sits only where nobody stands within SPACE, and leaves when somebody comes to stand right by it.
   */
  private updateCat(c: Cat, dt: number): void {
    const rate = dt / CAT_SIT_TIME;
    if (c.path.length > 0) {
      if (c.sit > 0) {
        // up first
        c.sit = Math.max(0, c.sit - rate);
        return;
      }
      const cap = this.giveWay(c, dt);
      // (a rest long enough for it to sit down and wash before it wanders on: pets.ts sits after 4–9 s standing)
      if (c.path.length > 0 && this.step(c, dt, undefined, cap)) c.sitFor = 6 + this.rng() * 8;
      standTick(c, dt, this.time);
      return;
    }
    standTick(c, dt, this.time);
    // standing after a walk: once it has turned to the front (standTick: settle), it sits down
    if (!c.stepping && !c.autoSettle && c.oct === c.want && c.rest > 0.15 && c.sit < 1) {
      c.sit = Math.min(1, c.sit + rate);
      if (c.sit >= 1) c.sitSince = this.time;
    }
    // somebody has come to stand right by it: it gets up and goes after a moment
    if (this.tooClose(c) || this.othersOf(c).some((o) => o === this.player && !o.moving && Math.hypot(o.x - c.x, o.y - c.y) < 0.6)) {
      c.closeFor += dt;
      if (c.closeFor > 1.2) c.sitFor = Math.min(c.sitFor, 0);
    } else {
      c.closeFor = 0;
    }
    c.sitFor -= dt;
    // (never in the middle of sitting down)
    if (c.sitFor > 0 || (c.sit > 0 && c.sit < 1)) return;
    // somewhere on or around the plaza, with room round it
    const { plaza } = this.world;
    for (let tries = 0; tries < 8; tries++) {
      const a = this.rng() * Math.PI * 2;
      const d = 1.2 + this.rng() * (plaza.r + 0.6);
      const want = { x: Math.floor(plaza.x + Math.cos(a) * d), y: Math.floor(plaza.y + Math.sin(a) * d) };
      const to = nearestWalkable(want, this.world, c.tile);
      if (!to || sameTile(to, c.tile) || this.spaceAt(to, c) < SPACE) continue;
      const path = this.walkPath(c, to);
      if (path.length > 0 && !this.blocker(c, path)) {
        c.path = path;
        c.closeFor = 0;
        return;
      }
    }
    c.sitFor = 1;
  }
}
