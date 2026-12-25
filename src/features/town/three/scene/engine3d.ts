// The 3D town's engine: the town's simulation (engine/sim.ts: walking, schedules, conversations, who
// stands near whom) drawn with three.js. It owns the renderer, the camera, the characters (three/characters.ts),
// the overlay canvas (name tags, bubbles, emotes, particles in screen pixels, engine/draw/overlay.ts) and the sky
// canvas behind, and offers what the page asks of its stage (engine/stage.ts TownStageHandle) through TownStage3D.

import { ACESFilmicToneMapping, BufferGeometry, Color, Float32BufferAttribute, Group, InstancedMesh, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, Raycaster, RingGeometry, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, type Object3D, type Texture } from 'three';
import { prefersReducedMotion } from '../../../../core/motion';
import { collidersIn, findPath, nearestWalkable, onDeck, onLand, walkable } from '../../../../core/town/map';
import { wayFromHere } from '../../engine/guideWay';
import { WATER_LEVEL } from './terrain';
import { lootItem } from '../../../../data/townGame';
import { SEA_FISH_THING, TOWN_WORLD, type ActivitySpotId, type PlaceId, type Tile, type TownWorld } from '../../../../data/townWorld';
import { ACTIVITIES } from '../../activities/types';
import { thingName } from '../../scenes/things';
import { cameraDt, springStep } from '../../engine/spring';
import { drawChatDots, drawEmote, drawFloat, drawParticles, drawTag, drawTalkBubble, drawVignette, EMOTE_SECONDS, FLOAT_SECONDS, layoutTags, TALK_BUBBLE_W, tagSign, tagSize, type EmoteKind, type TagBox, type TagItem, type TagMotion } from '../../engine/draw/overlay';
import type { ActKind, BurstKind, EngineCallbacks, Near, SafeInsets, StageTarget, TravelTarget } from '../../engine/stage';
import type { VehicleKind } from '../../../../data/townWorld';
import { poseRide, RIDES, rideLift, rideScaleOf, seatPlace, vehicleMesh } from './vehicles3d';
import { updateTack, type RiderHolds } from './horse3d';
import type { StageExtra, StageExtraCtx } from './stageExtra';
import type { ParkedRide, RideState } from '../../engine/stage';
import { keeperSees } from '../../../../core/town/rideTerms';
import { DURABILITY_MAX, SCRATCH_MAX, afterDamage, isDurable, isWrecked, wornSpeed } from '../../../../core/town/carWear';
import { carDurability, carScratches, setCarDurability, setCarScratches } from '../../../../core/town/carWearStore';
import { makeCarWear, type CarWearFx } from './carWear3d';
import { onStage, TALK_BUBBLE_ABOVE, talkBubbleTail } from '../../engine/speechBubble';
import { DipFade } from '../../engine/dipFade';
import { asideSpots, thingSeat } from '../../engine/listenSpots';
import { joinSpots } from '../../engine/joinSpots';
import { Birds } from './birds';
import { UMBRELLA_TIP, Umbrellas } from './umbrellas';
import { paletteFor, type TownPalette } from '../../engine/palette';
import { Particles } from '../../engine/particles';
import { hiddenFromCamera, meetSpot } from '../../engine/meetSpot';
import { bodyFits, gridDistance, PLAYER_RADIUS, spotFits, TownSim, type Actor, type Folk, type Resident, type StageState } from '../../engine/sim';
import { createCharacter, createPet, passerLook, type Character3DPlus } from '../characters';
import { setDressPace } from '../chars/dressPace';
import { disposeHats } from '../chars/hats';
import { whileDrawing } from '../chars/lean';
import { keepLookupOf, letGoSharedMaterials } from '../chars/materials';
import { disposeProps } from '../chars/props';
import { fetchAvatarsAhead } from './avatarsAhead';
import { avatarPending, avatarsSettled, bodyDrawn, dressInVrm, dressWhenNear, setAvatarBudget, setAvatarReach, setAvatarView, setAvatarWarmUp } from '../chars/vrmPeople';
import { lighterMotion, motionFor, OFF_EVERY, type PeopleLod } from '../detail';
import { InPicture } from './inPicture';
import { weddingRoles } from '../chars/wedding';
import { hasOutfit, type SceneOutfit } from '../chars/outfits';
import { pairDrive, type PairDrive, type PairPose } from '../chars/pairPose';
import { armOfTall, armSize } from '../chars/armSize';
import { actPhase, carrySpot, CLASSIC_SPREAD, DECLINE_BACK, DECLINE_SPEC, DECLINE_TURN, declineAway, declineGap, declineStep, liftHeight, liftTurn, pairGap, specOf, sulkOf, tossHeight, turnAway, ACT_IN, type ActSpec, type Sulk } from '../../affection/pairStage';
import { sulkArms } from '../chars/foldArms';
import type { SulkLook } from '../chars/pairPose';
import type { AffectionAct, DeclineWhy } from '../../../../core/town/affection';
// (the learner's house, the lot for sale or built: its models registered as projects)
import '../../home/home3d';
import type { HomeFurnish } from '../../../../data/townHomeSite';
import type { RoomAnchor } from '../interiors/contracts';
import { gameHour, glowOf, lightningAt, nightOf, type Sky, type SkyNow } from '../../../../core/town/sky';
import { holdSky, skyNow, wetNow } from '../../../../core/town/skyNow';
import { rideGrip } from '../../../../core/town/skyRules';
import { sunAt, type SunNow } from '../../../../core/town/sunPath';
import { airNow } from './skyLook';
import { domeLook } from './skyDome';
import { treeLod } from './nature';
import { Rain } from './rain';
import { getTownUi } from '../../townUi';

/** The longest the loading card waits for avatars (ms). */
const AVATAR_WAIT_MS = 9000;
import type { CharAction, Character3D, Pet3D } from '../contracts';
import { CITY_CINEMA_DIST_MAX, CITY_CINEMA_DIST_MIN, CITY_CINEMA_FOV, CITY_CINEMA_VIEW, cityCinemaFov, cityCinemaPitchDelta } from './cinemaView';
import { cameraPosition, rideStiffness, fullPullBack, fitDistance, followLead, followStiffness, FOLLOW_W, followPoint, FOV, groundHalfExtent, insetShift, keyDirection, PITCH, restDistance, stickDirection, YAW0, yawAfter, zoomAfter } from './cameraRig';
import { angleDiff, headingOf, middleOf, octantHeading, towardViewer, type P3 } from './coords';
import { WARP_FAR } from '../../map/mapCard';
import { pick3, stickyTile, type Hit3, type PickBox, type PickPerson, type Ray } from './pick3d';
import { lightRig } from './palette3d';
import { SEAT_TOP } from './props3d';
import { growLandmarkSpots, villageGrowSpots } from './grow3d';
import { growWorldOf, sceneryStepsOf } from '../../../../core/town/grow';
import { TownScene, type Built } from './world3d';
import { flagsFor, getGfxChoice, pixelRatioFor, readDevice, resolveGfx, subscribeGfx, type GfxFlags } from '../../../../core/town/graphics';
import { doorwayOf, outsideSpots, outsideTalkStep, sameSetting, type Doorway, type OutsideSpots, type TalkSetting } from '../../engine/staging';
import { buildInterior, isInteriorId, type InteriorId, type RoomSet } from '../interiors/rooms';
import { homeRoomKey, placeHome } from '../interiors/recipes/myhome';
import { RoomStage } from './roomStage';
import { FishShow, nearHarbourFish, pierWalk, standForFish, type FishPhase } from './fishShow';
import { tl, tr } from '../../../../i18n';
import { TOWN_PROBE } from '../probe';

export type { ActKind, BurstKind, Near, SafeInsets, StageTarget } from '../../engine/stage';

const DAY_PAL = paletteFor('day');
const NIGHT_PAL = paletteFor('night');
// Westbay's skies vs AFK (2026-12-11): pale warm day; night is deep navy almost black — not purple horizon
const CITY_DAY_PAL = { ...DAY_PAL, skyTop: '#7eb8e8', skyBottom: '#f5e0c0' };
const CITY_NIGHT_PAL = { ...NIGHT_PAL, skyTop: '#05040f', skyBottom: '#14102a' };
const EMPTY_STATE: StageState = { built: [], decorations: [], lit: {}, marker: {}, theme: 'day' };
/** Kept for the session: coming back puts the player where they were. */
/** (by the map's rows: the city with other guests is another world object, the same map) */
const lastPlayerTile = new WeakMap<readonly string[], Tile>();

const ZOOM_W = 6;
/** Cinema: the tilt range (a view from high over the city), the nearest the camera comes, and the seconds of quiet before it turns by itself. */
const CINEMA_PITCH = 0.72;
const CINEMA_PITCH_MIN = 0.28;
const CINEMA_PITCH_MAX = 1.35;
const CINEMA_DIST_MIN = 7;
const CINEMA_IDLE = 5;
/** Westbay's cinema opening (three/scene/cinemaView.ts keeps these as numbers a test can read) and how far its idle sway turns (radians). */
const CITY_CINEMA = CITY_CINEMA_VIEW;
const CITY_SWAY = 0.5;
/** Radius (tiles) of Westbay's cutaway tunnel from the street camera to the player (materials.ts Shared.tunnel).
 *  Was 3.2 — ate whole façades into dither at night (owner 2026-12-11 "đèn giật giật"). */
const CITY_CUTAWAY_R = 2.2;
/** Cinema: how tightly the view follows the learner's drag once the glide in is over (higher: closer to the pointer). */
const CINEMA_W = 13;
/**
 * A special shot the learner asked for (a conversation, a new building, the overview) and the way back from it: a
 * glide with a spring of GLIDE_W, softer still further than FAR_TILES (down to FAR_W), so a long way is a glide of
 * about a second, never a whoosh or a cut; back on the player the spring firms up to FOLLOW_W over FIRM_SECONDS.
 */
const GLIDE_W = 7;
const FAR_TILES = 3;
const FAR_W = 3.5;
const FIRM_SECONDS = 0.6;
/** The player's pace as the camera reads it is smoothed this quickly (1/s): the lead ahead of a walker never twitches. */
const PACE_SMOOTH = 40;
/** Residents within this (tiles) of the player are near enough to talk to (E, the main button). */
const TALK_REACH = 1.6;
/** An activity's spot or a lot's gate within this (tiles) of the player counts as where they stand. */
const SPOT_REACH = 0.8;
/** The hovered square and the goal ring float this high over the ground (over the plaza's slabs and the cobbles). */
const MARK_Y = 0.055;
/** While the pointer rests, what is under it is looked at again this often (s): somebody may walk under it. */
const REPICK_SECONDS = 0.25;
/**
 * The player's body turns on the screen this quickly (a spring a touch under critical, 1/s: chars/anim.ts turnZeta):
 * close behind the sim's own turn, easing in and swinging a few degrees past.
 */
const PLAYER_TURN_W = 26;
/** A runner (the gait's run share above this) kicks up a little puff of dust at each footfall. */
const PUFF_RUN = 0.55;
const TALK_HOLD_FRAMES = 3;
const TALK_HOLD_SECONDS = 0.12;
const SAY_SECONDS = 1.7;
const PET_BEHIND = 0.85;
const BUILD_APPEAR = 0.85;
const BUILD_HOLD = 2.7;
const POP_SECONDS = 0.55;
const POP_STAGGER = 0.11;
const DIM_RATE = 5;
const SKY_EVERY = 1 / 15;
/** Within this (2D screen distance on the grid, world px) a resident shows their name. */
const NAME_NEAR = 118;
/** A conversation is seen from lower down (radians): faces show under a hat's brim, the two stand against the town. */
/** A cross partner keeps their sulk while the learner is within this many tiles. */
const SULK_NEAR = 2.2;
const TALK_PITCH = (26 * Math.PI) / 180;
/** In a conversation the two look at a point this share of the way from the other's head to the camera. */
const TALK_LOOK_CAMERA = 0.35;
/**
 * A conversation frames both people whole in what the panel leaves free: on a phone that strip is short, so the
 * camera may stand back this much (of the resting distance) rather than cut a head or a foot off.
 */
const TALK_MAX = 1.6;
/** While a panel is over the town and nothing glides, a frame is drawn at most this often (ms): about 30 a second. */
const PAUSED_FRAME_MS = 30;
/** The first seconds (shaders, people made, pictures decoded) do not count towards the device's pace. */
const WARM_SECONDS = 3;
/** After a panel opens or something is bought, frames do not count for this long (s). */
const QUIET_SECONDS = 1.5;
/** A single frame longer than this is the main thread busy with something else, not the device's pace (s). */
const STALL_SECONDS = 0.1;
/** The day turns to night (and back) over about this many seconds. */
const NIGHT_RATE = 1.6;
/** Into a room and out of it (docs/town.md §7 "Staging"): a dip to dark this long (s) each way, and a moment held dark. */
const FADE_OUT = 0.35;
const FADE_IN = 0.35;
const FADE_HOLD = 0.14;
/** The colour of the dip (deep blue, darker than any night of the town). */
const FADE_RGB = '13,15,32';
/** A resident walking to a talk who stood still this long (s) without getting there sets off again. */
const RETRY_SECONDS = 1.2;
/** After a talk in a room the resident stays in there this long (s) before everyday life brings them out. */
const STAY_INSIDE = [3, 8] as const;
/** Work done in one go while the town is prepared, before the next frame is let through (ms). */
const BOOT_SLICE_MS = 30;
/** The same for the sea and the mountains, made while the town is on the screen (ms a frame). */
/** Rooms kept made after a visit (the café's, made while the town loads, is one of them until three others were used). */
export const ROOMS_KEPT = 3;

/**
 * A talk whose setting is further than this from the player (tiles, as the crow flies: the map's WARP_FAR) is reached
 * through the dark (a dip, both put in place), never by a walk of ten seconds and more.
 */
/** A small stable number from a text (a child's seeded look). */
function hashOf(text: string): number {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

export function talkIsFar(player: { x: number; y: number }, stand: { x: number; y: number }): boolean {
  return Math.hypot(stand.x - player.x, stand.y - player.y) > WARP_FAR;
}

/** A talk being staged (docs/town.md §7 "Staging"): where, and how far along. */
interface Staged {
  placeId: PlaceId;
  setting: TalkSetting;
  /** A neighbour who is in the room too (an episode's visitor), by place id. */
  visitor: PlaceId | null;
  /** More people in a room that is not a place's (enterOwnRoom: a job's warehouse), at its extras' anchors. */
  more?: readonly string[];
  /** A private scene (a golden episode): nobody else in the room, the learner close to the resident. */
  alone?: boolean;
  /** The learner's own house: what is in it (interiors/recipes/myhome.ts). */
  home?: HomeFurnish;
  /**
   * 'go': both walk there; 'enter': the dip to dark before the room; 'room': talking in the room; 'outside': talking in
   * the town; 'cut': a dip to dark into another setting (a quick chat after an episode, a link); 'leave': the dip out.
   */
  phase: 'go' | 'enter' | 'room' | 'outside' | 'cut' | 'leave';
  ready: (() => void) | null;
  doorway: Doorway | null;
  spots: OutsideSpots | null;
  /** The player got to their spot (engine seconds; -1 = not yet). */
  arrivedAt: number;
  retryAt: number;
  /** The resident was sent inside out of sight when the walk began (a cancel lets them out again soon). */
  hid: boolean;
  /** Given up (Esc, a click elsewhere) while the dip to dark was under way. */
  cancelled: boolean;
}

interface Emote {
  target: 'player' | PlaceId;
  kind: EmoteKind;
  born: number;
}
interface FloatText {
  target: 'player' | PlaceId;
  text: string;
  born: number;
}
interface Showcase {
  at: P3;
  dist: number;
  until: number;
}
interface Person {
  ch: Character3D;
  action: CharAction;
  /** A one-shot action running until (engine seconds). */
  oneShot: number;
  last: { x: number; y: number };
  /** The pace the legs are given (the sim's own, tiles/s). */
  speed: number;
  heading: number;
  /** Where the body is drawn: the sim's spot, eased over a small hop (onto a seat backwards, up off it). */
  rx: number;
  rz: number;
  /** A slide in progress (0…1, 1 = none): from (fx, fz) to (sx, sz). */
  fx: number;
  fz: number;
  sx: number;
  sz: number;
  slide: number;
  /** The slide is onto a seat (1), up off one (-1), or neither (0); seated now, and last frame. */
  seatHop: number;
  seated: boolean;
  wasSeated: boolean;
  /** Walking as far as the animation is concerned (hysteresis: no walk ↔ idle flicker), and how long it has been slow. */
  walking: boolean;
  slowFor: number;
  /** A one-shot waiting for the body to turn the right way first (a wave at somebody), at most until pendingUntil. */
  pending: CharAction | null;
  pendingUntil: number;
  /** Footfalls of the gait seen so far (a runner puffs dust at each new one). */
  falls?: number;
  /**
   * Far from the middle of the view the body is posed every few frames, not every one (the detail's farEvery): the time
   * not posed yet (s), and which of those frames is this one's (spread so they do not all fall on the same frame).
   */
  lag?: number;
  slot?: number;
  /** Casts a shadow (the detail's shadowPeople nearest do), and when that was last put on its meshes (engine s). */
  cast?: boolean;
  castAt?: number;
  /** Nothing of them was in the last picture, nor their shadow (scene/inPicture.ts). */
  out?: boolean;
}

/** Walking starts above this pace and ends below WALK_OFF held for WALK_OFF_TIME (tiles/s, s). */
const WALK_ON = 0.15;
const WALK_OFF = 0.05;
const WALK_OFF_TIME = 0.2;
/** A one-shot waits at most this long (s) for the body to turn toward where it is aimed. */
const SHOT_TURN_WAIT = 0.7;
/** "Đến ngay" is offered on a click walk with more than HURRY_FROM tiles to go, and kept until HURRY_UNTIL are left. */
const HURRY_FROM = 6;
const HURRY_UNTIL = 1.5;
/** In a conversation the two face each other fully this long (s) (the greeting), then turn a little to the viewer. */
const TALK_GREET = 2.2;
/** How far apart the two stand in a break-up scene (tiles; a person is 0.75 tall). */
const BREAKUP_GAP = 0.62;
const TALK_TOWARD_VIEWER = 0.85;

/** Seated, the hips this far forward of the seat point (tiles): the knees over the front edge, the back off the rest. */
const SEAT_FORWARD = 0.08;
/** Straight up (the markers' resting normal). */
const UP_Y = new Vector3(0, 1, 0);
/** Backing onto a seat, stepping off it (a hop of the drawn body while the sim has them stand): this long (s). */
const SLIDE_TIME = 0.45;

/** How near a parked vehicle the player gets on it (tiles from its middle): the button shows, E works, a tap gets on. */
const RIDE_REACH = 2.8;
/** Those talking aside nearer than this (tiles) to the player are framed with them (goal). */
const ASIDE_FRAME = 4.5;

/** Stats for checking the town in a dev build (headless runs read window.__town3d). */
export interface Stats3D {
  fps: number;
  frameMs: number;
  calls: number;
  triangles: number;
  pixelRatio: number;
  /** The engine's own work per frame (sim, people, camera, overlay; not the GPU), ms, smoothed. */
  cpuMs: number;
  shadows: boolean;
  ready: boolean;
}

/** A room's exposure by night amount (its own lamps light it: a touch brighter at night, as the rooms were made for). */
// a room's exposure: the town's by day (DAY_RIG 0.9), so a face or a shirt is the same colour inside and out
const roomExposure = (night: number) => 0.92 + 0.12 * night;

const smoothstepK = (a: number, b: number, t: number): number => {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

const easeOutBack = (k: number) => {
  const c = 1.6;
  const x = k - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};

export class TownEngine3D {
  private readonly canvas: HTMLCanvasElement;
  private readonly overlay: HTMLCanvasElement;
  private readonly octx: CanvasRenderingContext2D;
  private readonly skyCanvas: HTMLCanvasElement | null;
  private readonly renderer: WebGLRenderer;
  readonly camera: PerspectiveCamera;
  readonly town: TownScene;
  readonly sim: TownSim;
  private readonly world: TownWorld;
  private cb: EngineCallbacks;
  /** A click walk long enough for "Đến ngay" is under way (told to the page: onFarWalk). */
  private farWalk = false;
  private state: StageState = EMPTY_STATE;
  private pal: TownPalette = paletteFor('day');
  private readonly particles = new Particles();
  private people = new Map<string, Person>();
  /** Where the rider's hands and feet are this frame (updateRides: a horse's reins and stirrups). */
  private readonly holds: RiderHolds = { handL: new Vector3(), handR: new Vector3(), footL: null, footR: null };
  /** Who wears date or home clothes now (dressFor): place id → outfit. */
  private sceneWear: Record<string, SceneOutfit> = {};
  /** Who wears their wedding clothes now (dressForWedding). */
  private wedded: Character3DPlus[] = [];
  private pet: { kind: string; p: Pet3D; x: number; y: number; walking: boolean; heading: number } | null = null;
  /** The learner's children walking behind the player (StageState.kids, docs/town.md §15). */
  private kids: { key: string; id: string; ch: Character3D; x: number; y: number; walking: boolean; heading: number; action: CharAction }[] = [];
  /**
   * An act of two going on (docs/town.md §15 "Thân mật", features/town/affection): with the partner (a resident) or a
   * child walking with the player. `from` is where the player stood as it began (they step back there), `at` where they
   * stand for it, `yaw` the way they face; `other` where the child stands for it.
   */
  private pairAct: { kind: 'partner' | 'kid'; id: string; act: AffectionAct; spec: ActSpec; since: number; hold: boolean; leanBy: 'player' | 'other'; from: { x: number; y: number }; at: { x: number; y: number }; yaw: number; other: { x: number; y: number; heading: number } | null; away?: { side: 1 | -1; back: number; turn: number } | null; sulk?: Sulk | null; kidFrom: { x: number; y: number } | null } | null = null;
  /**
   * Partners who are still cross with the learner now (the page: `setUpset`, from the book) and how far into a sulk each
   * stands: near the learner, standing about, they keep the sulk's stance (arms folded, turned away) instead of the idle,
   * until they make up (docs/town.md §15 "Từ chối").
   */
  private upset = new Map<string, DeclineWhy>();
  private sulking = new Map<string, { w: number; side: 1 | -1; turn: number }>();
  /** The child carried on the player's arm (a kid id), since when. */
  private carrying: { id: string; since: number } | null = null;
  /** Hand in hand with the partner since (engine seconds): the sim walks them beside the player (TownSim.holdHand). */
  private handSince = 0;
  /** This frame's drawing of the people in an act: where (tiles; up = over the ground), facing, doing, their pose. */
  private pairDraw = new Map<string, { x?: number; z?: number; up?: number; heading?: number; action?: CharAction; seat?: number; drive: PairDrive | null }>();
  private trail: { x: number; y: number }[] = [];
  private viewW = 1;
  private viewH = 1;
  private dpr = 1;
  private prCap = 2;
  private raf = 0;
  private last = 0;
  private t = 0;
  private frames = 0;
  private frameDt = 1 / 60;
  private running = false;
  private visible = true;
  private still = prefersReducedMotion();
  private paused = false;
  private first = true;
  private ready = false;
  private onReady: (() => void) | null = null;
  /** The game's hour and weather now (core/town/sky.ts), when it was last asked, and whether the lights need it. */
  private sky: SkyNow = skyNow();
  private skyT = 0;
  private skyDirty = false;
  /** Dev only (debugSky): an hour and a sky held for a picture. */
  private skyForce: SkyNow | null = null;
  private rain: Rain | null = null;
  private flash = 0;
  private baseExposure = 1;
  /** How wet the ground is (sunPath.ts wetAt; debugSky holds one), the air due to be set, the sky canvas's palettes. */
  private wet = 0;
  private wetForce: number | null = null;
  private airDue = true;
  private skyPals = { day: DAY_PAL, night: NIGHT_PAL };
  /** When the first frame was drawn (ms; the town shows itself a little later, once its avatars are on). */
  private firstFrameAt = 0;
  // camera
  private target: P3 = { x: 0, y: 0, z: 0 };
  private targetV = { x: 0, z: 0 };
  private yV = 0;
  private dist = 16;
  private distV = 0;
  private yaw = YAW0;
  private yawGoal = YAW0;
  private yawV = 0;
  /** How far down the camera looks: lower in a conversation, so faces show under a hat brim. */
  private pitch = PITCH;
  private pitchV = 0;
  // (with avatars on the view starts closer: a slim figure sized to the doors and the bus is small on the screen at the
  // code body's distance: chars/vrmBody.ts TALLER)
  private zoomUser = getTownUi().people === 'anime' ? 0.55 : 1;
  private shift = { x: 0, y: 0 };
  private shiftGoal = { x: 0, y: 0 };
  /** What the camera shows ('follow', 'talk', 'show', 'overview') and the spring it moves with now. */
  private camMode = 'follow';
  private camW = FOLLOW_W;
  /** The player's pace on the ground as the camera reads it (smoothed, tiles/s) and where they were last frame. */
  private pv = { x: 0, z: 0 };
  private lastP = { x: 0, y: 0 };
  private camHold = 0;
  private camHoldUntil = 0;
  // shell's asks
  private focus: PlaceId | null = null;
  private hint: PlaceId | null = null;
  /** What can be ridden (TownWorld.vehicles): where each is parked (or, the one ridden, drawn now), its model. */
  private rides: { kind: VehicleKind; x: number; y: number; heading: number; mesh: Mesh; own?: string; speed?: number; v?: number; parked?: boolean; keeper?: string; taken?: boolean; dur?: number; scr?: number; fx?: CarWearFx | null }[] = [];
  /**
   * Asked before getting on a vehicle parked about (not the learner's own): borrow, or pay the rent; false = not
   * now (core/town/rideTerms.ts, features/town/rideDeal.ts). None set: on as before.
   */
  private rideGate: ((p: ParkedRide) => boolean) | null = null;
  /** Why no vehicle may be got on now (hurt after a tumble: owner, 2026-12-12), said over the learner; null = free. */
  private rideLock: string | null = null;
  /** What other modules drive each frame in the open world (Westbay's traffic: features/town/streets). */
  private extras = new Set<StageExtra>();
  /** The camera shaken by a punch (streets/fight.ts): how hard, fading. */
  private joltK = 0;
  private ridesMade = false;
  /** Two flocks over the view by day (birds.ts). */
  private birds: Birds | null = null;
  /** Everybody's umbrella in the rain, one instanced mesh (scene/umbrellas.ts). */
  private umbrellas: Umbrellas | null = null;
  /** The one the player rides (an index of `rides`), -1 = on foot. */
  private riding = -1;
  /** The walker is inside the ambulance: the van is drawn, the body is not (streetsWorld). */
  private playerAboard = false;
  /** The quest followed (setGuide), its way (tile-grid points, found twice a second) and how long that is (tiles). */
  private guide: TravelTarget | null = null;
  private guideWay: { x: number; y: number }[] = [];
  private guideLen: number | null = null;
  private guideNext = 0;
  private full = false;
  private overview = false;
  /** Cinema: a free camera high over the whole city (the learner's own pan, turn, tilt and zoom); null when off. */
  private cinema: { at: P3; dist: number; pitch: number; touched: number; vx: number; vz: number; held: boolean; idleAt: number; yaw0: number } | null = null;
  private speaking: string | null = null;
  /** An episode's neighbour is in the room (setVisitorIn). */
  private visitorIn = true;
  private inset = { right: 0, bottom: 0 };
  private safe: SafeInsets = { top: 0, right: 0, bottom: 0, left: 0 };
  private lotLabels: Readonly<Record<string, string>> = {};
  private emotes: Emote[] = [];
  private floats: FloatText[] = [];
  private says = new Map<string, number>();
  private pops = new Map<string, number>();
  private showcase: Showcase | null = null;
  private later: { at: number; run: () => void }[] = [];
  private dim = 0;
  private night = 0;
  private near: Near = null;
  private hover: Hit3 | null = null;
  /**
   * The pointer over the canvas (CSS px), null outside it; `pointerLive`: it has moved since the keys were last used
   * (the hovered square stays away until the mouse is used again). The camera the last pick was made with.
   */
  private pointer: { x: number; y: number } | null = null;
  private pointerLive = false;
  private pickedWith = { x: NaN, z: NaN, dist: NaN, yaw: NaN, pitch: NaN, sx: NaN, sy: NaN, at: -Infinity };
  private readonly keys = { up: false, down: false, left: false, right: false };
  private font = 'system-ui, sans-serif';
  private skyAt = -1;
  /** The night amount the sky dome was set for (-1: not yet). */
  private skyFor = -1;
  private readonly raycaster = new Raycaster();
  /**
   * The walking stick under a finger, pulled this way on the screen (0, 0 = its middle); null = none (stick / stickEnd).
   * `off`: it was down as a talk was asked for and steers no more (dropSteering).
   */
  private pull: { x: number; y: number; run: boolean; off?: boolean } | null = null;
  private readonly v = new Vector3();
  /** Scratch: a point somebody looks at (lookAt copies it), the tip of an umbrella over a head. */
  private readonly gaze = new Vector3();
  private readonly tip = new Vector3();
  /** Scratch: a stage point in the camera's −1…1 (rayAt, on every pointer move). */
  private readonly ndc = new Vector2();
  private readonly puffAt = { x: 0, y: 0 };
  private readonly puffWorld = { x: 0, y: 0, z: 0 };
  private readonly hoverMesh: Mesh;
  private readonly goalMesh: Mesh;
  private faded = new Set<Built>();
  /** The resident of the conversation the actors are staged for, and since when (engine seconds). */
  private talkWith: PlaceId | null = null;
  private talkSince = 0;
  /** A break-up scene (docs/town.md §42): the two framed close, face to face; `close` = a heavy line lands, `away` = the partner looks aside. Null = any other scene. */
  private beat: { close: boolean; away: boolean } | null = null;
  /** How far the camera has eased in on the partner's face (0 = the two-shot, 1 = the face). */
  private closeK = 0;
  /** The two have stepped closer for this break-up scene (once, when the camera first frames them). */
  private gapped = false;
  private closeT = 0;
  private fadedNext = new Set<Built>();
  /** Measured name tags by their text (measureText once, not every frame). */
  private readonly tagSizes = new Map<string, { w: number; h: number }>();
  /** How each tag glided last frame (layoutTags), and when the tags were last laid out (engine seconds). */
  private readonly tagMotion = new Map<string, TagMotion>();
  private tagsAt = 0;
  /** The activity spots, listed once. */
  private readonly activitySpots: readonly [ActivitySpotId, { stand: Tile }][];
  private slowFor = 0;
  private fastFor = 0;
  /** How many steps lighter than full the drawing is (setQuality). */
  private quality = 0;
  /** "Đồ họa" (core/town/graphics.ts): what this level turns on; the slow-frame steps below lighten from it. */
  private gfx: GfxFlags = flagsFor('high');
  private gfxOff: (() => void) | null = null;
  /** The people's share of the level (../detail.ts motionFor): how many of the nearest move every frame, the others
   * every `farEvery` frames, spring bones, how many cast a shadow. */
  private motion: PeopleLod = motionFor('high');
  /** Beyond this squared distance from the view's middle (tiles²) somebody moves on the lighter schedule (syncPeople). */
  private fullD2 = Infinity;
  /** Beyond this one somebody casts no shadow (motion.shadowPeople). */
  private shadowD2 = Infinity;
  /** Scratch for syncPeople's ranking (no array made per frame). */
  private d2s = new Float64Array(64);
  /** Frame times are not counted before this (engine seconds): see quiet(). */
  private quietUntil = WARM_SECONDS;
  private stats: Stats3D = { fps: 0, frameMs: 0, calls: 0, triangles: 0, pixelRatio: 1, cpuMs: 0, shadows: true, ready: false };
  private fpsAcc = { n: 0, sum: 0, at: 0 };
  /** The talk being staged, the room shown instead of the town (null: the town), the rooms made so far. */
  private staged: Staged | null = null;
  /** Which staged talk the avatar wait belongs to, and when that wait ends (wall ms). */
  private dressFor: Staged | null = null;
  private dressBy = 0;
  private room: RoomStage | null = null;
  private readonly rooms = new Map<string, RoomSet>();
  /** The fishing panel is open: the player out on the pier with the rod (fishShow.ts). */
  private fish: FishShow | null = null;
  private readonly fishLine = new Vector3();
  /** A resident's float (castOver). */
  private readonly castAt = new Vector3();
  /** The dip to dark: how dark now (0…1), where it is going, held dark for a moment, what runs at the dark. */
  private fade = new DipFade(FADE_OUT, FADE_IN, FADE_HOLD);
  /** The follow's spring now (stiffer on a narrow stage: cameraRig followStiffness; and riding: rideStiffness). */
  private followW = FOLLOW_W;
  /** The follow's spring on foot for this stage's width, and the pace of the vehicle ridden (null: on foot). */
  private followBase = FOLLOW_W;
  private ridePace: number | null = null;
  /** The town's exposure now (day / night light rig); a room has its own (roomExposure). */
  private townExposure = 1;
  /** The name on the player's tag. */
  playerName = 'Bạn';

  constructor(canvas: HTMLCanvasElement, overlay: HTMLCanvasElement, sky: HTMLCanvasElement | null, cb: EngineCallbacks = {}, world: TownWorld = TOWN_WORLD, startAt?: Tile) {
    this.canvas = canvas;
    this.overlay = overlay;
    this.skyCanvas = sky;
    const octx = overlay.getContext('2d');
    if (!octx) throw new Error('Canvas 2D không dùng được');
    this.octx = octx;
    this.cb = cb;
    this.world = world;
    this.activitySpots = Object.entries(world.activities ?? {}) as [ActivitySpotId, { stand: Tile }][];
    const dev = readDevice();
    this.gfx = flagsFor(resolveGfx(getGfxChoice(), dev), dev);
    // logarithmic depth: tall Westbay towers + close zoom used to z-fight / shimmer on overlapping faces
    // log depth writes gl_FragDepth, which turns off a phone GPU's early-Z (hidden pixels shaded anyway: heat); the
    // stage's depth range (0.5–300, the camera) fits a plain 24-bit buffer — checked shot-for-shot on 2026-12-17
    this.renderer = new WebGLRenderer({ canvas, antialias: this.gfx.antialias, alpha: true, powerPreference: dev.phone ? 'default' : 'high-performance', logarithmicDepthBuffer: !dev.phone });
    // (asked for a program's log, the driver answers only once everything before it is done: up to 200 ms in the frame
    // that first draws with it, docs/town.md §52. A shader that is wrong is told in dev.)
    this.renderer.debug.checkShaderErrors = import.meta.env.DEV;
    // anything failing from here on would leave this context behind (a browser keeps only a few): free it, then fail
    try {
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.outputColorSpace = SRGBColorSpace;
      this.renderer.toneMapping = ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1;
      this.renderer.shadowMap.enabled = this.gfx.shadows;
      this.renderer.shadowMap.type = PCFShadowMap;
      this.prCap = this.gfx.pixelRatioMax;
      this.camera = new PerspectiveCamera(FOV, 1, 0.5, 300);
      // no fog: the island ends in the sky canvas behind it (a fog switched on or off later would rebuild every shader)
      this.town = new TownScene(world);
      this.town.setShadows(this.gfx.shadows, this.gfx.shadowSize);
      this.stats.shadows = this.gfx.shadows;
      this.town.setGfx(this.gfx);
      this.motion = motionFor(this.gfx.level);
      setAvatarBudget(this.motion.avatars, this.motion.drivers);
      this.gfxOff = subscribeGfx(() => this.setGraphics());
      setAvatarWarmUp((avatar) => this.warmAvatar(avatar));
      this.sim = new TownSim(world, Math.random, startAt ?? lastPlayerTile.get(world.rows), { life: true });
      const ring = new RingGeometry(0.34, 0.44, 32);
      ring.rotateX(-Math.PI / 2);
      this.goalMesh = new Mesh(ring, new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      this.goalMesh.visible = false;
      this.goalMesh.renderOrder = 3;
      const sq = new RingGeometry(0.4, 0.5, 4, 1);
      sq.rotateZ(Math.PI / 4);
      sq.rotateX(-Math.PI / 2);
      this.hoverMesh = new Mesh(sq, new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      this.hoverMesh.visible = false;
      this.hoverMesh.renderOrder = 3;
      this.town.scene.add(this.goalMesh, this.hoverMesh);
    } catch (err) {
      this.renderer.dispose();
      try {
        if (!this.renderer.getContext().isContextLost()) this.renderer.forceContextLoss();
      } catch {
        // gone already
      }
      throw err;
    }
    try {
      this.font = getComputedStyle(canvas).fontFamily || this.font;
    } catch {
      // keep the fallback
    }
    const p = this.sim.player;
    this.target = { x: p.x, y: 0, z: p.y };
    if (TOWN_PROBE) (window as unknown as { __town3d?: TownEngine3D }).__town3d = this;
  }

  /**
   * Dev only (window.__town3d.debugSky(18.5, 'storm') in a headless check): hold an hour of the game and a sky, or
   * give the clock back with no arguments.
   */
  debugSky(hour?: number, sky?: Sky, wet?: number): void {
    this.wetForce = hour === undefined ? null : (wet ?? (sky === 'rain' || sky === 'storm' ? 1 : 0));
    if (hour === undefined) this.skyForce = null;
    else {
      const mixes = { clear: [0, 0, 0, 0], cloudy: [0.7, 0, 0, 0.25], rain: [0.9, 0.75, 0, 0.5], storm: [1, 1, 1, 1] } as const;
      const m = mixes[sky ?? 'clear'];
      this.skyForce = { hour, sky: sky ?? 'clear', mix: { cloud: m[0], rain: m[1], storm: m[2], wind: m[3] }, night: nightOf(hour), glow: glowOf(hour) * (1 - 0.7 * m[0]) };
    }
    this.skyT = -1;
    this.skyDirty = true;
    // snap night so a headless shot at noon is not stuck mid-dawn lerp
    if (this.skyForce) this.night = this.skyForce.night;
    // (what reads the sky as a rule sees the held one too: core/town/skyNow.ts holdSky)
    holdSky(this.skyForce ? { sky: this.skyForce, wet: this.wetForce ?? 0 } : null);
  }

  setCallbacks(cb: EngineCallbacks): void {
    this.cb = cb;
  }

  /** Called once the first frame is on the screen (the stage then takes its loading card away). */
  whenReady(run: () => void): void {
    if (this.ready) run();
    else this.onReady = run;
  }

  get statistics(): Stats3D {
    return this.stats;
  }

  private colliderDebug: LineSegments | null = null;

  /**
   * Dev only (window.__town3d.debugColliders(true) in a headless check): the colliders of the town as it stands
   * (core/town/colliders.ts) drawn as red outlines on the ground, the tiles closed to the path finder as yellow
   * squares. Nothing in a production build.
   */
  debugColliders(on: boolean): void {
    if (!import.meta.env.DEV) return;
    if (this.colliderDebug) {
      this.town.scene.remove(this.colliderDebug);
      this.colliderDebug.geometry.dispose();
      (this.colliderDebug.material as LineBasicMaterial).dispose();
      this.colliderDebug = null;
    }
    if (!on) return;
    const pos: number[] = [];
    const col: number[] = [];
    const seg = (ax: number, ay: number, bx: number, by: number, h: number, c: [number, number, number]) => {
      pos.push(ax, h, ay, bx, h, by);
      col.push(...c, ...c);
    };
    const world = this.sim.world;
    for (let y = 0; y < world.size; y++) {
      for (let x = 0; x < world.size; x++) {
        if (walkable({ x, y }, world)) continue;
        const k = 0.08;
        const c: [number, number, number] = [1, 0.85, 0.1];
        seg(x + k, y + k, x + 1 - k, y + k, 0.04, c);
        seg(x + 1 - k, y + k, x + 1 - k, y + 1 - k, 0.04, c);
        seg(x + 1 - k, y + 1 - k, x + k, y + 1 - k, 0.04, c);
        seg(x + k, y + 1 - k, x + k, y + k, 0.04, c);
      }
    }
    for (const cl of collidersIn(world)) {
      const red: [number, number, number] = [1, 0.1, 0.15];
      for (const h of [0.06, 0.5]) {
        if (cl.kind === 'circle') {
          const n = 24;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            const b = ((i + 1) / n) * Math.PI * 2;
            seg(cl.x + Math.cos(a) * cl.r, cl.y + Math.sin(a) * cl.r, cl.x + Math.cos(b) * cl.r, cl.y + Math.sin(b) * cl.r, h, red);
          }
        } else {
          seg(cl.x0, cl.y0, cl.x1, cl.y0, h, red);
          seg(cl.x1, cl.y0, cl.x1, cl.y1, h, red);
          seg(cl.x1, cl.y1, cl.x0, cl.y1, h, red);
          seg(cl.x0, cl.y1, cl.x0, cl.y0, h, red);
        }
      }
    }
    // the player's body
    const p = this.sim.player;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const b = ((i + 1) / 24) * Math.PI * 2;
      seg(p.x + Math.cos(a) * PLAYER_RADIUS, p.y + Math.sin(a) * PLAYER_RADIUS, p.x + Math.cos(b) * PLAYER_RADIUS, p.y + Math.sin(b) * PLAYER_RADIUS, 0.06, [0.1, 0.6, 1]);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new Float32BufferAttribute(col, 3));
    const m = new LineSegments(g, new LineBasicMaterial({ vertexColors: true, depthTest: false, transparent: true }));
    m.renderOrder = 999;
    m.frustumCulled = false;
    this.colliderDebug = m;
    this.town.scene.add(m);
  }

  // ───────────────────────── state from the shell ─────────────────────────

  setState(state: StageState): void {
    this.state = state;
    this.pal = paletteFor(state.theme);
    this.sim.setState(state);
    // something was built or bought: the next lots on offer get their house made ahead too
    if (this.town.setLayout(state) && this.ready && !this.idleHandle) this.idle(() => this.prebuildLots());
    if (this.focus && !this.sim.residents.has(this.focus)) this.focus = null;
    if (this.first) this.night = state.theme === 'night' ? 1 : 0;
    const p = this.people.get('player');
    if (p && (state.body ?? '') !== this.playerBody) {
      // the learner changed their character (docs/town.md §15): the next frame makes the new one where they stand
      this.playerBody = state.body ?? '';
      p.ch.root.removeFromParent();
      p.ch.dispose();
      this.people.delete('player');
    } else if (p) this.dressPlayer(p.ch);
    this.playerBody = state.body ?? '';
    this.playerName = state.playerName || 'Bạn';
  }

  /** How far (tiles) from the camera's target people are drawn and animated (set each frame from the view). */
  private reach = Infinity;

  /** The player's look the model was made with (StageState.body). */
  private playerBody = '';

  setPaused(paused: boolean): void {
    if (paused !== this.paused) this.quiet();
    this.paused = paused;
    if (paused) {
      this.pull = null;
      this.releaseKeys();
      this.setHover(null);
    }
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    if (visible && this.running && this.booted && !this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  resize(cssW: number, cssH: number): void {
    const w = Math.max(1, Math.round(cssW));
    const h = Math.max(1, Math.round(cssH));
    const changed = w !== this.viewW || h !== this.viewH;
    this.viewW = w;
    this.viewH = h;
    this.dpr = Math.min(this.prCap, Math.max(this.gfx.pixelRatioMin, window.devicePixelRatio || 1));
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.overlay.width = Math.round(w * this.dpr);
    this.overlay.height = Math.round(h * this.dpr);
    // the sky is the town's own dome now (skyDome.ts): the old sky canvas behind the stage stays empty, no memory
    if (this.skyCanvas && this.skyCanvas.width !== 0) this.skyCanvas.width = this.skyCanvas.height = 0;
    this.skyAt = -1;
    this.camera.aspect = w / h;
    this.followBase = followStiffness(w);
    this.followW = rideStiffness(this.followBase, this.ridePace);
    this.applyInset(changed);
    if (changed) this.aim(0, true);
    if (this.running && this.booted) this.render();
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = 0;
    // shaders compiled before the first frame, with the lights as they will be (day or night only change numbers,
    // never which lights or effects exist): no hitch when the town shows or the theme changes
    this.applyNight();
    if (this.booted) this.raf = requestAnimationFrame(this.frame);
    else if (!this.booting) void this.boot();
  }

  /** The town's first frame is being prepared (people made, shaders compiled), behind the loading card. */
  private booting = false;
  private booted = false;
  private warmHandle = 0;

  /**
   * Before the first frame, in slices between frames (the loading card stays up and keeps moving; no long task): the
   * people of the town are made a few at a time, then every shader is compiled in the background (compileAsync: the
   * driver's parallel compile, nothing waits on it), and only then the first frame is drawn. The rooms' shaders follow
   * in idle time once the town shows (warmRooms).
   */
  private async boot(): Promise<void> {
    this.booting = true;
    const nextFrame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));
    try {
      const actors: Actor[] = [this.sim.player, ...[...this.sim.residents.values()].filter((r) => !r.hidden), ...this.sim.folk.filter((f) => !f.hidden)];
      let since = performance.now();
      for (const a of actors) {
        if (!this.running) return;
        this.personFor(a);
        if (performance.now() - since > BOOT_SLICE_MS) {
          await nextFrame();
          since = performance.now();
        }
      }
      // (their first dressing, in the first frame, has its own order: what is not asked for by then is left to it)
      void fetchAvatarsAhead(this.firstSeen(), () => !this.running || this.booted);
      await nextFrame();
      if (!this.running) return;
      // (the café, the first room there is, made while the card covers it: at once it is 140 ms, and made in idle time
      // it was a stop just as the learner set off: docs/town.md §52. warmRooms compiles it)
      this.roomSet('cafe');
      await nextFrame();
      if (!this.running) return;
      // the ground's painting and the grass, then the sea, the mountains and the clouds, behind the card too: the first
      // picture the learner sees has them
      if (!(await this.inSlices(this.town.groundSteps(), nextFrame))) return;
      if (!(await this.madeBackdrop(nextFrame))) return;
      await nextFrame();
      if (!this.running) return;
      await this.precompile();
      if (!this.running) return;
      await this.firstDraws(this.town.scene, this.camera, nextFrame);
    } finally {
      this.booting = false;
    }
    if (!this.running) return;
    // (how far out avatars go on, known before the first frame asks for them: it was the last stage's, or none)
    this.aim(0, true);
    this.tellAvatars(this.drawnReach());
    this.booted = true;
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  /** How far from the camera's target somebody is drawn and animated: what shows, and a margin. */
  private drawnReach(e = groundHalfExtent(this.dist, this.pitch, this.camera.aspect)): number {
    return Math.max(e.across, e.deep) * 1.4 + 3;
  }

  /** Who the first picture shows: the learner, then the others within the drawn reach, the nearest first. */
  private firstSeen(): Character3D[] {
    const reach = this.drawnReach();
    const d = (a: Actor): number => Math.hypot(a.x - this.target.x, a.y - this.target.z);
    const others: Actor[] = [...[...this.sim.residents.values()].filter((r) => !r.hidden && this.inTown(r.place.id)), ...this.sim.folk.filter((f) => !f.hidden)];
    const near = others.filter((a) => d(a) <= reach).sort((a, b) => d(a) - d(b));
    return [this.sim.player, ...near].flatMap((a) => this.people.get(a.id)?.ch ?? []);
  }

  /** (avatars go on a little further out than people are drawn: on before they walk into view) */
  private tellAvatars(reach: number): void {
    setAvatarReach(reach);
    setAvatarView(reach);
  }

  /**
   * Each program's first draw costs the graphics driver something even once it is compiled (ANGLE finishes its work
   * on first use, and the shadow pass has programs of its own): before the first frame the town is drawn into one
   * pixel a few materials at a time, so that cost is spread over several short tasks instead of one long one.
   */
  private async firstDraws(scene: Scene, camera: PerspectiveCamera, nextFrame: () => Promise<void>, stop: () => boolean = () => !this.running): Promise<void> {
    const groups = new Map<string, Object3D[]>();
    const all: Object3D[] = [];
    scene.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh && !(o as Object3D & { isPoints?: boolean }).isPoints) return;
      all.push(o);
      const mat = m.material;
      const key = (Array.isArray(mat) ? mat.map((x) => x.uuid).join() : (mat?.uuid ?? '')) + ((o as Object3D & { isSkinnedMesh?: boolean }).isSkinnedMesh ? 's' : '') + (m.castShadow ? 'c' : '');
      const list = groups.get(key);
      if (list) list.push(o);
      else groups.set(key, [o]);
    });
    const shown = all.map((o) => o.visible);
    const r = this.renderer;
    let since = performance.now();
    try {
      for (const list of groups.values()) {
        for (const o of all) o.visible = false;
        for (const o of list) o.visible = true;
        r.setScissorTest(true);
        r.setScissor(0, 0, 1, 1);
        r.setViewport(0, 0, 1, 1);
        try {
          r.render(scene, camera);
        } catch {
          // drawn on the first frame then
        } finally {
          r.setScissorTest(false);
          r.setViewport(0, 0, this.viewW, this.viewH);
        }
        if (performance.now() - since > BOOT_SLICE_MS) {
          all.forEach((o, i) => (o.visible = shown[i]));
          await nextFrame();
          if (stop()) return;
          since = performance.now();
        }
      }
    } finally {
      all.forEach((o, i) => (o.visible = shown[i]));
    }
  }

  /** In idle time after the town shows: the rooms' shaders (once). */
  private warmLater(): void {
    const w = window as Window & { requestIdleCallback?: (run: () => void, o?: { timeout: number }) => number };
    const go = () => {
      this.warmHandle = 0;
      if (this.running && !this.room) void this.warmRooms();
    };
    this.warmHandle = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 4000 }) : window.setTimeout(go, 1200);
  }

  /** Kept as long as the stage: a program goes with the last material that uses it. */
  private readonly warmMats: MeshBasicMaterial[] = [];

  /**
   * Compile every shader the town will need, also those of things shown only later (the goal ring, the hovered
   * square, a house under the pointer or faded in front of the player, the windows of a place built later), so the
   * first click, hover or purchase never waits for the graphics driver.
   */
  private async precompile(): Promise<void> {
    // (asked for once here, while nothing waits: asked by the first picture sent to the GPU, the driver finished all it
    // had to draw first, 120 ms in one frame)
    this.renderer.capabilities.getMaxAnisotropy();
    const warm = new Group();
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 0.01, 0, 0, 0, 0.01, 0], 3));
    geo.setAttribute('normal', new Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    geo.setAttribute('color', new Float32BufferAttribute([1, 1, 1, 1, 1, 1, 1, 1, 1], 3));
    const m = this.town.mats;
    const put = (mesh: Mesh): void => {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      warm.add(mesh);
    };
    // (the trees' and the grass's materials are drawn as instances only, and are in the town already)
    for (const mat of [m.std, m.hot, m.faded, m.glass(0), m.glass(1), m.bulb, m.water, m.sway, m.halo]) put(new Mesh(geo, mat));
    // the traffic's cars, their lights and lamps, the dents and the smoke of a worn car (each was compiled in the frame it
    // first showed: 200 ms at the wheel, docs/town.md §52)
    put(new InstancedMesh(geo, m.stdMany, 1));
    if (this.warmMats.length === 0) this.warmMats.push(new MeshBasicMaterial({ toneMapped: false }), new MeshBasicMaterial({ toneMapped: false }), new MeshBasicMaterial({ toneMapped: false }), new MeshBasicMaterial(), new MeshBasicMaterial({ transparent: true, depthWrite: false }));
    const [many, tinted, ...single] = this.warmMats;
    put(new InstancedMesh(geo, many, 1));
    const bulbs = new InstancedMesh(geo, tinted, 1);
    bulbs.setColorAt(0, new Color());
    put(bulbs);
    for (const mat of single) put(new Mesh(geo, mat));
    // the birds and everybody's umbrellas, there from the start and shown by their own update
    this.birds ??= new Birds(m.stdMany);
    this.umbrellas ??= new Umbrellas();
    this.town.scene.add(this.birds.mesh, this.umbrellas.mesh);
    const shown = [this.goalMesh.visible, this.hoverMesh.visible];
    this.goalMesh.visible = this.hoverMesh.visible = true;
    this.town.scene.add(warm);
    try {
      // (in the background where the driver compiles in parallel: the page never waits on a program's link)
      await this.renderer.compileAsync(this.town.scene, this.camera);
    } catch {
      // compiled on first use then
    }
    this.town.scene.remove(warm);
    [this.goalMesh.visible, this.hoverMesh.visible] = shown;
    geo.dispose();
  }

  private frameWaits: (() => void)[] = [];

  /**
   * Right after the next picture of the town, before the browser shows it: the one moment something else may be drawn
   * into its canvas. In a screen frame the town skips (30 pictures a second at the lower levels) the canvas is empty,
   * and anything drawn into it, one pixel too, puts it on the screen like that: a blank flash.
   */
  private afterFrame(): Promise<void> {
    return this.running ? new Promise<void>((done) => this.frameWaits.push(done)) : Promise.resolve();
  }

  private frameDrawn(): void {
    if (this.frameWaits.length === 0) return;
    const waits = this.frameWaits;
    this.frameWaits = [];
    for (const done of waits) done();
  }

  /** warmRooms ran (once a stage). */
  private roomsWarm = false;

  /**
   * Every room has the same light rig (three/interiors/build.ts finish): the café's room (made for it and kept) is
   * drawn once with a person and a pet while the loading card shows, so their shaders under those lights, the shadow
   * pass's and the room's buffers are ready and the dip into the first room is not held dark while the driver works.
   */
  private async warmRooms(): Promise<void> {
    if (this.roomsWarm) return;
    this.roomsWarm = true;
    const set = this.roomSet('cafe');
    // (a talk opened by a link may already be in the café: its room goes back where it was afterwards)
    const home = set.root.parent;
    const scene = new Scene();
    scene.add(set.root);
    const who = createCharacter('player');
    shade(who.root);
    who.root.position.set(set.guest.x, 0, set.guest.z);
    const pet = createPet('dog');
    shade(pet.root);
    pet.root.position.set(set.guest.x + 0.3, 0, set.guest.z + 0.3);
    scene.add(who.root, pet.root);
    // (a talk that took the café's room meanwhile keeps it)
    const giveBack = () => {
      who.dispose();
      pet.dispose();
      if (set.root.parent !== scene) return;
      set.root.removeFromParent();
      if (home) home.add(set.root);
    };
    const cam = new PerspectiveCamera(set.shot.fov, 16 / 9, 0.05, 120);
    cam.position.set(...set.shot.position);
    cam.lookAt(...set.shot.target);
    try {
      await this.renderer.compileAsync(scene, cam);
    } catch {
      // compiled on the draw below then
    }
    await this.afterFrame();
    // gone meanwhile (the page left), or a room came up: nothing to draw any more
    if (!this.running || this.room) {
      giveBack();
      return;
    }
    // drawn into one pixel of the canvas (the town's next frame draws over it), a few materials at a time: the same
    // shaders as on the screen (a render target would get others), the shadow pass's too, and the room's buffers
    try {
      await this.firstDraws(scene, cam, () => this.afterFrame(), () => !this.running || !!this.room || set.root.parent !== scene);
    } finally {
      giveBack();
    }
  }

  stop(): void {
    this.running = false;
    this.frameDrawn();
    this.gfxOff?.();
    this.gfxOff = null;
    if (this.warmHandle) {
      const w = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (w.cancelIdleCallback) w.cancelIdleCallback(this.warmHandle);
      else window.clearTimeout(this.warmHandle);
      this.warmHandle = 0;
    }
    if (this.idleHandle) {
      const w = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (w.cancelIdleCallback) w.cancelIdleCallback(this.idleHandle);
      else window.clearTimeout(this.idleHandle);
      this.idleHandle = 0;
    }
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  destroy(): void {
    this.stop();
    keepLookupOf(this.renderer, this.town.scene);
    for (const x of this.extras) x.dispose();
    this.extras.clear();
    for (const r of this.rides) {
      r.mesh.removeFromParent();
      r.mesh.geometry.dispose();
      r.fx?.dispose();
    }
    this.rides = [];
    this.birds?.dispose();
    this.umbrellas?.dispose();
    for (const mat of this.warmMats) mat.dispose();
    this.warmMats.length = 0;
    this.birds = null;
    lastPlayerTile.set(this.world.rows, { ...this.sim.player.tile });
    for (const p of this.people.values()) p.ch.dispose();
    this.rain?.dispose();
    this.people.clear();
    this.pet?.p.dispose();
    for (const k of this.kids) k.ch.dispose();
    this.kids = [];
    this.pet = null;
    this.room?.dispose();
    this.room = null;
    this.staged = null;
    this.fish?.dispose();
    this.fish = null;
    for (const r of this.rooms.values()) r.dispose();
    this.rooms.clear();
    this.goalMesh.geometry.dispose();
    (this.goalMesh.material as MeshBasicMaterial).dispose();
    this.hoverMesh.geometry.dispose();
    (this.hoverMesh.material as MeshBasicMaterial).dispose();
    this.town.dispose();
    // what the people share outlives this stage (the portraits, the other map after a bus ride): each would hold on to its
    // renderer until told; the next one sends them to the GPU again
    letGoSharedMaterials();
    disposeHats();
    disposeProps();
    this.renderer.dispose();
    // free the context at once (a browser keeps only a few): the next visit makes a new one (a lost one is gone already)
    if (!this.renderer.getContext().isContextLost()) this.renderer.forceContextLoss();
    setAvatarWarmUp(null);
    setDressPace(false);
    if (TOWN_PROBE) {
      const w = window as unknown as { __town3d?: TownEngine3D };
      if (w.__town3d === this) delete w.__town3d;
    }
  }

  /** The camera frames this resident and the player (a talk in the town), or follows the player again (null). */
  private setFocus(placeId: PlaceId | null): void {
    const was = this.focus;
    this.focus = placeId && this.sim.residents.has(placeId) ? placeId : null;
    if (this.focus !== was) this.quiet();
    if (this.focus !== was && !this.still && !this.room) {
      this.camHold = TALK_HOLD_FRAMES;
      this.camHoldUntil = this.t + TALK_HOLD_SECONDS;
    }
  }

  // ───────────────────────── staging a talk (docs/town.md §7 "Staging") ─────────────────────────

  /**
   * A talk with the resident of `placeId` happens at `setting` (data/townStories.ts episodeSetting / quickChatSetting).
   * 'inside': the player walks to the room's door in the town (the resident walks there too when they are in sight,
   * else they are inside already), a dip to dark, the room. 'outside': both walk to the place's front and the camera
   * frames them there. 'here': a resident met out in the town; the player walks up to them and they talk right there
   * (docs/town.md §14). `ready` runs once the two are in place (the page opens the panel then): at the dark of the dip
   * for a room. `instant`: no walk (a link, a stage made again): they are there at once. Another talk staged already
   * with the same resident and setting just stays (ready at once); a different one is reached by a dip to dark.
   * False when the resident is not in town.
   */
  talkAt(placeId: PlaceId, setting: TalkSetting, opts: { visitor?: PlaceId | null; instant?: boolean; alone?: boolean }, ready: () => void): boolean {
    if (!this.sim.residents.has(placeId)) return false;
    // a talk is on foot: the bike (the car, the horse) is left where it is
    this.dismount();
    this.dropSteering();
    const visitor = opts.visitor && opts.visitor !== placeId ? opts.visitor : null;
    const s = this.staged;
    if (s && s.placeId === placeId && sameSetting(s.setting, setting) && (s.phase === 'room' || s.phase === 'outside')) {
      s.ready = null;
      ready();
      return true;
    }
    if (setting.kind === 'here') {
      this.talkHere({ placeId, setting, visitor: null, phase: 'go', ready, doorway: null, spots: null, arrivedAt: -1, retryAt: 0, hid: false, cancelled: false }, !!opts.instant || !this.ready);
      return true;
    }
    const inside = setting.kind === 'inside' && isInteriorId(setting.room);
    const doorway = inside && setting.kind === 'inside' ? doorwayOf(this.sim.world, setting.room) : null;
    const spots = setting.kind === 'outside' ? outsideSpots(this.sim.world, setting.at, placeId) : null;
    const next: Staged = { placeId, setting, visitor, phase: 'go', ready, doorway, spots, arrivedAt: -1, retryAt: 0, hid: false, cancelled: false, ...(opts.alone ? { alone: true, more: [] } : {}) };
    if (!doorway && !spots) {
      // nowhere known in this world (a small test world): the talk happens where the player stands
      this.dropStaging();
      next.phase = 'outside';
      this.staged = next;
      this.sim.engage(placeId);
      this.sim.bringOver(placeId);
      this.setFocus(placeId);
      next.ready = null;
      ready();
      return true;
    }
    if (opts.instant || !this.ready) {
      // there at once (before the first frame, or a stage made again)
      this.dropStaging();
      this.staged = next;
      this.placeNow(next);
      return true;
    }
    if (s && s.phase !== 'go') {
      // from one staged talk to another: through the dark
      this.cut(next);
      return true;
    }
    // always walk when there is a way (owner 2026-12-01: no "Đến ngay" warp for a talk)
    this.dropStaging();
    this.staged = next;
    if (!this.setOff(next)) {
      // no way to walk there: through the dark
      this.staged = null;
      this.cut(next);
    }
    return true;
  }

  /**
   * The learner's own room (the hideout in Westbay, docs/town.md §29): through the dark from in front of its door
   * (`door`; `out` = the street side's heading) into `room`, alone with their pet; endTalk brings them out at the door.
   * False while a talk is staged, or for a room that does not exist. In the learner's own house already: the same room
   * again through the dark with its new people (a guest asked round, a spouse who comes home while one is there).
   */
  enterOwnRoom(room: InteriorId, door: Tile, out: number, ready: () => void, cast: { host?: string; visitor?: string; more?: readonly string[]; home?: HomeFurnish } = {}): boolean {
    const s = this.staged;
    const again = s?.phase === 'room' && s.setting.kind === 'inside' && s.setting.room === room && room === 'myhome';
    if (!isInteriorId(room) || (s && !again)) return false;
    this.dismount();
    const beside = { x: door.x + 0.5 + Math.cos(out), y: door.y + 0.5 + Math.sin(out) };
    // (a job's room, warehouse fifteen: its people come in with the learner, docs/town.md §32)
    this.cut({ placeId: (cast.host ?? '') as PlaceId, setting: { kind: 'inside', room }, visitor: (cast.visitor ?? null) as PlaceId | null, more: cast.more, home: cast.home, phase: 'go', ready, doorway: { door: { ...door }, out, beside }, spots: null, arrivedAt: -1, retryAt: 0, hid: false, cancelled: false });
    return true;
  }

  /**
   * A talk where the two met in the street: the player walks up to the resident (who waits where they are) and they
   * talk there; no walk when it cannot be made (or `now`: a stage made again), the resident steps over instead.
   */
  private talkHere(s: Staged, now: boolean): void {
    this.dropStaging();
    this.staged = s;
    const there = () => {
      if (this.staged !== s || s.phase !== 'go') return;
      this.sim.engage(s.placeId);
      this.sim.bringOver(s.placeId);
      if (s.arrivedAt < 0) s.arrivedAt = this.t;
    };
    if (now || !this.sim.walkToResident(s.placeId, there)) there();
  }

  /**
   * A text scene of a courtship happens here (docs/town.md §15): the resident is put beside the player (on open ground
   * on the side away from the camera) and the camera frames the two, as a talk outside. endTalk lets them go.
   */
  /** A break-up scene's direction (null = over): see `beat`. With motion reduced the framing holds and the close-up never comes. */
  sceneBeat(b: { close: boolean; away: boolean } | null): void {
    if (!b || !this.beat) this.gapped = false;
    this.beat = b;
    if (!b || this.still) this.closeK = 0;
  }

  meet(placeId: PlaceId, ready: () => void): boolean {
    if (!this.sim.residents.has(placeId)) return false;
    this.dismount();
    const p = this.sim.player;
    const at = meetSpot(this.sim.world, p) ?? { x: p.x + 0.75, y: p.y - 0.75 };
    this.dropStaging();
    const s: Staged = { placeId, setting: { kind: 'here' }, visitor: null, phase: 'go', ready, doorway: null, spots: null, arrivedAt: -1, retryAt: 0, hid: false, cancelled: false };
    this.staged = s;
    this.sim.jumpResident(placeId, at);
    this.sim.engage(placeId);
    this.talkOutside(s);
    return true;
  }

  /**
   * The town comes round (a wedding on the plaza, docs/town.md §15): every resident but the two walks in from a little
   * way off to a ring round the player, then everyday life takes them back.
   */
  /**
   * A "cảnh nghe" from a thing with a seat (docs/town.md §19): the player sits down on it (a bench, the café's
   * stool) and `who` come and talk to each other a few steps in front, in view. False = no free seat (the scene
   * still plays; the player stands).
   */
  listenFrom(spot: ActivitySpotId, who: readonly PlaceId[]): boolean {
    if (!this.world.activities?.[spot]?.box) return false;
    // this thing's own seat (engine/listenSpots.ts: on its tile; the stool by the radio stands beside the table's middle)
    const seat = thingSeat(this.world, spot, new Set([...this.sim.residents.values()].map((r) => r.seat)));
    const sat = seat ? this.sim.sitPlayer(seat) : false;
    if (who.length > 0) {
      const p = this.sim.player;
      // a few steps in front of the seat, side by side; they walk in from further off the same way
      const a = asideSpots(this.sim.world, p, seat?.oct ?? p.oct, who.length);
      if (a) this.sim.talkAside(who, a.spots, a.from);
    }
    return sat;
  }

  /**
   * More people in a talk that is staged (talkAt: the city's scenes, docs/town.md §20): `who` come and stand by
   * `host`, on the side away from the player, turned to the two. They stay until endListen. Whoever is not in the
   * world is left out.
   */
  joinTalk(host: PlaceId, who: readonly PlaceId[], rivals = false): void {
    const h = this.sim.residents.get(host);
    const here = who.filter((id) => id !== host && this.sim.residents.has(id));
    if (!h || here.length === 0) return;
    const { spots, from } = joinSpots(this.sim.world, this.sim.player, h, here.length);
    this.sim.talkAside(here.slice(0, spots.length), spots, from, rivals ? host : null);
  }

  /** The scene is over: the player gets up, the ones who talked go back to their day. */
  endListen(): void {
    this.sim.standPlayer();
    this.sim.endAside();
  }

  /**
   * People of a Westbay job (features/town/jobs) stand in a loose group in front of a place's door (on its street),
   * wherever they were, until endListen: the crowd at a pickup, two people talking where they can be overheard.
   * They walk in from a few steps off where there is room. Whoever is not in the world is left out. `at` may be a
   * tile instead of a place (a job's own spot, data/city/jobs/spots.ts: warehouse fifteen's door): they stand round it.
   */
  gather(at: PlaceId | { x: number; y: number }, who: readonly PlaceId[]): void {
    const place = typeof at === 'string' ? (this.world.places.find((q) => q.id === at) ?? this.world.guests?.find((q) => q.id === at)) : null;
    const here = who.filter((id) => this.sim.residents.has(id));
    if ((typeof at === 'string' && !place) || here.length === 0) return;
    const c = place ? { x: place.door.x + 0.5, y: place.door.y + 1.6 } : typeof at === 'string' ? { x: 0, y: 0 } : { x: at.x + 0.5, y: at.y + 0.5 };
    const fits = (q: { x: number; y: number }) => walkable({ x: Math.floor(q.x), y: Math.floor(q.y) }, this.sim.world) && bodyFits(q.x, q.y, PLAYER_RADIUS, this.sim.world);
    const spots: { x: number; y: number }[] = [];
    // two face each other about TALK_GAP apart, a crowd in a ring with room between (both about half what they were for
    // the round code body until 2026-12-05)
    for (const r of [here.length > 2 ? 0.8 : 0.28, 1.4, 2.1, 2.9]) {
      for (let k = 0; k < 12 && spots.length < here.length; k++) {
        const a = (k / (here.length > 2 ? Math.max(here.length, 5) : 2)) * Math.PI * 2 + 0.3;
        const q = { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r };
        if (fits(q) && spots.every((s) => Math.hypot(s.x - q.x, s.y - q.y) > 0.5)) spots.push(q);
      }
    }
    const ids = here.slice(0, spots.length);
    const from = spots.map((s) => {
      for (const k of [3.5, 2.2]) {
        const q = { x: s.x + (s.x - c.x) * k, y: s.y + (s.y - c.y) * k };
        if (fits(q)) return q;
      }
      return null;
    });
    this.sim.talkAside(ids, spots, from);
  }

  /**
   * A passenger of a Westbay job (features/town/jobs): out of sight while `on` (in the vehicle with the player), then
   * set down beside the player, where everyday life takes them on.
   */
  passenger(id: PlaceId, on: boolean): void {
    if (!this.sim.residents.has(id)) return;
    const p = this.sim.player;
    if (on) {
      this.sim.goInside(id, p.tile, 3600);
      return;
    }
    const fits = (c: { x: number; y: number }) => walkable({ x: Math.floor(c.x), y: Math.floor(c.y) }, this.sim.world) && bodyFits(c.x, c.y, PLAYER_RADIUS, this.sim.world);
    const spots = [[0.55, 0], [0, 0.55], [-0.55, 0], [0, -0.55], [0.95, 0], [0, 0.95], [-0.95, 0], [0, -0.95]].map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy }));
    this.sim.jumpResident(id, spots.find(fits) ?? { x: p.x, y: p.y });
  }

  crowd(except: readonly PlaceId[]): void {
    // (only a wedding brings the town round: the two in the gown and the suit until the scene ends, chars/wedding.ts)
    this.dressForWedding(except[0]);
    const p = this.sim.player;
    const ids = [...this.sim.residents.keys()].filter((id) => !except.includes(id));
    ids.forEach((id, i) => {
      const a = (i / Math.max(1, ids.length)) * Math.PI * 2 + 0.4;
      const near = { x: p.x + Math.cos(a) * 2.6, y: p.y + Math.sin(a) * 2.6 };
      const far = { x: p.x + Math.cos(a) * 7, y: p.y + Math.sin(a) * 7 };
      const ok = (c: { x: number; y: number }) => walkable({ x: Math.floor(c.x), y: Math.floor(c.y) }, this.sim.world);
      if (!ok(near)) return;
      this.sim.jumpResident(id, ok(far) ? far : near);
      this.sim.hurryOn(id, near);
    });
  }

  /** The player and the one they marry (`partner`) in their wedding clothes; everybody else as they were. */
  private dressForWedding(partner: PlaceId | undefined): void {
    this.undressWedding();
    const me = this.people.get('player')?.ch as Partial<Character3DPlus> | undefined;
    const them = partner ? (this.people.get(partner)?.ch as Partial<Character3DPlus> | undefined) : undefined;
    if (!me?.look || !me.setWedding) return;
    const roles = weddingRoles(me.look);
    me.setWedding(roles.player);
    this.wedded.push(me as Character3DPlus);
    if (them?.setWedding) {
      them.setWedding(roles.partner);
      this.wedded.push(them as Character3DPlus);
    }
  }

  /** Everyday clothes again (the wedding scene is over or left). */
  private undressWedding(): void {
    for (const ch of this.wedded) ch.setWedding(null);
    this.wedded = [];
    this.undressScene();
  }

  /**
   * Date or home clothes for the people of a scene (docs/town.md "Đồ hẹn hò và đồ ở nhà"): `who` (place id → 'date' | 'home')
   * wear the outfit of their drawn portrait until the scene ends (endTalk, endListen, another staging); someone with no
   * outfit for it keeps what they wear. In a room (makeRoom) it dresses the cast made there. Call it AFTER the staging call
   * (a new staging ends the old clothes first).
   */
  wearScene(who: Readonly<Record<string, SceneOutfit>> | null): void {
    // the room they are in is there already (made at once under reduced motion; a scene kept at home): its people change
    // too. Not one being left or not come to yet: that one goes at the dark as it is, the next is made in these clothes
    const room = this.staged?.phase === 'room' ? this.room : null;
    const put = (id: string, o: SceneOutfit | null): void => {
      (this.people.get(id)?.ch as Partial<Character3DPlus> | undefined)?.setSceneOutfit?.(o);
      room?.wear(id, o);
    };
    const next = Object.fromEntries(Object.entries(who ?? {}).filter(([id, o]) => hasOutfit(id, o)));
    // only who is in no clothes of the scene any more goes back to their own: an avatar's outfit is sewn again each time
    // it is put on (a stop of a third of a second and more), and one asked for again while it is worn costs nothing
    for (const id of Object.keys(this.sceneWear)) if (!next[id]) put(id, null);
    for (const [id, o] of Object.entries(next)) put(id, o);
    this.sceneWear = next;
  }

  /** (The people of a room keep theirs: it goes at the dark, and nobody changes in sight on the way out.) */
  private undressScene(): void {
    for (const id of Object.keys(this.sceneWear)) (this.people.get(id)?.ch as Partial<Character3DPlus> | undefined)?.setSceneOutfit?.(null);
    this.sceneWear = {};
  }

  /** The talk is over (the panel closed): out of the room through the dark, or the camera back on the player. */
  endTalk(): void {
    this.beat = null;
    this.undressWedding();
    const s = this.staged;
    if (!s) return;
    if (s.phase === 'go') {
      this.dropStaging();
      this.sim.halt();
      return;
    }
    if (s.phase === 'enter' || s.phase === 'cut') {
      // the dip is under way: at its dark, back to the town instead
      s.cancelled = true;
      s.ready = null;
      return;
    }
    if (s.phase === 'outside') {
      this.dropStaging();
      return;
    }
    if (s.phase === 'room') {
      s.phase = 'leave';
      this.dip(() => this.leaveRoom(s));
    }
  }

  /** A talk being walked to was given up by the learner (a click elsewhere, the keys): the page drops it. */
  private cancelWalk(): void {
    if (this.staged?.phase !== 'go') return;
    this.dropStaging();
    this.cb.onTalkCancel?.();
  }

  /** Whatever was staged goes (no dip): nobody held, the resident free, the camera on the player, no room. */
  private dropStaging(): void {
    this.undressWedding();
    const s = this.staged;
    this.staged = null;
    if (!s) return;
    // sent inside out of sight for the walk: out again in a moment
    if (s.hid && s.doorway) this.sim.goInside(s.placeId, s.doorway.door, 1 + Math.random() * 2);
    this.sim.endGather();
    if (this.room) {
      this.room.dispose();
      this.room = null;
    }
    this.setFocus(null);
  }

  /** Is this point of the town on the stage now (with a margin, CSS px)? */
  private seen(x: number, y: number, h: number, margin = 30): boolean {
    this.v.set(x, h, y).project(this.camera);
    if (this.v.z > 1) return false;
    const sx = ((this.v.x + 1) / 2) * this.viewW;
    const sy = ((1 - this.v.y) / 2) * this.viewH;
    return sx > -margin && sx < this.viewW + margin && sy > -margin && sy < this.viewH + margin;
  }

  /** Both set off for the talk's spots. False when the player cannot get there. */
  private setOff(s: Staged): boolean {
    const r = this.sim.residents.get(s.placeId);
    if (!r) return false;
    const arrived = () => {
      if (this.staged !== s || s.arrivedAt >= 0) return;
      s.arrivedAt = this.t;
    };
    const inSight = !r.hidden && this.seen(r.x, r.y, 0.4);
    if (s.doorway) {
      const d = s.doorway;
      // in sight they walk to the door too and wait beside it; out of sight they are inside already
      if (!this.sim.gather(s.placeId, inSight ? d.beside : null, { x: d.door.x + 0.5, y: d.door.y + 0.5 }, arrived)) return false;
      if (!inSight && !r.hidden) {
        this.sim.goInside(s.placeId, d.door, 600);
        s.hid = true;
      }
      return true;
    }
    const sp = s.spots!;
    if (!this.sim.gather(s.placeId, sp.resident, sp.player, arrived)) return false;
    if (!inSight) {
      // out of sight: they come into view on their way, never appear from nowhere on the screen
      if (!this.seen(sp.resident.x, sp.resident.y, 0.4)) this.sim.jumpResident(s.placeId, sp.resident);
      else {
        const path = this.sim.pathOf(s.placeId);
        for (let i = path.length - 2; i >= 0; i--) {
          const c = { x: path[i].x + 0.5, y: path[i].y + 0.5 };
          if (this.seen(c.x, c.y, 0.4, 60)) continue;
          this.sim.jumpResident(s.placeId, c, path.slice(i + 1));
          break;
        }
      }
    }
    return true;
  }

  private makeRoom(s: Staged): RoomStage {
    const id = s.setting.kind === 'inside' ? s.setting.room : 'inn';
    const set = this.roomSet(isInteriorId(id) ? id : 'inn', s.home);
    const room = new RoomStage(set, { host: s.placeId, visitor: s.visitor, pet: this.state.look?.pet ?? null, dress: (ch) => this.dressPlayer(ch), visitorIn: this.visitorIn, ...(s.more ? { more: s.more } : {}), ...(s.alone ? { close: true } : {}), wear: this.sceneWear }, this.frames);
    room.setNight(this.night);
    return room;
  }

  /**
   * The room of `id`, made once and kept for the next visit, but only the last ROOMS_KEPT rooms used: a room that
   * falls out of that is let go (its geometry, materials, textures and lights), unless it is on the stage now.
   */
  private roomSet(id: InteriorId, home?: HomeFurnish): RoomSet {
    // (the learner's house is kept as built: what stands in it, the wall, the floor; where each thing stands is put
    // right on the room taken from the cache, recipes/myhome.ts placeHome)
    const key = home && id === 'myhome' ? `${id}|${homeRoomKey(home)}` : id;
    let set = this.rooms.get(key);
    if (set) {
      this.rooms.delete(key);
      if (home && id === 'myhome') placeHome(set, home);
    } else set = buildInterior(id, home);
    // the most recently used last
    this.rooms.set(key, set);
    for (const [old, r] of this.rooms) {
      if (this.rooms.size <= ROOMS_KEPT) break;
      if (r === set || r.root.parent) continue;
      this.rooms.delete(old);
      r.dispose();
    }
    return set;
  }

  /**
   * In the learner's own house now: the room built again as furnished and arranged (a thing moved, the wall or the
   * floor chosen), swapped in place without a dip; the learner at `at` when given. False = not in the house.
   */
  refreshHome(home: HomeFurnish, at?: RoomAnchor): boolean {
    if (!this.room || this.room.room.id !== 'myhome') return false;
    const marks: Record<string, RoomAnchor> = at ? { player: at } : {};
    // a thing moved or turned (an arrow press while arranging): moved in place, nothing built
    if (placeHome(this.room.room, home)) {
      this.room.refit(marks);
      return true;
    }
    this.room.swapRoom(this.roomSet('myhome', home), marks);
    this.room.setNight(this.night);
    return true;
  }

  /**
   * In the learner's own house: the thing under a point of the stage (CSS px), from where each one stands on the floor
   * (`spots`: its id → its middle in the room, how high it rises), the nearest one drawn within 80 px; null for none.
   */
  pickInHome(x: number, y: number, spots: readonly { id: string; x: number; z: number; h: number }[]): string | null {
    if (!this.room || this.room.room.id !== 'myhome') return null;
    const cam = this.room.camera;
    let best: string | null = null;
    let bd = 80;
    for (const s of spots) {
      for (const k of [0.2, 0.5, 0.85]) {
        this.v.set(s.x, s.h * k, s.z).project(cam);
        if (this.v.z > 1) continue;
        const d = Math.hypot(((this.v.x + 1) / 2) * this.viewW - x, ((1 - this.v.y) / 2) * this.viewH - y);
        if (d < bd) {
          bd = d;
          best = s.id;
        }
      }
    }
    return best;
  }

  /** In a room now: put `who` at a room anchor (stage.ts standInRoom). */
  standInRoom(who: string, at: RoomAnchor): boolean {
    return this.room?.placeAt(who, at) ?? false;
  }

  /** A dip to dark: `atDark` runs when the stage is dark, then it comes back. Under reduced motion a plain cut. */
  private dip(atDark: () => void): void {
    if (this.still) {
      atDark();
      return;
    }
    // (queued with any work already waiting for this dip: engine/dipFade.ts, QA BUG-08)
    this.fade.dip(atDark);
    this.quiet();
  }

  /** Into another setting through the dark (the talk before it, if any, ends at the dark). */
  private cut(next: Staged): void {
    const was = this.staged;
    if (was) was.ready = null;
    next.phase = 'cut';
    this.staged = next;
    this.dip(() => {
      if (this.staged !== next) return;
      // whatever was on the stage goes (the old room, the old focus), keeping `next`
      this.staged = null;
      // the one talked to in a room before stays in there a little, then comes out (not ten minutes)
      if (was && was !== next && was.doorway && was.placeId !== next.placeId) this.sim.goInside(was.placeId, was.doorway.door, STAY_INSIDE[0] + Math.random() * (STAY_INSIDE[1] - STAY_INSIDE[0]));
      if (this.room) {
        this.room.dispose();
        this.room = null;
      }
      this.setFocus(null);
      this.sim.endGather();
      if (next.cancelled) {
        this.snapToPlayer();
        return;
      }
      this.staged = next;
      this.placeNow(next);
    });
  }

  /** Both are put where the talk happens at once: in the room, or at their spots outside with the camera on them. */
  private placeNow(s: Staged): void {
    if (s.doorway) {
      const d = s.doorway;
      this.sim.placePlayer({ x: d.door.x + 0.5, y: d.door.y + 0.5 }, d.out + Math.PI);
      this.enterRoom(s);
      return;
    }
    const sp = s.spots!;
    this.sim.placePlayer(sp.player, Math.atan2(sp.resident.y - sp.player.y, sp.resident.x - sp.player.x));
    this.sim.jumpResident(s.placeId, sp.resident);
    this.talkOutside(s);
    this.aim(0, true);
  }

  /** At the dark: the room takes the town's place, the resident goes in, the page may open its panel. */
  private enterRoom(s: Staged): void {
    const room = this.makeRoom(s);
    if (this.room && this.room !== room) this.room.dispose();
    this.room = room;
    // its shaders (a room's lights make programs of their own) compiled in the background while the stage stays dark,
    // the room not drawn till then (render): its first frame never waits on the graphics driver (docs/town.md §38)
    this.warmRoom(room);
    s.phase = 'room';
    if (s.doorway) this.sim.goInside(s.placeId, s.doorway.door, 600);
    s.hid = false;
    this.setFocus(s.placeId);
    room.setNight(this.night);
    room.aim(this.viewW, this.viewH, this.inset, this.safe, 0, true);
    this.setHover(null);
    const run = s.ready;
    s.ready = null;
    run?.();
  }

  /** The room being compiled (enterRoom) is not drawn while the stage is dark. */
  private roomWarming: RoomStage | null = null;

  private warmRoom(room: RoomStage): void {
    let ready: Promise<unknown>;
    try {
      ready = this.renderer.compileAsync(room.scene, room.camera);
    } catch {
      return;
    }
    this.roomWarming = room;
    // the first draw also uploads every texture to the GPU (measured 2026-12-17: 630 ms in ONE frame entering a
    // home): they are sent a few a frame while the stage is dark instead. (Drawing the room into one pixel a group
    // at a time was tried first and measured WORSE: every one-pixel render drew the shadow pass again.)
    const stop = () => !this.running || this.roomWarming !== room;
    const warmed = ready
      .then(() => (stop() ? undefined : this.uploadTextures(room.scene, stop)), () => undefined)
      .then(() => {
        // one draw into one pixel while the stage is still dark: the shadow-pass depth programs, which compileAsync
        // never makes, compile here and not at the first visible frame (the 0.6-1.5 s stall of docs/town.md §38).
        // ONE whole render = one shadow pass; the per-group version above was measured worse for exactly that.
        if (!stop()) this.hiddenDraw(room);
      });
    const done = () => {
      if (this.roomWarming === room) this.roomWarming = null;
    };
    warmed.then(done, done);
    this.fade.waitFor(warmed, 1.5);
  }

  /** One render of the room into one pixel (the stage is dark): its first visible frame finds everything compiled. */
  private hiddenDraw(room: RoomStage): void {
    const r = this.renderer;
    r.setScissorTest(true);
    r.setScissor(0, 0, 1, 1);
    r.setViewport(0, 0, 1, 1);
    try {
      r.render(room.scene, room.camera);
    } catch {
      // drawn on the first visible frame then, as before
    } finally {
      r.setScissorTest(false);
      r.setViewport(0, 0, this.viewW, this.viewH);
    }
  }

  /** Every texture under `root` sent to the GPU, two a frame (a first draw otherwise pays the whole upload at once). */
  private async uploadTextures(root: Object3D, stop: () => boolean): Promise<void> {
    const texes: Texture[] = [];
    const seen = new Set<unknown>();
    root.traverse((o) => {
      const m = (o as Mesh).material;
      for (const mat of Array.isArray(m) ? m : m ? [m] : []) {
        for (const v of Object.values(mat) as { isTexture?: boolean }[]) {
          if (v && v.isTexture && !seen.has(v)) {
            seen.add(v);
            texes.push(v as Texture);
          }
        }
      }
    });
    for (let i = 0; i < texes.length; i++) {
      if (stop()) return;
      try {
        this.renderer.initTexture(texes[i]);
      } catch {
        // uploaded on its first draw then
      }
      if (i % 2 === 1) await new Promise<void>((go) => requestAnimationFrame(() => go()));
    }
  }

  /**
   * An avatar just put on (chars/vrmPeople.ts setAvatarWarmUp): its programs compiled for the scene it stands in (the
   * town's, a room's), in the background; at most 2 s (the person is not drawn meanwhile).
   */
  private warmAvatar(avatar: Object3D): Promise<void> {
    let scene: Object3D = avatar;
    while (scene.parent) scene = scene.parent;
    if (!(scene as Scene).isScene || !this.running) return Promise.resolve();
    const cam = this.room && scene === this.room.scene ? this.room.camera : this.camera;
    let ready: Promise<unknown>;
    try {
      ready = this.renderer.compileAsync(avatar, cam, scene as Scene);
    } catch {
      return Promise.resolve();
    }
    // its textures sent to the GPU too (the first visible draw once paid their whole upload in one frame)
    const up = ready.then(() => this.uploadTextures(avatar, () => !this.running), () => undefined);
    return Promise.race([up.then(() => undefined), new Promise<void>((r) => window.setTimeout(r, 2000))]);
  }

  /** Out of the room at the dark: the player outside its door facing the street, the camera on them again. */
  private leaveRoom(s: Staged): void {
    // another talk was asked for on the way to the dark: its own work there (cut) takes the room's place; given up
    // again already, it goes, and this is the ordinary way out
    const n = this.staged;
    if (n && n !== s && !n.cancelled) {
      // (the one left behind comes out in a little, as in cut: a talk met in the street has no cut)
      if (s.doorway && n.placeId !== s.placeId) this.sim.goInside(s.placeId, s.doorway.door, STAY_INSIDE[0] + Math.random() * (STAY_INSIDE[1] - STAY_INSIDE[0]));
      return;
    }
    if (n !== s) this.dropStaging();
    this.roomWarming = null;
    if (this.room) {
      this.room.dispose();
      this.room = null;
    }
    this.staged = null;
    this.setFocus(null);
    this.sim.endGather();
    const d = s.doorway;
    if (d) {
      this.sim.placePlayer({ x: d.door.x + 0.5, y: d.door.y + 0.5 }, d.out);
      // the resident stays in a little longer (out of a door the player stands at only once they move away)
      const r = this.sim.residents.get(s.placeId);
      if (r && !r.hidden && Math.hypot(r.x - d.door.x - 0.5, r.y - d.door.y - 0.5) < 1.5) this.sim.jumpResident(s.placeId, d.beside);
      else this.sim.goInside(s.placeId, d.door, STAY_INSIDE[0] + Math.random() * (STAY_INSIDE[1] - STAY_INSIDE[0]));
    }
    this.snapToPlayer();
  }

  /** A flat marker (the goal ring, the hovered square) lying on the ground at (x, z), `up` over it: on the hill along the slope. */
  private onGround(m: Mesh, x: number, z: number, up: number): void {
    const lift = this.town.lift;
    const e = 0.25;
    const hx = (lift(x + e, z) - lift(x - e, z)) / (2 * e);
    const hz = (lift(x, z + e) - lift(x, z - e)) / (2 * e);
    m.position.set(x, lift(x, z) + up * Math.hypot(1, hx, hz), z);
    if (hx === 0 && hz === 0) m.quaternion.identity();
    else m.quaternion.setFromUnitVectors(UP_Y, this.v.set(-hx, 1, -hz).normalize());
  }

  /** The camera on the player at once (behind a dip to dark). */
  private snapToPlayer(): void {
    this.trail.length = 0;
    if (this.pet) {
      const p = this.sim.player;
      this.pet.x = p.x - 0.5;
      this.pet.y = p.y + 0.35;
    }
    this.pv.x = this.pv.z = 0;
    this.lastP.x = this.sim.player.x;
    this.lastP.y = this.sim.player.y;
    this.camMode = 'follow';
    this.aim(0, true);
  }

  /** Both at their spots outside: they turn to each other and the camera frames them with the place behind. */
  private talkOutside(s: Staged): void {
    s.phase = 'outside';
    this.sim.engage(s.placeId);
    this.setFocus(s.placeId);
    const run = s.ready;
    s.ready = null;
    run?.();
  }

  /**
   * People the talk camera is about to frame. Dressed while the player is still walking there, so the panel does not
   * open on an empty street and then have them pop in once their files arrive (owner, 2026-12-12: after the answer
   * they appeared like ghosts).
   */
  private dressAround(x: number, y: number): void {
    const lim = Math.max(18, this.reach + 3);
    const one = (a: Actor) => {
      if ((a as Resident).hidden) return;
      if (Math.hypot(a.x - x, a.y - y) > lim) return;
      const p = this.personFor(a);
      if (p && a.kind !== 'player') dressWhenNear(p.ch, a.x - x, a.y - y);
    };
    for (const r of this.sim.residents.values()) one(r);
    for (const f of this.sim.folk) one(f);
  }

  /** Nobody in the talk's view is still waiting for the avatar they will be seen in. */
  private crowdDrawn(x: number, y: number): boolean {
    const lim = Math.max(18, this.reach + 3);
    const ok = (a: Actor) => {
      if ((a as Resident).hidden) return true;
      if (Math.hypot(a.x - x, a.y - y) > lim) return true;
      const p = this.people.get(a.id);
      if (!p) return false;
      return !avatarPending(p.ch);
    };
    for (const r of this.sim.residents.values()) if (!ok(r)) return false;
    for (const f of this.sim.folk) if (!f.hidden && !ok(f)) return false;
    return true;
  }

  /** Wall time, not the stage clock: a hidden tab's clock barely moves, and the panel must still open. */
  private dressWaited(s: Staged): boolean {
    if (this.dressFor !== s) {
      this.dressFor = s;
      this.dressBy = performance.now() + 4000;
    }
    return performance.now() >= this.dressBy;
  }

  /** Each frame while a talk is walked to: in the room once the player is at its door; outside once both are there. */
  private updateStaging(): void {
    const s = this.staged;
    if (!s || s.phase !== 'go') return;
    if (s.spots && s.arrivedAt < 0 && this.t >= s.retryAt) {
      // the resident stopped short on the way (a walk given up behind somebody): on again
      const r = this.sim.residents.get(s.placeId);
      if (r && !r.hidden && r.path.length === 0 && Math.hypot(r.x - s.spots.resident.x, r.y - s.spots.resident.y) > 0.2) {
        s.retryAt = this.t + RETRY_SECONDS;
        this.sim.hurryOn(s.placeId, s.spots.resident);
      }
    }
    if (s.arrivedAt < 0) return;
    const hold = s.spots?.resident ?? this.sim.residents.get(s.placeId);
    if (hold) this.dressAround(hold.x, hold.y);
    if (s.doorway) {
      s.phase = 'enter';
      this.dip(() => {
        if (this.staged !== s) return;
        if (s.cancelled) {
          this.dropStaging();
          this.snapToPlayer();
          return;
        }
        this.enterRoom(s);
      });
      return;
    }
    if (!s.spots) {
      if (hold && !this.crowdDrawn(hold.x, hold.y) && !this.dressWaited(s)) return;
      this.talkOutside(s);
      return;
    }
    const sp = s.spots;
    const r = this.sim.residents.get(s.placeId);
    if (!r) {
      this.dropStaging();
      return;
    }
    const there = !r.hidden && r.path.length === 0 && Math.hypot(r.x - sp.resident.x, r.y - sp.resident.y) < 0.2;
    if (there) {
      // the camera stays on the walk until the people in that view are dressed; then the panel, not a pop mid-question
      if (hold && !this.crowdDrawn(hold.x, hold.y) && !this.dressWaited(s)) return;
      this.talkOutside(s);
      return;
    }
    // the player never stands watching the resident walk up (engine/staging.ts outsideTalkStep): more than a short
    // walk left (or waited that long): a short dip and they are there
    if (outsideTalkStep(r.hidden ? Infinity : this.sim.walkSecondsLeft(s.placeId), this.t - s.arrivedAt) === 'dip') {
      s.phase = 'cut';
      this.dip(() => {
        if (this.staged !== s) return;
        if (s.cancelled) {
          this.dropStaging();
          this.snapToPlayer();
          return;
        }
        this.placeNow(s);
      });
      return;
    }
    // stopped short (a way given up behind somebody): on again
    if (r.path.length === 0 && this.t >= s.retryAt) {
      s.retryAt = this.t + RETRY_SECONDS;
      this.sim.hurryOn(s.placeId, sp.resident);
    }
  }

  setFull(on: boolean): void {
    this.full = on;
    this.canvas.style.touchAction = on ? 'none' : 'pan-y';
  }

  setSafe(safe: SafeInsets): void {
    this.safe = { top: Math.max(0, safe.top), right: Math.max(0, safe.right), bottom: Math.max(0, safe.bottom), left: Math.max(0, safe.left) };
    this.applyInset(false);
  }

  setHint(placeId: PlaceId | null): void {
    this.hint = placeId;
    this.sim.setHint(placeId);
  }

  // ───────────────────────── riding ─────────────────────────

  /** The parked vehicle within reach of the player (the nearest), -1 = none (or riding already). */
  private nearRide(): number {
    if (this.riding >= 0 || this.busy()) return -1;
    const p = this.sim.player;
    let best = -1;
    let bestD = RIDE_REACH;
    this.rides.forEach((r, i) => {
      const d = Math.hypot(r.x - p.x, r.y - p.y);
      if (d < bestD) {
        best = i;
        bestD = d;
      }
    });
    return best;
  }

  /** The parked vehicle drawn under a point of the stage (CSS px), -1 = none: its middle within a finger's reach. */
  private rideAt(x: number, y: number): number {
    if (this.riding >= 0 && this.rides.length === 0) return -1;
    let best = -1;
    let bestD = 44;
    this.rides.forEach((r, i) => {
      if (i === this.riding) return;
      const at = this.project(r.x, this.town.lift(r.x, r.y) + 0.3 * this.rideScale(), r.y);
      const d = Math.hypot(at.x - x, at.y - y);
      if (d < bestD) {
        best = i;
        bestD = d;
      }
    });
    return best;
  }

  /**
   * A car taken from Westbay's traffic (streets/fight.ts, a carjack won): one ride of that look where it stood, kept
   * like a car parked about that nobody keeps, and the learner put in its seat. The one taken before goes if it is not
   * ridden (one at a time).
   */
  private takeCar(kind: VehicleKind, v: number, at: { x: number; y: number }, heading: number): boolean {
    if (this.paused || !this.ready || !this.ridesMade) return false;
    const old = this.rides.findIndex((r) => r.taken);
    if (old >= 0 && old !== this.riding) {
      const r = this.rides[old];
      this.town.scene.remove(r.mesh);
      r.mesh.geometry.dispose();
      r.fx?.dispose();
      this.rides.splice(old, 1);
      if (this.riding > old) this.riding -= 1;
    }
    const mesh = vehicleMesh(kind, v, this.town.mats.std);
    if (!mesh) return false;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.town.scene.add(mesh);
    this.rides.push({ kind, x: at.x, y: at.y, heading, mesh, v, taken: true });
    return this.mount(this.rides.length - 1, true);
  }

  /** A car's durability now: the learner's own in the garage's store, any other here in memory (new when never hit). */
  private durOf(r: { own?: string; dur?: number }): number {
    return r.own !== undefined ? carDurability(r.own) : (r.dur ?? DURABILITY_MAX);
  }

  private scratchOf(r: { own?: string; scr?: number }): number {
    return r.own !== undefined ? carScratches(r.own) : (r.scr ?? 0);
  }

  /** A light bump (a scrape): one more scratch on the paint, up to SCRATCH_MAX; no durability lost. */
  scuffRide(): void {
    const r = this.riding >= 0 ? this.rides[this.riding] : null;
    if (!r || !isDurable(r.kind)) return;
    const n = Math.min(SCRATCH_MAX, this.scratchOf(r) + 1);
    if (r.own !== undefined) setCarScratches(r.own, n);
    else r.scr = n;
  }

  /** The pace a vehicle is driven at: its top speed, scaled down by a car's wear. */
  private paceOf(r: { kind: VehicleKind; own?: string; dur?: number }, top: number): number {
    return isDurable(r.kind) ? wornSpeed(top, this.durOf(r)) : top;
  }

  /** What the streets need to judge a crash: the vehicle ridden, its new top speed and its durability. Null on foot. */
  rideWear(): { kind: VehicleKind; top: number; durability: number } | null {
    const r = this.riding >= 0 ? this.rides[this.riding] : null;
    if (!r) return null;
    return { kind: r.kind, top: r.speed ?? RIDES[r.kind].speed, durability: isDurable(r.kind) ? this.durOf(r) : DURABILITY_MAX };
  }

  /**
   * The car ridden takes `damage` (core/town/carWear.ts): it slows as it wears, and at 0 the engine dies and the learner
   * steps out (a tow brings back their own). Null when the vehicle does not wear, or on foot.
   */
  wearRide(damage: number): { durability: number; wrecked: boolean } | null {
    const r = this.riding >= 0 ? this.rides[this.riding] : null;
    if (!r || !isDurable(r.kind)) return null;
    const d = afterDamage(this.durOf(r), damage);
    if (r.own !== undefined) setCarDurability(r.own, d);
    else r.dur = d;
    const wrecked = isWrecked(d);
    if (wrecked) this.dismount();
    else {
      this.ridePace = this.paceOf(r, r.speed ?? RIDES[r.kind].speed);
      this.sim.setRideSpeed(this.ridePace);
      this.followW = rideStiffness(this.followBase, this.ridePace);
    }
    return { durability: d, wrecked };
  }

  /** The vehicle ridden and which of its colours (the models' index), for how the police describe the learner. */
  rideLook(): { kind: VehicleKind; v: number } | null {
    const r = this.riding >= 0 ? this.rides[this.riding] : null;
    return r ? { kind: r.kind, v: r.v ?? 0 } : null;
  }

  /** Add something driven each frame (its `update`), until the returned function is called (it is disposed then). */
  addExtra(make: (ctx: StageExtraCtx) => StageExtra): () => void {
    const x = make({
      scene: this.town.scene,
      lift: (x, y) => this.town.lift(x, y),
      mats: this.town.mats,
      sim: this.sim,
      rideLook: () => this.rideLook(),
      rideWear: () => this.rideWear(),
      wearRide: (damage) => this.wearRide(damage),
      scuffRide: () => this.scuffRide(),
      inRoom: () => !!this.room,
      posing: () => ({ x: this.target.x, y: this.target.z, reach: this.reach, fullD2: this.fullD2, farEvery: this.still ? 1 : this.motion.farEvery, springs: this.motion.springs, misses: (x, y) => this.picture.misses(x, this.town.lift(x, y), y) }),
      hidePlayer: (on) => {
        this.playerAboard = on;
      },
      playerPunch: () => {
        const me = this.people.get('player');
        if (me && this.riding < 0) this.startShot(me, 'punch');
      },
      personShot: (id, act) => {
        const p = id === 'player' && this.riding >= 0 ? null : this.people.get(id);
        if (p) this.startShot(p, act);
      },
      jolt: (k) => {
        if (!this.still) this.joltK = Math.max(this.joltK, k);
      },
      takeCar: (kind, v, at, heading) => this.takeCar(kind, v, at, heading),
      say: (text) => this.float('player', text),
    });
    this.extras.add(x);
    return () => {
      if (this.extras.delete(x)) x.dispose();
    };
  }

  /** What the "Lên xe / Xuống xe" button shows: the vehicle beside the player, the one ridden. */
  rideState(): RideState {
    const n = this.nearRide();
    const at = this.riding >= 0 ? this.rides[this.riding] : n >= 0 ? this.rides[n] : null;
    const near = n >= 0 ? this.rides[n] : null;
    return {
      near: near ? near.kind : null,
      riding: this.riding >= 0 ? this.rides[this.riding].kind : null,
      own: at?.own ?? null,
      parked: near?.parked ? this.parkedOf(near) : null,
      wear: this.riding >= 0 && isDurable(this.rides[this.riding].kind) ? this.durOf(this.rides[this.riding]) : null,
    };
  }

  /** A parked vehicle's keeper, and whether they are out within sight of it (core/town/rideTerms.ts keeperSees). */
  private parkedOf(r: { x: number; y: number; keeper?: string }): ParkedRide {
    if (!r.keeper) return { keeper: null, sees: false };
    const k = this.sim.residents.get(r.keeper as PlaceId);
    return { keeper: r.keeper, sees: !!k && !k.hidden && keeperSees(k, r) };
  }

  /** What is asked before getting on a vehicle parked about (null: none, and no parked vehicle is got on but by force). */
  setRideGate(gate: ((p: ParkedRide) => boolean) | null): void {
    this.rideGate = gate;
  }

  /** No vehicle at all while set (the text is said over the learner when they try); null lifts it. */
  setRideLock(why: string | null): void {
    this.rideLock = why;
  }

  /**
   * The learner's own vehicle (data/townGarage.ts, owner 2026-11-26: "phải có mua đứt luôn chứ") brought to where they
   * stand and ridden: one at a time (another one called puts the first away). False = not now (a talk, a dip, a room).
   */
  summonRide(id: string, kind: VehicleKind, v: number, speed: number): boolean {
    if (this.paused || !this.ready || !this.ridesMade || this.busy()) return false;
    if (this.rideLock && this.riding < 0) {
      this.float('player', this.rideLock);
      return false;
    }
    if (this.riding >= 0 && this.rides[this.riding].own === id) return true;
    // (a wreck does not come: it needs the tow, RideButton / the garage)
    if (isDurable(kind) && isWrecked(carDurability(id))) {
      this.float('player', tr('Xe hỏng máy rồi, cần kéo về gara.'));
      return false;
    }
    this.dismount();
    this.cancelWalk();
    const p = this.sim.player;
    const heading = p.yaw ?? 0;
    let i = this.rides.findIndex((r) => r.own !== undefined);
    if (i >= 0 && (this.rides[i].own !== id || this.rides[i].kind !== kind)) {
      const old = this.rides[i];
      this.town.scene.remove(old.mesh);
      old.mesh.geometry.dispose();
      old.fx?.dispose();
      this.rides.splice(i, 1);
      i = -1;
    }
    if (i < 0) {
      const mesh = vehicleMesh(kind, v, this.town.mats.std);
      if (!mesh) return false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.town.scene.add(mesh);
      this.rides.push({ kind, x: p.x, y: p.y, heading, mesh, own: id, speed, v });
      i = this.rides.length - 1;
    }
    const r = this.rides[i];
    const off = this.seatOffset(kind, heading, v);
    r.x = p.x - off.x;
    r.y = p.y - off.y;
    r.heading = heading;
    r.speed = speed;
    this.mount(i);
    return true;
  }

  /** How much bigger the vehicles are drawn than their models (vehicles3d.ts rideScaleOf). */
  private rideScale(): number {
    return rideScaleOf();
  }

  /**
   * From a vehicle's middle to where its rider is (world tiles), the vehicle heading `heading`: along it to the seat,
   * and for an avatar in a car sideways to the driver's seat (vehicles3d.ts seatPlace; `v` = car style).
   */
  private seatOffset(kind: VehicleKind, heading: number, v = 0): { x: number; y: number } {
    const s = seatPlace(kind, heading, v);
    return { x: s.x, y: s.y };
  }

  /** How high the rider's seat is (tiles): the cushion's top for an avatar in a car, else where the round body sits. */
  private seatHeight(kind: VehicleKind, v = 0): number {
    return seatPlace(kind, 0, v).h;
  }

  /**
   * On the vehicle beside the player, or off the one ridden. False = neither (none in reach, a talk, a dip, the gate
   * said no). `force`: past the gate (taken without asking: the caller has dealt with what follows).
   */
  toggleRide(force = false): boolean {
    if (this.riding >= 0) {
      this.dismount();
      return true;
    }
    const n = this.nearRide();
    if (n < 0 || this.paused) return false;
    return this.mount(n, force);
  }

  private mount(i: number, force = false): boolean {
    const r = this.rides[i];
    if (!r) return false;
    if (this.rideLock) {
      this.float('player', this.rideLock);
      return false;
    }
    // a vehicle parked about: borrowed or rented first (none for the learner's own); with no gate set (the page has not
    // given one yet), a parked one stays where it is: never on for nothing
    if (!force && r.parked && !(this.rideGate?.(this.parkedOf(r)) ?? false)) return false;
    // a wreck: the engine is dead (core/town/carWear.ts)
    if (isDurable(r.kind) && isWrecked(this.durOf(r))) {
      this.float('player', tr('Xe hỏng máy rồi, không chạy được.'));
      return false;
    }
    // (off the one ridden first: it stays where it is)
    if (this.riding >= 0) this.dismount();
    const spec = RIDES[r.kind];
    this.cancelWalk();
    // onto its seat, facing the way it faces
    const off = this.seatOffset(r.kind, r.heading, r.v ?? 0);
    this.sim.placePlayer({ x: r.x + off.x, y: r.y + off.y }, r.heading);
    this.riding = i;
    this.ridePace = this.paceOf(r, r.speed ?? spec.speed);
    this.sim.setRideSpeed(this.ridePace);
    // a horse's head and rump keep out of hedges and people as well as the rider (sim.ts RidePart)
    const k = this.rideScale();
    this.sim.setRideBody(spec.body?.map((q) => ({ along: q.along * k, r: q.r * k })) ?? null);
    // (the camera firms up to the rider's spring: aim)
    this.followW = rideStiffness(this.followBase, this.ridePace);
    return true;
  }

  /** Off the vehicle ridden: it stays where it is, the player steps off to its side. */
  private dismount(): void {
    if (this.riding < 0) return;
    const r = this.rides[this.riding];
    this.riding = -1;
    this.sim.setRideSpeed(null);
    this.sim.setRideBody(null);
    this.ridePace = null;
    this.followW = this.followBase;
    const p = this.sim.player;
    // to its side, either side, a little further out, then behind it and in front: wherever a body fits (a walkable
    // tile alone let the rider step off into a hedge or against the horse's flank, legs showing under its belly)
    const k = this.rideScale();
    const c = Math.cos(r.heading);
    const s = Math.sin(r.heading);
    const fits = (q: { x: number; y: number }) => walkable({ x: Math.floor(q.x), y: Math.floor(q.y) }, this.sim.world) && bodyFits(q.x, q.y, PLAYER_RADIUS, this.sim.world);
    for (const [side, ahead] of [[0.5, 0], [-0.5, 0], [0.75, 0], [-0.75, 0], [0.5, -0.4], [-0.5, -0.4], [0, -0.8], [0, 0.95]]) {
      const at = { x: r.x + (-s * side + c * ahead) * k, y: r.y + (c * side + s * ahead) * k };
      if (fits(at)) {
        this.sim.placePlayer(at, p.yaw ?? r.heading);
        return;
      }
    }
  }

  /** The vehicles: made once the town stands; parked ones where they are, the one ridden under the player. */
  private updateRides(): void {
    if (!this.ridesMade && this.ready) {
      this.ridesMade = true;
      (this.world.vehicles ?? []).forEach((v, i) => {
        // own look index (colour + silhouette); never fall back to park order alone — that made every kerb car twin
        const look = v.v ?? i * 7 + 3;
        const mesh = vehicleMesh(v.kind, look, this.town.mats.std);
        if (!mesh) return;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        this.town.scene.add(mesh);
        this.rides.push({ kind: v.kind, x: v.at.x + 0.5, y: v.at.y + 0.5, heading: v.heading, mesh, v: look, parked: true, ...(v.keeper ? { keeper: v.keeper } : {}) });
      });
    }
    const me = this.people.get('player');
    const k = this.rideScale();
    this.rides.forEach((r, i) => {
      r.mesh.scale.setScalar(k);
      if (i === this.riding && me) {
        // the seat under the player, the vehicle the way the body faces; a horse's back rises and falls at a trot
        r.heading = me.heading;
        const off = this.seatOffset(r.kind, r.heading, r.v ?? 0);
        r.x = me.rx - off.x;
        r.y = me.rz - off.y;
        r.mesh.position.set(r.x, this.town.lift(r.x, r.y), r.y);
      } else r.mesh.position.set(r.x, this.town.lift(r.x, r.y), r.y);
      // (a horse walks, trots and canters by the pace it is ridden at, and stands when it is not: horse3d.ts)
      poseRide(r.mesh, this.t, i === this.riding && this.sim.player.moving ? this.sim.player.v : 0, this.still);
      // (a worn car shows it: dents, then smoke; only cars that are worn make the wear at all)
      if (isDurable(r.kind)) {
        const dur = this.durOf(r);
        const scr = this.scratchOf(r);
        if ((dur < DURABILITY_MAX || scr > 0) && !r.fx) {
          r.fx = makeCarWear(r.kind, r.v ?? 0);
          if (r.fx) r.mesh.add(r.fx.group);
        }
        r.fx?.update(this.t, dur, this.still, scr);
      }
      r.mesh.rotation.y = -r.heading;
      r.mesh.visible = !this.room;
      // a horse's reins to the rider's hands, the stirrups under the feet (horse3d.ts updateTack: they ran through its
      // neck to nowhere, owner 2026-12-19); hanging at rest on a horse nobody rides
      if (r.kind === 'horse' && r.mesh.visible) {
        const ch = i === this.riding && me ? (me.ch as Partial<Character3DPlus>) : null;
        // (a horse standing somewhere out of the picture: its reins hang as they did)
        if (!ch && this.picture.misses(r.mesh.position.x, r.mesh.position.y, r.mesh.position.z)) return;
        if (ch?.rideHolds) ch.rideHolds(this.holds);
        updateTack(r.mesh, ch?.rideHolds ? this.holds : null);
      }
    });
  }

  /** The quest being followed (StageProps.guide): its way on the ground and its arrows. */
  setGuide(target: TravelTarget | null): void {
    this.guide = target;
    this.guideWay = [];
    this.guideLen = null;
    this.guideNext = 0;
  }

  /** How far the quest followed is along the way there (tiles); null = none, or no way to it. */
  guideDistance(): number | null {
    return this.guide ? this.guideLen : null;
  }

  /** The way to the quest followed, from where the player stands now (the maps draw it); null = none, or right there. */
  guideWayNow(): { x: number; y: number }[] | null {
    if (!this.guide || this.guideWay.length < 2 || (this.guideLen ?? 0) < 1.6) return null;
    const p = this.sim.player;
    // (found up to half a second ago: a rider is several tiles on, past the way's first points)
    return wayFromHere({ x: p.x, y: p.y }, this.guideWay);
  }

  /** Where the quest followed is now: a resident where they stand, a place at its door, a spot, a tile. */
  private guidePoint(): { x: number; y: number } | null {
    const g = this.guide;
    if (!g) return null;
    if (g.kind === 'tile') return { x: g.x, y: g.y };
    if (g.kind === 'activity') {
      const a = this.world.activities?.[g.id];
      return a ? { x: a.stand.x + 0.5, y: a.stand.y + 0.5 } : null;
    }
    if (g.kind === 'resident') {
      const r = this.sim.residents.get(g.id);
      if (r && !r.hidden) return { x: r.x, y: r.y };
    }
    const p = this.world.places.find((q) => q.id === g.id) ?? this.world.guests?.find((q) => q.id === g.id);
    return p ? { x: p.door.x + 0.5, y: p.door.y + 0.5 } : null;
  }

  /** The way to the quest followed, found again twice a second (people walk, so do the player and the target). */
  private updateGuide(): void {
    if (!this.guide || this.t < this.guideNext) return;
    this.guideNext = this.t + 0.5;
    const to = this.guidePoint();
    const p = this.sim.player;
    if (!to) {
      this.guideWay = [];
      this.guideLen = null;
      return;
    }
    const goal = nearestWalkable({ x: Math.floor(to.x), y: Math.floor(to.y) }, this.sim.world, p.tile);
    const tiles = goal ? findPath(p.tile, goal, this.sim.world) : [];
    const way = [{ x: p.x, y: p.y }, ...tiles.map((t) => ({ x: t.x + 0.5, y: t.y + 0.5 })), to];
    // no way found (or none needed): straight there
    if (tiles.length === 0) way.splice(1, way.length - 2);
    let len = 0;
    for (let i = 1; i < way.length; i++) len += Math.hypot(way[i].x - way[i - 1].x, way[i].y - way[i - 1].y);
    this.guideWay = way;
    this.guideLen = len;
  }

  setSpeaking(who: string | null): void {
    this.speaking = who;
  }

  /**
   * The neighbour of an episode (a visitor in the room) is in the room: from their first line of each pass (the page
   * says when, Episode.tsx); they walk in from outside the room's open side (under reduced motion: there at once), and
   * out again when a pass starts over.
   */
  setVisitorIn(present: boolean): void {
    this.visitorIn = present;
    // (out again at once: a pass starting over is a cut, nobody walks out during its first lines)
    this.room?.setVisitorIn(present, this.still || !present);
  }

  setInset(right: number, bottom: number): void {
    this.inset = { right: Math.max(0, right), bottom: Math.max(0, bottom) };
    this.applyInset(false);
  }

  private applyInset(now: boolean): void {
    this.shiftGoal = insetShift(this.viewW, this.viewH, this.inset, this.safe);
    if (now || this.still) this.shift = { ...this.shiftGoal };
  }

  setLotLabels(labels: Readonly<Record<string, string>>): void {
    this.lotLabels = labels;
  }

  setOverview(on: boolean): void {
    this.overview = on;
  }

  /** Cinema on or off (owner, 2026-12-10: "chế độ cinema để xem toàn cảnh từ trên cao, tự do zoom"): the camera glides up. */
  setCinema(on: boolean): void {
    if (!on) {
      this.cinema = null;
      return;
    }
    if (this.cinema) return;
    this.pull = null;
    this.releaseKeys();
    const S = this.world.size;
    // (Westbay opens from the south-east over the island at its north-west: the skyline and the far city behind it in
    // the picture; the town's opens over where the player stands)
    const city = this.world.roads === 'asphalt';
    this.cinema = city
      ? { at: { x: S * CITY_CINEMA.x, y: CITY_CINEMA.y, z: S * CITY_CINEMA.z }, dist: S * CITY_CINEMA.dist, pitch: CITY_CINEMA.pitch, touched: this.t, vx: 0, vz: 0, held: false, idleAt: -1, yaw0: this.yawGoal }
      : { at: { x: this.target.x, y: 0, z: this.target.z }, dist: S * 1.25, pitch: CINEMA_PITCH, touched: this.t, vx: 0, vz: 0, held: false, idleAt: -1, yaw0: this.yawGoal };
  }

  /** Cinema: the pointer is let go: the view glides on from the speed it had (a pointer held still stops it). */
  cinemaRelease(): void {
    const c = this.cinema;
    if (!c) return;
    if (this.t - c.touched > 0.08) c.vx = c.vz = 0;
    c.held = false;
  }

  /** Cinema: a drag pans over the ground (`turn`: a right / middle button, or a modifier: turn and tilt instead). */
  cinemaDrag(dx: number, dy: number, turn: boolean): void {
    const c = this.cinema;
    if (!c) return;
    const since = Math.min(0.1, Math.max(0.008, this.t - c.touched));
    c.touched = this.t;
    c.held = true;
    if (turn) {
      this.yawGoal = yawAfter(this.yawGoal, dx * 0.35);
      c.pitch = Math.min(CINEMA_PITCH_MAX, Math.max(CINEMA_PITCH_MIN, c.pitch + dy * 0.004));
      return;
    }
    // the ground follows the pointer one to one: a pixel is as many tiles as the picture is wide at this distance;
    // a drag up or down is longer on the ground the flatter the view
    const kx = (2 * Math.tan((this.camera.fov * Math.PI) / 360) * c.dist) / Math.max(300, this.viewH);
    const ky = kx / Math.max(0.35, Math.sin(c.pitch));
    const S = this.world.size;
    // the map follows the pointer: right on the ground is (sin yaw, -cos yaw), away from the camera (−cos yaw, −sin yaw)
    const sy = Math.sin(this.yaw);
    const cy = Math.cos(this.yaw);
    const mx = -sy * dx * kx - cy * dy * ky;
    const mz = cy * dx * kx - sy * dy * ky;
    c.at.x = Math.min(S * 1.8, Math.max(-S * 0.8, c.at.x + mx));
    c.at.z = Math.min(S * 1.8, Math.max(-S * 0.8, c.at.z + mz));
    // what it moves per second, for the glide on after the pointer is let go
    const cap = c.dist * 1.2;
    c.vx = Math.max(-cap, Math.min(cap, c.vx * 0.5 + (mx / since) * 0.5));
    c.vz = Math.max(-cap, Math.min(cap, c.vz * 0.5 + (mz / since) * 0.5));
  }

  // ───────────────────────── shows ─────────────────────────

  /** Somebody to hang a picture on: in the room, or in the town. */
  private present(target: string): boolean {
    return this.room ? this.room.has(target) : !!this.sim.actor(target);
  }

  float(target: 'player' | PlaceId, text: string): void {
    if (!this.present(target)) return;
    this.floats.push({ target, text, born: this.t });
    if (this.floats.length > 6) this.floats.shift();
  }

  emote(target: 'player' | PlaceId, kind: EmoteKind): void {
    if (!this.present(target)) return;
    this.emotes = this.emotes.filter((e) => e.target !== target);
    this.emotes.push({ target, kind, born: this.t });
  }

  act(target: 'player' | PlaceId, anim: ActKind): void {
    if (this.still) return;
    if (this.room) {
      this.room.act(target, anim, this.t);
      return;
    }
    if (!this.sim.actor(target)) return;
    this.sim.turnForEmote(target);
    this.playOnce(target, anim);
  }

  private playOnce(id: string, anim: CharAction): void {
    const p = this.people.get(id);
    if (!p) return;
    // the body turns first (a wave goes AT somebody); place() starts it once turned, or after SHOT_TURN_WAIT
    p.pending = anim;
    p.pendingUntil = this.t + SHOT_TURN_WAIT;
  }

  /** Start a one-shot now. */
  private startShot(p: Person, anim: CharAction): void {
    p.pending = null;
    this.catchUp(p);
    p.ch.setAction(anim);
    p.action = anim;
    p.oneShot = this.t + p.ch.actionDuration(anim);
  }

  burst(kind: BurstKind, at: StageTarget, to?: { x: number; y: number }): void {
    if (this.still) return;
    const head = this.screenPointOf(at);
    if (!head) return;
    const from = typeof at === 'object' ? head : { x: head.x, y: Math.max(this.safe.top + 24, head.y + 24) };
    if (kind === 'confetti') this.particles.confetti(from);
    else if (kind === 'sparkle') this.particles.sparks(from);
    else this.particles.coins(from, to ?? { x: this.viewW - 40, y: 28 });
  }

  walkTo(placeId: PlaceId, then?: () => void): boolean {
    if (this.sim.residents.has(placeId)) return this.sim.walkToResident(placeId, then);
    return this.sim.walkToDoor(placeId, then);
  }

  walkToActivity(id: ActivitySpotId, then?: () => void): boolean {
    return this.sim.walkToActivity(id, then);
  }

  /** Where somebody's head is on the stage (CSS px), or a stage point as given. */
  screenPointOf(target: StageTarget): { x: number; y: number } | null {
    if (typeof target === 'object') return { x: target.x, y: target.y };
    if (this.room) {
      if (!this.room.head(target, this.v)) return null;
      return this.project(this.v.x, this.v.y + 0.08, this.v.z);
    }
    const a = this.sim.actor(target);
    if (!a) return null;
    const head = this.headOf(target, a);
    return this.project(head.x, head.y + 0.08, head.z);
  }

  /**
   * Where a speaker's head is on the stage, for a speech bubble: only when they are here and drawn (not gone inside, not
   * waiting for their avatar, not culled far off) and their head is inside the stage; else null, and no bubble is shown
   * (owner, 2026-11-28: a greeting's bubble had stayed pinned to the stage's edge, over grass, following the camera).
   */
  speakerPoint(id: string): { x: number; y: number } | null {
    if (!this.room) {
      const a = this.sim.actor(id);
      const p = this.people.get(id);
      if (!a || (a as Resident).hidden || !p || !p.ch.root.visible || !bodyDrawn(p.ch)) return null;
    }
    const at = this.screenPointOf(id as StageTarget);
    return at && onStage(at, this.viewW, this.viewH) ? at : null;
  }

  /** Whether somebody's body is drawn now (false while their avatar is on its way): chars/vrmPeople.ts bodyDrawn. */
  private drawnNow(id: string): boolean {
    const p = this.people.get(id);
    return !p || bodyDrawn(p.ch);
  }

  private headOf(id: string, a: Actor): P3 {
    if (this.room && this.room.head(id, this.v)) return { x: this.v.x, y: this.v.y, z: this.v.z };
    const p = this.people.get(id);
    if (p) {
      p.ch.headTop(this.v);
      // (an umbrella up: what is over the head is its canopy, so the name and a bubble go above it, not across it)
      const brolly = (p.ch as Partial<Character3DPlus>).umbrella?.();
      if (brolly) {
        brolly.updateWorldMatrix(true, false);
        const tip = this.tip.copy(UMBRELLA_TIP).applyMatrix4(brolly.matrixWorld);
        if (tip.y > this.v.y) this.v.y = tip.y;
      }
      return { x: this.v.x, y: this.v.y, z: this.v.z };
    }
    return { x: a.x, y: 0.95 + this.town.lift(a.x, a.y), z: a.y };
  }

  /** A place was built or a decoration bought: the camera goes there, it pops out of the ground, the camera comes back. */
  celebrate(id: string): number {
    if (this.still) return 0;
    const place = this.world.places.find((p) => p.id === id);
    const spots: P3[] = place
      ? [{ x: place.x + place.w / 2, y: 0.6, z: place.y + place.d / 2 }]
      : (this.world.decorations[id as keyof TownWorld['decorations']] ?? []).map((s) => ({ x: s.x + (s.solid ? 0.5 : 0), y: 0.4, z: s.y + (s.solid ? 0.5 : 0) }));
    if (spots.length === 0) return 0;
    const rest = this.restDist();
    // a place: its whole lot and its roof; a decoration: every piece (they may be spread over the town) and a little
    // over each
    const shape = place
      ? [0, 1].flatMap((i) => [0, 1].flatMap((j) => [{ x: place.x + i * place.w, y: 0, z: place.y + j * place.d }, { x: place.x + i * place.w, y: 2.4, z: place.y + j * place.d }]))
      : spots.flatMap((s) => [{ ...s, y: 0 }, { ...s, y: s.y + 1.4 }]);
    // looked at from the middle of what is new (not the average of its pieces: four by the plaza and one far off
    // would pull the view off the far one), in the part of the stage the HUD and a panel leave free (the camera's
    // shift puts its middle there; the fit uses that part's share of the height)
    let x0 = Infinity;
    let x1 = -Infinity;
    let z0 = Infinity;
    let z1 = -Infinity;
    for (const s of shape) {
      x0 = Math.min(x0, s.x);
      x1 = Math.max(x1, s.x);
      z0 = Math.min(z0, s.z);
      z1 = Math.max(z1, s.z);
    }
    const c = { x: (x0 + x1) / 2, y: 0.4, z: (z0 + z1) / 2 };
    const fit = fitDistance(shape, c, this.yaw, PITCH, this.freeAspect(), 0.78 * this.freeShareH());
    // the whole new thing with a little ground round it: never closer than half the resting view; a place never much
    // further out than the resting view, a decoration spread over the town as far out as it takes to show every piece
    const dist = Math.max(rest * 0.6, Math.min(rest * (place ? 1.25 : 4), fit));
    const now = this.t;
    // a long glide (or a far zoom out) first: the thing pops once the camera is about there
    const appear = BUILD_APPEAR + Math.min(0.6, Math.hypot(c.x - this.target.x, c.z - this.target.z) / 40 + Math.max(0, dist - this.dist) / 60);
    this.quiet(BUILD_HOLD + appear - BUILD_APPEAR);
    this.pops.set(id, now + appear);
    this.showcase = { at: c, dist, until: now + BUILD_HOLD + (appear - BUILD_APPEAR) + spots.length * POP_STAGGER };
    spots.forEach((s, i) => {
      const when = now + appear + i * POP_STAGGER;
      this.later.push({ at: when - 0.28, run: () => this.particles.dust(this.project(s.x, 0, s.z), place ? 16 : 7, place ? 46 : 16) });
      this.later.push({ at: when + 0.12, run: () => this.particles.sparks(this.project(s.x, s.y + (place ? 1.1 : 0.5), s.z), place ? 18 : 8) });
    });
    if (place) {
      this.later.push({ at: now + appear + 0.2, run: () => this.particles.confetti(this.project(spots[0].x, 2, spots[0].z), 34) });
      this.later.push({
        at: now + appear + POP_SECONDS,
        run: () => {
          this.sim.moveIn(place.id);
          this.emote(place.id, 'heart');
          this.playOnce('player', 'cheer');
        },
      });
    }
    return appear;
  }

  /**
   * Steps of the town's growth were reached (core/town/grow.ts): the camera goes over what they bring, it rises out of
   * the ground with dust and sparks (world3d.ts draws each such step apart, pop 'grow:<step>'), the camera comes back.
   * Call it before the state that draws them arrives. Returns the seconds until the first rises (0 under reduced
   * motion: they are simply there).
   */
  grow(steps: readonly number[]): number {
    if (this.still || steps.length === 0) return 0;
    const own = sceneryStepsOf(this.world);
    const scenery = this.world.scenery ?? [];
    const byStep = steps.map((k) => {
      const out: { x: number; z: number; top: number }[] = [];
      scenery.forEach((sc, i) => {
        if (own[i] !== k) return;
        const m = sc.at ?? middleOf(sc.tiles);
        if (m) out.push({ x: m.x, z: m.y, top: sc.kind === 'block' ? Math.min(6, 0.6 + 0.25 * (sc.h ?? 3)) : 1 });
      });
      out.push(...growLandmarkSpots(this.world, k), ...villageGrowSpots(this.world, k));
      return out;
    });
    const all = byStep.flat();
    if (all.length === 0) return 0;
    const rest = this.restDist();
    // the camera looks at the middle of what comes up, kept over the map (the heroes stand round its edges), far enough
    // out to take it all in (never further than a decoration spread over the town)
    const size = this.world.size;
    let x0 = Infinity;
    let x1 = -Infinity;
    let z0 = Infinity;
    let z1 = -Infinity;
    for (const p of all) {
      x0 = Math.min(x0, p.x);
      x1 = Math.max(x1, p.x);
      z0 = Math.min(z0, p.z);
      z1 = Math.max(z1, p.z);
    }
    const c = { x: Math.max(2, Math.min(size - 2, (x0 + x1) / 2)), y: 0.4, z: Math.max(2, Math.min(size - 2, (z0 + z1) / 2)) };
    const shape = all.flatMap((p) => [{ x: p.x, y: 0, z: p.z }, { x: p.x, y: Math.min(p.top, 14), z: p.z }]);
    const fit = fitDistance(shape, c, this.yaw, PITCH, this.freeAspect(), 0.78 * this.freeShareH());
    const dist = Math.max(rest * 0.8, Math.min(rest * 4, fit));
    const now = this.t;
    const appear = BUILD_APPEAR + Math.min(0.6, Math.hypot(c.x - this.target.x, c.z - this.target.z) / 40 + Math.max(0, dist - this.dist) / 60);
    // one step after another, each piece of a step a little after the one before (nearest its middle first)
    const GAP = 0.6;
    let end = appear;
    steps.forEach((k, j) => {
      const at = now + appear + j * GAP;
      this.pops.set('grow:' + k, at);
      const spots = byStep[j];
      // (a corner of the village is a hundred trees and lanterns in about a dozen pieces: wait for the pieces, not the spots)
      const rising = growWorldOf(this.world) === 'town' ? Math.min(spots.length, 12) : spots.length;
      end = Math.max(end, appear + j * GAP + rising * POP_STAGGER);
      // dust and sparks where it comes up (a few: a district has dozens of blocks)
      const every = Math.max(1, Math.ceil(spots.length / 8));
      spots.forEach((p, i) => {
        if (i % every !== 0) return;
        const when = at + (i / every) * POP_STAGGER;
        this.later.push({ at: when - 0.28, run: () => this.particles.dust(this.project(p.x, 0, p.z), 10, 30) });
        this.later.push({ at: when + 0.2, run: () => this.particles.sparks(this.project(p.x, Math.min(p.top, 6), p.z), 10) });
      });
    });
    this.quiet(BUILD_HOLD + end - BUILD_APPEAR);
    this.showcase = { at: c, dist, until: now + BUILD_HOLD + (end - BUILD_APPEAR) };
    return appear;
  }

  /** 1 = standing; 0..1 = popping out of the ground; below 0 = not there yet. */
  private popOf = (id: string, index = 0): number => {
    const at = this.pops.get(id);
    if (at === undefined) return 1;
    const k = (this.t - at - index * POP_STAGGER) / POP_SECONDS;
    return k < 0 ? -1 : Math.min(1, k);
  };

  private inTown = (id: PlaceId): boolean => this.popOf(id) >= 0;

  // ───────────────────────── input ─────────────────────────

  private rayAt(x: number, y: number): Ray {
    this.raycaster.setFromCamera(this.ndc.set((x / this.viewW) * 2 - 1, -(y / this.viewH) * 2 + 1), this.camera);
    const r = this.raycaster.ray;
    return { o: { x: r.origin.x, y: r.origin.y, z: r.origin.z }, d: { x: r.direction.x, y: r.direction.y, z: r.direction.z } };
  }

  /** What is under a point of the stage (CSS px). */
  pickAt(x: number, y: number): Hit3 | null {
    const people: PickPerson[] = [];
    for (const r of this.sim.residents.values()) {
      if (r.hidden || !this.inTown(r.place.id)) continue;
      const head = this.headOf(r.place.id, r);
      people.push({ placeId: r.place.id, x: r.x, z: r.y, height: head.y });
    }
    const boxes: PickBox[] = [];
    for (const v of this.town.places.values()) {
      if (v.built && this.inTown(v.id)) boxes.push({ hit: { kind: 'place', placeId: v.id, built: true }, box: v.box });
      else if (!v.built && v.site && this.sim.isSite(v.id)) boxes.push({ hit: { kind: 'place', placeId: v.id, built: false }, box: v.box });
    }
    for (const [id, a] of this.town.activities) boxes.push({ hit: { kind: 'activity', id }, box: a.box });
    return pick3(this.rayAt(x, y), people, boxes, this.world.size, (t) => walkable(t, this.sim.world), this.town.lift, (gx, gz) => onDeck(this.world, gx, gz));
  }

  /** The mouse moved over the canvas (CSS px): what is under it now. */
  pointerMove(x: number, y: number): void {
    this.pointer = { x, y };
    this.pointerLive = true;
    if (this.paused || !this.ready) return;
    this.repick();
  }

  /** The pointer left the canvas (or went onto the HUD over it): nothing is hovered. */
  pointerLeave(): void {
    this.pointer = null;
    this.setHover(null);
  }

  /** What is under the resting pointer, picked again (the camera moved, or somebody may have walked under it). */
  private repick(): void {
    const at = this.pointer;
    if (!at) return;
    const w = this.pickedWith;
    w.x = this.target.x;
    w.z = this.target.z;
    w.dist = this.dist;
    w.yaw = this.yaw;
    w.pitch = this.pitch;
    w.sx = this.shift.x;
    w.sy = this.shift.y;
    w.at = this.t;
    this.setHover(this.pickAt(at.x, at.y));
  }

  /**
   * Each frame: the pointer resting while the camera moves the ground under it (or now and then, for somebody walking
   * under it) is picked again. A still pointer over a still camera picks nothing new: the square cannot flicker.
   */
  private refreshHover(): void {
    if (!this.pointer || this.paused || !this.ready) return;
    const w = this.pickedWith;
    const moved = Math.abs(w.x - this.target.x) + Math.abs(w.z - this.target.z) + Math.abs(w.dist - this.dist) + Math.abs(w.yaw - this.yaw) + Math.abs(w.pitch - this.pitch) > 1e-5 || Math.abs(w.sx - this.shift.x) + Math.abs(w.sy - this.shift.y) > 0.01;
    if (moved || this.t - w.at >= REPICK_SECONDS) this.repick();
  }

  /** A dip to dark is under way, or a room is shown: the town takes no clicks or keys. */
  private busy(): boolean {
    return this.fade.k > 0 || this.fade.to > 0 || !!this.room;
  }

  click(x: number, y: number): void {
    if (this.paused || !this.ready || this.busy()) return;
    // a parked vehicle tapped: walk to it and get on (owner, 2026-11-26: "xe cho vui chứ ko đi đc hả?")
    const ride = this.rideAt(x, y);
    if (ride >= 0) {
      const r = this.rides[ride];
      this.cancelWalk();
      if (Math.hypot(r.x - this.sim.player.x, r.y - this.sim.player.y) < RIDE_REACH) this.mount(ride);
      else this.sim.walkToTile({ x: Math.floor(r.x), y: Math.floor(r.y) }, () => this.riding < 0 && this.mount(ride));
      return;
    }
    const hit = this.pickAt(x, y);
    if (!hit) return;
    // a talk being walked to is given up by a click elsewhere (another resident: the page stages that talk instead)
    if (hit.kind !== 'resident' && !(hit.kind === 'place' && hit.built)) this.cancelWalk();
    if (hit.kind === 'activity') {
      const id = hit.id;
      this.sim.walkToActivity(id, () => this.cb.onActivity?.(id));
    } else if (hit.kind === 'resident' || (hit.kind === 'place' && hit.built)) {
      // the page decides what the talk is and where it happens (talkAt), then both walk there
      const id = hit.placeId;
      if (this.cb.onTalk) this.cb.onTalk(id, hit.kind === 'resident');
      else if (!this.sim.walkToResident(id)) this.sim.walkToDoor(id);
    } else if (hit.kind === 'place') {
      const id = hit.placeId;
      this.sim.walkToDoor(id, () => this.cb.onLot?.(id));
    } else if (hit.at && onDeck(this.world, hit.at.x, hit.at.z)) {
      // harbour planks hang past the last on-map tile: walk to the exact point, not tile 83's centre
      this.sim.walkToTile(hit.tile, undefined, { x: hit.at.x, y: hit.at.z });
    } else {
      this.sim.walkToTile(hit.tile);
    }
  }

  /** The wheel or a pinch: the learner's own zoom (clamped). */
  zoomBy(change: { wheel?: number; pinch?: number }): void {
    const c = this.cinema;
    if (c) {
      c.touched = this.t;
      const S = this.world.size;
      const city = this.world.roads === 'asphalt';
      const before = c.dist;
      // city: snappier wheel so near↔far feels like AFK (owner 2026-12-11 "zoom thế nào cũng được")
      if (change.wheel) c.dist *= Math.exp(change.wheel * (city ? 0.0024 : 0.0016));
      if (change.pinch && change.pinch > 0) c.dist /= change.pinch;
      const min = city ? S * CITY_CINEMA_DIST_MIN : CINEMA_DIST_MIN;
      const max = city ? S * CITY_CINEMA_DIST_MAX : S * 1.5;
      c.dist = Math.min(max, Math.max(min, c.dist));
      if (city) {
        c.pitch = Math.min(CINEMA_PITCH_MAX, Math.max(CINEMA_PITCH_MIN, c.pitch + cityCinemaPitchDelta((c.dist - before) / S)));
      }
      return;
    }
    this.zoomUser = zoomAfter(this.zoomUser, change);
  }

  /**
   * Where the player stands in the street now, with the camera's turn and zoom, for the page to remember on this browser
   * (features/town/townSpot.ts). Null when that is not a street spot to come back to: in a room (the hideout and
   * warehouse fifteen too), in a staged talk or a scene's seat, in a dip to dark, on the water. Riding counts: the spot is
   * where the vehicle is, and the player comes back on foot.
   */
  streetSpot(): { x: number; y: number; heading: number; yaw: number; zoom: number } | null {
    const p = this.sim.player;
    if (this.room || this.sim.playerSeat || this.camMode !== 'follow' || this.fade.k > 0 || this.fade.to > 0) return null;
    if (!spotFits(this.sim.world, p.x, p.y)) return null;
    return { x: p.x, y: p.y, heading: p.yaw ?? 0, yaw: this.yawGoal, zoom: this.zoomUser };
  }

  /**
   * A spot remembered from an earlier visit (streetSpot): the player stands there and the camera turns and zooms as it
   * was, at once. False (nothing changes: the usual start) when the spot is no good in the world as it is now.
   */
  restoreSpot(s: { x: number; y: number; heading: number; yaw: number; zoom: number }): boolean {
    if (this.room || !this.sim.restorePlayer({ x: s.x, y: s.y }, s.heading)) return false;
    if (Number.isFinite(s.yaw)) this.yaw = this.yawGoal = s.yaw;
    if (Number.isFinite(s.zoom)) this.zoomUser = zoomAfter(s.zoom, {});
    this.snapToPlayer();
    return true;
  }

  /** A drag with the left button (middle / right too, or two fingers): turn the camera a little round the town. */
  turnBy(dx: number): void {
    this.yawGoal = yawAfter(this.yawGoal, dx);
    if (this.still) this.yaw = this.yawGoal;
  }

  /** `repeat`: the browser's own repeat of a key that was down already. */
  key(code: string, down: boolean, repeat = false): boolean {
    if (this.paused || !this.ready || (down && (this.busy() || this.cinema))) return false;
    // Shift held: the player runs (a calm walk otherwise); never claims the key
    if (code === 'ShiftLeft' || code === 'ShiftRight') {
      this.sim.setRun(down);
      return false;
    }
    const dir = KEY_DIRS[code];
    if (dir) {
      if (this.keys[dir] === down) return true;
      // (let go of for a talk (dropSteering): only a press of its own gives that walk up)
      if (down && repeat && this.staged?.phase === 'go') return true;
      this.keys[dir] = down;
      // the keys walk: the hovered square goes away until the mouse moves again; a talk being walked to is given up
      if (down) {
        this.pointerLive = false;
        this.cancelWalk();
      }
      this.steerKeys();
      return true;
    }
    if (code === 'Enter' || code === 'Space' || code === 'KeyE') {
      // (held down it does one thing: a phone answered, then off the vehicle by the same press)
      if (down && !repeat) {
        // what the page's one button does before all that is here (a ringing phone: city/CityPage.tsx)
        if (this.cb.onActFirst?.()) return true;
        // riding: off it; beside a vehicle with nobody and nothing else in reach: on it
        if (this.riding >= 0) {
          this.dismount();
          return true;
        }
        // whoever is within reach of where the player stands now (walking or not)
        const n = this.nearNow(false);
        if (!n && this.nearRide() >= 0) {
          this.mount(this.nearRide());
          return true;
        }
        // nothing of the town's own here: something an extra offers (a driving car to take: streets/streetsWorld.ts)
        if (!n) for (const x of this.extras) if (x.use?.()) return true;
        if (n && n.kind !== 'resident') this.cancelWalk();
        if (!n) this.cb.onIdleAct?.();
        else if (n.kind === 'activity') this.cb.onActivity?.(n.id);
        else if (n.kind === 'resident') {
          if (this.cb.onTalk) this.cb.onTalk(n.placeId, true);
          else this.sim.walkToResident(n.placeId);
        } else this.cb.onLot?.(n.placeId);
      }
      return true;
    }
    return false;
  }

  /**
   * The walking stick under a finger (docs/town.md §7 "Moving about"): the player goes the way it is pulled on the screen
   * (null = its middle: they stand), running when it is pulled all the way. Called again as the finger moves. False = the
   * town takes no walking now (a panel, a dip, a room). A quick tap still walks by `click`.
   */
  stick(way: { x: number; y: number } | null, run: boolean): boolean {
    if (this.paused || !this.ready || this.busy() || this.cinema) {
      // (refused, its lift is not told: a pull kept here walked the player off by itself after the dark)
      this.stickEnd();
      return false;
    }
    // walking to a talk asked for with this finger down: lifted and pulled anew it gives the talk up
    if (this.pull?.off && this.staged?.phase === 'go') return true;
    if (way && !(this.pull?.x || this.pull?.y)) {
      this.pointerLive = false;
      this.setHover(null);
      this.cancelWalk();
    }
    this.pull = { x: way?.x ?? 0, y: way?.y ?? 0, run: !!way && run };
    this.steerStick();
    return true;
  }

  /** The finger is lifted: the player stops where they are. */
  stickEnd(): void {
    if (!this.pull) return;
    this.pull = null;
    this.sim.setRun(false);
    this.steerKeys();
  }

  /** Steer the way the stick is pulled, as the camera stands this frame. */
  private steerStick(): void {
    const s = this.pull;
    if (!s || s.off) return;
    const way = this.paused || this.busy() ? null : stickDirection(s.x, s.y, this.yaw);
    this.sim.setRun(!!way && s.run);
    this.sim.steer(way);
  }

  /** The held keys are let go (the window lost the keyboard: their lift is never told). A finger's stick stays. */
  releaseKeys(): void {
    this.keys.up = this.keys.down = this.keys.left = this.keys.right = false;
    if (this.pull) return;
    this.sim.setRun(false);
    this.steerKeys();
  }

  /** A talk is asked for: a key or the stick held as it was steers no more, or its next frame would drop the walk there. */
  private dropSteering(): void {
    this.keys.up = this.keys.down = this.keys.left = this.keys.right = false;
    if (this.pull) {
      // (its run ends with it; Shift still held goes on: the browser does not tell it again)
      this.pull.off = true;
      this.sim.setRun(false);
    }
    this.sim.steer(null);
  }

  /** A direction key is held. */
  private keysHeld(): boolean {
    return this.keys.up || this.keys.down || this.keys.left || this.keys.right;
  }

  /**
   * Tell the sim which way the held keys go: relative to the camera as it stands now (a turn of the view turns the
   * way with it), any direction (docs/town.md §7 "Moving about").
   */
  private steerKeys(): void {
    this.sim.steer(keyDirection(this.keys, this.yaw));
  }

  /**
   * What is under the pointer: a tile keeps its square until the point is clearly over the next one (`stickyTile`),
   * people, houses and activities keep their own highlight.
   */
  private setHover(hit: Hit3 | null): void {
    const was = this.hover;
    if (hit?.kind === 'tile' && hit.at) {
      const prev = was?.kind === 'tile' ? was.tile : null;
      const tile = stickyTile(prev, hit.at);
      hit = prev && tile === prev ? was : { kind: 'tile', tile, walkable: walkable(tile, this.sim.world), at: hit.at };
    }
    this.hover = hit;
    const clickable = !!hit && (hit.kind !== 'tile' || hit.walkable);
    const cursor = clickable ? 'pointer' : 'default';
    if (this.canvas.style.cursor !== cursor) this.canvas.style.cursor = cursor;
  }

  // ───────────────────────── the loop ─────────────────────────

  private frame = (now: number): void => {
    this.raf = 0;
    if (!this.running) return;
    // a panel over the town (a conversation, an activity): about 30 frames a second are plenty while nothing glides
    if (this.paused && this.ready && this.last && now - this.last < PAUSED_FRAME_MS && this.t >= this.quietUntil && this.settled()) {
      if (this.visible) this.raf = requestAnimationFrame(this.frame);
      return;
    }
    // the software level (graphics.ts frameCap): every other screen frame is skipped, the CPU draws half as often
    const cap = this.gfx.frameCap;
    if (cap > 0 && this.last && now - this.last < 1000 / cap - 4) {
      if (this.visible) this.raf = requestAnimationFrame(this.frame);
      return;
    }
    const began = performance.now();
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0;
    const realDt = this.last ? (now - this.last) / 1000 : 0;
    this.last = now;
    this.t += dt;
    if (++this.frames % 60 === 0) this.still = prefersReducedMotion();
    // held keys go relative to the camera as it stands this frame (it may be turning)
    if (this.pull) this.steerStick();
    else if (this.keysHeld()) this.steerKeys();
    this.sim.update(dt);
    // the player's pace on the ground, for the camera's lead (smoothed: a slide or a bump never twitches the view)
    const pl = this.sim.player;
    if (dt > 0) {
      const k = 1 - Math.exp(-dt * PACE_SMOOTH);
      this.pv.x += ((pl.x - this.lastP.x) / dt - this.pv.x) * k;
      this.pv.z += ((pl.y - this.lastP.y) / dt - this.pv.z) * k;
      if (Math.hypot(this.pv.x, this.pv.z) < 1e-3 && pl.x === this.lastP.x && pl.y === this.lastP.y) this.pv.x = this.pv.z = 0;
    }
    this.lastP.x = pl.x;
    this.lastP.y = pl.y;
    this.updateStaging();
    this.updateFarWalk();
    this.updateFade(dt);
    for (const e of this.sim.events.splice(0)) {
      if (e.kind === 'say') this.says.set(e.id, this.t + SAY_SECONDS);
      else if (e.id !== this.focus && !this.room) this.act(e.id as PlaceId, e.kind === 'wave' ? 'wave' : 'yes');
    }
    if (this.later.length > 0) {
      const due = this.later.filter((l) => l.at <= this.t);
      if (due.length > 0) {
        this.later = this.later.filter((l) => l.at > this.t);
        for (const l of due) l.run();
      }
    }
    if (this.showcase && this.t >= this.showcase.until) this.showcase = null;
    for (const [id, at] of this.pops) if (this.t - at > POP_SECONDS + 12 * POP_STAGGER) this.pops.delete(id);
    const dimTo = this.focus ? 1 : 0;
    this.dim = this.still ? dimTo : this.dim + (dimTo - this.dim) * (1 - Math.exp(-dt * DIM_RATE));
    // the hour and the weather (core/town/sky.ts: a day of the game is 48 real minutes; asked twice a second)
    if (this.first || this.t - this.skyT > 0.5) {
      this.skyT = this.t;
      const was = this.sky;
      this.sky = this.skyForce ?? skyNow();
      if (Math.abs(was.mix.cloud - this.sky.mix.cloud) + Math.abs(was.glow - this.sky.glow) > 0.004) this.skyDirty = true;
      this.wet = this.wetForce ?? wetNow();
      // wet roads: a vehicle ridden turns wider and stops later (core/town/skyRules.ts)
      this.sim.setGrip(rideGrip(this.wet));
      this.airDue = true;
    }
    const nightTo = this.sky.night;
    const nightWas = this.night;
    this.night = this.still || this.first ? nightTo : this.night + (nightTo - this.night) * (1 - Math.exp(-dt * NIGHT_RATE));
    if (Math.abs(this.night - nightTo) < 0.003) this.night = nightTo;
    if (this.night !== nightWas || this.first || this.skyDirty) this.applyNight();
    // the air and the ground: mist, wet ground, cloud shadows, the sky's colours (skyLook.ts)
    if (this.airDue || this.night !== nightWas) {
      this.airDue = false;
      const city = this.world.roads === 'asphalt';
      const a = airNow(this.sky, this.night, this.wet, city ? CITY_DAY_PAL : DAY_PAL, city ? CITY_NIGHT_PAL : NIGHT_PAL);
      this.skyPals = a.pals;
      this.town.setAir(a.air);
      // the clouds the camera can see (scene/clouds.ts): as many and as grey as the sky, lit by its hour
      this.town.setClouds({ cloud: this.sky.mix.cloud, rain: this.sky.mix.rain, storm: this.sky.mix.storm, night: this.night, glow: this.sky.glow * (1 - this.night * 0.5), mist: new Color(a.air.mist), haze: a.air.haze });
    }
    // lightning: the whole picture brighter for a moment (the thunder is the page's, from the same clock)
    const flash = this.still ? 0 : lightningAt(Date.now(), this.sky.mix.storm);
    if (flash !== this.flash) {
      this.flash = flash;
      this.townExposure = this.baseExposure * (1 + 1.5 * flash);
    }
    if (this.sky.mix.rain > 0.02 && !this.rain) {
      this.rain = new Rain();
      this.town.scene.add(this.rain.mesh);
    }
    this.rain?.update(this.still ? 0 : this.t, this.target, this.sky.mix.rain, this.sky.mix.wind, this.night, this.dist / 30);
    this.particles.update(dt);
    // puffs kicked up on the ground stay there when the camera moves
    for (const q of this.particles.list) {
      const a = q.anchor;
      if (!a || this.room) continue;
      this.v.set(a.x, a.y, a.z).project(this.camera);
      const sx = ((this.v.x + 1) / 2) * this.viewW;
      const sy = ((1 - this.v.y) / 2) * this.viewH;
      q.x += sx - a.sx;
      q.y += sy - a.sy;
      a.sx = sx;
      a.sy = sy;
    }
    // in a room the town is not drawn: its people wait (placed again from the sim when it shows)
    if (this.fish) {
      this.fish.update(this.still ? 1 : dt);
      if (this.fish.done()) {
        this.fish.dispose();
        this.fish = null;
        (this.people.get('player')?.ch as Character3DPlus | undefined)?.castLine?.(null);
      }
    }
    if (!this.room) {
      this.updateNear();
      this.updatePair(dt);
      this.syncPeople(dt);
      this.updateRides();
      for (const x of this.extras) x.update(dt, this.night);
      // (behind the card already: the first picture seen has them where they fly)
      this.birds?.update(this.t, this.target, this.camera.position, this.night, this.still, dt);
      this.updatePet(dt);
      this.updateKids(dt);
      this.updateUmbrellas();
    } else for (const x of this.extras) x.update(dt, this.night); // (each has its way indoors: the siren stops)
    // following the player, the camera keeps the sim's own time (a late frame moves the two together: the player stays
    // in the middle); a glide to a shot is never more than 1.5 usual frames ahead in a late frame (cameraDt)
    const camDt = this.camMode === 'follow' && this.camW >= this.followW ? dt : cameraDt(dt, this.frameDt);
    if (this.room) {
      // the room's shot, eased when a panel opens or the stage changes size; held at the dark of a dip
      this.room.update(dt, this.t, this.speaking, this.still, true, this.viewW <= 720);
      this.room.aim(this.viewW, this.viewH, this.inset, this.safe, camDt, this.still || this.first || this.fade.hold > 0 || this.fade.k >= 1);
    } else if ((this.camHold > 0 || this.t < this.camHoldUntil) && !this.first) this.camHold = Math.max(0, this.camHold - 1);
    else this.aim(camDt, this.still || this.first);
    this.refreshHover();
    if (dt > 0) this.frameDt += (dt - this.frameDt) * 0.1;
    this.spawnPetals(dt);
    this.render();
    this.first = false;
    // the loading card stays until the avatars of the people in view are on (nobody is seen changing bodies), at
    // most AVATAR_WAIT_MS on a slow line (chars/vrmPeople.ts)
    if (!this.ready && !this.firstFrameAt) this.firstFrameAt = performance.now();
    if (!this.ready && (avatarsSettled() || performance.now() - this.firstFrameAt > AVATAR_WAIT_MS)) {
      this.ready = true;
      this.stats.ready = true;
      // (from here on somebody who comes into view is dressed a step a frame)
      setDressPace(true);
      const run = this.onReady;
      this.onReady = null;
      run?.();
      // the lots on offer, each in an idle moment
      this.idle(() => this.prebuildLots());
      this.warmLater();
    }
    this.measure(realDt);
    this.stats.cpuMs += (performance.now() - began - this.stats.cpuMs) * 0.05;
    if (this.visible) this.raf = requestAnimationFrame(this.frame);
    this.frameDrawn();
  };

  /** Frames drawn since the stage started (TownStage3D's first-seconds fps check on a software renderer). */
  frameCount(): number {
    return this.frames;
  }

  /** The level drawn now ("Đồ họa" resolved on this device). */
  gfxLevel(): GfxFlags['level'] {
    return this.gfx.level;
  }

  /** Nothing of the camera is moving and nothing flies over the town. */
  private settled(): boolean {
    const v = Math.abs(this.targetV.x) + Math.abs(this.targetV.z) + Math.abs(this.distV) + Math.abs(this.pitchV) + Math.abs(this.yawV);
    return v < 0.02 && this.particles.list.length === 0 && this.emotes.length === 0 && this.floats.length === 0 && !this.showcase && !this.cinema && !this.fish && this.fade.k === 0 && this.fade.to === 0;
  }

  /** The dip to dark: down, the moment at the dark (its work done, held a little), back up. */
  private updateFade(dt: number): void {
    this.fade.step(dt);
  }

  private idleHandle = 0;

  /** Run when the page is idle (or soon, where the browser has no idle callback). */
  private idle(run: () => void | Promise<void>): void {
    const w = window as Window & { requestIdleCallback?: (run: () => void, o?: { timeout: number }) => number };
    const go = () => {
      this.idleHandle = 0;
      if (this.running) void run();
    };
    this.idleHandle = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 2000 }) : window.setTimeout(go, 300);
  }

  /**
   * The sea, the mountains and the clouds, made in slices behind the loading card and put in the town (at once they were
   * one stop of 170 ms just as the learner set off, and made a little a frame after that they popped in: docs/town.md
   * §52). False when the stage was stopped meanwhile.
   */
  private async madeBackdrop(nextFrame: () => Promise<void>): Promise<boolean> {
    if (!(await this.inSlices(this.town.backdropSteps(), nextFrame))) return false;
    this.town.showBackdrop();
    return true;
  }

  /** Work given in small steps, as many between two frames as fit in a slice. False when the stage was stopped meanwhile. */
  private async inSlices(steps: Iterator<void, unknown>, nextFrame: () => Promise<void>): Promise<boolean> {
    for (;;) {
      const until = performance.now() + BOOT_SLICE_MS;
      do if (steps.next().done) return true;
      while (performance.now() < until);
      await nextFrame();
      if (!this.running) return false;
    }
  }

  /** The lots on offer get their house made ahead (one per idle moment): buying one then builds nothing new. */
  private prebuildLots(): void {
    for (const q of this.world.places) {
      if (!this.sim.isSite(q.id) || this.state.built.includes(q.id)) continue;
      if (this.town.prebuild(q.id)) {
        this.idle(() => this.prebuildLots());
        return;
      }
    }
  }

  /** Some main-thread work just happened (a panel opening, a purchase): its long frames say nothing of the device. */
  private quiet(seconds = QUIET_SECONDS): void {
    this.quietUntil = Math.max(this.quietUntil, this.t + seconds);
    this.fpsAcc.n = 0;
    this.fpsAcc.sum = 0;
  }

  /**
   * Frame times, a second at a time: two slow seconds in a row make the drawing one step lighter (lighten), eight
   * easy ones one step richer again. Frames that are the page's own work, not the device's pace, do not count: the
   * first seconds, a moment after a panel opens or something is bought, any single frame over STALL_SECONDS, and
   * none while a panel is over the town (drawn at about 30 a second then).
   */
  private measure(dt: number): void {
    // a frame longer than 2 s is a pause (a hidden tab, a debugger), not the device's pace
    if (dt <= 0 || dt > 2) return;
    const info = this.renderer.info.render;
    this.stats.calls = info.calls;
    this.stats.triangles = info.triangles;
    this.stats.pixelRatio = this.dpr;
    // a panel over the town draws at about 30 frames a second on purpose (PAUSED_FRAME_MS): not the device's pace
    if (this.paused) {
      this.fpsAcc.n = 0;
      this.fpsAcc.sum = 0;
      return;
    }
    if (this.t < this.quietUntil || dt > STALL_SECONDS) return;
    const a = this.fpsAcc;
    a.n++;
    a.sum += dt;
    if (a.sum < 1) return;
    this.stats.fps = a.n / a.sum;
    this.stats.frameMs = (a.sum / a.n) * 1000;
    a.n = 0;
    a.sum = 0;
    // under a frame cap (graphics.ts frameCap) a frame takes at least 1000/cap ms by design: the slow and fast marks
    // follow the cap, so a capped phone is never read as a slow device and stepped down
    const cap = this.gfx.frameCap;
    const slowMs = cap > 0 ? Math.max(24, 1350 / cap) : 24;
    const fastMs = cap > 0 ? Math.max(18, 1150 / cap) : 18;
    this.slowFor = this.stats.frameMs > slowMs ? this.slowFor + 1 : 0;
    this.fastFor = this.stats.frameMs < fastMs ? this.fastFor + 1 : 0;
    if (this.slowFor >= 2) {
      this.slowFor = 0;
      this.fastFor = 0;
      this.setQuality(this.quality + 1);
    } else if (this.fastFor >= 8 && this.quality > 0 && this.canRaise()) {
      this.fastFor = 0;
      this.setQuality(this.quality - 1);
    }
  }

  /** The lighter steps this device has, in order (a screen of one pixel ratio has no first step). */
  private steps(): readonly ('sharp' | 'shadow-small' | 'shadow-off' | 'coarse')[] {
    const full = pixelRatioFor(this.gfx, window.devicePixelRatio);
    // (the software level is drawn coarser than 'coarse' already: nothing left to step down)
    if (!this.gfx.shadows) return full > 1.01 ? ['sharp', 'coarse'] : full > 0.76 ? ['coarse'] : [];
    return full > 1.01 ? ['sharp', 'shadow-small', 'shadow-off', 'coarse'] : ['shadow-small', 'shadow-off', 'coarse'];
  }

  /**
   * Going back up never turns shadows on again (that rebuilds every shader: a freeze, the very thing this avoids);
   * the pixel ratio and the size of the shadows do come back.
   */
  private canRaise(): boolean {
    return this.steps()[this.quality - 1] !== 'shadow-off';
  }

  /**
   * Draw `q` steps lighter than full: a sharp screen first drawn at a lower pixel ratio, then smaller shadows, then
   * none, then fewer pixels than the screen has.
   */
  private setQuality(q: number): void {
    const steps = this.steps();
    const k = Math.max(0, Math.min(steps.length, q));
    if (k === this.quality) return;
    this.quality = k;
    const on = (step: (typeof steps)[number]) => steps.indexOf(step) >= 0 && steps.indexOf(step) < k;
    const full = pixelRatioFor(this.gfx, window.devicePixelRatio);
    this.prCap = on('coarse') ? Math.min(0.75, full) : on('sharp') ? Math.max(1, full - 0.5) : full;
    // slow without shadows: the people lighten too (fewer posed every frame, no spring bones)
    this.motion = on('shadow-off') || on('coarse') ? lighterMotion('low', this.gfx.level) : motionFor(this.gfx.level);
    if (on('shadow-off')) {
      if (this.stats.shadows) {
        // without shadows every shader is a different one: they are compiled in the background (the town goes on
        // drawing with its small shadows meanwhile) and the shadows go once they are ready, never in a frozen frame
        this.stats.shadows = false;
        const r = this.renderer;
        const off = (on: boolean) => {
          this.town.setShadows(!on, 1024);
          r.shadowMap.enabled = !on;
        };
        off(true);
        let compiled: Promise<unknown>;
        try {
          compiled = r.compileAsync(this.town.scene, this.camera);
        } catch {
          compiled = Promise.resolve();
        }
        off(false);
        const done = () => {
          if (this.running && !this.stats.shadows) off(true);
        };
        compiled.then(done, done);
      }
    } else if (this.stats.shadows) this.town.setShadows(true, on('shadow-small') ? this.gfx.shadowSize / 2 : this.gfx.shadowSize);
    this.resize(this.viewW, this.viewH);
    this.quiet(1);
  }

  /**
   * "Đồ họa" changed (core/town/graphics.ts: the town's own settings pill or Cài đặt): the pixel ratio, the shadows'
   * size, the grade, the trees and the sea take it at once; shadows going on or off are compiled in the background
   * first (never a frozen frame). Edge smoothing is fixed when the stage starts: it takes the new level at the next visit.
   */
  setGraphics(): void {
    const d = readDevice();
    const next = flagsFor(resolveGfx(getGfxChoice(), d), d);
    this.gfx = next;
    this.town.setGfx(next);
    const lod = motionFor(next.level);
    setAvatarBudget(lod.avatars, lod.drivers);
    this.prCap = next.pixelRatioMax;
    this.quality = -1;
    this.setQuality(0);
    this.flipShadows(next.shadows);
  }

  private flipShadows(to: boolean): void {
    if (this.stats.shadows === to) return;
    const r = this.renderer;
    const apply = (on: boolean) => {
      this.town.setShadows(on, on ? this.gfx.shadowSize : 1024);
      r.shadowMap.enabled = on;
    };
    // the shaders of the other state are compiled while the town goes on drawing in this one, then it switches
    apply(to);
    let compiled: Promise<unknown>;
    try {
      compiled = r.compileAsync(this.town.scene, this.camera);
    } catch {
      compiled = Promise.resolve();
    }
    apply(!to);
    const done = () => {
      // (the level may have been changed back meanwhile: then this is no longer what is wanted)
      if (this.running && this.gfx.shadows === to && this.stats.shadows !== to) {
        apply(to);
        this.stats.shadows = to;
      }
    };
    compiled.then(done, done);
  }

  private applyNight(): void {
    this.town.setNight(this.night);
    this.town.setWeather(this.sky.mix.cloud, this.sky.glow * (1 - this.night * 0.5));
    this.skyDirty = false;
    const rig = lightRig(this.night, this.world.roads === 'asphalt');
    // Westbay day a touch hotter so soft-renderer / cinema still reads sunny (owner 2026-12-11)
    const cityDayBoost = this.world.roads === 'asphalt' && this.night < 0.4 ? 1.18 : 1;
    this.baseExposure = rig.exposure * cityDayBoost * (1 - 0.14 * this.sky.mix.cloud * (1 - this.night));
    this.townExposure = this.baseExposure * (1 + 1.5 * this.flash);
    this.renderer.toneMappingExposure = this.room ? roomExposure(this.night) : this.baseExposure;
    for (const p of this.people.values()) p.ch.setNight(this.night);
    for (const k of this.kids) k.ch.setNight(this.night);
    this.room?.setNight(this.night);
    this.pal = paletteFor(this.night > 0.5 ? 'night' : 'day');
  }

  private restDist(): number {
    return restDistance(this.viewW - this.safe.left - Math.max(this.safe.right, this.inset.right) * 0.5, this.viewH) * this.zoomUser;
  }

  /** The aspect of what the panels and the HUD leave free. */
  private freeAspect(): number {
    const w = Math.max(120, this.viewW - this.safe.left - Math.max(this.inset.right, this.safe.right));
    const h = Math.max(120, this.viewH - this.safe.top - Math.max(this.inset.bottom, this.safe.bottom));
    return w / h;
  }

  /** How much of the full view's height the free part is (a fit uses that share). */
  private freeShareH(): number {
    return Math.max(0.25, (this.viewH - this.safe.top - Math.max(this.inset.bottom, this.safe.bottom)) / this.viewH);
  }

  /**
   * Where the camera wants to look and from how far, then it eases there (docs/town.md §7 "The camera"). In free play
   * it follows the player, keeping them in the middle of what the panels and the HUD leave free, with a short critically
   * damped lag (FOLLOW_W, no overshoot) and nothing else: no framing of anybody, no pull toward anything. Zoom and turn
   * are the learner's. Only what the learner asks for moves it elsewhere: a conversation, a new building, the overview;
   * the way there and back is a glide (GLIDE_W, softer over a long way).
   */
  private aim(dt: number, snap: boolean): void {
    // cinema, left alone a few seconds: the view turns slowly on its own
    if (this.cinema && !snap && dt > 0) {
      const c = this.cinema;
      const S = this.world.size;
      if (this.t - c.touched > CINEMA_IDLE) {
        if (this.world.roads !== 'asphalt') this.yawGoal -= dt * 0.035;
        else {
          // Westbay's idle turn is a slow sway over the skyline, not a full circle (a view from the north-west has the
          // far city behind the camera): back and forth about where the view was left
          if (c.idleAt < 0) {
            c.idleAt = this.t;
            c.yaw0 = this.yawGoal;
          }
          this.yawGoal = c.yaw0 + CITY_SWAY * Math.sin((this.t - c.idleAt) * 0.07);
        }
      } else c.idleAt = -1;
      // after a drag the view glides on and slows (a flick keeps going a moment)
      if (!c.held && Math.abs(c.vx) + Math.abs(c.vz) > 0.05) {
        c.at.x = Math.min(S * 1.8, Math.max(-S * 0.8, c.at.x + c.vx * dt));
        c.at.z = Math.min(S * 1.8, Math.max(-S * 0.8, c.at.z + c.vz * dt));
        const f = Math.exp(-dt * 3.2);
        c.vx *= f;
        c.vz *= f;
      }
    }
    const goal = this.goal();
    const far = Math.hypot(goal.at.x - this.target.x, goal.at.z - this.target.z);
    if (goal.mode !== this.camMode) {
      // a change of what it shows: a glide there (or back to the player), however far
      this.camMode = goal.mode;
      this.camW = far > FAR_TILES ? Math.max(FAR_W, (GLIDE_W * FAR_TILES) / far) : GLIDE_W;
    } else if (goal.mode === 'follow' && this.camW < this.followW) {
      // back on the player: the glide firms up into the follow
      this.camW = Math.min(this.followW, this.camW + (this.followW * Math.max(0, dt)) / FIRM_SECONDS);
    } else if (goal.mode === 'follow') this.camW = this.followW;
    else if (goal.mode === 'cinema') this.camW = Math.min(CINEMA_W, this.camW + Math.max(0, dt) * 8);
    if (snap || dt <= 0) {
      this.target = { ...goal.at };
      this.targetV = { x: 0, z: 0 };
      this.yV = 0;
      this.dist = goal.dist;
      this.distV = 0;
      this.yaw = this.yawGoal;
      this.yawV = 0;
      this.pitch = goal.pitch;
      this.pitchV = 0;
      this.shift = { ...this.shiftGoal };
      if (goal.mode === 'follow') this.camW = this.followW;
    } else {
      const w = this.camW;
      [this.target.x, this.targetV.x] = springStep(this.target.x, this.targetV.x, goal.at.x, w, dt);
      [this.target.z, this.targetV.z] = springStep(this.target.z, this.targetV.z, goal.at.z, w, dt);
      [this.target.y, this.yV] = springStep(this.target.y, this.yV, goal.at.y, w, dt);
      [this.dist, this.distV] = springStep(this.dist, this.distV, goal.dist, ZOOM_W, dt);
      [this.yaw, this.yawV] = springStep(this.yaw, this.yawV, this.yawGoal, 9, dt);
      [this.pitch, this.pitchV] = springStep(this.pitch, this.pitchV, goal.pitch, ZOOM_W, dt);
      const k = 1 - Math.exp(-dt * 8);
      this.shift.x += (this.shiftGoal.x - this.shift.x) * k;
      this.shift.y += (this.shiftGoal.y - this.shift.y) * k;
      // at rest means exactly at rest (a still player under a still camera: no creeping by thousandths)
      // (a thousandth of a tile is a fifth of a pixel: the settling tail of a stop ends there, not seconds later)
      if (Math.abs(this.target.x - goal.at.x) + Math.abs(this.target.z - goal.at.z) < 1e-3 && Math.abs(this.targetV.x) + Math.abs(this.targetV.z) < 0.02) {
        this.target.x = goal.at.x;
        this.target.z = goal.at.z;
        this.targetV.x = this.targetV.z = 0;
      }
      if (Math.abs(this.target.y - goal.at.y) < 1e-4 && Math.abs(this.yV) < 1e-3) {
        this.target.y = goal.at.y;
        this.yV = 0;
      }
      if (Math.abs(this.dist - goal.dist) < 1e-4 && Math.abs(this.distV) < 1e-3) {
        this.dist = goal.dist;
        this.distV = 0;
      }
      if (Math.abs(this.yaw - this.yawGoal) < 1e-5 && Math.abs(this.yawV) < 1e-4) {
        this.yaw = this.yawGoal;
        this.yawV = 0;
      }
      if (Math.abs(this.pitch - goal.pitch) < 1e-5 && Math.abs(this.pitchV) < 1e-4) {
        this.pitch = goal.pitch;
        this.pitchV = 0;
      }
      if (Math.abs(this.shift.x - this.shiftGoal.x) + Math.abs(this.shift.y - this.shiftGoal.y) < 0.01) this.shift = { ...this.shiftGoal };
    }
    const pos = cameraPosition(this.target, this.yaw, this.pitch, this.dist);
    if (this.joltK > 0.002) {
      // a punch landed: the view shakes a moment (fading in about a third of a second)
      const k = this.joltK * 0.22;
      pos.x += Math.sin(this.t * 61) * k;
      pos.y += Math.sin(this.t * 47 + 1.3) * k * 0.7;
      pos.z += Math.cos(this.t * 53) * k;
      this.joltK = Math.max(0, this.joltK - dt * 3);
    } else this.joltK = 0;
    this.camera.position.set(pos.x, pos.y, pos.z);
    this.camera.lookAt(this.target.x, this.target.y, this.target.z);
    // never scale near with dist — cinema far zoom made near ≈ 0.3×dist (100+ tiles) and sliced the city
    // ("zoom cứ dính tường", owner 2026-12-11). Logarithmic depth keeps precision with a small near.
    this.camera.near = 0.35;
    this.camera.far = Math.max(this.dist * 5 + this.world.size * 4, 400);
    this.camera.setViewOffset(this.viewW, this.viewH, -this.shift.x, -this.shift.y, this.viewW, this.viewH);
    if (this.cinema && this.world.roads === 'asphalt') {
      this.camera.fov = cityCinemaFov(this.cinema.dist / this.world.size);
    } else {
      this.camera.fov = this.cinema ? CITY_CINEMA_FOV : FOV;
    }
    this.camera.updateProjectionMatrix();
  }

  private goal(): { mode: string; at: P3; dist: number; pitch: number } {
    const aspect = this.freeAspect();
    const rest = this.restDist();
    const S = this.world.size;
    if (this.cinema) return { mode: 'cinema', at: { ...this.cinema.at }, dist: this.cinema.dist, pitch: this.cinema.pitch };
    if (this.overview && !this.focus) {
      const c = { x: S / 2, y: 0, z: S / 2 };
      const pts = [
        { x: 0, y: 0, z: 0 },
        { x: S, y: 0, z: 0 },
        { x: 0, y: 0, z: S },
        { x: S, y: 0, z: S },
        { x: 0, y: 1.5, z: 0 },
      ];
      return { mode: 'overview', at: c, dist: fitDistance(pts, c, this.yaw, PITCH, aspect, 0.95 * this.freeShareH()), pitch: PITCH };
    }
    if (this.showcase && !this.focus) return { mode: 'show', at: this.showcase.at, dist: this.showcase.dist, pitch: PITCH };
    // fishing: the player on the pier and the float on the water, a little closer than the usual view
    if (this.fish && !this.focus && !this.fish.done()) {
      const m = this.fish.middle();
      return { mode: 'fish', at: { x: m.x, y: 0.3, z: m.y }, dist: rest * 0.85, pitch: PITCH };
    }
    const p = this.sim.player;
    // a refusal: a little closer, the two of them in the picture and the partner's face clear of the top bar and the
    // toasts (the same headroom a talk gets), then back to the usual view when it is over. Not with motion reduced,
    // and the learner's own move ends the act (updatePairActs), which gives the view back.
    const act = this.pairAct;
    if (act?.away && !this.still && !this.focus && !this.room) {
      const q = this.sim.residents.get(act.id as PlaceId);
      if (q && !q.hidden) {
        const lift = this.town.lift;
        const a0 = this.headOf('player', p);
        const b0 = this.headOf(q.place.id, q);
        // (from the hips up: the arms, the faces and a little headroom for the top bar; not the feet)
        const pad = this.freeShareH() < 0.5 ? 0.4 : 0.22;
        const hip = (head: P3, x: number, z: number): P3 => ({ x, y: lift(x, z) + (head.y - lift(x, z)) * 0.42, z });
        const pts: P3[] = [hip(a0, p.x, p.y), hip(b0, q.x, q.y), { ...a0, y: a0.y + pad }, { ...b0, y: b0.y + pad }];
        const c = { x: (p.x + q.x) / 2, y: (pts[0].y + pts[1].y + a0.y + b0.y) / 4, z: (p.y + q.y) / 2 };
        // (a wide view may let the head points touch its edge; a narrow one needs the bodies' width in the picture too)
        const fit = fitDistance(pts, c, this.yaw, TALK_PITCH, aspect, (aspect < 1 ? 0.78 : 1.1) * this.freeShareH());
        return { mode: 'pair', at: c, dist: Math.max(rest * 0.3, Math.min(rest, fit)), pitch: TALK_PITCH };
      }
    }
    const r = this.focus ? this.sim.residents.get(this.focus) : null;
    if (r && this.beat && !this.room) {
      // a break-up: the two from the waist up, as big as what the panel leaves free allows; when a heavy line lands, slowly
      // in on the partner's face and back (never while the learner chooses: the panel sends close=false then)
      // the two step closer, a conversation's distance (the frame is as wide as the two of them: a close two-shot needs
      // them near), along the same line, on open ground
      if (!this.gapped && this.staged?.phase !== 'go' && this.staged?.phase !== 'enter') {
        this.gapped = true;
        // side by side across the view (neither stands nearer the camera: the farther one would show the back of their head
        // and the nearer one hide the other's face), on the side they were on, on open ground
        // (a narrow strip, a phone: shoulder to shoulder, so the two can be bigger in it)
        const across = (aspect < 1.4 ? BREAKUP_GAP * 0.8 : BREAKUP_GAP) * Math.SQRT1_2;
        const sides = [1, -1].map((m) => ({ x: p.x + m * across, y: p.y - m * across })).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y));
        const open = sides.filter((c) => walkable({ x: Math.floor(c.x), y: Math.floor(c.y) }, this.world));
        const at = open.find((c) => !hiddenFromCamera(this.world, c)) ?? open[0];
        if (at) this.sim.jumpResident(r.place.id, at);
      }
      const lift = this.town.lift;
      const a0 = this.headOf('player', p);
      const b0 = this.headOf(r.place.id, r);
      const pad = this.freeShareH() < 0.5 ? 0.12 : 0.08;
      const hip = (head: P3, x: number, z: number): P3 => ({ x, y: lift(x, z) + (head.y - lift(x, z)) * 0.45, z });
      const pts: P3[] = [hip(a0, p.x, p.y), hip(b0, r.x, r.y), { ...a0, y: a0.y + pad }, { ...b0, y: b0.y + pad }];
      const c = { x: (p.x + r.x) / 2, y: (pts[0].y + pts[1].y + a0.y + b0.y) / 4, z: (p.y + r.y) / 2 };
      const fit = fitDistance(pts, c, this.yaw, TALK_PITCH, aspect, (aspect < 1.4 ? 0.8 : 0.74) * this.freeShareH());
      const pair = { mode: 'talk', at: c, dist: Math.max(rest * 0.1, Math.min(rest, fit)), pitch: TALK_PITCH };
      const dtc = Math.min(0.1, Math.max(0, this.t - this.closeT));
      this.closeT = this.t;
      const want = this.beat.close && !this.still ? 1 : 0;
      this.closeK += (want - this.closeK) * (1 - Math.exp(-dtc * 1.1));
      if (this.closeK < 0.004) return pair;
      const fc = { x: b0.x, y: b0.y - 0.06, z: b0.z };
      const face: P3[] = [
        { x: fc.x - 0.08, y: fc.y + 0.08, z: fc.z - 0.08 },
        { x: fc.x + 0.08, y: fc.y + 0.08, z: fc.z + 0.08 },
        { x: fc.x - 0.08, y: fc.y - 0.1, z: fc.z - 0.08 },
        { x: fc.x + 0.08, y: fc.y - 0.1, z: fc.z + 0.08 },
      ];
      const ff = fitDistance(face, fc, this.yaw, TALK_PITCH, aspect, 0.95 * this.freeShareH());
      const k = this.closeK * this.closeK * (3 - 2 * this.closeK);
      const fd = Math.max(rest * 0.04, Math.min(pair.dist, ff));
      return { mode: 'talk', at: { x: c.x + (fc.x - c.x) * k, y: c.y + (fc.y - c.y) * k, z: c.z + (fc.z - c.z) * k }, dist: pair.dist + (fd - pair.dist) * k, pitch: TALK_PITCH };
    }
    if (r) {
      // a conversation: both whole, head to feet, in what the panel leaves free; as big as that allows
      const a = this.headOf('player', p);
      const b = this.headOf(r.place.id, r);
      const lift = this.town.lift;
      // more headroom on a short phone strip (old 0.45 + HUD clamp pinned the bubble onto the body; owner 2026-12-03)
      const headPad = this.freeShareH() < 0.5 ? 0.72 : 0.45;
      const pts = [
        { x: p.x, y: lift(p.x, p.y), z: p.y },
        { x: r.x, y: lift(r.x, r.y), z: r.y },
        { ...a, y: a.y + headPad },
        { ...b, y: b.y + headPad },
      ];
      // staged at a place's front: a little of the building behind them too (where they are reads at a glance)
      const bd = this.staged?.phase === 'outside' ? this.staged.spots?.backdrop : null;
      if (bd) pts.push({ x: bd.x, y: bd.h, z: bd.y });
      // those who joined the talk (joinTalk: a city scene with three) in the picture too, all whole (owner,
      // 2026-11-26: a third voice talked from somewhere off the screen)
      let cx = (p.x + r.x) / 2;
      let cz = (p.y + r.y) / 2;
      const joined = this.sim.asideNow().flatMap((id) => {
        const q = this.sim.residents.get(id);
        return q && q !== r && !q.hidden && Math.hypot(q.x - p.x, q.y - p.y) < ASIDE_FRAME ? [q] : [];
      });
      for (const q of joined) {
        const head = this.headOf(q.place.id, q);
        pts.push({ x: q.x, y: lift(q.x, q.y), z: q.y }, { ...head, y: head.y + headPad });
      }
      if (joined.length > 0) {
        const all = [p, r, ...joined];
        cx = all.reduce((s, b) => s + b.x, 0) / all.length;
        cz = all.reduce((s, b) => s + b.y, 0) / all.length;
      }
      const c = { x: cx, y: 0.5 + (pts[0].y + pts[1].y) / 2, z: cz };
      const fit = fitDistance(pts, c, this.yaw, TALK_PITCH, aspect, 0.8 * this.freeShareH());
      return { mode: 'talk', at: c, dist: Math.max(rest * 0.5, Math.min(rest * TALK_MAX, fit)), pitch: TALK_PITCH };
    }
    // a scene overheard (listenFrom, gather, joinTalk): the player and those talking, all whole, in what the panel
    // leaves free (owner, 2026-11-26: "đảm bảo là không che nhân vật, vẫn thấy các nhân vật trò chuyện"); one still
    // walking in from further off joins the picture as they come
    const aside = this.sim.asideNow().flatMap((id) => {
      const q = this.sim.residents.get(id);
      return q && !q.hidden && Math.hypot(q.x - p.x, q.y - p.y) < ASIDE_FRAME ? [q] : [];
    });
    if (aside.length > 0) {
      const lift = this.town.lift;
      const bodies = [{ id: 'player', b: p }, ...aside.map((q) => ({ id: q.place.id as string, b: q as typeof p }))];
      const pts: P3[] = bodies.flatMap(({ id, b }) => {
        const head = this.headOf(id, b);
        const pad = this.freeShareH() < 0.5 ? 0.72 : 0.45;
        return [{ x: b.x, y: lift(b.x, b.y), z: b.y }, { ...head, y: head.y + pad }];
      });
      const n = bodies.length;
      const c = { x: bodies.reduce((s, x) => s + x.b.x, 0) / n, y: 0.5 + bodies.reduce((s, x) => s + lift(x.b.x, x.b.y), 0) / n, z: bodies.reduce((s, x) => s + x.b.y, 0) / n };
      const fit = fitDistance(pts, c, this.yaw, TALK_PITCH, aspect, 0.8 * this.freeShareH());
      return { mode: 'talk', at: c, dist: Math.max(rest * 0.5, Math.min(rest * TALK_MAX, fit)), pitch: TALK_PITCH };
    }
    let dist = rest;
    if (this.full && this.viewW >= 900) {
      const fit = this.builtFit(aspect);
      // (the learner's own zoom-in wins: the pull back to show the town fades out as they zoom in, gone at ZOOM_MIN;
      // owner, 2026-12-07: full screen "vẫn xa quá")
      if (fit) dist = rest + (Math.max(dist, Math.min(rest / 0.62, Math.max(rest, fit))) - rest) * fullPullBack(this.zoomUser);
    }
    // the player, in the middle (a hair ahead of a walker); held back over the island only at its very edge
    // (on the hill the point followed rises with the ground under the player)
    const at = followPoint({ x: p.x, z: p.y }, this.pv, S, dist, PITCH, aspect, 0.3 + this.town.lift(p.x, p.y), followLead(this.followW));
    return { mode: 'follow', at, dist, pitch: PITCH };
  }

  /** The distance that shows every built place (and the plaza) on a full screen. */
  private builtFit(aspect: number): number | null {
    const pts: P3[] = [];
    const { plaza } = this.world;
    pts.push({ x: plaza.x - plaza.r, y: 0, z: plaza.y - plaza.r }, { x: plaza.x + plaza.r, y: 0, z: plaza.y + plaza.r });
    for (const v of this.town.places.values()) {
      if (!v.built) continue;
      pts.push(v.box.min, { ...v.box.max, y: v.height });
    }
    if (pts.length <= 2) return null;
    const c = pts.reduce((a, s) => ({ x: a.x + s.x / pts.length, y: 0, z: a.z + s.z / pts.length }), { x: 0, y: 0, z: 0 });
    return fitDistance(pts, c, this.yaw, PITCH, aspect, 0.9);
  }

  /**
   * What the player can act on from where they stand (E / Enter / Space, the main button): an activity's spot or a
   * lot's gate within SPOT_REACH, else the nearest resident within TALK_REACH (the free position, not a tile). For the
   * main button only once the player has stopped (`still`), so it does not flicker past people on the way.
   */
  private nearNow(still: boolean): Near {
    const p = this.sim.player;
    if (still && (p.moving || p.v > 0.05)) return null;
    // harbour jetty: Câu cá on the quay OR anywhere on the planks (stand-only reach hid the button mid-pier)
    if (this.town.activities.has(SEA_FISH_THING) && nearHarbourFish(this.world, p.x, p.y)) {
      return { kind: 'activity', id: SEA_FISH_THING };
    }
    // (a thing that is not there now, the bus before its station, is no spot: town.activities has what stands)
    const act = this.activitySpots.find(([id, a]) => id !== SEA_FISH_THING && this.town.activities.has(id) && Math.hypot(a.stand.x + 0.5 - p.x, a.stand.y + 0.5 - p.y) < SPOT_REACH);
    if (act) return { kind: 'activity', id: act[0] };
    let near: Near = null;
    let best = TALK_REACH;
    for (const r of this.sim.residents.values()) {
      // (a lodger out on the path counts too: Sam at the inn, 2026-12-13; a hidden one is not on the stage)
      if (r.hidden || !this.inTown(r.place.id)) continue;
      const d = Math.hypot(p.x - r.x, p.y - r.y);
      if (d < best) {
        best = d;
        near = { kind: 'resident', placeId: r.place.id };
      }
    }
    if (near) return near;
    const lot = this.world.places.find((q) => this.sim.isSite(q.id) && Math.hypot(q.door.x + 0.5 - p.x, q.door.y + 0.5 - p.y) < SPOT_REACH);
    return lot ? { kind: 'lot', placeId: lot.id } : null;
  }

  private updateNear(): void {
    const near = this.nearNow(true);
    const same = near?.kind === this.near?.kind && (near?.kind === 'activity' ? near.id === (this.near as { id?: string }).id : (near as { placeId?: string } | null)?.placeId === (this.near as { placeId?: string } | null)?.placeId);
    if (!same) {
      this.near = near;
      this.cb.onNear?.(near);
    }
  }

  // ───────────────────────── people ─────────────────────────

  private dressPlayer(ch: Character3D): void {
    const look = this.state.look;
    ch.setHat(look?.hat ?? null);
    const color = look?.outfit ? (look.outfit.startsWith('#') ? look.outfit : (lootItem(look.outfit)?.color ?? null)) : null;
    ch.setOutfit(color);
  }

  private personFor(a: Actor): Person | null {
    let p = this.people.get(a.id);
    if (p) return p;
    let ch: Character3D;
    if (a.kind === 'cat') return null;
    if (a.kind === 'folk') {
      const f = a as Folk;
      ch = createCharacter(a.id, passerLook(f.look * 7 + 3, f.kid));
    } else ch = createCharacter(a.id);
    shade(ch.root);
    ch.setNight(this.night);
    if (a.kind === 'player') {
      this.dressPlayer(ch);
      // the player's body follows the keys closely (the sim's own turn is already eased)
      const an = (ch as Character3DPlus).animator;
      if (an) {
        an.turnWalk = PLAYER_TURN_W;
        an.turnStand = PLAYER_TURN_W;
      }
    }
    this.town.scene.add(ch.root);
    const heading = octantHeading(a.oct);
    ch.setHeading(heading, true);
    p = { ch, action: 'idle', oneShot: 0, last: { x: a.x, y: a.y }, speed: 0, heading, rx: a.x, rz: a.y, fx: a.x, fz: a.y, sx: a.x, sz: a.y, slide: 1, seatHop: 0, seated: false, wasSeated: false, walking: false, slowFor: 0, pending: null, pendingUntil: 0 };
    this.people.set(a.id, p);
    return p;
  }

  /** What somebody is doing this frame, as an action of the characters module. */
  private actionOf(a: Actor, walking: boolean): CharAction {
    if (a.kind === 'player' && this.riding >= 0) return 'sit';
    const r = a.kind === 'resident' ? (a as Resident) : null;
    if (r?.seat || (a.kind === 'player' && this.sim.playerSeat)) return 'sit';
    if (walking) return r?.doing?.kind === 'jog' ? 'run' : 'walk';
    if (this.speaking && (this.speaking === a.id || (a.kind === 'player' && this.speaking === 'player'))) return 'talk';
    // only right where it is done, standing still, not held for a talk (sim doingHere): nothing in the hands elsewhere
    const here = r ? this.sim.doingHere(r) : null;
    if (here === 'fish') return 'fish';
    if (here === 'tend') return 'water';
    if (here === 'read') return 'read';
    if (here === 'chat' && (this.says.get(r!.id) ?? 0) > this.t) return 'talk';
    return 'idle';
  }

  /** Where a fishing resident's float sits: on the water a little out in front of them, or null (no water there). */
  private castOver(a: Actor): Vector3 | null {
    const h = a.yaw ?? octantHeading(a.oct);
    for (const k of [1.6, 1.2, 2.1]) {
      const x = a.x + Math.cos(h) * k;
      const y = a.y + Math.sin(h) * k;
      if (!onLand(this.world, x, y)) return this.castAt.set(x, WATER_LEVEL + 0.06, y);
    }
    return null;
  }

  /** The way somebody faces this frame (radians on the ground). */
  private headingFor(a: Actor): number {
    const r = a.kind === 'resident' ? (a as Resident) : null;
    if (r?.seat) return octantHeading(r.seat.oct);
    if (a.kind === 'player' && this.sim.playerSeat) return octantHeading(this.sim.playerSeat.oct);
    // the sim's own body direction: walking, it steers round corners (no walking sideways); standing, it eases round
    let h = a.yaw ?? octantHeading(a.oct);
    if (a.moving) return h;
    if (this.focus && (a.kind === 'player' || a.id === this.focus)) {
      // a conversation: the two turn to each other (full, for the greeting), then three-quarters to the viewer
      const o = a.kind === 'player' ? this.sim.residents.get(this.focus) : this.sim.player;
      if (o) {
        h = headingOf(o.x - a.x, o.y - a.y);
        const k = Math.min(1, Math.max(0, (this.t - this.talkSince - TALK_GREET) / 0.8));
        // (a break-up: they face each other, only a little to the viewer; one who looks away turns aside, to the viewer's side)
        const most = this.beat ? (a.kind === 'player' ? 0.7 : this.beat.away ? 1.25 : 1.0 + 0.4 * this.closeK) : TALK_TOWARD_VIEWER;
        if (k > 0) h = towardViewer(h, this.yaw, most * k * k * (3 - 2 * k));
      }
      return h;
    }
    const d = r?.doing;
    if (r && d?.arrived) {
      if (d.kind === 'chat' && d.mate) {
        // a chat: the two face each other, a touch toward the viewer
        const m = this.sim.residents.get(d.mate);
        if (m && !m.hidden) return towardViewer(headingOf(m.x - r.x, m.y - r.y), this.yaw, 0.3);
      }
      if (d.kind === 'fish') {
        // side-on to the viewer (the rod reads against the water), on the side of the water
        const s0 = this.yaw + Math.PI / 2;
        const s1 = this.yaw - Math.PI / 2;
        const best = Math.abs(angleDiff(s0, h)) < Math.abs(angleDiff(s1, h)) ? s0 : s1;
        // (still facing the water: turned at most half a radian toward side-on)
        return h + Math.max(-0.5, Math.min(0.5, angleDiff(h, best)));
      }
    }
    return h;
  }

  private place(id: string, a: Actor, dt: number, show: boolean): void {
    const p = this.personFor(a);
    if (!p) return;
    // out in the rain an umbrella goes up: not riding, not fishing (the hands are busy: the body itself also keeps it
    // down while it holds a cup, a can, a rod or a book)
    const an = (p.ch as Partial<Character3DPlus>).animator;
    const wet = this.wetOut && !(a.kind === 'player' && (this.riding >= 0 || !!this.fish)) && !(this.beat && this.focus && (a.kind === 'player' || id === this.focus));
    if (an && an.umbrellaWant !== wet) {
      this.catchUp(p);
      an.umbrellaWant = wet;
    }
    // an act of two (updatePair): its pose, and where and which way the body is drawn
    const pd = this.pairDraw.get(id);
    if (an) an.pair = pd?.drive ?? null;
    // well off the screen: not drawn, not animated (the sim walks them on; in the city's crowd, posing everybody
    // every frame was a good part of a frame's work)
    const off = Math.hypot(a.x - this.target.x, a.y - this.target.z) > this.reach;
    p.ch.root.visible = show && !off;
    if (!p.ch.root.visible) p.lag = 0;
    if (show && off) {
      p.rx = p.sx = a.x;
      p.rz = p.sz = a.y;
      p.slide = 1;
      p.last.x = a.x;
      p.last.y = a.y;
      p.ch.root.position.set(a.x, this.town.lift(a.x, a.y), a.y);
      // (dressed a little before they walk into view: chars/vrmPeople.ts setAvatarReach; never the player, dressed below)
      if (a.kind !== 'player') dressWhenNear(p.ch, a.x - this.target.x, a.y - this.target.z);
      return;
    }
    p.last.x = a.x;
    p.last.y = a.y;
    if (!show) {
      p.rx = p.sx = a.x;
      p.rz = p.sz = a.y;
      p.slide = 1;
      return;
    }
    // drawn where the sim has them; a small hop while standing (backing onto a seat, up off it) is eased. Seated,
    // the hips sit a little forward of the seat's middle (the knees clear its front edge), as high as its top
    const seat = a.kind === 'resident' ? (a as Resident).seat : a.kind === 'player' ? this.sim.playerSeat : null;
    p.wasSeated = p.seated;
    p.seated = !!seat;
    let tx = a.x;
    let tz = a.y;
    if (seat) {
      const h = octantHeading(seat.oct);
      tx += Math.cos(h) * SEAT_FORWARD;
      tz += Math.sin(h) * SEAT_FORWARD;
      (p.ch as Character3DPlus).setSeatHeight?.(SEAT_TOP);
    }
    if (a.kind === 'player' && this.riding >= 0) {
      const ride = this.rides[this.riding];
      (p.ch as Character3DPlus).setSeatHeight?.(this.seatHeight(ride.kind, ride.v ?? 0) + rideLift(ride.mesh) * this.rideScale());
    }
    // (what is ridden: an avatar poses for a bike, a horse, a car each in its way: chars/vrmBody.ts)
    if (a.kind === 'player') (p.ch as Partial<Character3DPlus>).ride = this.riding >= 0 ? this.rides[this.riding].kind : null;
    const gap = Math.hypot(tx - p.rx, tz - p.rz);
    // (the last hundredths of a walk onto its end point are not a hop)
    if (a.moving || this.still || gap > 1.1 || (gap < 0.06 && p.slide >= 1)) {
      p.rx = p.sx = tx;
      p.rz = p.sz = tz;
      p.slide = 1;
    } else {
      // a new spot to stand on: eased in and out over SLIDE_TIME from where the body is drawn now
      if (Math.abs(tx - p.sx) > 1e-4 || Math.abs(tz - p.sz) > 1e-4) {
        p.fx = p.rx;
        p.fz = p.rz;
        p.sx = tx;
        p.sz = tz;
        p.slide = 0;
        // onto a seat, or up off it: the hop follows the sitting down / getting up (never through the bench)
        p.seatHop = seat ? 1 : p.wasSeated ? -1 : 0;
      }
      if (p.slide < 1) {
        p.slide = Math.min(1, p.slide + dt / SLIDE_TIME);
        let k = p.slide * p.slide * (3 - 2 * p.slide);
        const sb = (p.ch as Character3DPlus).animator?.seatBlend;
        // backing on once the hips are up past half way; stepping off while they are still high
        if (sb !== undefined && p.seatHop > 0) k = Math.min(k, smoothstepK(0.4, 0.95, sb));
        else if (sb !== undefined && p.seatHop < 0) k = Math.max(k, 1 - smoothstepK(0.1, 0.75, sb));
        if (p.seatHop !== 0 && p.slide >= 1 && k < 1) p.slide = 0.999;
        p.rx = p.fx + (p.sx - p.fx) * k;
        p.rz = p.fz + (p.sz - p.fz) * k;
      }
    }
    // fishing: out on the pier (over the water, where the sim never walks), facing the water with the rod
    if (a.kind === 'player' && this.fish) {
      const f = this.fish.pose();
      p.rx = p.sx = f.x;
      p.rz = p.sz = f.y;
      p.slide = 1;
      p.ch.root.position.set(f.x, 0, f.y);
      p.walking = f.speed > 0;
      p.speed = f.speed;
      if (Math.abs(angleDiff(p.heading, f.heading)) > 1e-3) {
        p.heading = f.heading;
        p.ch.setHeading(f.heading, this.still);
      }
      (p.ch as Character3DPlus).castLine?.(f.line ? this.fishLine.set(f.line.x, f.line.y, f.line.z) : null);
      if (p.oneShot <= this.t && p.action !== f.action) {
        p.action = f.action;
        p.ch.setAction(f.action);
      }
      p.ch.update(this.still ? 0 : dt, this.still ? 0 : f.speed);
      return;
    }
    if (pd?.x !== undefined && pd.z !== undefined) {
      p.rx = p.sx = pd.x;
      p.rz = p.sz = pd.z;
      p.slide = 1;
    }
    p.ch.root.position.set(p.rx, this.town.lift(p.rx, p.rz) + (pd?.up ?? 0), p.rz);
    // everybody wears a VRoid avatar once they are near the middle of the view, the nearest few at a time
    // (chars/vrmPeople.ts: the learner's own choice; one file at a time); the learner's own is put on at once
    if (a.kind === 'player') dressInVrm(p.ch);
    else dressWhenNear(p.ch, p.rx - this.target.x, p.rz - this.target.z);
    // the legs walk at the sim's own pace (the feet are planted where the body goes: chars/anim.ts)
    const pace = a.moving ? a.v : 0;
    p.speed = pace;
    if (p.walking) {
      p.slowFor = pace < WALK_OFF ? p.slowFor + dt : 0;
      if (p.slowFor >= WALK_OFF_TIME || !a.moving) p.walking = false;
    } else if (a.moving && pace > WALK_ON) {
      p.walking = true;
      p.slowFor = 0;
    }
    const h = pd?.heading ?? this.headingFor(a);
    if (Math.abs(angleDiff(p.heading, h)) > 1e-3) {
      p.heading = h;
      p.ch.setHeading(h, this.still);
    }
    const want = pd?.action ?? this.actionOf(a, p.walking);
    // a one-shot action (wave, nod, shake, cheer) waits for the turn, then runs to its end unless they walk off
    if (p.pending) {
      const shown = (p.ch as { heading?: number }).heading ?? h;
      if (want === 'walk' || want === 'run') p.pending = null;
      else if (this.t >= p.pendingUntil || Math.abs(angleDiff(shown, h)) < 0.35) this.startShot(p, p.pending);
    }
    if (p.oneShot > this.t) {
      if (want === 'walk' || want === 'run') p.oneShot = 0;
    }
    if (p.oneShot <= this.t && want !== p.action) {
      this.catchUp(p);
      p.action = want;
      p.ch.setAction(want);
    }
    // a resident fishing: the line runs out to the float on the water in front (never hanging onto the ground)
    if (a.kind === 'resident') (p.ch as Character3DPlus).castLine?.(want === 'fish' ? this.castOver(a) : null);
    // the nearest move every frame; the others are posed every few frames with the time since (../detail.ts): their
    // body still glides every frame (root above), only the limbs step less often, and their hair holds still
    const ex = p.rx - this.target.x;
    const ez = p.rz - this.target.z;
    // (nobody in the picture, nor their shadow: a pose now and then keeps them going: scene/inPicture.ts)
    const full = this.still || a.kind === 'player' || !!pd || id === this.focus || id === this.speaking || (!p.out && ex * ex + ez * ez <= this.fullD2);
    (p.ch as Partial<Character3DPlus>).springs = full && this.motion.springs;
    this.castFor(p, a.kind === 'player' || ex * ex + ez * ez <= this.shadowD2);
    if (full) {
      p.ch.update(this.still ? 0 : dt + (p.lag ?? 0), this.still ? 0 : pace);
      p.lag = 0;
    } else {
      p.lag = (p.lag ?? 0) + dt;
      p.slot ??= this.people.size;
      if ((this.frames + p.slot) % (p.out ? OFF_EVERY : this.motion.farEvery) === 0) {
        p.ch.update(p.lag, pace);
        p.lag = 0;
      }
    }
    this.footPuff(p);
    void id;
  }

  /** The time somebody was not posed for (`lag`) goes by now: before what they do changes, or they are seen again. */
  private catchUp(p: Person): void {
    if (!p.lag) return;
    p.ch.update(p.lag, p.speed);
    p.lag = 0;
  }

  /**
   * Somebody far casts no shadow on a lighter tier (the shadow pass draws every caster again: an avatar is about 23
   * draws). Put on their meshes when it changes, and again each second while off (an avatar worn meanwhile casts).
   */
  private castFor(p: Person, cast: boolean): void {
    if (p.cast === undefined && cast) return;
    if (p.cast === cast && (cast || this.t < (p.castAt ?? 0))) return;
    p.cast = cast;
    p.castAt = this.t + 1;
    p.ch.root.traverse((o) => {
      if ((o as Mesh).isMesh) o.castShadow = cast;
    });
  }

  /**
   * Who moves every frame: the `fullMotion` nearest the middle of the view (their squared distance the bound, fullD2);
   * the rest on the lighter schedule (place). Ranked without making an array per frame.
   */
  private rankPeople(): void {
    const tx = this.target.x;
    const tz = this.target.z;
    let n = 0;
    const add = (x: number, z: number) => {
      if (n >= this.d2s.length) {
        const g = new Float64Array(this.d2s.length * 2);
        g.set(this.d2s);
        this.d2s = g;
      }
      this.d2s[n++] = (x - tx) * (x - tx) + (z - tz) * (z - tz);
    };
    for (const r of this.sim.residents.values()) if (!r.hidden) add(r.x, r.y);
    for (const f of this.sim.folk) if (!f.hidden) add(f.x, f.y);
    const d = this.d2s.subarray(0, n).sort();
    // (a little past the k-th: the one on the edge is not posed now every frame, now not, as the two move)
    const bound = (k: number) => (n <= k ? Infinity : k <= 0 ? -1 : d[k - 1] * 1.05 + 0.5);
    this.fullD2 = bound(this.motion.fullMotion);
    this.shadowD2 = bound(this.motion.shadowPeople);
  }

  /** A little puff of dust under a runner's foot as it lands (not under reduced motion). */
  private footPuff(p: Person): void {
    const an = (p.ch as Character3DPlus).animator;
    if (!an) return;
    const was = p.falls ?? an.footfalls;
    p.falls = an.footfalls;
    if (an.footfalls === was || this.still || an.runShare < PUFF_RUN) return;
    // kicked up a little behind the foot; not for somebody running at the camera (the overlay would draw the puff
    // over their legs, where the body really hides it)
    const fx = Math.cos(an.heading);
    const fz = Math.sin(an.heading);
    const root = p.ch.root.position;
    const cx = this.camera.position.x - root.x;
    const cz = this.camera.position.z - root.z;
    if ((fx * cx + fz * cz) / (Math.hypot(cx, cz) || 1) > 0.35) return;
    const [ax, az] = an.foot(an.lastFoot);
    const x = ax - fx * 0.06;
    const z = az - fz * 0.06;
    const y = this.town.lift(x, z);
    this.v.set(x, y, z).project(this.camera);
    if (this.v.z > 1) return;
    const sx = ((this.v.x + 1) / 2) * this.viewW;
    const sy = ((1 - this.v.y) / 2) * this.viewH;
    if (sx < -20 || sy < -20 || sx > this.viewW + 20 || sy > this.viewH + 20) return;
    this.puffAt.x = sx;
    this.puffAt.y = sy;
    this.puffWorld.x = x;
    this.puffWorld.y = y;
    this.puffWorld.z = z;
    this.particles.puff(this.puffAt, this.puffWorld, Math.min(1.6, Math.max(0.6, this.viewH / 900)));
  }

  private syncPeople(dt: number): void {
    if (this.focus !== this.talkWith) {
      this.talkWith = this.focus;
      this.talkSince = this.t;
    }
    this.rankPeople();
    const seen = new Set<string>();
    for (const r of this.sim.residents.values()) {
      seen.add(r.id);
      this.place(r.id, r, dt, !r.hidden && this.inTown(r.place.id));
    }
    for (const f of this.sim.folk) {
      if (f.hidden && !this.people.has(f.id)) continue;
      seen.add(f.id);
      this.place(f.id, f, dt, !f.hidden);
    }
    seen.add('player');
    this.place('player', this.sim.player, dt, !this.playerAboard);
    // the cat
    const cat = this.sim.cat;
    if (cat) {
      seen.add('cat');
      let c = this.people.get('cat');
      if (!c) {
        const pet = createPet('cat');
        shade(pet.root);
        this.town.scene.add(pet.root);
        c = { ch: petAsCharacter(pet), action: 'idle', oneShot: 0, last: { x: cat.x, y: cat.y }, speed: 0, heading: octantHeading(cat.oct), rx: cat.x, rz: cat.y, fx: cat.x, fz: cat.y, sx: cat.x, sz: cat.y, slide: 1, seatHop: 0, seated: false, wasSeated: false, walking: false, slowFor: 0, pending: null, pendingUntil: 0 };
        pet.setHeading(c.heading, true);
        this.people.set('cat', c);
      }
      const dx = cat.x - c.last.x;
      const dy = cat.y - c.last.y;
      const moved = Math.hypot(dx, dy);
      c.last = { x: cat.x, y: cat.y };
      c.speed = dt > 0 ? c.speed + (moved / dt - c.speed) * Math.min(1, dt * 12) : 0;
      c.ch.root.position.set(cat.x, this.town.lift(cat.x, cat.y), cat.y);
      // the sim's own eased body direction, walking and standing (2026-12-05: the way it went each frame, then its
      // octant once it stopped, jerked it round at every start and stop: "con mèo thì di chuyển không tự nhiên")
      const h = cat.yaw ?? (cat.moving && moved > 1e-4 ? headingOf(dx, dy) : octantHeading(cat.oct));
      if (Math.abs(angleDiff(c.heading, h)) > 1e-3) {
        c.heading = h;
        c.ch.setHeading(h, this.still);
      }
      c.ch.update(this.still ? 0 : dt, this.still || cat.sit > 0 ? 0 : c.speed);
    }
    for (const [id, p] of this.people) {
      if (seen.has(id)) continue;
      this.town.scene.remove(p.ch.root);
      p.ch.dispose();
      this.people.delete(id);
    }
    // the two in a conversation look at each other; residents close by look at the player
    const pl = this.people.get('player');
    const talking = this.focus ? this.people.get(this.focus) : null;
    if (pl && talking) {
      // each looks at the other, their faces kept a little towards the camera (a full turn to the partner reads as
      // the back of a head from up here)
      const cam = this.camera.position;
      // (lookAt copies the point: one scratch vector does for both, no new one every frame)
      pl.ch.lookAt(talking.ch.headTop(this.gaze).lerp(cam, this.beat ? 0.1 : TALK_LOOK_CAMERA));
      // (a break-up: the partner's head is turned half to the viewer, more in the close-up, or the face is all profile and hair;
      // a partner who looks away keeps the eyes where the body turned)
      if (this.beat?.away) talking.ch.lookAt(null);
      else talking.ch.lookAt(pl.ch.headTop(this.gaze).lerp(cam, this.beat ? 0.3 + 0.3 * this.closeK : TALK_LOOK_CAMERA));
    } else if (pl) {
      pl.ch.lookAt(null);
      const head = pl.ch.headTop(this.gaze);
      for (const r of this.sim.residents.values()) {
        const p = this.people.get(r.id);
        if (!p) continue;
        const close = !r.hidden && !r.seat && !r.moving && Math.hypot(r.x - this.sim.player.x, r.y - this.sim.player.y) < 2.2;
        p.ch.lookAt(close ? head : null);
      }
    }
    // the two in an act of two: their heads are the pose's (a kiss tilts them; a glance would pull them apart)
    for (const id of this.pairDraw.keys()) this.people.get(id)?.ch.lookAt(null);
  }

  // ───────────────────────── "Thân mật": acts of two (docs/town.md §15, features/town/affection) ─────────────────────────

  /** A drawn body's height (tiles, its feet to the top of its head), or `fallback`. */
  private tallOf(ch: Character3D | undefined, fallback: number): number {
    if (!ch) return fallback;
    const top = ch.headTop(this.v).y - ch.root.position.y;
    return top > 0.05 && top < 3 ? top : fallback;
  }

  /** The round code body stands further off than an avatar (its big head). */
  private pairSpread(): number {
    return getTownUi().people === 'anime' ? 1 : CLASSIC_SPREAD;
  }

  /**
   * An act of two (features/town/affection): with the partner `id` (a resident beside the player) or a child walking
   * with them (a kid id of StageState.kids). Hands held and a child carried last until `letGo` (or a talk, a ride, a
   * room, a seat); the rest play through (closing in, the act, a step back). `declined`: the partner steps back with
   * arms crossed instead. `leanBy`: who leans on whose shoulder. `hold`: stopped at the act's key moment (pictures).
   * False when it cannot be done now (busy, nobody there).
   */
  affection(o: { kind: 'partner' | 'kid'; id: string; act: AffectionAct; declined?: boolean; why?: DeclineWhy | null; leanBy?: 'player' | 'other'; hold?: boolean }): boolean {
    if (!this.ready || this.room || this.riding >= 0 || this.focus || this.sim.playerSeat || this.fish) return false;
    if (this.pairAct) return false;
    let spec = o.declined ? DECLINE_SPEC : specOf(o.kind, o.act);
    const pl = this.sim.player;
    const spread = this.pairSpread();
    const classic = spread !== 1;
    const tallP = this.tallOf(this.people.get('player')?.ch, 0.62);
    if (o.kind === 'kid') {
      const kid = this.kids.find((k) => k.id === o.id);
      if (!kid) return false;
      this.letGo();
      if (o.act === 'carry') {
        this.carrying = { id: o.id, since: this.t };
        return true;
      }
      let yaw = pl.yaw ?? octantHeading(pl.oct);
      const gap = pairGap(spec, tallP * 0.7, classic);
      let other = { x: pl.x + Math.cos(yaw) * gap, y: pl.y + Math.sin(yaw) * gap, heading: yaw + Math.PI };
      if (!bodyFits(other.x, other.y, PLAYER_RADIUS * 0.6, this.world)) {
        yaw += Math.PI;
        other = { x: pl.x + Math.cos(yaw) * gap, y: pl.y + Math.sin(yaw) * gap, heading: yaw + Math.PI };
      }
      if (!this.sim.closeTo(null, { x: pl.x, y: pl.y }, yaw)) return false;
      this.pairAct = { kind: 'kid', id: o.id, act: o.act, spec, since: this.t, hold: !!o.hold, leanBy: 'player', from: { x: pl.x, y: pl.y }, at: { x: pl.x, y: pl.y }, yaw, other, kidFrom: { x: kid.x, y: kid.y } };
      return true;
    }
    const r = this.sim.residents.get(o.id as PlaceId);
    if (!r || r.hidden || !this.inTown(r.place.id)) return false;
    this.letGo();
    if (o.act === 'hands' && !o.declined) {
      if (!this.sim.holdHand(r.place.id, spec.gap * spread)) return false;
      this.handSince = this.t;
      return true;
    }
    if (o.declined && !classic) {
      // the learner's open hands stop short of this partner's chest (worked out from the two bodies' own measures)
      const me = this.people.get('player')?.ch;
      const him = this.people.get(r.place.id)?.ch;
      if (me && him) spec = { ...spec, gap: declineGap(armSize(me.root, tallP), armSize(him.root, this.tallOf(him, tallP))) };
    }
    const gap = pairGap(spec, tallP, classic);
    let dx = pl.x - r.x;
    let dy = pl.y - r.y;
    let d = Math.hypot(dx, dy);
    if (d < 1e-3) {
      const h = pl.yaw ?? octantHeading(pl.oct);
      dx = -Math.cos(h);
      dy = -Math.sin(h);
      d = 1;
    }
    const ux = dx / d;
    const uy = dy / d;
    let yaw: number;
    let other: { x: number; y: number; heading: number };
    if (spec.side) {
      // side by side, both facing the camera's side of the line between them
      const cx = this.camera.position.x - r.x;
      const cz = this.camera.position.z - r.y;
      let fx = -uy;
      let fy = ux;
      if (fx * cx + fy * cz < 0) {
        fx = -fx;
        fy = -fy;
      }
      yaw = Math.atan2(fy, fx);
      other = { x: r.x, y: r.y, heading: yaw };
    } else {
      yaw = Math.atan2(-uy, -ux);
      other = { x: r.x, y: r.y, heading: Math.atan2(uy, ux) };
    }
    // stepping back: turned away to the camera's side (the crossed arms and the face seen), back as far as there is room
    let away: { side: 1 | -1; back: number; turn: number } | null = null;
    const sulk = o.declined ? sulkOf(r.place.id, o.why ?? null) : null;
    if (o.declined) {
      const cam = Math.atan2(this.camera.position.z - r.y, this.camera.position.x - r.x);
      let back = DECLINE_BACK;
      while (back > 0.02 && !bodyFits(r.x - ux * back, r.y - uy * back, PLAYER_RADIUS * 0.6, this.world)) back -= 0.04;
      // (turned away from the learner, to the side the camera is on, so their face is seen)
      away = { ...turnAway(other.heading, cam, (sulk?.turn ?? DECLINE_TURN) * 0.75), back: Math.max(0, back) };
    }
    const at = { x: r.x + ux * gap, y: r.y + uy * gap };
    if (!this.sim.closeTo(r.place.id, { x: pl.x, y: pl.y }, yaw)) return false;
    if (o.declined && o.why) this.upset.set(r.place.id, o.why);
    if (away) this.sulking.set(r.place.id, { w: 0, side: away.side, turn: away.turn });
    this.pairAct = { kind: 'partner', id: r.place.id, act: o.act, spec, since: this.t, hold: !!o.hold, leanBy: o.leanBy ?? 'other', from: { x: pl.x, y: pl.y }, at, yaw, other, away, sulk, kidFrom: null };
    return true;
  }

  /** The partners who are cross with the learner now (id → why), from the book: they keep a sulk near the learner. */
  setUpset(m: Readonly<Record<string, DeclineWhy>>): void {
    this.upset.clear();
    for (const [id, why] of Object.entries(m)) this.upset.set(id, why);
  }

  /** Let go of the partner's hand, put the child down, end an act going on. */
  letGo(): void {
    if (this.sim.handWith()) this.sim.holdHand(null);
    this.carrying = null;
    if (this.pairAct) {
      this.sim.closeEnd();
      this.pairAct = null;
    }
  }

  /** How far resident `id` stands from the player (tiles), or null when they are not out in the town. */
  distanceTo(id: string): number | null {
    const r = this.sim.residents.get(id as PlaceId);
    if (!r || r.hidden || !this.inTown(r.place.id) || this.room) return null;
    return Math.hypot(r.x - this.sim.player.x, r.y - this.sim.player.y);
  }

  /** Hand in hand with whom, carrying which child, an act playing now. */
  affectionNow(): { hands: string | null; carrying: string | null; busy: boolean } {
    return { hands: this.sim.handWith(), carrying: this.carrying?.id ?? null, busy: !!this.pairAct };
  }

  /** This frame of the acts of two: where the two are drawn, which way they face, their poses (pairDraw). */
  private updatePair(dt = 0): void {
    this.updatePairActs();
    this.updateSulks(dt);
  }

  /** The sulk one person wears: the style they are, the arms solved for their own body, the face of why. */
  private sulkLook(id: string, why: DeclineWhy | null, sulk: Sulk | null, side: 1 | -1, tall: number): SulkLook | undefined {
    const ch = this.people.get(id)?.ch;
    if (!ch || this.pairSpread() !== 1) return undefined;
    const sk = sulk ?? sulkOf(id, why);
    // (pose side: the head turns to `side`; the arm nearer the learner is the other one)
    const raised: 1 | -1 = side > 0 ? -1 : 1;
    return { style: sk.style, arms: sulkArms(sk.style, armSize(ch.root, this.tallOf(ch, tall)), raised), face: sk.face, shake: sk.shake, mix: sk.mix, raised };
  }

  /**
   * A partner still cross with the learner keeps a light sulk while the learner is near and they stand about (not
   * walking, not seated, not in a talk or another act): the stance of their style at its settled moment, eased in and out.
   * It ends with the book's (`setUpset`): once they make up they are not in the map. A pair act, a talk and the walk
   * take over as they always did.
   */
  private updateSulks(dt: number): void {
    if (this.sulking.size === 0 && this.upset.size === 0) return;
    const pl = this.sim.player;
    const tall = this.tallOf(this.people.get('player')?.ch, 0.62);
    const free = !this.room && this.riding < 0 && !this.focus && !this.sim.playerSeat && !this.fish && this.fade.k <= 0.5;
    for (const id of new Set([...this.upset.keys(), ...this.sulking.keys()])) {
      if (this.pairAct?.id === id || this.pairDraw.has(id)) continue;
      const r = this.sim.residents.get(id as PlaceId);
      const why = this.upset.get(id) ?? null;
      const sk = this.sulking.get(id) ?? { w: 0, side: 0 as 1 | -1 | 0, turn: 0 };
      let want = 0;
      if (why && free && r && !r.hidden && this.inTown(r.place.id) && !r.seat && !r.moving && this.speaking !== id && this.actionOf(r, false) === 'idle') {
        want = Math.hypot(r.x - pl.x, r.y - pl.y) < SULK_NEAR ? 1 : 0;
      }
      sk.w = this.still || dt <= 0 ? want : sk.w + (want - sk.w) * (1 - Math.exp(-dt * 2.5));
      if (sk.w < 0.01 && want === 0) {
        this.sulking.delete(id);
        continue;
      }
      if (!r) continue;
      const to = Math.atan2(pl.y - r.y, pl.x - r.x);
      if (!sk.side) {
        const cam = Math.atan2(this.camera.position.z - r.y, this.camera.position.x - r.x);
        const t = turnAway(to, cam, sulkOf(id, why).turn * 0.75);
        sk.side = t.side;
        sk.turn = t.turn;
      }
      this.sulking.set(id, sk as { w: number; side: 1 | -1; turn: number });
      const look = this.sulkLook(id, why, null, (sk.side > 0 ? -1 : 1) as 1 | -1, tall);
      this.pairDraw.set(id, { heading: to + sk.side * sk.turn, action: 'idle', drive: pairDrive({ act: 'decline', role: 'b', k: 0.95, w: sk.w, side: sk.side > 0 ? -1 : 1, sulk: look }) });
    }
  }

  private updatePairActs(): void {
    this.pairDraw.clear();
    const pl = this.sim.player;
    // what lasts ends as a talk, a ride, a seat, the dark of a dip or the fishing begins
    if (this.riding >= 0 || this.focus || this.sim.playerSeat || this.fish || this.fade.k > 0.5) {
      if (this.sim.handWith() || this.carrying || this.pairAct) this.letGo();
      return;
    }
    const spread = this.pairSpread();
    const playerCh = this.people.get('player')?.ch;
    const tall = this.tallOf(playerCh, 0.62);
    const hand = this.sim.handWith();
    if (hand) {
      const spec = specOf('partner', 'hands');
      const w = actPhase(spec, this.t - this.handSince).w;
      // the avatars aim both hands at one point between them (pairPose handHold); the round code body keeps a fixed pose
      const chO = this.people.get(hand)?.ch;
      const armP = playerCh ? armSize(playerCh.root, tall) : armOfTall(tall);
      const armO = chO ? armSize(chO.root, this.tallOf(chO, tall)) : armOfTall(tall);
      const reachP = spread === 1 ? { gap: spec.gap, me: armP, other: armO } : undefined;
      const reachO = spread === 1 ? { gap: spec.gap, me: armO, other: armP } : undefined;
      this.pairDraw.set('player', { drive: pairDrive({ act: 'hands', role: 'a', k: 0, w, side: -1, reach: reachP }) });
      this.pairDraw.set(hand, { drive: pairDrive({ act: 'hands', role: 'b', k: 0, w, side: 1, reach: reachO }) });
    }
    if (this.carrying) {
      const c = this.carrying;
      const kid = this.kids.find((k) => k.id === c.id);
      if (!kid) this.carrying = null;
      else {
        const w = actPhase(specOf('kid', 'carry'), this.t - c.since).w;
        const h = pl.yaw ?? octantHeading(pl.oct);
        const spot = carrySpot(tall);
        const side = spot.side * spread;
        // (the body's left on the ground: a body is turned by π/2 − heading, its left is +x)
        const x = pl.x + Math.sin(h) * side + Math.cos(h) * spot.ahead;
        const z = pl.y - Math.cos(h) * side + Math.sin(h) * spot.ahead;
        const seat = this.tallOf(kid.ch, tall * 0.5) * 0.22;
        this.pairDraw.set('player', { drive: pairDrive({ act: 'carry', role: 'a', k: 0, w }) });
        this.pairDraw.set(`kid:${kid.id}`, { x: kid.x + (x - kid.x) * w, z: kid.y + (z - kid.y) * w, up: (spot.up - seat) * w, heading: h + 0.95, action: w > 0.25 ? 'sit' : 'idle', seat, drive: pairDrive({ act: 'carry', role: 'b', k: 0, w }) });
      }
    }
    const a = this.pairAct;
    if (!a) return;
    const ph = actPhase(a.spec, this.t - a.since, a.hold);
    if (ph.done) {
      this.sim.closeEnd();
      this.pairAct = null;
      return;
    }
    // one who steps back and is still cross keeps their pose (and stays turned) as the two part: the sulk goes on
    const stays = !!a.away && this.upset.has(a.id);
    const kept = stays ? actPhase(a.spec, Math.min(this.t - a.since, ACT_IN + a.spec.seconds), a.hold) : ph;
    if (a.away) {
      const sk = this.sulking.get(a.id);
      if (sk) sk.w = kept.w;
    }
    const mix = (from: { x: number; y: number }, to: { x: number; y: number }) => ({ x: from.x + (to.x - from.x) * ph.near, y: from.y + (to.y - from.y) * ph.near });
    if (a.kind === 'kid') {
      // a key given up on it (the sim let go)
      if (this.sim.closeWith() === null) {
        this.pairAct = null;
        return;
      }
      this.sim.closeTo(null, a.from, a.yaw);
      const kid = this.kids.find((k) => k.id === a.id);
      if (!kid || !a.other || !a.kidFrom) {
        this.letGo();
        return;
      }
      const at = mix(a.kidFrom, a.other);
      const up = a.act === 'toss' ? (tall * 0.3 + tossHeight(ph.k, tall)) * ph.w : 0;
      // how far below the grown-up's shoulder the child's head is (the arm goes down to it)
      const kidPitch = Math.atan2(this.tallOf(kid.ch, tall * 0.6) * 0.95 - tall * 0.78, Math.max(0.1, Math.hypot(a.other.x - a.from.x, a.other.y - a.from.y)));
      this.pairDraw.set('player', { heading: a.yaw, action: 'idle', drive: pairDrive({ act: a.spec.pose, role: 'a', k: ph.k, w: ph.w, pitch: kidPitch }) });
      this.pairDraw.set(`kid:${kid.id}`, { x: at.x, z: at.y, up, heading: a.other.heading, action: 'idle', drive: pairDrive({ act: a.spec.pose, role: 'b', k: ph.k, w: ph.w }) });
      return;
    }
    const r = this.sim.residents.get(a.id as PlaceId);
    if (!r || r.hidden || (this.sim.closeWith() === null && this.t - a.since > 0.05)) {
      this.letGo();
      return;
    }
    const at = mix(a.from, a.at);
    this.sim.closeTo(r.place.id, at, a.yaw);
    const other = a.other ?? { x: r.x, y: r.y, heading: a.yaw + Math.PI };
    const otherCh = this.people.get(a.id)?.ch;
    const tallOther = this.tallOf(otherCh, tall);
    const gap = Math.max(0.08, pairGap(a.spec, tall, spread !== 1));
    const pitchP = Math.atan2(tallOther - tall, gap * 1.6);
    // a step back as they decline (away from the player), then the body turned away
    const declining = a.away;
    const back = declining ? declining.back * declineStep(ph.k) * ph.near : 0;
    const away = Math.atan2(r.y - a.from.y, r.x - a.from.x);
    let ox = other.x + Math.cos(away) * back;
    let oz = other.y + Math.sin(away) * back;
    let px = pl.x;
    let pz = pl.y;
    let hp = a.yaw;
    let ho = other.heading + (declining ? declining.side * declining.turn * declineAway(ph.k) * kept.near : 0);
    let up = 0;
    if (a.spec.pose === 'lift') {
      // round about their middle, the one lifted up off the ground
      const th = liftTurn(ph.k) * ph.w;
      const mx = (px + ox) / 2;
      const mz = (pz + oz) / 2;
      const turn = (x: number, z: number) => ({ x: mx + (x - mx) * Math.cos(th) - (z - mz) * Math.sin(th), z: mz + (x - mx) * Math.sin(th) + (z - mz) * Math.cos(th) });
      const p2 = turn(px, pz);
      const o2 = turn(ox, oz);
      px = p2.x;
      pz = p2.z;
      ox = o2.x;
      oz = o2.z;
      hp += th;
      ho += th;
      up = liftHeight(ph.k, tallOther) * ph.w;
    }
    // side by side: which side the other one is on, for each (a body's left on the ground is (sin h, −cos h))
    const lx = Math.sin(a.yaw);
    const lz = -Math.cos(a.yaw);
    const onLeft = (ox - pl.x) * lx + (oz - pl.y) * lz > 0;
    const sideP: 1 | -1 = onLeft ? 1 : -1;
    const sideO: 1 | -1 = onLeft ? -1 : 1;
    const lean = a.spec.pose === 'lean';
    const roleP = lean ? (a.leanBy === 'player' ? 'a' : 'b') : 'a';
    const roleO = lean ? (a.leanBy === 'player' ? 'b' : 'a') : 'b';
    const sideOf = declining ? (declining.side > 0 ? -1 : 1) : sideO;
    const look = declining ? this.sulkLook(a.id, null, a.sulk ?? null, sideOf, tall) : undefined;
    const pose = (role: 'a' | 'b', side: 1 | -1, pitch: number): PairPose => ({ act: a.spec.pose, role, k: ph.k, w: role === 'b' ? kept.w : ph.w, side, pitch, sulk: role === 'b' ? look : undefined });
    const lifted = a.spec.pose === 'lift';
    this.pairDraw.set('player', { x: lifted ? px : undefined, z: lifted ? pz : undefined, heading: hp, action: 'idle', drive: pairDrive(pose(roleP, sideP, pitchP)) });
    this.pairDraw.set(a.id, { x: ox, z: oz, up, heading: ho, action: 'idle', drive: pairDrive(pose(roleO, sideOf, -pitchP)) });
  }

  /** The pet walks along the player's way, PET_BEHIND tiles back, at its own pace. */
  private updatePet(dt: number): void {
    const pl = this.sim.player;
    const last = this.trail[this.trail.length - 1];
    if (!last || Math.hypot(pl.x - last.x, pl.y - last.y) > 0.05) this.trail.push({ x: pl.x, y: pl.y });
    if (this.trail.length > 60) this.trail.splice(0, this.trail.length - 60);
    const kind = this.state.look?.pet;
    if (!kind || this.pet?.kind !== kind) {
      if (this.pet) {
        this.town.scene.remove(this.pet.p.root);
        this.pet.p.dispose();
        this.pet = null;
      }
      if (!kind) return;
    }
    let left = PET_BEHIND;
    let at = { x: pl.x, y: pl.y };
    for (let i = this.trail.length - 1; i > 0 && left > 0; i--) {
      const a = this.trail[i];
      const b = this.trail[i - 1];
      const l = Math.hypot(a.x - b.x, a.y - b.y);
      if (l >= left) {
        at = { x: a.x + ((b.x - a.x) * left) / l, y: a.y + ((b.y - a.y) * left) / l };
        left = 0;
      } else {
        at = b;
        left -= l;
      }
    }
    if (left > 0) at = { x: pl.x - 0.5, y: pl.y + 0.35 };
    if (!this.pet) {
      const p = createPet(kind);
      shade(p.root);
      this.town.scene.add(p.root);
      this.pet = { kind, p, x: at.x, y: at.y, walking: false, heading: octantHeading(pl.oct) };
      p.setHeading(this.pet.heading, true);
    }
    const pet = this.pet;
    const dx = at.x - pet.x;
    const dy = at.y - pet.y;
    const dist = Math.hypot(dx, dy);
    const step = Math.min(dist, (pl.speed * 1.15 + dist * 2) * dt);
    pet.walking = dist > 0.04;
    if (dist > 1e-6) {
      pet.x += (dx / dist) * step;
      pet.y += (dy / dist) * step;
      if (pet.walking) pet.heading = headingOf(dx, dy);
    }
    if (!pet.walking && !pl.moving) pet.heading = pl.yaw ?? octantHeading(pl.oct);
    pet.p.root.position.set(pet.x, this.town.lift(pet.x, pet.y), pet.y);
    pet.p.setHeading(pet.heading, this.still);
    pet.p.update(this.still ? 0 : dt, pet.walking && dt > 0 ? step / dt : 0);
  }

  /** The learner's children walk behind the player, after the pet (the youngest last), in step with them. */
  /**
   * Out in the rain everybody holds an umbrella up (docs/town.md §24): the bodies pose for it (`umbrellaWant`, set in
   * place / updateKids), and the umbrellas of all who hold one are drawn here by one instanced mesh.
   */
  private updateUmbrellas(): void {
    const u = this.umbrellas;
    if (!u) return;
    u.begin();
    const hold = (id: string, ch: Character3D) => {
      if (!ch.root.visible) return;
      const at = (ch as Partial<Character3DPlus>).umbrella?.();
      if (at) u.add(at, id);
    };
    for (const [id, p] of this.people) if (!p.out) hold(id, p.ch);
    for (const k of this.kids) hold(k.key, k.ch);
    u.end();
  }

  /** Raining hard enough to put an umbrella up (aligned with visible rain streaks; not a clearing drizzle). */
  private get wetOut(): boolean {
    // was 0.3: umbrellas stayed up while night streaks were too faint to see (owner 2026-12-12)
    return this.sky.mix.rain > 0.45;
  }

  private updateKids(dt: number): void {
    const want = this.state.kids ?? [];
    const key = (k: (typeof want)[number]) => `${k.id}|${k.skin}|${k.hair}|${k.toddler ? 't' : 'c'}`;
    if (this.kids.length !== want.length || this.kids.some((k, i) => k.key !== key(want[i]))) {
      for (const k of this.kids) {
        this.town.scene.remove(k.ch.root);
        k.ch.dispose();
      }
      const pl = this.sim.player;
      this.kids = want.map((k, i) => {
        const base = passerLook(hashOf(k.id), true);
        const look = { ...base, skin: k.skin, hair: { ...base.hair, color: k.hair }, scale: (base.scale ?? 0.8) * (k.toddler ? 0.78 : 1) };
        const ch = createCharacter(`kid:${k.id}`, look);
        shade(ch.root);
        ch.setNight(this.night);
        this.town.scene.add(ch.root);
        const heading = octantHeading(pl.oct);
        ch.setHeading(heading, true);
        return { key: key(k), id: k.id, ch, x: pl.x - 0.6 * (i + 1), y: pl.y + 0.6 * (i + 1), walking: false, heading, action: 'idle' as CharAction };
      });
    }
    if (this.kids.length === 0) return;
    const pl = this.sim.player;
    this.kids.forEach((kid, i) => {
      // a point of the player's trail further back than the pet
      let left = PET_BEHIND + 0.75 * (i + 1) + (this.pet ? 0.4 : 0);
      let at = { x: pl.x, y: pl.y };
      for (let j = this.trail.length - 1; j > 0 && left > 0; j--) {
        const a = this.trail[j];
        const b = this.trail[j - 1];
        const l = Math.hypot(a.x - b.x, a.y - b.y);
        if (l >= left) {
          at = { x: a.x + ((b.x - a.x) * left) / l, y: a.y + ((b.y - a.y) * left) / l };
          left = 0;
        } else {
          at = b;
          left -= l;
        }
      }
      if (left > 0) at = { x: pl.x + 0.55 * (i + 1), y: pl.y + 0.5 * (i + 1) };
      const dx = at.x - kid.x;
      const dy = at.y - kid.y;
      const dist = Math.hypot(dx, dy);
      // far behind (a dip, a warp): there at once
      if (dist > 6) {
        kid.x = at.x;
        kid.y = at.y;
      }
      const step = Math.min(dist, (pl.speed * 1.1 + dist * 2) * dt);
      kid.walking = dist > 0.05;
      if (dist > 1e-6 && dist <= 6) {
        kid.x += (dx / dist) * step;
        kid.y += (dy / dist) * step;
        if (kid.walking) kid.heading = headingOf(dx, dy);
      }
      if (!kid.walking && !pl.moving) kid.heading = pl.yaw ?? octantHeading(pl.oct);
      // carried, hugged, tossed (updatePair): where they are, which way they face, what they do
      const pd = this.pairDraw.get(`kid:${kid.id}`);
      let up = 0;
      if (pd && pd.x !== undefined && pd.z !== undefined) {
        kid.walking = false;
        kid.x = pd.x;
        kid.y = pd.z;
        up = pd.up ?? 0;
        if (pd.heading !== undefined) kid.heading = pd.heading;
      }
      if (pd?.seat !== undefined) (kid.ch as Partial<Character3DPlus>).setSeatHeight?.(pd.seat);
      const action: CharAction = pd?.action ?? (kid.walking ? (pl.speed > 2.2 ? 'run' : 'walk') : 'idle');
      if (action !== kid.action) {
        kid.action = action;
        kid.ch.setAction(action);
      }
      kid.ch.root.position.set(kid.x, this.town.lift(kid.x, kid.y) + up, kid.y);
      const kan = (kid.ch as Partial<Character3DPlus>).animator;
      if (kan) kan.umbrellaWant = this.wetOut && !pd;
      if (kan) kan.pair = pd?.drive ?? null;
      if (pd) kid.ch.lookAt(null);
      dressWhenNear(kid.ch, kid.x - this.target.x, kid.y - this.target.z);
      kid.ch.setHeading(kid.heading, this.still);
      kid.ch.update(this.still ? 0 : dt, kid.walking && dt > 0 ? step / dt : 0);
    });
  }

  private spawnPetals(dt: number): void {
    if (this.still || !this.state.decorations.includes('blossom')) return;
    for (const s of this.world.decorations.blossom ?? []) {
      if (Math.random() > dt * 0.3) continue;
      const at = this.project(s.x + 0.5 + (Math.random() - 0.5) * 0.6, 1.2, s.y + 0.5 + (Math.random() - 0.5) * 0.6);
      if (at.x > -20 && at.y > -20 && at.x < this.viewW + 20 && at.y < this.viewH + 20) this.particles.petal(at);
    }
  }

  // ───────────────────────── drawing ─────────────────────────

  /** A scene point on the stage, CSS px. */
  project(x: number, y: number, z: number): { x: number; y: number } {
    this.v.set(x, y, z).project(this.room ? this.room.camera : this.camera);
    return { x: ((this.v.x + 1) / 2) * this.viewW, y: ((1 - this.v.y) / 2) * this.viewH };
  }

  private render(): void {
    if (this.room) {
      // a talk in a room: its own scene, lights, exposure and shot (not while its shaders are still being compiled
      // and the stage is dark: warmRoom)
      this.renderer.toneMappingExposure = roomExposure(this.night);
      if (this.roomWarming !== this.room || this.fade.k < 1) this.draw(this.room.scene, this.room.camera);
      this.drawOverlay();
      return;
    }
    if (this.renderer.toneMappingExposure !== this.townExposure) this.renderer.toneMappingExposure = this.townExposure;
    // pops: things being built grow out of the ground
    for (const b of this.town.built) {
      if (!b.pop) continue;
      const k = this.popOf(b.pop, b.index);
      if (b.rise) setRise(b.obj, k);
      else setPop(b.obj, k);
    }
    // the goal ring and the hovered tile
    const goal = this.sim.goal;
    this.goalMesh.visible = !!goal;
    if (goal) {
      const k = this.still ? 0.5 : (this.t * 1.2) % 1;
      this.onGround(this.goalMesh, goal.x + 0.5, goal.y + 0.5, MARK_Y + 0.005);
      this.goalMesh.scale.setScalar(0.7 + k * 0.5);
      (this.goalMesh.material as MeshBasicMaterial).opacity = 0.9 - k * 0.6;
    }
    // the hovered square: only a walkable tile under the mouse, never while the keys walk, a panel or a conversation is
    // open, or the pointer is off the canvas, nor under the player (people and houses have their own highlight); snapped
    // to its tile
    const hv = this.hover;
    const me = this.sim.player;
    this.hoverMesh.visible =
      hv?.kind === 'tile' && hv.walkable && !this.paused && !this.focus && this.pointerLive && !!this.pointer && !this.keysHeld() && this.ready && !(hv.tile.x === Math.floor(me.x) && hv.tile.y === Math.floor(me.y));
    if (hv?.kind === 'tile') this.onGround(this.hoverMesh, hv.tile.x + 0.5, hv.tile.y + 0.5, MARK_Y);
    this.fadeInFront();
    const e = groundHalfExtent(this.dist, this.pitch, this.camera.aspect);
    this.town.mats.shared.time.value = this.t;
    this.town.mats.shared.sway.value = this.still ? 0 : 1 + 0.9 * this.sky.mix.wind;
    // the sun's (by night the moon's) arc over the game's day: shadows turn and lengthen (sunPath.ts)
    const sun = sunAt(this.skyForce ? this.sky.hour : gameHour(Date.now()));
    this.town.setSun(sun.dir, sun.strength, sun.moon);
    this.town.update(this.t, this.target, Math.max(e.across, e.deep) * 1.25, this.still);
    // far-off trees in their lighter shape, far-off grass not at all (nature.ts treeLod)
    this.town.setView(this.camera.position, treeLod(this.viewH, this.camera.fov));
    // (used by the next frame's place)
    this.reach = this.drawnReach(e);
    this.tellAvatars(this.reach);
    this.drawSky(sun);
    this.leaveOut();
    this.draw(this.town.scene, this.camera);
    for (const o of this.leftOut) o.visible = true;
    this.leftOut.length = 0;
    this.drawOverlay();
  }

  /** One picture (the avatars' bones that nothing hangs from asleep meanwhile: ../chars/lean.ts). */
  private draw(scene: Scene, camera: PerspectiveCamera): void {
    whileDrawing(() => this.renderer.render(scene, camera));
  }

  private readonly picture = new InPicture();
  /** The bodies hidden for this one render. */
  private readonly leftOut: Object3D[] = [];

  /**
   * People none of whom is in the picture, nor their shadow, are hidden while it is drawn: three would go through every
   * bone and mesh of theirs to find it out (scene/inPicture.ts). Never the learner.
   */
  private leaveOut(): void {
    this.camera.updateMatrixWorld();
    this.picture.look(this.camera, this.town.shadowsFrom());
    const out = (root: Object3D): boolean => {
      if (!root.visible) return true;
      const at = root.position;
      if (!this.picture.misses(at.x, at.y, at.z)) return false;
      root.visible = false;
      this.leftOut.push(root);
      return true;
    };
    let back = false;
    for (const [id, p] of this.people) {
      const was = p.out;
      p.out = id !== 'player' && out(p.ch.root);
      // seen again (a camera cut shows a whole street of them at once): as they are now, not as they were posed last
      if (was && !p.out && p.ch.root.visible) {
        this.catchUp(p);
        back = true;
      }
    }
    if (back) this.updateUmbrellas();
    for (const x of this.extras) x.bodies?.(out);
  }

  private fadeInFront(): void {
    // whatever stands nearer the camera round the player (and the resident in a conversation) is dithered through
    const r = this.focus ? this.sim.residents.get(this.focus) : null;
    const W = this.renderer.domElement.width;
    const H = this.renderer.domElement.height;
    const kx = W / Math.max(1, this.viewW);
    const ky = H / Math.max(1, this.viewH);
    const floors = this.town.mats.shared.holeFloor.value;
    const tunnels = this.town.mats.shared.tunnel.value;
    // Cutaway OFF in Westbay: tunnel discard made night walls/lights crawl as the player walked
    // (owner 2026-12-11 "tường/đèn màu khác … lấp loé"). Person holes stay for talks only.
    const cut = false;
    this.town.mats.shared.holes.value.forEach((h, i) => {
      // (on a vehicle the player is IN what stands in front of them: no hole is cut in their own car)
      const a: Actor | null | undefined = i === 0 ? (this.riding >= 0 ? null : this.sim.player) : r;
      if (!a) {
        h.set(0, 0, 0, 0);
        floors[i] = 0;
        tunnels[i].set(0, 0, 0, 0);
        return;
      }
      const id = i === 0 ? 'player' : a.id;
      const head = this.headOf(id, a);
      // the ground they stand on (on the hill 1.6 up; a room's floor is 0): nothing at or below it hides them
      const floor = this.room ? 0 : this.town.lift(a.x, a.y);
      floors[i] = floor;
      const top = this.project(head.x, head.y, head.z);
      const feet = this.project(a.x, floor, a.y);
      const mid = { x: a.x, y: floor + (head.y - floor) * 0.55, z: a.y };
      const c = this.project(mid.x, mid.y, mid.z);
      this.v.set(mid.x, mid.y, mid.z).applyMatrix4(this.camera.matrixWorldInverse);
      const tall = Math.max(20, Math.abs(feet.y - top.y));
      // night street: no person-hole dither either — same crawl on nearby walls (owner 2026-12-11)
      const holeOn = this.night < 0.35 || i === 1;
      h.set(c.x * kx, H - c.y * ky, holeOn ? tall * 0.72 * ky : 0, this.v.z);
      tunnels[i].set(mid.x, mid.y, mid.z, cut ? CITY_CUTAWAY_R : 0);
    });
    // in a conversation the strings of lights over the plaza step back, and so does any small thing bought for the
    // town (balloons, a stall, a lamp) that stands between the camera and the two
    const now = this.fadedNext;
    now.clear();
    if (r) {
      const pair = this.pairBox(r);
      for (const b of this.town.built) {
        if (b.strings) now.add(b);
        else if (pair && b.pop && !b.rise && b.body && !this.town.places.has(b.pop as PlaceId) && this.inPair(b, pair)) now.add(b);
      }
    }
    for (const b of this.faded) if (!now.has(b)) this.town.fade(b, false);
    for (const b of now) this.town.fade(b, true);
    this.fadedNext = this.faded;
    this.faded = now;
    // the place under the pointer glows a little
    const hot = this.hover?.kind === 'place' ? this.hover.placeId : null;
    this.town.highlight(hot);
  }

  /** Where the two in a conversation are on the stage (CSS px, a little margin) and the far one's view depth. */
  private pairBox(r: Actor): { x0: number; y0: number; x1: number; y1: number; depth: number } | null {
    const p = this.sim.player;
    let box: { x0: number; y0: number; x1: number; y1: number; depth: number } | null = null;
    for (const [id, a] of [['player', p] as const, [r.id, r] as const]) {
      const head = this.headOf(id, a);
      const top = this.project(head.x, head.y, head.z);
      const feet = this.project(a.x, 0, a.y);
      this.v.set(a.x, head.y * 0.5, a.y).applyMatrix4(this.camera.matrixWorldInverse);
      const depth = -this.v.z;
      const half = Math.max(16, Math.abs(feet.y - top.y) * 0.35);
      const b = { x0: Math.min(top.x, feet.x) - half, y0: top.y - 8, x1: Math.max(top.x, feet.x) + half, y1: feet.y + 6, depth };
      box = box ? { x0: Math.min(box.x0, b.x0), y0: Math.min(box.y0, b.y0), x1: Math.max(box.x1, b.x1), y1: Math.max(box.y1, b.y1), depth: Math.max(box.depth, b.depth) } : b;
    }
    return box;
  }

  /** A bought thing stands in front of the pair in a conversation (its middle inside their box, nearer the camera). */
  private inPair(b: Built, pair: { x0: number; y0: number; x1: number; y1: number; depth: number }): boolean {
    const o = b.obj.position;
    const mid = this.project(o.x, b.height * 0.5, o.z);
    if (mid.x < pair.x0 || mid.x > pair.x1 || mid.y < pair.y0 || mid.y > pair.y1) return false;
    this.v.set(o.x, b.height * 0.5, o.z).applyMatrix4(this.camera.matrixWorldInverse);
    return -this.v.z < pair.depth;
  }

  /**
   * The sky round the town (skyDome.ts): its colours, sun, moon and stars from the hour and the weather, set 15 times
   * a second (and at once when the night amount moves); the stars' twinkle and the wisps' drift every frame.
   */
  private drawSky(sun: SunNow): void {
    const n = this.night;
    const t = this.still ? 0 : this.t;
    if (this.skyFor !== n || this.t - this.skyAt >= SKY_EVERY || this.t < this.skyAt) {
      const look = domeLook({ pals: this.skyPals, night: n, glow: this.sky.glow, cloud: this.sky.mix.cloud, rain: this.sky.mix.rain, light: sun });
      this.town.setSky(look, t);
      this.skyFor = n;
      this.skyAt = this.t;
    } else this.town.dome.tick(t);
  }

  private headAt(id: string, a: Actor): { x: number; y: number } {
    const h = this.headOf(id, a);
    const s = this.project(h.x, h.y, h.z);
    return { x: s.x, y: s.y - 6 };
  }

  private drawOverlay(): void {
    const ctx = this.octx;
    const w = this.viewW;
    const h = this.viewH;
    const pal = this.pal;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.overlay.width, this.overlay.height);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.room) {
      this.drawRoomOverlay(ctx);
      return;
    }
    const talking = this.focus ? (this.sim.residents.get(this.focus) ?? null) : null;
    if (talking && this.dim > 0.01) {
      // the town steps back round the two who talk: a soft dusk with a clear pool of light on them
      const a = this.project(this.sim.player.x, 0.45, this.sim.player.y);
      const b = this.project(talking.x, 0.45, talking.y);
      const cx = (a.x + b.x) / 2;
      const cy = (a.y + b.y) / 2;
      const r = Math.max(120, Math.hypot(a.x - b.x, a.y - b.y) * 0.8 + 90);
      const g = ctx.createRadialGradient(cx, cy, r * 0.55, cx, cy, r * 1.9);
      const veil = pal.night ? `rgba(8,10,30,${0.3 * this.dim})` : `rgba(26,30,66,${0.32 * this.dim})`;
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, veil);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    // darker corners at night, faded in and out with the night (never a snap halfway)
    if (this.night > 0) {
      ctx.globalAlpha = this.night;
      drawVignette(ctx, w, h, NIGHT_PAL);
      ctx.globalAlpha = 1;
    }
    const tagOpts = { t: this.t, still: this.still, font: this.font };
    // (a bubble only over somebody drawn and in view: speakerPoint)
    if (talking && (this.speaking === talking.place.id || this.speaking === 'player') && this.speakerPoint(this.speaking === 'player' ? 'player' : talking.id)) {
      const who = this.speaking === 'player' ? this.sim.player : talking;
      const at = this.headAt(this.speaking === 'player' ? 'player' : talking.id, who);
      drawTalkBubble(ctx, pal, at.x, talkBubbleTail(at.y), this.t, this.still);
    }
    // a scene overheard (docs/town.md §19): the bubble over whichever of the two is speaking; it sits on top of the
    // speaker's name tag and is laid out with it, so no other tag covers it (owner, 2026-12-07: "bong bóng chat và tên
    // nhân vật bị overlap"); over the head as before when there is no tag under it
    const aside = this.speaking && this.sim.inAside(this.speaking) ? this.sim.residents.get(this.speaking as PlaceId) : undefined;
    const asideShown = !!aside && !aside.hidden && !!this.speakerPoint(aside.id);
    let asideDrawn = false;
    if (!this.focus) {
      // the way to the quest followed: found here, drawn only on the minimap and the full map (owner, 2026-11-26: "bỏ
      // cái hướng dẫn đường đi này ở map chính đi, chỉ hiển thị ở minimap": no dots or arrows over the town itself)
      this.updateGuide();
      const tags: (TagItem & { draw: (b: TagBox) => void })[] = [];
      const add = (key: string, rank: number, depth: number, x: number, y: number, text: string, o: Omit<Parameters<typeof drawTag>[5], 't' | 'still' | 'font'>, alt?: number, bubble = false) => {
        if (x < -30 || x > w + 30 || y < -10 || y > h + 60) return;
        let size = this.tagSizes.get(text);
        if (!size) {
          size = tagSize(ctx, text, this.font);
          if (this.tagSizes.size > 200) this.tagSizes.clear();
          this.tagSizes.set(text, size);
        }
        // the speaker's tag carries the talk bubble over it: room for it above, and at least its width
        const box: TagBox = bubble ? { x, y, w: Math.max(size.w, TALK_BUBBLE_W), h: size.h, above: TALK_BUBBLE_ABOVE + 2, alt } : { x, y, ...size, above: o.marker ? 28 : 0, alt };
        tags.push({
          key,
          rank,
          depth,
          box,
          draw: (b) => {
            drawTag(ctx, pal, b.x, b.y, text, { ...tagOpts, ...o, marker: b.below ? undefined : o.marker });
            if (bubble && !b.below) {
              drawTalkBubble(ctx, pal, b.x, b.y - b.h - 2, this.t, this.still);
              asideDrawn = true;
            }
          },
        });
      };
      const cam = this.camera.position;
      const p = this.sim.player;
      const hover = this.hover;
      const feetAt = (a: Actor) => this.project(a.x, 0, a.y).y + 26;
      // whoever speaks first, then the suggested resident, then the hovered or near one, then the others close by;
      // within each, the nearer the camera first (layoutTags)
      for (const r of this.sim.residents.values()) {
        if (r.hidden || !this.inTown(r.place.id)) continue;
        const id = r.place.id;
        const hot = (hover?.kind === 'resident' && hover.placeId === id) || (this.near?.kind === 'resident' && this.near.placeId === id);
        // (the two overheard from a bench are named, lodgers or not: the panel shows their faces by name)
        const heard = this.sim.inAside(id);
        const speaks = asideShown && aside === r;
        const rank = speaks ? -1 : id === this.hint ? 0 : hot || heard ? 1 : !r.lodger && gridDistance(p.x, p.y, r.x, r.y) < NAME_NEAR ? 2 : 9;
        if (rank > 2) continue;
        // (nobody's name over empty ground while their avatar is on its way: QA 2026-11-28, BUG-14)
        if (!this.drawnNow(id)) continue;
        // (headAt, the head found once)
        const hd = this.headOf(r.id, r);
        const s = this.project(hd.x, hd.y, hd.z);
        const at = { x: s.x, y: s.y - 6 };
        const atInn = r.lodger && !heard && !this.sim.waitsAwayFromInn(id);
        add(`r:${id}`, rank, Math.hypot(hd.x - cam.x, hd.y - cam.y, hd.z - cam.z), at.x, at.y, atInn ? tl`${r.place.resident} · ở nhà trọ` : r.place.resident, { marker: heard ? undefined : tagSign(this.state.marker[r.place.id], this.state.moods?.[r.place.id]), hover: hot }, feetAt(r), speaks);
      }
      const actHot = hover?.kind === 'activity' ? hover.id : this.near?.kind === 'activity' ? this.near.id : null;
      if (actHot) {
        const a = this.town.activities.get(actHot);
        // an activity's own name, or a thing's ("Ghế: ngồi nghe", "Radio Bay FM": scenes/things.ts)
        const name = ACTIVITIES.find((x) => x.id === actHot)?.name ?? thingName(actHot);
        if (a && name) {
          const at = this.project(a.at.x, a.top + 0.15, a.at.z);
          add(`a:${actHot}`, 3, 0, at.x, at.y, tr(name), { hover: true });
        }
      }
      // no name over the learner's own character (owner, 2026-12-05: "bỏ luôn tên nhân vật của người chơi đi")
      const hoverPlace = hover?.kind === 'place' ? hover.placeId : null;
      for (const q of this.world.places) {
        const v = this.town.places.get(q.id);
        if (!v) continue;
        const built = v.built && this.inTown(q.id);
        const label = built || !this.sim.isSite(q.id) ? undefined : this.lotLabels[q.id];
        const hot = hoverPlace === q.id;
        if (!hot && !label) continue;
        const at = this.project(v.centre.x, (built ? v.height : v.height) + 0.25, v.centre.z);
        add(`p:${q.id}`, 4, 0, at.x, at.y, hot ? (label ? `${tr(q.name)} · ${label}` : tr(q.name)) : (label ?? tr(q.name)), { hover: hot, self: !hot });
      }
      const area = { x0: this.safe.left + 6, y0: this.safe.top + 4, x1: w - Math.max(this.safe.right, this.inset.right) - 6, y1: h - Math.max(this.safe.bottom, this.inset.bottom) - 4 };
      const dt = Math.min(0.1, Math.max(0, this.t - this.tagsAt));
      this.tagsAt = this.t;
      // the least important drawn first, the speaker's last (on top)
      for (const t of layoutTags(tags, area, this.tagMotion, dt, this.still) as typeof tags) {
        if (t.box.hidden) continue;
        ctx.globalAlpha = t.alpha ?? 1;
        t.draw(t.box);
      }
      ctx.globalAlpha = 1;
      for (const [id, until] of this.says) {
        const a = this.sim.actor(id);
        if (!a || this.t >= until) {
          if (this.t >= until) this.says.delete(id);
          continue;
        }
        if (!this.drawnNow(id)) continue;
        const at = this.headAt(id, a);
        if (at.x < -20 || at.x > w + 20 || at.y < this.safe.top || at.y > h) continue;
        drawChatDots(ctx, pal, at.x + 10, at.y + 4, SAY_SECONDS - (until - this.t), SAY_SECONDS, this.still);
      }
    }
    if (aside && asideShown && !asideDrawn) {
      const at = this.headAt(aside.id, aside);
      drawTalkBubble(ctx, pal, at.x, talkBubbleTail(at.y), this.t, this.still);
    }
    this.drawShows(ctx);
  }

  /** Emotes, rising texts, particles and the dip to dark: over the town and over a room alike. */
  private drawShows(ctx: CanvasRenderingContext2D): void {
    const w = this.viewW;
    const h = this.viewH;
    const now = this.t;
    this.emotes = this.emotes.filter((e) => now - e.born < EMOTE_SECONDS && this.present(e.target));
    const keepIn = (at: { x: number; y: number }, room: number) => ({ x: Math.min(w - 30, Math.max(30, at.x)), y: Math.max(this.safe.top + room, at.y) });
    for (const e of this.emotes) {
      const at = this.screenPointOf(e.target);
      if (at) drawEmote(ctx, e.kind, keepIn(at, 62), now - e.born, this.still);
    }
    this.floats = this.floats.filter((f) => now - f.born < FLOAT_SECONDS && this.present(f.target));
    this.floats.forEach((f, i) => {
      const at = this.screenPointOf(f.target);
      if (at) drawFloat(ctx, f.text, keepIn({ x: at.x, y: at.y - i * 4 }, 90), now - f.born, this.still, this.font);
    });
    drawParticles(ctx, this.particles.list);
    if (this.fade.k > 0) {
      const k = this.fade.k;
      ctx.fillStyle = `rgba(${FADE_RGB},${k * k * (3 - 2 * k)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  /** Over a room: the bubble over whoever speaks (when they are there), then the shows. */
  private drawRoomOverlay(ctx: CanvasRenderingContext2D): void {
    const room = this.room!;
    const who = this.speaking;
    if (who && room.head(who, this.v)) {
      const at = this.project(this.v.x, this.v.y, this.v.z);
      drawTalkBubble(ctx, this.pal, at.x, talkBubbleTail(at.y), this.t, this.still);
    }
    this.drawShows(ctx);
  }

  // ───────────────────────── the map (features/town/map) ─────────────────────────

  /**
   * The map's "Đến ngay": the player is put at a point of the grid facing `heading` (radians on the grid) behind a
   * short dip to dark (a cut under reduced motion), the camera on them at once; residents stay where they are; `then`
   * runs once the player is there. False while a talk is staged, a room or a dip is on the stage, or before the first frame.
   */
  /**
   * The fishing panel's phase (null = it closed): the player walks out to the end of the pier and fishes there, the
   * float, the bite, the catch or the escape shown on the water (fishShow.ts). Only when the player stands at the
   * pier (a panel opened from far away, by a link, shows nothing in the world).
   */
  fishing(phase: FishPhase | null, tier: string | null): void {
    if (phase !== null) this.dismount();
    if (phase === null) {
      this.fish?.leave();
      return;
    }
    if (!this.fish) {
      const p = this.sim.player;
      const way = pierWalk(this.world, p);
      // quay stand or already out on the planks (harbour tip can be ~4 tiles from the stand)
      const nearWay = way ? Math.min(Math.hypot(p.x - way.from.x, p.y - way.from.y), Math.hypot(p.x - way.to.x, p.y - way.to.y)) : Infinity;
      if (!way || this.room || nearWay > 5) return;
      const start = standForFish(this.world, way, p);
      this.fish = new FishShow(start.way, this.town.mats.std, start.k);
      this.town.scene.add(this.fish.group);
      this.quiet();
    }
    const was = this.fish.out() && this.fish.current !== 'caught';
    this.fish.set(phase, tier);
    if (phase === 'caught' && was) this.later.push({ at: this.t + 0.75, run: () => this.playOnce('player', 'cheer') });
  }

  /**
   * "Đến ngay" during a click walk (the page's button while onFarWalk says so): a short dip to dark and the walk is
   * over, the player where it ends and what it was for done (an activity's panel, a lot's sheet). A talk walked to:
   * the one talked to is at their spot too, or the room comes at that same dark. False with no walk under way, or
   * while a dip or a room is on the stage.
   */
  hurry(): boolean {
    if (!this.ready || this.paused || this.busy() || this.sim.walkLeft() === null) return false;
    this.setHover(null);
    this.dip(() => {
      const s = this.staged;
      if (!this.sim.finishWalk()) return;
      if (s && this.staged === s && s.phase === 'go') {
        if (s.doorway) {
          // already at the dark: into the room now (not a second dip)
          this.enterRoom(s);
          return;
        }
        if (s.spots) this.sim.jumpResident(s.placeId, s.spots.resident);
      }
      this.snapToPlayer();
    });
    return true;
  }

  /** Tells the page when a click walk long enough to hurry starts and ends (shown from HURRY_FROM tiles left, until HURRY_UNTIL). */
  private updateFarWalk(): void {
    const left = this.sim.walkLeft();
    const far = left !== null && !this.busy() && left > (this.farWalk ? HURRY_UNTIL : HURRY_FROM);
    if (far === this.farWalk) return;
    this.farWalk = far;
    this.cb.onFarWalk?.(far);
  }

  warpPlayer(at: { x: number; y: number }, heading: number, then?: () => void): boolean {
    if (!this.ready || this.staged || this.busy()) return false;
    this.setHover(null);
    this.dip(() => {
      this.sim.placePlayer(at, heading);
      this.snapToPlayer();
      then?.();
    });
    return true;
  }

  /** The camera's yaw now (cameraRig: it stands at this heading from what it looks at), and whether the town is off the stage (a room, a dip). */
  mapView(): { yaw: number; away: boolean } {
    return { yaw: this.yaw, away: !!this.room || this.busy() };
  }
}

/** Every mesh of a character casts and takes shadows. */
function shade(o: Object3D): void {
  o.traverse((c) => {
    if (c instanceof Mesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
}

/** A pet driven like a person (the cat): only what a pet does. */
function petAsCharacter(p: Pet3D): Character3D {
  return {
    id: p.id,
    root: p.root as Character3D['root'],
    setHeading: (r, i) => p.setHeading(r, i),
    setAction: () => {},
    actionDuration: () => 0,
    update: (dt, s) => p.update(dt, s),
    headTop: (t) => p.root.localToWorld(t.set(0, 0.4, 0)),
    setHat: () => {},
    setOutfit: () => {},
    lookAt: () => {},
    setNight: () => {},
    dispose: () => p.dispose(),
  };
}

/** Grow a thing out of the ground: hidden before, an overshooting grow, then itself. */
function setPop(o: Object3D, k: number): void {
  if (k < 0) {
    o.visible = false;
    return;
  }
  o.visible = true;
  if (k >= 1) {
    if (o.scale.x !== 1) o.scale.set(1, 1, 1);
    return;
  }
  const s = Math.max(0.001, easeOutBack(k));
  o.scale.set(0.6 + 0.4 * s, s, 0.6 + 0.4 * s);
}

/** A step of the town's growth rising (engine grow): up out of the ground, its foot where it stands. */
function setRise(o: Object3D, k: number): void {
  if (k < 0) {
    o.visible = false;
    return;
  }
  o.visible = true;
  if (k >= 1) {
    if (o.scale.y !== 1) o.scale.set(1, 1, 1);
    return;
  }
  o.scale.set(1, Math.max(0.001, easeOutBack(k)), 1);
}

const KEY_DIRS: Readonly<Record<string, 'up' | 'down' | 'left' | 'right'>> = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};
