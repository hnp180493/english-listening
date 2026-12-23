// The contract between the town page (TownPage.tsx) and its stage: what the page tells the stage, what the stage
// tells back, and what the page may ask of it. The stage is the real-time 3D town (three/TownStage3D.tsx); when this
// browser cannot draw it, the same component with `flat` (no canvases) keeps the page working without a world.

import type { ReactNode, Ref } from 'react';
import type { ActivitySpotId, PlaceId, Tile, TownWorld, VehicleKind } from '../../../data/townWorld';
import type { EmoteKind } from './draw/overlay';
import type { Marker, StageState } from './sim';
import type { TalkSetting } from './staging';
import type { StageExtra, StageExtraCtx } from '../three/scene/stageExtra';
import type { InteriorId, RoomAnchor } from '../three/interiors/contracts';
import type { HomeFurnish } from '../../../data/townHomeSite';
import type { AffectionAct, DeclineWhy } from '../../../core/town/affection';


/** What can be ridden here and now: the vehicle beside the player, the one ridden, and whether that one is the learner's own (its garage id). */
export interface RideState {
  near: VehicleKind | null;
  riding: VehicleKind | null;
  own: string | null;
  /** The vehicle beside the player is one parked about (not the learner's own): its keeper (core/town/rideTerms.ts). */
  parked?: ParkedRide | null;
  /** The durability (0..100) of the car ridden (core/town/carWear.ts); null: on foot, or not a car. */
  wear?: number | null;
}

/** A vehicle parked about: who keeps it (null: nobody), and whether they are out within sight of it now. */
export interface ParkedRide {
  keeper: string | null;
  sees: boolean;
}
export type { EmoteKind } from './draw/overlay';
export type { Marker, StageState } from './sim';
export type { TownTheme } from './palette';

export type BurstKind = 'confetti' | 'coins' | 'sparkle';
/** Who or where: the player, a place's resident, or a point of the stage in CSS pixels. */
export type StageTarget = 'player' | PlaceId | { x: number; y: number };

/** What the player stands next to: a resident to talk to, the gate of an empty lot, or an activity's spot. */
export type Near = { kind: 'resident'; placeId: PlaceId } | { kind: 'lot'; placeId: PlaceId } | { kind: 'activity'; id: ActivitySpotId } | null;

/** A short animation a person plays once: a nod (yes), a head shake (no), a wave. */
export type ActKind = 'yes' | 'no' | 'wave' | 'punch' | 'hit';

/** Where somebody stands now, for the map (features/town/map): a point of the tile grid. */
export interface MapResident {
  id: PlaceId;
  x: number;
  y: number;
  /** What floats over their head (the stage's state). */
  marker: Marker | null;
  /** Indoors (out of sight): shown faintly where they went in. */
  inside: boolean;
}

/** What the map reads from the stage every frame while it is on the screen. */
export interface MapSnapshot {
  /** The player: a point of the tile grid and the way the body faces (radians on the grid, atan2(dy, dx)). */
  player: { x: number; y: number; heading: number };
  /** The residents in town (all of them from the first day; lodgers at the boarding house). */
  residents: readonly MapResident[];
  /** Where the player is walking to (the ring on the ground), if anywhere. */
  goal: Tile | null;
  /** The camera's yaw (cameraRig: it stands at this heading from what it looks at): the minimap turns with it. */
  cameraYaw: number;
  /** A room is on the stage instead of the town (a talk indoors), or a dip to dark is under way. */
  away: boolean;
  /** The way to the quest followed (StageProps.guide), from the player to it (tile-grid points); null = none. */
  guide: readonly { x: number; y: number }[] | null;
}

/** Somewhere the map sends the player: a place's door, a resident, an activity's spot, a tile of the ground. */
export type TravelTarget = { kind: 'place'; id: PlaceId } | { kind: 'resident'; id: PlaceId } | { kind: 'activity'; id: ActivitySpotId } | { kind: 'tile'; x: number; y: number };

/** 'walk': the normal click walk there; 'warp': a short dip to dark and the player is there, the camera with them. */
export type TravelMode = 'walk' | 'warp';

export interface EngineCallbacks {
  /** `inPerson`: the resident themself was clicked (or E beside them), not their house. */
  onTalk?: (placeId: PlaceId, inPerson: boolean) => void;
  onLot?: (placeId: PlaceId) => void;
  onNear?: (near: Near) => void;
  /** Enter / E / Space, before who or what is near and the vehicle ridden: true = the page did what its button says. */
  onActFirst?: () => boolean;
  /** Enter / E / Space with nobody beside the player. */
  onIdleAct?: () => void;
  /** The player got to an activity's spot after clicking it (or pressed E there). */
  onActivity?: (id: ActivitySpotId) => void;
  /** A talk being walked to (talkAt) was given up: the learner clicked elsewhere or took the keys. */
  onTalkCancel?: () => void;
  /** A long click walk is under way (true) or over (false): the page offers "Đến ngay" (hurry) meanwhile. */
  onFarWalk?: (walking: boolean) => void;
}

/** Parts of the stage covered by the game's own buttons (CSS px from each edge): tags and the camera keep clear. */
export interface SafeInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface TownStageHandle {
  /**
   * Where the player stands in the street now and the camera's turn and zoom, to remember on this browser
   * (features/town/townSpot.ts); null with no world, or in a room, a staged talk, a seat, a dip to dark, on the water.
   */
  streetSpot?(): { x: number; y: number; heading: number; yaw: number; zoom: number } | null;
  /**
   * Stage a talk with a place's resident where it happens (docs/town.md §7 "Staging"): both walk there (to the room's
   * door, then a dip to dark into the room; or to the place's front), and `ready` runs once they are in place (the panel
   * opens then); 'here': where the resident stands, met in the street. `visitor`: a neighbour in the room too; `instant`: there at once (a link). False = no world (open the
   * panel at once).
   */
  talkAt: (placeId: PlaceId, setting: TalkSetting, opts: { visitor?: PlaceId | null; instant?: boolean; alone?: boolean }, ready: () => void) => boolean;
  /** The talk is over: out of the room through the dark, or the camera back on the player. */
  endTalk: () => void;
  /**
   * The learner's own room (the hideout in Westbay, docs/town.md §29): through the dark from in front of its door into
   * `room`, alone with their pet; `ready` once inside; endTalk brings them out. False = no world (or busy). `cast`: the
   * people of a job's room (warehouse fifteen, docs/town.md §32): the host, a visitor, more at the room's extras.
   */
  enterOwnRoom: (room: InteriorId, door: Tile, out: number, ready: () => void, cast?: { host?: string; visitor?: string; more?: readonly string[]; home?: HomeFurnish }) => boolean;
  /**
   * In the room now (the learner's own house: data/townHomeSite.ts, interiors/recipes/homeLayout.ts HOME_USE), put
   * `who` ('player', or anybody in the room) at a room anchor: by the bed, the wardrobe, the radio, a seat. False = not
   * in a room, or nobody of that id in it.
   */
  standInRoom?: (who: string, at: RoomAnchor) => boolean;
  /** In the learner's own house: the room built again as arranged now, no dip (the learner at `at`). False = not in it. */
  refreshHome?: (home: HomeFurnish, at?: RoomAnchor) => boolean;
  /** In the learner's own house: the thing under a point of the stage, from where each one stands. */
  pickInHome?: (x: number, y: number, spots: readonly { id: string; x: number; z: number; h: number }[]) => string | null;
  /** While the learner arranges the house: a click on the stage goes here first (true = taken, the town does nothing). */
  onHomeClick?: (fn: ((x: number, y: number) => boolean) | null) => void;
  /** A guest who stays about their spot (the Westbay spouse's Saturday) away or here again: engine/sim.ts setAway. */
  setAway?: (id: string, away: boolean) => void;
  /**
   * An act of two (docs/town.md §15 "Thân mật", features/town/affection): with the partner beside the player or a child
   * walking with them. Hands held and a child carried last until letGo (or a talk, a ride, a room); the rest play
   * through. `declined`: the partner steps back instead. `hold`: stopped at its key moment (pictures). False = not now.
   */
  affection?: (o: { kind: 'partner' | 'kid'; id: string; act: AffectionAct; declined?: boolean; why?: DeclineWhy | null; leanBy?: 'player' | 'other'; hold?: boolean }) => boolean;
  /** Who is still cross with the learner now (id → why): near the learner they keep a light sulk until they make up. */
  setUpset?: (m: Readonly<Record<string, DeclineWhy>>) => void;
  /** How far a resident stands from the player (tiles), or null when they are not out in the town. */
  distanceTo?: (id: string) => number | null;
  /** Let go of the partner's hand, put the child down, stop an act. */
  letGo?: () => void;
  /** Hand in hand with whom, carrying which child, an act playing. */
  affectionNow?: () => { hands: string | null; carrying: string | null; busy: boolean };
  /** A courtship scene here (docs/town.md §15): the resident beside the player, the camera on the two. False = no world. */
  meet: (placeId: PlaceId, ready: () => void) => boolean;
  /**
   * Date or home clothes (docs/town.md "Đồ hẹn hò và đồ ở nhà") for the people of the scene staged now, by place id, until
   * the scene ends (endTalk / endListen); a person with no outfit for it keeps what they wear. Call it AFTER the staging
   * call (talkAt, meet, enterOwnRoom). Null: everyday clothes. No-op without 3D.
   */
  dressFor?: (who: Readonly<Record<string, 'date' | 'home'>> | null) => void;
  /** The town gathers round the player (a wedding), all but these. */
  crowd: (except: readonly PlaceId[]) => void;
  /**
   * A "cảnh nghe" at a thing with a seat (docs/town.md §19): the player sits down on it and `who` come and talk to
   * each other a few steps in front. False = no world, or no free seat (the scene plays all the same).
   */
  listenFrom: (spot: ActivitySpotId, who: readonly PlaceId[]) => boolean;
  /**
   * More people in a staged talk (the city's scenes): `who` come and stand by `host`, until endListen. `rivals`: the host
   * and the first of them have it out with each other (the ones dated at once), turned to one another.
   */
  joinTalk: (host: PlaceId, who: readonly PlaceId[], rivals?: boolean) => void;
  /** One of those who joined (joinTalk) leaves before the scene is over: they walk home and in at their door. */
  leaveTalk: (id: PlaceId) => void;
  /** A break-up scene's direction (docs/town.md §42): framed close and face to face; `close` eases in on the partner's face, `away` turns them aside. Null: over. No-op without 3D. */
  sceneBeat: (b: { close: boolean; away: boolean } | null) => void;
  /** The scene is over: the player gets up, the ones who talked go back to their day. */
  endListen: () => void;
  /**
   * Something driven each frame in the 3D world (Westbay's traffic: features/town/streets, three/scene/stageExtra.ts),
   * until the returned function is called. Null: no 3D world now.
   */
  addExtra: (make: (ctx: StageExtraCtx) => StageExtra) => (() => void) | null;
  /** People of a Westbay job (features/town/jobs) stand in a loose group in front of a place's door until endListen. */
  gather: (at: PlaceId | { x: number; y: number }, who: readonly PlaceId[]) => void;
  /** A passenger of a Westbay job (features/town/jobs): out of sight in the vehicle while `on`, then set down beside the player. */
  passenger: (id: PlaceId, on: boolean) => void;
  /** The player's walk or drive ends here and now, its `then` never run (a Westbay job given up while it drives them). */
  stopWalk: () => void;
  /** A little picture popping up over somebody's head. */
  emote: (target: 'player' | PlaceId, kind: EmoteKind) => void;
  /** Somebody plays a short animation once: a nod ('yes'), a head shake ('no'), a wave. Nothing under reduced motion. */
  act: (target: 'player' | PlaceId, anim: ActKind) => void;
  /** Particles at somebody or at a point of the stage (CSS pixels); coins fly on to `to`. */
  burst: (kind: BurstKind, at: StageTarget, to?: { x: number; y: number }) => void;
  /** Walk to a place's resident (or to the gate of its empty lot), then call back. False = no way there. */
  walkTo: (placeId: PlaceId, then?: () => void) => boolean;
  /** Walk to an activity's spot (the pier, the farm field…), then call back. False = no way there. */
  walkToActivity: (id: ActivitySpotId, then?: () => void) => boolean;
  /** Where somebody's head is on the stage, in CSS pixels (to hang a bubble on); null when they are not in town. */
  pointOf: (target: 'player' | PlaceId) => { x: number; y: number } | null;
  /**
   * Where a speaker's head is on the stage for a speech bubble: null when they are not drawn (gone inside, avatar on
   * its way, culled) or their head is not inside the stage (engine/speechBubble.ts). No floating bubble then.
   */
  speakerPointOf?: (target: 'player' | PlaceId) => { x: number; y: number } | null;
  /** A short text with a coin rising over somebody's head ("+3"). */
  float: (target: 'player' | PlaceId, text: string) => void;
  /**
   * A place was just built or a decoration bought: the camera goes there and the thing pops out of the ground.
   * Returns the seconds until it appears (0 under reduced motion).
   */
  celebrate: (id: string) => number;
  /**
   * Steps of the town's growth were reached (core/town/grow.ts): the camera goes over what they bring and it rises out
   * of the ground. Call it before the state that draws them. Returns the seconds until it appears (0 under reduced motion).
   */
  grow?: (steps: readonly number[]) => number;
  /** Put the keyboard on the stage (after a panel closed). */
  focus: () => void;
  /** The stage's own box (to put it full screen); null before it is on the page. */
  box: () => HTMLDivElement | null;
  /** Where the stage is in the window (to place things relative to it); null before it is on the page. */
  rect: () => DOMRect | null;
  /** The map's live read (features/town/map): where everybody is, which way the camera looks. Null = no world (flat, not built yet). */
  mapSnapshot: () => MapSnapshot | null;
  /**
   * The map sends the player somewhere: walk there (the click walk; whoever is walked up to waits) or warp (a short
   * dip to dark, the player at the door / beside the resident / at the spot, the camera on them; residents stay
   * where they are). `then` runs on arrival. False = no world, or no way there.
   */
  travelTo: (target: TravelTarget, mode: TravelMode, then?: () => void) => boolean;
  /** How far the quest being followed (`guide`) is from the player, along the way there (tiles); null = none or no way. */
  guideDistance: () => number | null;
  /** The vehicle beside the player and the one ridden (three/scene/vehicles3d.ts); both null without a world. */
  rideState: () => RideState;
  /** On the vehicle beside the player, or off the one ridden (E does the same). False = neither. */
  toggleRide: (force?: boolean) => boolean;
  /** Asked before getting on a vehicle parked about (borrow or rent; false = not now); null: nobody gets on one (unless forced). */
  setRideGate?: (gate: ((p: ParkedRide) => boolean) | null) => void;
  /** No vehicle at all while set (hurt after a tumble); the text is said over the learner when they try. Null lifts it. */
  setRideLock?: (why: string | null) => void;
  /** The learner's own vehicle (data/townGarage.ts) brought to them and ridden. False = not now. */
  summonRide: (id: string, kind: VehicleKind, v: number, speed: number) => boolean;
  /**
   * "Đến ngay" during a click walk (onFarWalk): a short dip to dark and the player is where the walk ends (a talk
   * walked to: both are in place, or in the room), and what the walk was for happens. False = no walk under way.
   */
  hurry: () => boolean;
  /**
   * The fishing panel's phase (activities/fish PondPhase; null = the panel closed) and the tier of the fish on the
   * line: the player fishes at the end of the pier in the world, the float, bite, catch or escape on the water.
   */
  fishing: (phase: FishStagePhase | null, tier: string | null) => void;
}

/** The fishing panel's phases as the stage shows them. */
export type FishStagePhase = 'idle' | 'waiting' | 'bite' | 'listening' | 'caught' | 'escaped';

export interface TownStageProps {
  /** The map the stage shows: the town (the default), or the city (data/cityWorld.ts). Fixed while the stage is mounted. */
  world?: TownWorld;
  state: StageState;
  /**
   * A resident (or their house) was clicked, or Enter / E pressed beside them: the page stages the talk (talkAt).
   * `inPerson`: the resident themself, not their house (met in the street, the talk may happen right there).
   */
  onTalk?: (placeId: PlaceId, inPerson: boolean) => void;
  /** The player reached the gate of an empty lot after clicking it, or pressed Enter there. */
  onLot?: (placeId: PlaceId) => void;
  /** Who the player now stands next to (null = nobody): lets the shell offer "Nói chuyện" / "Xây". */
  onNear?: (near: Near) => void;
  /** Enter / E / Space was pressed: asked before anything of the stage's own (true = done: a ringing phone answered). */
  onActFirst?: () => boolean;
  /** Enter / E / Space was pressed with nobody beside the player. */
  onIdleAct?: () => void;
  /** The player reached an activity's spot after clicking it, or pressed E there. */
  onActivity?: (id: ActivitySpotId) => void;
  /** A talk being walked to was given up (a click elsewhere, the keys). */
  onTalkCancel?: () => void;
  /** A long click walk is under way (true) or over (false). */
  onFarWalk?: (walking: boolean) => void;
  /** The town is on the screen (its first frame is drawn): the page may open a linked conversation over it. */
  onReady?: () => void;
  /** The 3D town could not be made after all (no graphics context, a lost one that did not come back). */
  onFail?: () => void;
  /** Whose line is sounding now (a resident, or 'player' for the learner's own lines of an episode): a bubble with moving bars over their head. */
  speaking?: string | null;
  /**
   * An episode's neighbour who drops in (episodeVisitor) is in the room now: false until their first line of the pass
   * being played, then they walk in (docs/town.md §7 "Staging"). Default true.
   */
  visitorIn?: boolean;
  /** CSS pixels of the stage covered by a panel, from its right and bottom edges: the camera centres in the rest. */
  inset?: { right?: number; bottom?: number };
  /** Input off (a conversation or a dialog is open). The town keeps moving. */
  paused?: boolean;
  /** CSS pixels along each edge under the game's own buttons: name tags keep out, the camera centres in the rest. */
  safe?: SafeInsets;
  /** The resident the page suggests next: always named (the camera never frames them: it follows the player). */
  hint?: PlaceId | null;
  /**
   * The quest being followed (features/town/quests): the stage finds the way to it, which the minimap and the full map
   * draw (owner, 2026-11-26: "hướng dẫn làm nhiệm vụ như GTA"; nothing is drawn over the town itself: "chỉ hiển thị ở
   * minimap"). Null = none.
   */
  guide?: TravelTarget | null;
  /** The stage covers the window: on a big screen the camera shows the whole built town. */
  full?: boolean;
  /** A short text kept over an empty lot, by place id (e.g. its price: "20 xu"). Without it a lot shows its name under the pointer only. */
  lotLabels?: Readonly<Record<string, string>>;
  /** Show the whole town at once instead of following the player. */
  overview?: boolean;
  /** Cinema: a free camera high over the whole city (the learner pans, turns, tilts and zooms); the page hides its panels. */
  cinema?: boolean;
  /** Where the player stands when the stage opens (default: where they were this session, else the plaza). */
  startAt?: Tile;
  /**
   * A street spot remembered from an earlier visit on this browser (features/town/townSpot.ts): put back once the town
   * is laid out, with the camera's turn and zoom, when it is still good there (else startAt's start). Read when the stage
   * opens; a staged talk wins.
   */
  startSpot?: { x: number; y: number; heading: number; yaw: number; zoom: number } | null;
  /** For screen readers: what this picture is. */
  label?: string;
  /** What the loading card says while the world is made (default: the town's). */
  loading?: string;
  className?: string;
  /** Drawn over the canvas, inside the stage's box (a counter, a speech bubble): position them absolutely. */
  children?: ReactNode;
  ref?: Ref<TownStageHandle>;
}
