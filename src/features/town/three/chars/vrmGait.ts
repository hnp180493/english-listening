// How fast an avatar's legs go and how much of a run its gait is (./vrmBody.ts). Pure.
//
// The town's ground speeds were set for the round code body and are quick for a figure of real proportions: the
// player's everyday pace (1.6 tiles/s) is 2.6 of an avatar's own heights a second, which for a person is a run, and
// the run (2.8 tiles/s) is a sprint. The first avatar gait turned the legs as fast as the ground went by under a
// WALKING stride, so no foot slid: six steps a second at the everyday pace and seven running, three times what legs
// do (owner, 2026-11-27: "chân nó chuyển động nhiều quá … tao thấy không tự nhiên", and the speed is to stay).
//
// So the legs keep a person's own rhythm whatever the ground speed (at most 3.3 steps a second). The everyday pace was
// first an easy jog, so that its moment in the air covered the ground; the owner, after playing it (2026-11-27): "sao đi
// mà vung tay nhiều dữ vậy, chạy mới vung tay nhiều chứ, đi tự nhiên như nhân vật nữ này đc nè" (a resident strolling,
// her arms hanging nearly straight, swinging a little). So every pace up to the player's everyday one is a WALK (the
// arms hanging, the elbows nearly straight, no lean, no moment in the air), with a longer step the quicker it goes
// (`avatarWalkReach`); only a real run (Shift, `PLAYER_RUN`, or somebody set running) is a run. The rhythm is not
// raised to make up for it: the feet slide a little more at the everyday pace, which the owner has never minded, and
// legs going too fast he has.

const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));

/** Steps a second at the slowest stroll and at the fastest run: what a person's legs do. */
export const CADENCE_MIN = 1.7;
export const CADENCE_MAX = 3.3;
/**
 * The pace (the body's own heights a second) up to which the gait is a walk, and from which it is a full run: a grown-up
 * avatar walks at the player's everyday 1.6 tiles a second (2.56 of its heights) and runs at 2.8 (4.5).
 */
export const WALK_UP_TO = 2.6;
export const RUN_FROM = 4.4;
/** How much longer a walking step is at the top of the walk than at a stroll. */
export const WALK_REACH_MAX = 1.22;

/** A pace in the body's own heights a second (`speed` and `tall` in the same unit). */
export const paceInHeights = (speed: number, tall: number): number => Math.abs(speed) / Math.max(0.05, tall);

/**
 * Steps a second of an avatar `tall` high moving at `speed`: about 2 strolling, 2.7 at the player's everyday pace,
 * 3.3 running. Standing still: none.
 */
export function avatarCadence(speed: number, tall: number): number {
  if (Math.abs(speed) < 0.02) return 0;
  return clamp(1.55 + 0.45 * paceInHeights(speed, tall), CADENCE_MIN, CADENCE_MAX);
}

/** How much of a run the gait is at that pace (0 a walk, the everyday pace too; 1 a run). */
export function avatarRunShare(speed: number, tall: number): number {
  return clamp((paceInHeights(speed, tall) - WALK_UP_TO) / (RUN_FROM - WALK_UP_TO), 0, 1);
}

/**
 * How much longer than a stroll's a walking step is at that pace (1 at a stroll, `WALK_REACH_MAX` at the top of the
 * walk): a quicker walk takes longer steps, so the feet slide less without the legs going faster.
 */
export function avatarWalkReach(speed: number, tall: number): number {
  const k = clamp((paceInHeights(speed, tall) - 1.2) / (WALK_UP_TO - 1.2), 0, 1);
  return 1 + (WALK_REACH_MAX - 1) * k;
}

/**
 * An arm's turn at one moment of the gait, in the code body's frame (./vrmBody.ts: the arm hanging down, radians, Euler
 * XYZ; +x turns it back, -x forward; +z out from the body on the left side): `x`, `y`, `z` the upper arm, `elbow` the
 * forearm about x (negative: bent forward).
 */
export interface ArmSwing {
  x: number;
  y: number;
  z: number;
  elbow: number;
}

/**
 * The arm of `side` (1 left, -1 right) at `sn` = sin(gait) (the left leg forward as it grows: ./vrmBody.ts legCycle),
 * walking (run 0) to running (run 1); `reach` the walk's step (`avatarWalkReach`).
 *
 * Walking the arms hang nearly straight and swing a little (owner, 2026-11-26/27). Running, a runner's arm (owner,
 * 2026-12-07, on the run's forearms held out in front of the chest, nearly still: "chạy nó vẫn đánh tay nhìn không tự
 * nhiên?"): the elbow bent about a right angle, the upper arm swinging mostly BEHIND the body (about 45° back to 20°
 * forward), the hand from beside the hip at the back of the swing to the lower ribs in front, coming in toward the
 * middle, the elbow a little more bent going forward than back. The first run here swung ±24° about a point 7° FORWARD
 * with the forearms bent 75–85° forward and turned out: the hands never got behind the hip and sat in front of the chest.
 */
export function avatarArmSwing(sn: number, side: 1 | -1, run: number, reach: number, elder: boolean, out: ArmSwing): ArmSwing {
  const r = clamp(run, 0, 1);
  const mix = (a: number, b: number): number => a + (b - a) * r;
  // (forward as this arm goes forward: the left arm goes back as the left leg comes forward)
  const s = sn * side;
  const amp = mix(0.18 + (0.06 * (reach - 1)) / 0.22, 0.55) * (elder ? 0.55 : 1);
  out.x = amp * s + 0.22 * r;
  // (the forearm turned in toward the middle, the upper arm a little out so the elbow clears the ribs)
  out.y = -side * 0.25 * r;
  out.z = side * mix(0.06, 0.14);
  out.elbow = -(mix(0.25, 1.4) + mix(0.2 * Math.max(0, -s), -0.18 * s));
  return out;
}

/** How far a hand closes into a loose fist: running, not walking (a share of a full fist), the arm not busy. */
export function avatarRunFist(run: number, walk: number, busy: number): number {
  return 0.45 * clamp(run, 0, 1) * clamp(walk, 0, 1) * (1 - clamp(busy, 0, 1));
}
