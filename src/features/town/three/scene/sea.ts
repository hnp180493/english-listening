// The sea's and the lakes' surface (owner, 2026-12-07, on a night overview of Westbay: "biển nhìn chán vậy"): one
// material for the terrain's water and the backdrop's sea round the island, so the two read as one sea. Everything is
// in its shader, from numbers in seaLook.ts (tested there); nothing is updated a frame but the shared uniforms.
//
// - DEPTH: the vertex colour carries the distance from land (red = seaLook depthCode; green = 1 on a lake). The colour
//   runs from a clear turquoise at the shore (the sand shows through) to a deep blue far out, so the coast reads.
// - WAVES: six directional waves summed (seaLook WAVES) tilt the normal, so the light, the sky's sheen and the glitter
//   move over the water in an irregular pattern that never repeats as a tile does; the two finest fade with distance.
// - SHORE: a foam line where water meets land, wobbling, and lines of surf rolling in over the shallows, broken up.
// - LIGHT: glitter where the sun (by night the moon) is reflected off the wavelets towards the eye, in the colour of the
//   hour (Shared.glint, seaLook glintLook); and the sky mirrored at a grazing look (fresnel): the dome's own colours
//   (Shared.seaSky, seaLook seaSkyLook) looked up by the height of the reflected view, with its dawn/dusk band on the
//   sun's side, so a sunset lays a warm sheet over the water and the far sea pales into the horizon as the sky does.
//
// Cheap: no texture, no extra pass, a few dozen arithmetic lines a pixel; the fine ripples and the glitter are skipped
// where they cannot be seen.

import { Color, MeshStandardMaterial, type WebGLProgramParametersWithUniforms } from 'three';
import type { Shared } from './materials';
import { addWeather } from './weather3d';
import { DEPTH_SCALE, LAKE_LAST_STOP, SEA_STOPS, WAVE_MAX, WAVES, wavePhase, waveSpeed } from './seaLook';

/** A number as a GLSL float literal (always with a point: GLSL ES never turns an int into a float). */
export const f = (n: number): string => {
  const s = String(+n.toFixed(6));
  return /[.e]/.test(s) ? s : s + '.0';
};

/** The colour ramp by depth, in the renderer's working (linear) colours. */
function rampGlsl(): string {
  const lin = SEA_STOPS.map((s) => new Color(s.hex));
  const v = (c: Color) => `vec3(${f(c.r)}, ${f(c.g)}, ${f(c.b)})`;
  const lines = [`vec3 c = ${v(lin[0])};`];
  for (let i = 1; i < lin.length; i++) {
    const step = `c = mix(c, ${v(lin[i])}, smoothstep(${f(SEA_STOPS[i - 1].d)}, ${f(SEA_STOPS[i].d)}, d)`;
    // a lake stops at its last stop
    lines.push(i > LAKE_LAST_STOP ? `${step} * (1.0 - lake));` : `${step});`);
  }
  return `vec3 seaRamp(float d, float lake) {\n  ${lines.join('\n  ')}\n  return c;\n}`;
}

/** The waves summed: x = height, yz = its slope along world x and z. */
function wavesGlsl(): string {
  const lines = WAVES.map((w, i) => {
    const k = (2 * Math.PI) / w.len;
    const amp = w.fine ? `${f(w.amp)} * fine` : f(w.amp);
    return `ph = dot(p, vec2(${f(w.dir[0] * k)}, ${f(w.dir[1] * k)})) + t * ${f(waveSpeed(w))} + ${f(wavePhase(i))};\n  h += vec3(sin(ph), cos(ph) * ${f(w.dir[0] * k)}, cos(ph) * ${f(w.dir[1] * k)}) * (${amp});`;
  });
  return `vec3 seaWaves(vec2 p, float t, float fine) {\n  vec3 h = vec3(0.0);\n  float ph;\n  ${lines.join('\n  ')}\n  return h;\n}`;
}

const COMMON = /* glsl */ `
uniform float uTime;
uniform float uSway;
uniform vec4 uGlint;
uniform vec3 uGlintCol;
varying vec3 vSeaW;
float seaHash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float seaNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 u = fract(p);
  u = u * u * (3.0 - 2.0 * u);
  return mix(mix(seaHash(i), seaHash(i + vec2(1.0, 0.0)), u.x), mix(seaHash(i + vec2(0.0, 1.0)), seaHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
${rampGlsl()}
${wavesGlsl()}
`;

const COLOUR = /* glsl */ `
  // what the vertex colour carries: the distance from land (red, coded) and a lake (green)
  float seaLake = step(0.5, vColor.g);
  float seaD = -${f(DEPTH_SCALE)} * log(1.0 - clamp(vColor.r, 0.0, 0.9999));
  float seaT = uTime * uSway;
  vec2 seaP = vSeaW.xz;
  vec3 seaEye = cameraPosition - vSeaW;
  float seaCam = length(seaEye);
  seaEye /= max(seaCam, 1e-4);
  // the waves: smaller in the shallows and on a lake; the finest ripples only where a pixel is smaller than they are
  // (from far off they would only shimmer and band); the ground under them warped by a slow noise and their height
  // varying in broad patches, so the sum never lines up into regular stripes; calmer far off, where from a low
  // camera over the city the whole sea was one sheet of white and blue bars (2026-12-25)
  float seaPix = length(fwidth(seaP));
  float seaFine = (1.0 - smoothstep(16.0, 55.0, seaCam)) * (1.0 - smoothstep(0.06, 0.16, seaPix));
  vec2 seaQ = seaP + (vec2(seaNoise(seaP * 0.07), seaNoise(seaP * 0.07 + 17.3)) - 0.5) * 7.0;
  float seaPatch = mix(0.45, 1.2, seaNoise(seaP * 0.045 + vec2(seaT * 0.012, 0.0)));
  vec3 seaW = seaWaves(seaQ, seaT, seaFine) * seaPatch * mix(0.45, 1.0, smoothstep(0.0, 2.5, seaD)) * mix(1.0, 0.4, seaLake) * mix(1.0, 0.35, uSeaCalm * smoothstep(70.0, 230.0, seaCam));
  vec3 seaN = normalize(vec3(-seaW.y * 0.9, 1.0, -seaW.z * 0.9));
  // the colour by depth, a crest a little lighter and a trough a little darker
  diffuseColor.rgb = seaRamp(seaD, seaLake) * (1.0 + 0.09 * seaW.x / ${f(WAVE_MAX)});
  // the shore: a foam line, wobbling, and surf rolling in over the shallows (broken up, never a ring)
  float seaLap = 0.035 * sin(seaT * 1.3 + seaP.x * 0.9 + seaP.y * 0.7) + 0.02 * sin(seaT * 2.1 - seaP.x * 1.7 + seaP.y * 1.3);
  float seaRim = 1.0 - smoothstep(0.03, 0.14, seaD + seaLap);
  float seaBrk = seaNoise(seaP * 0.9 + vec2(seaT * 0.05, -seaT * 0.04));
  float seaSurf = smoothstep(0.62, 0.96, sin(seaD * 4.6 + seaT * 1.2 + seaBrk * 2.4)) * (1.0 - smoothstep(0.25, 1.05, seaD)) * smoothstep(0.35, 0.65, seaBrk) * (1.0 - seaLake);
  float seaFoam = max(seaRim, seaSurf * 0.75) * mix(0.7, 1.0, seaNoise(seaP * 6.0 + seaT * 0.25));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.97, 1.0), seaFoam * 0.9);
  // AFK night water is almost black navy (owner compare 2026-12-11) — day turquoise must die after dusk
  float seaDark = smoothstep(0.12, 0.7, uNightSea);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.015, 0.03, 0.055), seaDark * 0.92);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.04, 0.05, 0.07), seaFoam * seaDark * 0.5);
  // clear at the shore (the sand, the fish), opaque out at sea
  diffuseColor.a = clamp(mix(mix(0.42, 0.34, seaLake), 0.97, smoothstep(0.0, mix(2.4, 1.8, seaLake), seaD)) + seaFoam * 0.55, 0.0, 1.0);
`;

const NORMAL = /* glsl */ `
  normal = normalize((viewMatrix * vec4(seaN, 0.0)).xyz);
`;

const LIGHT = /* glsl */ `
  {
    // the sky mirrored, strongest at a grazing look (far off): the dome's own colours looked up by the height of the
    // reflected view (its horizon in a thin band, its blue above: vaultMix), and at dawn and dusk its coral band on
    // the sun's side, so a sunset lays a warm sheet on the water towards the sun. Off a gentler copy of the surface,
    // so the waves break the mirror up without throwing it under the horizon everywhere.
    float seaNv = max(dot(seaEye, seaN), 0.0);
    float seaFr = 0.03 + 0.97 * pow(1.0 - seaNv, 5.0);
    vec3 seaRs = reflect(-seaEye, normalize(vec3(seaN.x * 0.7, seaN.y, seaN.z * 0.7)));
    float seaUp = clamp(seaRs.y, 0.0, 1.0);
    vec3 seaSky = mix(uSeaSkyLow, uSeaSkyTop, 1.0 - pow(1.0 - seaUp, 6.0));
    float seaFace = max(0.0, dot(seaRs.xz / max(length(seaRs.xz), 1e-4), uSeaSun));
    seaSky = mix(seaSky, uSeaGlow.rgb, uSeaGlow.w * (0.25 + 0.75 * seaFace * seaFace) * exp(-seaUp * 6.0) * 0.85);
    totalEmissiveRadiance += seaSky * seaFr * 1.4 * (1.0 - seaFoam);
    // the city's lights at night, mirrored as vertical streaks (seaLook.ts cityLightLook): the reflected view, away from
    // the camera on the ground, is followed to the lit city; how far to one side of its centre it passes (the same for
    // every point of the water down one line of the screen, so the light runs down it as a streak) picks a column of
    // lights, each lit or dark, warm or cool, its own height; the waves tip the reflected view a little, so a streak's
    // end and edges waver slowly. Calm on purpose (owner 2026-12-18: an eye-straining flicker happened before): every edge is a
    // soft ramp, a column fades to nothing before the next one's own colour and height take over, and once the columns
    // are only a few pixels wide they give way to their average glow instead of crawling.
    // Only the open sea out beyond the lit city mirrors it so (owner 2026-12-19: the village pond inside the town had
    // wide tan and white bars over it, an ugly sight): never a lake, never water within the city's own ring, where the
    // columns would stand on the water from the ground up, not down from far towers.
    vec2 seaToC = uCity.xy - seaP;
    float seaOpen = (1.0 - seaLake) * smoothstep(uCity.z * 1.05, uCity.z * 1.35, length(seaToC));
    if (uCityK * seaOpen > 0.001) {
      vec2 seaR = -seaEye.xz / max(length(seaEye.xz), 1e-4);
      float seaAl = dot(seaR, seaToC);
      vec2 seaSide = vec2(-seaR.y, seaR.x);
      float seaLat = dot(seaSide, seaToC) + dot(seaN.xz, seaSide) * 0.5;
      float seaIn = (1.0 - smoothstep(uCity.z * 0.75, uCity.z, abs(seaLat))) * seaOpen;
      if (seaAl > 0.0 && seaIn > 0.0) {
        float seaHit = max(seaAl - sqrt(max(uCity.z * uCity.z - seaLat * seaLat, 0.0)), 1.5);
        float seaCol = floor(seaLat / 0.85);
        float seaH1 = seaHash(vec2(seaCol, 3.7));
        float seaH2 = seaHash(vec2(seaCol, 11.3));
        float seaTop = uCity.w * mix(0.35, 1.25, seaH2) / seaHit;
        vec3 seaRv = reflect(-seaEye, normalize(vec3(seaR * dot(seaN.xz, seaR) * 0.8, seaN.y)));
        float seaEl = max(seaRv.y, 0.0);
        float seaLine = 1.0 - smoothstep(mix(0.06, 0.2, seaH2), mix(0.2, 0.42, seaH2), abs(fract(seaLat / 0.85) - 0.5));
        float seaOn = step(0.32, seaH1) * mix(0.5, 1.0, seaH2);
        float seaFlat = smoothstep(0.1, 0.3, seaPix / 0.85);
        seaLine = mix(seaLine * seaOn, 0.24, seaFlat);
        seaOn = 1.0;
        float seaRun = (1.0 - smoothstep(seaTop * 0.45, seaTop, seaEl)) * mix(1.0, 0.3, smoothstep(0.0, uCity.w * 4.0, seaHit));
        vec3 seaLc = mix(vec3(1.0, 0.62, 0.26), vec3(0.62, 0.8, 1.0), step(0.72, seaH1));
        totalEmissiveRadiance += seaLc * (uCityK * 0.8 * seaIn * seaLine * seaOn * seaRun * mix(0.45, 1.0, seaFr) * (1.0 - seaFoam));
      }
    }
    // glitter: the sun's (by night the moon's) light off the wavelets towards the eye, twinkling; and a soft sheen where
    // flat water would mirror it (the path the glints lie along)
    if (uGlint.w > 0.001) {
      // (off a gentler copy of the surface: the glitter gathers into a path towards the light, not over half the sea)
      vec3 seaR = reflect(-seaEye, normalize(vec3(seaN.x * 0.6, seaN.y, seaN.z * 0.6)));
      float seaLobe = pow(max(dot(seaR, uGlint.xyz), 0.0), 140.0);
      float seaTw = smoothstep(0.25, 0.9, seaNoise(seaP * 3.1 + vec2(seaT * 0.6, seaT * 0.45)) * seaNoise(seaP * 4.7 - seaT * 0.5) * 2.2);
      float seaSheen = pow(max(dot(reflect(-seaEye, vec3(0.0, 1.0, 0.0)), uGlint.xyz), 0.0), 9.0);
      float seaG = (seaLobe * mix(0.35, 1.0, seaTw) * 2.2 + seaSheen * 0.18) * uGlint.w * (1.0 - seaFoam) * smoothstep(0.08, 0.7, seaD);
      totalEmissiveRadiance += uGlintCol * seaG;
      diffuseColor.a = max(diffuseColor.a, min(1.0, seaG * 1.5));
    }
  }
`;

function addSea(shader: WebGLProgramParametersWithUniforms, shared: Shared): void {
  shader.uniforms.uTime = shared.time;
  shader.uniforms.uSway = shared.sway;
  shader.uniforms.uGlint = shared.glint;
  shader.uniforms.uGlintCol = shared.glintColour;
  shader.uniforms.uNightSea = shared.night;
  shader.uniforms.uSeaSkyTop = shared.seaSky.top;
  shader.uniforms.uSeaSkyLow = shared.seaSky.low;
  shader.uniforms.uSeaGlow = shared.seaSky.glow;
  shader.uniforms.uSeaSun = shared.seaSky.sun;
  shader.uniforms.uCity = shared.cityLight.at;
  shader.uniforms.uCityK = shared.cityLight.k;
  // (1 in the city: winVar)
  shader.uniforms.uSeaCalm = shared.winVar;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vSeaW;')
    .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvSeaW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float uNightSea;\nuniform vec3 uSeaSkyTop;\nuniform vec3 uSeaSkyLow;\nuniform vec4 uSeaGlow;\nuniform vec2 uSeaSun;\nuniform vec4 uCity;\nuniform float uCityK;\nuniform float uSeaCalm;\n' + COMMON)
    .replace('#include <color_fragment>', '#include <color_fragment>\n' + COLOUR)
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + NORMAL)
    // (after the roughness map: foam is matte)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.9, seaFoam);')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + LIGHT);
}

/** The sea's material (one for the terrain's water and the backdrop's sea). */
export function makeSeaMaterial(shared: Shared): MeshStandardMaterial {
  // (rough on purpose: the light's own specular off a waved normal glared white over the whole sea with a low sun in
  // front, 2026-12-07 dusk picture; the sharp glitter is the shader's, sparse and in the hour's colour)
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0, transparent: true, opacity: 1, depthWrite: false });
  m.onBeforeCompile = (s) => {
    addSea(s, shared);
    // (the sky's colour uSkyRefl comes with the weather's uniforms)
    addWeather(s, shared.weather, { mist: true });
  };
  m.customProgramCacheKey = () => 'town-sea';
  return m;
}
