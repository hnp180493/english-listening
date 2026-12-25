// The sky behind the town as a dome on the GPU (docs/town.md §24 "The sky dome"). It replaces the 2D sky canvas that
// was repainted 15 times a second behind a see-through WebGL canvas (two canvases while the night came in). The dome
// is one draw call, drawn after everything opaque at the far end of the depth range: wherever the town covers it (the
// follow camera looks down at 33° and sees almost no sky) the GPU skips it without shading a pixel.
//
// What it shows, all from the hour and the weather the town already has (skyLook.ts tintSky, core/town/sunPath.ts):
// the palette's top and horizon colours laid along the height of the view, not the height of the screen; the sun as a
// soft disc with a glow, sinking to the horizon at dawn and dusk; a band of the glow's coral on the side the sun is
// on; the moon and the stars at night (no stars through cloud); a few wisps of cloud, more and greyer as the sky
// clouds over; the warm light of the town low on the horizon at night; under the horizon the mist's own colour, so the
// edge of the map fades into the air like everything else far off.
//
// Colours go in as sRGB 0 … 1 and come out untouched (no tone mapping, no colour-space step), as the canvas painted
// them. `domeLook` is pure: tested in skyDome.test.ts.

import { BackSide, LessEqualDepth, Mesh, ShaderMaterial, SphereGeometry, Vector3, Vector4, type IUniform } from 'three';
import { mixHex } from './palette3d';
import { srgb01, type SkyColours } from './skyLook';

type Vec3 = { x: number; y: number; z: number };
type Rgb = [number, number, number];

export interface DomeLook {
  /** The vault overhead and the horizon (sRGB 0 … 1). */
  top: Rgb;
  low: Rgb;
  /** The town's warm light low on the horizon at night (0 … 1) and its colour. */
  warm: number;
  warmColour: Rgb;
  /** Towards the sun as the sky shows it (unit), how bright its disc and glow are (0 … 1), their colour. */
  sun: Vec3;
  sunAmount: number;
  sunColour: Rgb;
  /** The coral band on the sun's side of the horizon at dawn and dusk (0 … 1) and its colour. */
  glow: number;
  glowColour: Rgb;
  /** Towards the moon (unit) and how bright it is (0 … 1). */
  moon: Vec3;
  moonAmount: number;
  /** How many stars show (0 … 1). */
  stars: number;
  /** The wisps of cloud: how much of the sky (0 … 1) and their colour. */
  cloud: number;
  cloudColour: Rgb;
  /** How much a passing plane and its contrail show (0 … 1): by day, in a clear sky. */
  plane: number;
}

export interface DomeInput {
  /** The canvas's two palettes as the hour and the weather tint them (skyLook.ts airNow → pals). */
  pals: { day: SkyColours; night: SkyColours };
  /** 0 day … 1 night. */
  night: number;
  /** The gold of dawn and dusk (sky.ts glow), how cloudy and how rainy (sky.ts mix), 0 … 1 each. */
  glow: number;
  cloud: number;
  rain: number;
  /** The light over the town (sunPath.ts sunAt). */
  light: { dir: Vec3; strength: number; moon: boolean };
}

const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));

function alphaOf(rgba: string): number {
  const m = /rgba?\(([^)]+)\)/.exec(rgba);
  if (!m) return 1;
  const a = m[1].split(',')[3];
  return a === undefined ? 1 : clamp01(parseFloat(a));
}

function rgbOf(rgba: string): Rgb {
  const m = /rgba?\(([^)]+)\)/.exec(rgba);
  if (!m) return [1, 1, 1];
  const p = m[1].split(',').map((x) => parseFloat(x) / 255);
  return [clamp01(p[0]), clamp01(p[1]), clamp01(p[2])];
}

function unit(v: Vec3): Vec3 {
  const l = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / l, y: v.y / l, z: v.z / l };
}

/**
 * The light's direction as the sky shows it. The shadows' sun never goes below 14° (sunPath.ts MIN_ELEVATION: long
 * shadows would cross the map), but in the sky it should touch the horizon as it rises and sets: as its strength
 * fades to nothing at the hand-over, its disc is lowered to just under the horizon. Same bearing.
 */
export function skySun(dir: Vec3, strength: number): Vec3 {
  const d = unit(dir);
  const flat = Math.hypot(d.x, d.z) || 1;
  const el = Math.asin(Math.max(-1, Math.min(1, d.y)));
  const s = clamp01(strength);
  const shown = el * s - 0.04 * (1 - s);
  const c = Math.cos(shown);
  return { x: (d.x / flat) * c, y: Math.sin(shown), z: (d.z / flat) * c };
}

const SUN_NOON = '#fff4dc';
const SUN_LOW = '#ffb06a';
const GLOW = '#ff8a64';
const WARM_LOW = '#ff9a55';

/** What the dome shows for the hour and the weather now. Pure. */
export function domeLook(i: DomeInput): DomeLook {
  const n = clamp01(i.night);
  const cloud = clamp01(i.cloud);
  const rain = clamp01(i.rain);
  const glow = clamp01(i.glow);
  const { day, night } = i.pals;
  const top = mixHex(day.skyTop, night.skyTop, n);
  const low = mixHex(day.skyBottom, night.skyBottom, n);
  const lit = clamp01(i.light.strength);
  const dir = skySun(i.light.dir, lit);
  // the sun: bright by day, gold and lower at dawn and dusk, hidden behind thick cloud
  const sunAmount = i.light.moon ? 0 : lit * (1 - n * 0.6) * (1 - 0.9 * cloud) * (1 - rain);
  const sunColour = srgb01(mixHex(SUN_NOON, SUN_LOW, glow));
  const moonAmount = i.light.moon ? lit * n * (1 - 0.92 * cloud) * (1 - rain) : 0;
  // the stars: the night palette's own (tintSky already takes them out under cloud)
  const stars = n * alphaOf(night.star) * (1 - rain);
  // the wisps: a few in a clear sky, most of it under cloud; the palette's cloud colour (pink in the glow)
  const cloudRgba = n >= 0.5 ? night.cloud : day.cloud;
  const cloudAmount = clamp01(0.18 + 0.82 * cloud) * (0.35 + 0.65 * alphaOf(cloudRgba));
  return {
    top: srgb01(top),
    low: srgb01(low),
    warm: n * (1 - 0.5 * cloud),
    warmColour: srgb01(mixHex(low, WARM_LOW, 0.35)),
    sun: dir,
    sunAmount,
    sunColour,
    glow: glow * (1 - 0.7 * cloud) * (1 - rain),
    glowColour: srgb01(GLOW),
    moon: dir,
    moonAmount,
    stars,
    cloud: cloudAmount,
    cloudColour: rgbOf(cloudRgba),
    plane: clamp01(1 - n * 1.6) * (1 - 0.85 * cloud) * (1 - rain),
  };
}

// ── the far ridges (owner's day references, 2026-12-18: hills behind hills, paler with distance) ──
// Two lines of hills low on the horizon on the land's side (the backdrop's range is to the north, -z, and the west, -x),
// sinking into the sea's horizon on the other two sides. Heights are the sine of the elevation, as sums of sines of the
// bearing with whole frequencies (so they meet themselves all the way round). Kept in step with RIDGE_GLSL.

const RIDGES = [
  // the far line: higher, paler
  { base: 0.03, w: [[0.012, 3, 0.7], [0.008, 7, 2.1], [0.004, 13, 0.4], [0.002, 29, 1.3]] },
  // the near line: lower, darker
  { base: 0.016, w: [[0.008, 5, 1.9], [0.005, 11, 0.2], [0.0025, 23, 2.6], [0.0012, 47, 0.9]] },
] as const;

/** How much of the land's side a bearing (x, z on the ground, unit) looks at: 1 towards the range, 0 out to sea. */
export function ridgeLand(x: number, z: number): number {
  const k = Math.max(-x, -z);
  const t = clamp01((k - 0.05) / 0.45);
  return t * t * (3 - 2 * t);
}

/** The top of ridge `layer` (0 far, 1 near) at a bearing `az` (atan2(z, x)) and land weight, as the sine of its elevation. */
export function ridgeHeight(az: number, layer: 0 | 1, land = 1): number {
  const r = RIDGES[layer];
  let h = r.base;
  for (const [a, f, p] of r.w) h += a * Math.sin(f * az + p);
  return h * land;
}

const ridgeSum = (layer: 0 | 1) => {
  const r = RIDGES[layer];
  return `${r.base.toFixed(4)}` + r.w.map(([a, f, p]) => ` + ${a.toFixed(4)} * sin(${f.toFixed(1)} * az + ${p.toFixed(2)})`).join('');
};

// ── a plane now and then (owner's day references: a plane's contrail across a clear sky) ──
// One flight every PLANE_EVERY seconds, crossing a stretch of the sky low over the horizon for the first PLANE_CROSS of
// it, then an empty sky till the next. Each flight's bearing, heading and height come from its own number (the same for
// the whole flight: nothing drawn at random a frame), and it fades in and out at the ends of its crossing, where the
// next one may start somewhere else.

export const PLANE_EVERY = 170;
export const PLANE_CROSS = 0.42;
/** How far round the sky a flight goes (radians of bearing), and the longest its contrail gets. */
export const PLANE_SPAN = 1.4;
export const TRAIL_MAX = 0.5;

export interface PlaneNow {
  /** Bearing (atan2(z, x)), the sine of its elevation, which way round it flies (+1 / -1), how much it shows (0 … 1). */
  az: number;
  e: number;
  dir: number;
  alpha: number;
  /** How long its contrail is now (radians along its path). */
  trail: number;
}

const flightHash = (c: number, k: number) => {
  const x = Math.sin(c * k + 1.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Where the plane is at t seconds (alpha 0 between flights). Smooth within a flight; out of sight across the seams. */
export function planeAt(t: number): PlaneNow {
  const c = Math.floor(t / PLANE_EVERY);
  const f = t / PLANE_EVERY - c;
  const q = f / PLANE_CROSS;
  const dir = flightHash(c, 12.9898) < 0.5 ? -1 : 1;
  const a0 = flightHash(c, 78.233) * Math.PI * 2 - Math.PI;
  const e = 0.1 + 0.1 * flightHash(c, 37.719);
  if (q >= 1) return { az: a0 + dir * PLANE_SPAN, e, dir, alpha: 0, trail: Math.min(TRAIL_MAX, PLANE_SPAN) };
  const ramp = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
  const alpha = ramp(q / 0.06) * ramp((1 - q) / 0.06);
  return { az: a0 + dir * PLANE_SPAN * q, e, dir, alpha, trail: Math.min(TRAIL_MAX, PLANE_SPAN * q) };
}

const VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  // round the camera wherever it is (its turn only), at the far end of the depth range: z = w, a hair under so no
  // GPU's rounding puts it past the cleared depth
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  gl_Position = vec4(p.xy, p.w * 0.99999, p.w);
}`;

const FRAG = /* glsl */ `
uniform vec3 uTop;
uniform vec3 uLow;
uniform vec3 uMist;
uniform float uWarm;
uniform vec3 uWarmCol;
uniform vec3 uSun;
uniform float uSunAmt;
uniform vec3 uSunCol;
uniform float uGlow;
uniform vec3 uGlowCol;
uniform vec3 uMoon;
uniform float uMoonAmt;
uniform float uStars;
uniform float uCloud;
uniform vec3 uCloudCol;
uniform float uTime;
uniform float uBanks;
uniform vec4 uPlane;
uniform float uPlaneTrail;
varying vec3 vDir;

float hash3(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec3 d = normalize(vDir);
  float e = d.y;
  float up = clamp(e, 0.0, 1.0);
  // the vault: the horizon colour in a thin band, the top's blue from a few degrees up (vaultMix)
  vec3 col = mix(uLow, uTop, 1.0 - pow(1.0 - up, 6.0));
  // the bearing towards the sun on the ground (1 facing it … 0 side on or behind)
  vec2 dh = d.xz / max(length(d.xz), 1e-4);
  vec2 sh = uSun.xz / max(length(uSun.xz), 1e-4);
  float facing = max(0.0, dot(dh, sh));
  // the far ridges on the land's side: two lines of hills, the far one paler, soft-edged by the pixel's own size (no
  // stair or shimmer along their tops); the air in front of them comes from the mist below
  float az = atan(d.z, d.x);
  // (none over a city: the open sea lies past its hills, and seen along the horizon they filled the sky with grey)
  float land = smoothstep(0.05, 0.5, max(-dh.x, -dh.y)) * (1.0 - step(0.01, uBanks));
  float px = max(length(fwidth(d)), 1e-5);
  float rFar = (${ridgeSum(0)}) * land;
  float rNear = (${ridgeSum(1)}) * land;
  float cFar = (1.0 - smoothstep(rFar - px, rFar + px, e)) * smoothstep(0.001, 0.004, rFar);
  float cNear = (1.0 - smoothstep(rNear - px, rNear + px, e)) * smoothstep(0.001, 0.004, rNear);
  col = mix(col, mix(uLow, uTop, 0.45) * 0.86, cFar * 0.85);
  col = mix(col, mix(uLow, uTop, 0.6) * 0.7, cNear * 0.9);
  float open = 1.0 - max(cFar, cNear);
  // dawn and dusk: the coral band on the sun's side, low
  col = mix(col, uGlowCol, uGlow * (0.25 + 0.75 * facing * facing) * exp(-up * 6.0) * 0.85);
  // night: the town's warm light just over the horizon
  col = mix(col, uWarmCol, uWarm * exp(-up * 14.0) * 0.6);
  // the stars: one in a few hundred cells of the sphere, twinkling, fading towards the horizon
  if (uStars > 0.01 && e > 0.0) {
    vec3 q = d * 150.0;
    vec3 c = floor(q);
    float h = hash3(c);
    if (h > 0.986) {
      vec3 at = c + 0.5 + (vec3(hash3(c + 1.7), hash3(c + 4.1), hash3(c + 9.3)) - 0.5) * 0.6;
      float r = length(q - at);
      float tw = 0.8 + 0.2 * sin(uTime * (0.4 + 0.8 * fract(h * 97.0)) + h * 400.0);
      col += vec3(0.95, 0.96, 1.0) * uStars * open * tw * smoothstep(0.22, 0.0, r) * smoothstep(0.0, 0.2, e);
    }
  }
  // the moon: a pale disc and its halo
  float m = max(0.0, dot(d, uMoon));
  col += vec3(1.0, 0.92, 0.82) * uMoonAmt * open * (pow(m, 260.0) * 0.35 + pow(m, 40.0) * 0.08);
  col = mix(col, vec3(0.97, 0.93, 0.86), uMoonAmt * open * smoothstep(0.99955, 0.9997, m));
  // a plane now and then, low over the horizon, and its contrail widening and fading behind it; at least a pixel wide,
  // dimmed to the same amount of light when smaller, so a far plane is a steady speck and never crawls
  if (uPlane.w > 0.001) {
    float du = mod(az - uPlane.x + 3.14159265, 6.2831853) - 3.14159265;
    float along = du * sqrt(max(0.0, 1.0 - e * e)) * uPlane.z;
    float dv = e - uPlane.y;
    float bl = max(0.0035, px), bh = max(0.0008, px * 0.8);
    float body = (1.0 - smoothstep(0.6, 1.0, length(vec2(along / bl, dv / bh)))) * (0.0035 * 0.0008) / (bl * bh);
    float fl = max(0.0008, px), fh = max(0.0011, px);
    float fin = (1.0 - smoothstep(0.6, 1.0, length(vec2((along + 0.0028) / fl, (dv - 0.0009) / fh)))) * (0.0008 * 0.0011) / (fl * fh);
    float s = -along;
    float tw = 0.0005 + s * 0.012;
    float tk = max(tw, px);
    float trail = exp(-s * 5.0) * (1.0 - smoothstep(0.0, 1.0, abs(dv) / tk)) * (tw / tk)
      * smoothstep(0.003, 0.012, s) * (1.0 - smoothstep(uPlaneTrail - 0.05, uPlaneTrail, s));
    col = mix(col, mix(vec3(0.98), uGlowCol, uGlow * 0.45), clamp(trail, 0.0, 1.0) * 0.65 * uPlane.w);
    col = mix(col, vec3(0.24, 0.26, 0.3), clamp(max(body, fin), 0.0, 1.0) * uPlane.w);
  }
  // the wisps of cloud: noise on a plane overhead, drifting, thinning to the horizon
  if (uCloud > 0.01 && e > 0.015) {
    vec2 p = d.xz / (e + 0.12) * 1.4 + vec2(uTime * 0.004, uTime * 0.0015);
    float n = noise(p) * 0.55 + noise(p * 2.3 + 3.1) * 0.3 + noise(p * 5.1 + 7.7) * 0.15;
    float k = smoothstep(1.0 - uCloud * 0.75, 1.05 - uCloud * 0.45, n) * smoothstep(0.015, 0.18, e);
    col = mix(col, uCloudCol, k * 0.85);
  }
  // the sun: a soft glow and a bright disc, over the cloud as through it
  float s = max(0.0, dot(d, uSun));
  col += uSunCol * uSunAmt * open * (pow(s, 12.0) * 0.12 + pow(s, 120.0) * 0.3);
  col = mix(col, uSunCol, uSunAmt * open * smoothstep(0.99935, 0.9996, s));
  // under the horizon (and just over it, a little): into the mist, as the far ground fades
  col = mix(col, uMist, smoothstep(0.1, -0.02, e) * 0.7 + smoothstep(0.0, -0.15, e) * 0.3);
  // banks of cumulus low over the horizon (a city's sky, whose camera looks along it): their tops from noise round the
  // bearing, their undersides level, lit from above and from the sun's side; the join in the noise lies behind them all
  if (uBanks > 0.01 && e > 0.0 && e < 0.25) {
    float ba = atan(d.x - d.z, -(d.x + d.z));
    vec2 bp = vec2(ba * 4.2 + uTime * 0.0012, 0.0);
    float heap = noise(bp + 3.7) * 0.6 + noise(bp * 2.7 + 9.1) * 0.27 + noise(bp * 7.0 + 1.3) * 0.13;
    float tall = max(0.0, heap - 0.42) * 0.3;
    float foot = 0.008 + 0.014 * noise(bp * 0.6 + 21.0);
    float lump = noise(vec2(ba * 42.0, e * 130.0) + uTime * 0.004) * 0.6 + noise(vec2(ba * 100.0, e * 300.0)) * 0.4;
    float ridge = foot + tall * (0.72 + 0.5 * lump);
    float inB = smoothstep(foot - 0.004, foot + 0.007, e) * (1.0 - smoothstep(ridge - 0.004, ridge + 0.001, e)) * smoothstep(0.0, 0.015, tall);
    inB *= 1.0 - smoothstep(2.7, 3.05, abs(ba));
    float lift = clamp((e - foot) / max(ridge - foot, 0.005), 0.0, 1.0) * 0.6 + lump * 0.4;
    vec3 bCol = mix(mix(uLow, uTop, 0.4) * 0.92, uCloudCol, lift);
    bCol = mix(bCol, uGlowCol, uGlow * (0.25 + 0.5 * facing) * (1.0 - 0.6 * lift));
    col = mix(col, bCol, inB * uBanks);
  }
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

/** Drawn after every opaque thing (they cover it first, the GPU skips what is hidden) and before the see-through ones. */
/**
 * How far the vault has turned from the horizon colour to the top's at a height `up` (sin of the elevation, 0 … 1).
 * The horizon colour stays a thin band, so a camera that looks down on the town still sees blue above it at noon.
 * Kept in step with the fragment shader's line.
 */
export function vaultMix(up: number): number {
  const u = Math.min(1, Math.max(0, up));
  return 1 - Math.pow(1 - u, 6);
}

export const DOME_ORDER = 1e6;

export interface SkyDome {
  mesh: Mesh;
  set(l: DomeLook): void;
  /** How solid the cumulus low over the horizon is (a city's sky, from Vừa up); 0: none, the drawn ridges instead. */
  setBanks(k: number): void;
  /** Seconds, for the stars' twinkle, the wisps' drift and the plane (hold it still for a still stage). */
  tick(t: number): void;
  dispose(): void;
}

/** The dome. `mist`: the shared uniform of the mist's colour (weather3d.ts fogColour), so the horizon matches it. */
export function makeSkyDome(mist: IUniform<Vector3>): SkyDome {
  const v3 = () => ({ value: new Vector3() });
  const u = {
    uTop: v3(),
    uLow: v3(),
    uMist: mist,
    uWarm: { value: 0 },
    uWarmCol: v3(),
    uSun: { value: new Vector3(0, 1, 0) },
    uSunAmt: { value: 0 },
    uSunCol: v3(),
    uGlow: { value: 0 },
    uGlowCol: v3(),
    uMoon: { value: new Vector3(0, 1, 0) },
    uMoonAmt: { value: 0 },
    uStars: { value: 0 },
    uCloud: { value: 0 },
    uCloudCol: v3(),
    uTime: { value: 0 },
    uBanks: { value: 0 },
    uPlane: { value: new Vector4(0, 0.15, 1, 0) },
    uPlaneTrail: { value: 0 },
  };
  let planeAmount = 0;
  const mat = new ShaderMaterial({
    name: 'skyDome',
    uniforms: u,
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: BackSide,
    depthWrite: false,
    depthTest: true,
    depthFunc: LessEqualDepth,
    fog: false,
    toneMapped: false,
  });
  const geo = new SphereGeometry(1, 32, 16);
  const mesh = new Mesh(geo, mat);
  mesh.name = 'skyDome';
  // the shader puts it round the camera: never culled, never in a shadow
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.renderOrder = DOME_ORDER;
  mesh.matrixAutoUpdate = false;
  const put = (k: keyof typeof u, c: Rgb) => (u[k].value as Vector3).set(c[0], c[1], c[2]);
  return {
    mesh,
    set(l) {
      put('uTop', l.top);
      put('uLow', l.low);
      u.uWarm.value = l.warm;
      put('uWarmCol', l.warmColour);
      u.uSun.value.set(l.sun.x, l.sun.y, l.sun.z);
      u.uSunAmt.value = l.sunAmount;
      put('uSunCol', l.sunColour);
      u.uGlow.value = l.glow;
      put('uGlowCol', l.glowColour);
      u.uMoon.value.set(l.moon.x, l.moon.y, l.moon.z);
      u.uMoonAmt.value = l.moonAmount;
      u.uStars.value = l.stars;
      u.uCloud.value = l.cloud;
      put('uCloudCol', l.cloudColour);
      planeAmount = l.plane;
    },
    setBanks(k) {
      u.uBanks.value = k;
    },
    tick(t) {
      u.uTime.value = t;
      const p = planeAt(t);
      u.uPlane.value.set(p.az, p.e, p.dir, p.alpha * planeAmount);
      u.uPlaneTrail.value = p.trail;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
