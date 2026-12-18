// How the sea looks, as pure numbers the shader is generated from (sea.ts) and the tests read (seaLook.test.ts):
// owner, 2026-12-07, on a night overview of Westbay: "biển nhìn chán vậy" (one even blue, a faint repeated ripple, no
// coast to read). The colour goes from a clear turquoise at the shore to a deep blue far out, by how far the water is
// from land (seaDepth.ts); a few directional waves of different lengths and ways are summed (never one repeated tile);
// the sun's (by night the moon's) glitter takes the colour of the hour.
//
// The depth rides in the water's vertex colour: red = depthCode(tiles from land), green = 1 on a lake (smaller waves,
// no surf, clearer), blue unused. The shader reads it back with depthOfCode.

/** Tiles of distance to land over which the depth code climbs most of the way to 1. */
export const DEPTH_SCALE = 6;

/** A distance from land (tiles) as the 0 … 1 code painted into the water's vertex colour. */
export function depthCode(tiles: number): number {
  return 1 - Math.exp(-Math.max(0, tiles) / DEPTH_SCALE);
}

/** The code back as tiles (the shader's inverse; capped so the far sea stays finite). */
export function depthOfCode(code: number): number {
  return -DEPTH_SCALE * Math.log(1 - Math.min(0.9999, Math.max(0, code)));
}

/**
 * The water's colour (sRGB hex) by its distance from land, tiles: clear turquoise at the shore (the sand shows through
 * it), teal a tile or two out, blue, and a deep blue far out. Blended with smoothsteps between the stops.
 */
export const SEA_STOPS: readonly { d: number; hex: string }[] = [
  { d: 0, hex: '#a9ece0' },
  { d: 1.1, hex: '#48c9c4' },
  { d: 3.6, hex: '#2a9fc0' },
  { d: 11, hex: '#1f73a6' },
  { d: 30, hex: '#16507f' },
];

/** A lake never gets darker than this stop (a pond is a few tiles across: clear and green-blue, never the ocean's blue). */
export const LAKE_LAST_STOP = 2;

const hex01 = (h: string): [number, number, number] => {
  const p = parseInt(h.slice(1), 16);
  return [((p >> 16) & 255) / 255, ((p >> 8) & 255) / 255, (p & 255) / 255];
};

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The sea's colour at a distance from land (sRGB 0 … 1), as the shader blends it (before light, foam and glints). */
export function seaColour(tiles: number, lake = false): [number, number, number] {
  const stops = lake ? SEA_STOPS.slice(0, LAKE_LAST_STOP + 1) : SEA_STOPS;
  let c = hex01(stops[0].hex);
  for (let i = 1; i < stops.length; i++) {
    const k = smooth(stops[i - 1].d, stops[i].d, tiles);
    const n = hex01(stops[i].hex);
    c = [c[0] + (n[0] - c[0]) * k, c[1] + (n[1] - c[1]) * k, c[2] + (n[2] - c[2]) * k];
  }
  return c;
}

/**
 * The waves: directional sines summed (way on the ground x/z, length in tiles, height in tiles). Lengths and ways are
 * chosen with no common period, so the surface never repeats as a tile does; their speeds follow deep water (longer is
 * faster). The last two are fine ripples, faded out with the camera's distance (they would only shimmer from far off).
 */
export interface Wave {
  dir: [number, number];
  len: number;
  amp: number;
  /** Fine ripples fade with the distance from the camera. */
  fine?: boolean;
}

const way = (deg: number): [number, number] => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];

export const WAVES: readonly Wave[] = [
  { dir: way(28), len: 11.3, amp: 0.15 },
  { dir: way(61), len: 6.7, amp: 0.085 },
  { dir: way(-7), len: 3.9, amp: 0.05 },
  { dir: way(97), len: 2.35, amp: 0.028 },
  { dir: way(13), len: 1.13, amp: 0.012, fine: true },
  { dir: way(-52), len: 0.71, amp: 0.0065, fine: true },
];

/** The highest a crest can rise (the waves' heights summed): the shader's crest tint is the height over this. */
export const WAVE_MAX = WAVES.reduce((s, w) => s + w.amp, 0);

/** How fast a wave runs (radians a second at full motion): deep water, ω = √(g k), scaled to the town's tiles. */
export const waveSpeed = (w: Wave): number => 1.25 * Math.sqrt((2 * Math.PI) / w.len);

/** A wave's phase offset (fixed: no two start together). */
export const wavePhase = (i: number): number => i * 2.39996;

/** The surface's height at a point and time (tiles), `fine` = how much of the fine ripples (0 … 1). */
export function waveHeight(x: number, z: number, t: number, fine = 1): number {
  let h = 0;
  WAVES.forEach((w, i) => {
    const k = (2 * Math.PI) / w.len;
    h += w.amp * (w.fine ? fine : 1) * Math.sin((x * w.dir[0] + z * w.dir[1]) * k + t * waveSpeed(w) + wavePhase(i));
  });
  return h;
}

/** The surface's slope at a point (d height / dx, d height / dz): what tilts the shader's normal. */
export function waveSlope(x: number, z: number, t: number, fine = 1): [number, number] {
  let dx = 0;
  let dz = 0;
  WAVES.forEach((w, i) => {
    const k = (2 * Math.PI) / w.len;
    const c = w.amp * (w.fine ? fine : 1) * k * Math.cos((x * w.dir[0] + z * w.dir[1]) * k + t * waveSpeed(w) + wavePhase(i));
    dx += c * w.dir[0];
    dz += c * w.dir[1];
  });
  return [dx, dz];
}

/** The steepest the surface can lean (the waves' slopes summed): bounds waveSlope. */
export const SLOPE_MAX = WAVES.reduce((s, w) => s + (w.amp * 2 * Math.PI) / w.len, 0);

/** What lights the glitter now (world3d.ts: from sunPath.ts sunAt and the sky). */
export interface GlintIn {
  /** The light is the moon. */
  moon: boolean;
  /** Its strength over the day (sunAt), 0 … 1. */
  strength: number;
  /** 0 by day … 1 at night. */
  night: number;
  /** How cloudy, 0 … 1 (glitter goes under cloud). */
  cloud: number;
  /** The gold of dawn and dusk, 0 … 1. */
  glow: number;
}

const NOON_GLINT: [number, number, number] = [1, 0.97, 0.88];
const GOLD_GLINT: [number, number, number] = [1, 0.66, 0.36];
const MOON_GLINT: [number, number, number] = [0.8, 0.87, 1];

/**
 * The glitter's colour (linear-ish 0 … 1, added as light) and strength: warm white at noon, gold low at dawn and dusk,
 * a cool silver from the moon; none at the hand-over between sun and moon (strength 0), less under cloud, and the sun's
 * gone at night, the moon's by day.
 */
export function glintLook(g: GlintIn): { r: number; g: number; b: number; w: number } {
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  const night = clamp(g.night);
  const cloud = clamp(g.cloud);
  if (g.moon) {
    const w = clamp(g.strength) * night * (1 - 0.92 * cloud);
    return { r: MOON_GLINT[0], g: MOON_GLINT[1], b: MOON_GLINT[2], w };
  }
  const gold = clamp(g.glow) * (1 - 0.6 * cloud);
  const c = NOON_GLINT.map((v, i) => v + (GOLD_GLINT[i] - v) * gold);
  const w = clamp(g.strength) * (1 - night) * (1 - 0.85 * cloud) * 0.75;
  return { r: c[0], g: c[1], b: c[2], w };
}

/** How much of the sky's own light the water gives back at a grazing look (the fresnel term does the rest). */
export const SKY_ON_SEA = 0.75;

/** sRGB 0 … 1 → linear (the water's light is added before the colour-space step). */
const lin = (c: number): number => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

export interface SeaSkyIn {
  /** The dome's vault overhead and at the horizon, and its dawn/dusk band (skyDome.ts DomeLook, sRGB 0 … 1). */
  top: [number, number, number];
  low: [number, number, number];
  glow: number;
  glowColour: [number, number, number];
  /** Towards the sun as the dome shows it. */
  sun: { x: number; y: number; z: number };
}

/**
 * The sky the sea mirrors (sea.ts): the dome's own top and horizon colours and its coral band, in linear light and
 * scaled by SKY_ON_SEA, and the sun's bearing on the ground (unit x, z) so the band shows on the water on the sun's
 * side. The shader looks the colour up by the height of the reflected view, as the dome does (vaultMix).
 */
export function seaSkyLook(s: SeaSkyIn): { top: number[]; low: number[]; glow: number[]; sunXZ: [number, number] } {
  const k = (c: readonly number[]) => c.map((v) => lin(Math.max(0, Math.min(1, v))) * SKY_ON_SEA);
  const h = Math.hypot(s.sun.x, s.sun.z);
  const sunXZ: [number, number] = h > 1e-4 ? [s.sun.x / h, s.sun.z / h] : [0, 1];
  return { top: k(s.top), low: k(s.low), glow: [...k(s.glowColour), Math.max(0, Math.min(1, s.glow))], sunXZ };
}

/**
 * The city's lights on night water (owner's night references, 2026-12-18): from the sea, the lit towers lay vertical
 * streaks of light on the water under them. The shader (sea.ts) needs where the lit city stands and how tall it is:
 * the middle of the buildings on the island (`size` tiles; a boat or a jetty out on the water is not the city), how far
 * most of them reach from it (nine in ten: one lone shed at a corner must not spread the streaks over the whole sea)
 * and a typical tall skyline (the upper sixth's height, so one spire does not stretch every streak). Null when nothing
 * stands.
 */
export const CITY_ON_SEA_MIN_H = 0.6;
export function cityLightLook(boxes: Iterable<{ min: { x: number; z: number }; max: { x: number; y: number; z: number } }>, size: number): [number, number, number, number] | null {
  const lots: { x: number; z: number; r: number; h: number }[] = [];
  for (const b of boxes) {
    if (b.max.y < CITY_ON_SEA_MIN_H) continue;
    const x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2;
    if (x < 0 || z < 0 || x > size || z > size) continue;
    lots.push({ x, z, r: Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2, h: b.max.y });
  }
  if (lots.length === 0) return null;
  const at = (v: number[], q: number) => v.sort((a, b) => a - b)[Math.floor((v.length - 1) * q)];
  const cx = lots.reduce((s, l) => s + l.x, 0) / lots.length;
  const cz = lots.reduce((s, l) => s + l.z, 0) / lots.length;
  const r = at(lots.map((l) => Math.hypot(l.x - cx, l.z - cz) + l.r), 0.9);
  const h = at(lots.map((l) => l.h), 5 / 6);
  return [cx, cz, r, h];
}

/** How strong the city's streaks are: none by day, rising with the dark; Westbay's towers more than the town's houses. */
export function cityLightStrength(night: number, city: boolean): number {
  const k = Math.max(0, Math.min(1, (night - 0.35) / 0.45));
  return k * k * (3 - 2 * k) * (city ? 1 : 0.55);
}
