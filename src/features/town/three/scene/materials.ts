// The few materials of the 3D town, shared by everything: the vertex-coloured standard material of all merged
// geometry, the glass of windows and the bulbs of lamps (they glow at night), the swaying material of trees, tufts
// and flowers, and the animated water. Time and sway come in as shared uniforms set once a frame.

import { AdditiveBlending, Color, Vector4, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, type IUniform, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { C } from './palette3d';
import { addWeather, makeWeatherUniforms, type WeatherUniforms } from './weather3d';
import { makeSeaMaterial } from './sea';

export interface Shared {
  time: IUniform<number>;
  /** 1 = trees and grass sway, 0 = still (reduced motion). */
  sway: IUniform<number>;
  /** 0 day … 1 night. */
  night: IUniform<number>;
  /**
   * See-through holes round people (the player, the resident in a conversation): x, y in drawing-buffer pixels from
   * the bottom left, radius in pixels (0 = none), and the person's view-space depth. Whatever stands nearer the
   * camera there (a wall, a tree) is drawn dithered, so nobody disappears behind it.
   */
  holes: IUniform<Vector4[]>;
  /**
   * The ground each hole's person stands on (world y; the hill in the woods is 1.6 high). Only what rises above it
   * can hide them: the ground and the stones round their feet on a hill are never dithered (owner, 2026-11-25: "nó
   * đứng trên đồi mà?").
   */
  holeFloor: IUniform<number[]>;
  /**
   * Westbay's cutaway (owner, 2026-12-11: a block between the street camera and the player filled half the view):
   * xyz = where the person is (world, about the middle of them), w = the radius in tiles of a tunnel from the camera to
   * them (0 = none: the town, the cinema, a room). Whatever lies inside it and nearer the camera than they are is
   * drawn dithered out, so a block, a tower or a place in the way gives way smoothly as they walk (the screen-space
   * hole above stays: it is what the town uses). It reads world positions, so merged chunks and instances work.
   */
  tunnel: IUniform<Vector4[]>;
  /** Wet ground, cloud shadows and mist (weather3d.ts). */
  weather: WeatherUniforms;
  /**
   * 1: Westbay's towers drawn in the facade's cheap form, each face its windows' average shade and share lit, as they
   * look from afar (core/town/graphics.ts facadeLite, the software level); 0: each window drawn. A number, not a
   * define: switching it compiles nothing.
   */
  facadeLite: IUniform<number>;
  /** 1: a soft halo round every lit window at night, a cheap bloom ("Đồ họa" nightGlow, Vừa and up); 0: none. */
  glowWin: IUniform<number>;
  /**
   * The moon on the water (docs/town.md §24 "Clouds and the moon"): xyz = towards the moon (core/town/sunPath.ts
   * sunAt at night: where the night's light and shadows come from), w = how bright its glints are now (0 by day,
   * under thick cloud and at the hand-overs). The camera never looks up at the sky, so this is where the moon is
   * seen: a path of glints where its light is reflected towards the eye.
   */
  moon: IUniform<Vector4>;
  /**
   * The glitter on the sea (sea.ts, seaLook.ts glintLook; world3d.ts sets it): xyz = towards the sun by day, the moon
   * by night, w = how bright now (none at the hand-over, less under cloud).
   */
  glint: IUniform<Vector4>;
  /** The glitter's colour: warm white at noon, gold at dawn and dusk, silver from the moon. */
  glintColour: IUniform<Color>;
  /** 1 in Westbay: at night only some windows are lit, each its own warm or cool white (the glass's own number, Merge seed); 0 in the town: all alike. */
  winVar: IUniform<number>;
}

/** The water's colour at the shoreline and out in the middle (terrain.ts paints between them; the shader reads it back). */
export const WATER_SHALLOW = new Color(C.waterShallow);
export const WATER_DEEP = new Color(C.waterDeep);

export interface Materials {
  shared: Shared;
  /** Every merged thing: colours in the vertices. */
  std: MeshStandardMaterial;
  /** The same, a little brighter (under the pointer). */
  hot: MeshStandardMaterial;
  /** The same, see-through (a house in front of the player). */
  faded: MeshStandardMaterial;
  /** Window glass: blue by day, warm light at night (emissive set per place by its lit share). */
  glass: (glow: number) => MeshStandardMaterial;
  /** Lamp bulbs, the cinema's marquee, string lights: glow at night. */
  bulb: MeshStandardMaterial;
  /** Trees, bushes, tufts and flowers (instanced): sway with the wind. */
  sway: MeshStandardMaterial;
  /** The small water of props (a fountain, a well, the creek above the falls). */
  water: MeshStandardMaterial;
  /** The sea and the lakes (terrain.ts, backdrop.ts): coloured by the distance from land in its vertex colour (sea.ts). */
  sea: MeshStandardMaterial;
  /** The fish under the lakes' surface: each swims a circle round its instance's place (aSwim: radius, speed, phase). */
  fish: MeshStandardMaterial;
  /** Soft additive halos round lamps at night and fireflies. */
  halo: MeshBasicMaterial;
  /** Set the night amount (0..1) everywhere it shows. */
  setNight: (k: number) => void;
  dispose: () => void;
}

const GLASS_DAY = new Color(C.glass);
const GLASS_NIGHT = new Color('#3b3f6b');
const GLOW = new Color(C.glow);

/** Cut dithered holes where something stands between the camera and a person (Shared.holes). */
function addHoles(shader: WebGLProgramParametersWithUniforms, shared: Shared): void {
  shader.uniforms.uHoles = shared.holes;
  shader.uniforms.uHoleFloor = shared.holeFloor;
  shader.uniforms.uTunnel = shared.tunnel;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying float vHoleZ;\nvarying float vHoleY;\nvarying vec3 vHoleW;')
    .replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      vHoleZ = mvPosition.z;
      #ifdef USE_INSTANCING
        vHoleW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
      #else
        vHoleW = (modelMatrix * vec4(transformed, 1.0)).xyz;
      #endif
      vHoleY = vHoleW.y;`,
    );
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform vec4 uHoles[2];\nuniform float uHoleFloor[2];\nuniform vec4 uTunnel[2];\nvarying float vHoleZ;\nvarying float vHoleY;\nvarying vec3 vHoleW;')
    .replace(
      '#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
      // Cutaway / person-hole DISCARD removed (owner 2026-12-11): dither ate walls into floating
      // floor slabs and night "lấp loé". Uniforms/varyings kept so the engine can still write them.
      if (false && vHoleY > 0.12) {
        for (int i = 0; i < 2; i++) {
          vec4 tn = uTunnel[i];
          vec4 h = uHoles[i];
          float _keep = tn.w + h.z + uHoleFloor[i] + vHoleZ + length(vHoleW);
          if (_keep < -1.0) discard;
        }
      }`,
    );
}

/**
 * Westbay's windows at night: each has its own number (aSeed, from where it stands), so a block is a pattern of lit and
 * dark windows, more of them lit as the night deepens, each lit one warm or cool white and a little brighter or dimmer.
 * A glass with no number (aSeed 0, or the town: winVar 0) glows as it always did.
 */
function addWindows(shader: WebGLProgramParametersWithUniforms, shared: Shared): void {
  shader.uniforms.uNight = shared.night;
  shader.uniforms.uWinVar = shared.winVar;
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSeed;\nvarying float vSeed;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSeed = aSeed;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float uNight;\nuniform float uWinVar;\nvarying float vSeed;')
    .replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      if (vSeed > 0.0 && uWinVar > 0.5) {
        float wsA = fract(vSeed * 91.7);
        float wsB = fract(vSeed * 313.3 + 0.37);
        float wsOn = step(wsA, mix(0.12, 0.66, uNight));
        vec3 wsTint = mix(vec3(1.0, 0.8, 0.5), vec3(0.8, 0.9, 1.0), smoothstep(0.62, 0.9, wsB));
        totalEmissiveRadiance *= wsOn * wsTint * (0.65 + 0.7 * wsB) * 1.15;
      }`,
    );
}

/**
 * The facades of Westbay's towers (towers.ts): a grid of windows per face from three numbers a vertex carries (aFacade:
 * floor height, bay width, glass fraction, style + seed; aFaceU: how far along its face the vertex is, and how long the
 * face is). Geometry without them (aFacade 0: everything else the material draws) is untouched. By day the glass takes
 * the wall's colour and the sky's, some panes have blinds; at night windows are lit or dark each by a number of its own,
 * the crown always lit. No texture, no extra draw call: this is the standard material's own shader.
 * Near↔far (owner / AFK, 2026-12-11): `fcFar` is the max of screen-size (`fwidth`) and camera distance (`vWxW`), so a
 * mid-zoom or cinema face averages before panes are one pixel and sparkle; street-close keeps punched floors and rooms.
 * Zoom-in shimmer (owner 2026-12-11 "lấp loé"): distance-scaled window density, fwidth mullion floor, settle AA,
 * stable room hashes (no atan), soft lit edges — AFK flickerFix feel rebuilt here, not their mesh.
 */
function addFacade(shader: WebGLProgramParametersWithUniforms, shared: Shared): void {
  shader.uniforms.uNightF = shared.night;
  shader.uniforms.uFacadeLite = shared.facadeLite;
  shader.uniforms.uGlowWin = shared.glowWin;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec4 aFacade;\nattribute vec2 aFaceU;\nvarying vec4 vFacade;\nvarying vec2 vFaceU;\nvarying vec3 vWn;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFacade = aFacade;\nvFaceU = aFaceU;\nvWn = normalize(mat3(modelMatrix) * normal);');
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
uniform float uNightF;
uniform float uFacadeLite;
uniform float uGlowWin;
varying vec4 vFacade;
varying vec2 vFaceU;
varying vec3 vWn;
float fcWin = 0.0;
vec3 fcEmit = vec3(0.0);
float fcHash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}`,
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      if (vFacade.x > 0.0 && vFaceU.y > 0.0) {
        float fcStyle = floor(vFacade.w + 0.001);
        bool fcCurtain = (fcStyle > 0.5 && fcStyle < 1.5) || fcStyle > 3.5;
        float fcLo = fcCurtain ? 0.08 : 0.2;
        float fcHi = fcCurtain ? 0.93 : 0.82;
        // NIGHT STREET: no per-pane grid — soft AA panes were the salt-pepper walls the owner keeps
        // sending (2026-12-11). Solid wall + stable warm mass glow. Far/day still use the grid below.
        float fcNightFlat = smoothstep(0.2, 0.45, uNightF);
        if (fcNightFlat > 0.85) {
          float fcSeedN = fract(vFacade.w);
          float fcHN = fcHash(vec2(fcSeedN * 53.0, floor(vWxW.y / max(vFacade.x, 0.5)) + fcSeedN * 17.0));
          float fcGlowN = mix(0.04, 0.22, fcHN) * fcNightFlat;
          vec3 fcWallN = diffuseColor.rgb * mix(1.0, 0.12, fcNightFlat);
          diffuseColor.rgb = fcWallN;
          fcEmit = vec3(1.0, 0.78, 0.48) * fcGlowN;
          fcWin = 0.0;
        } else
        // far off (or the cheap form): no single window, their average; the hashes at their means
        {
        float fcFar = 1.0;
        float fcH1 = 0.5;
        float fcH2 = 1.0;
        float fcH3 = 0.0;
        float fcBleed = 0.0;
        float fcHr = 0.5;
        float fcHf = 0.5;
        float fcSp = 1.0;
        float fcHc = 0.5;
        float fcCenter = 0.5;
        if (uFacadeLite > 0.5) {
          fcWin = vFacade.z * (fcHi - fcLo);
        } else {
          float fcSeed = fract(vFacade.w);
          float fcCam = length(vWxW - cameraPosition);
          // night: HARD window grid, no fwidth AA — soft edges were the salt-and-pepper on walls
          // (owner 2026-12-11 shots + "vẫn giật giật", soft renderer makes it worse)
          float fcNight = smoothstep(0.15, 0.4, uNightF);
          float fcDens = mix(mix(1.15, 2.15, smoothstep(10.0, 36.0, fcCam)), 1.35, fcNight);
          float fcNb = max(1.0, floor(vFaceU.y / vFacade.y * fcDens + 0.5));
          vec2 fcCell = vec2(vFaceU.x / vFaceU.y * fcNb, vWxW.y / (vFacade.x / mix(2.0, 2.5, smoothstep(10.0, 36.0, fcCam))));
          vec2 fcId = floor(fcCell);
          vec2 fcF = fract(fcCell);
          vec2 fcD = fwidth(fcCell);
          float fcFw = max(fcD.x, fcD.y);
          float fcAa = mix(clamp(fcFw * 1.55 + 0.018, 0.02, 0.55), 0.0, fcNight);
          float fcMx = mix(max((1.0 - vFacade.z) * 0.5, fcFw * 1.1), max(0.08, (1.0 - vFacade.z) * 0.5), fcNight);
          float fcIn = mix(
            smoothstep(fcMx - fcAa, fcMx + fcAa, fcF.x) * (1.0 - smoothstep(1.0 - fcMx - fcAa, 1.0 - fcMx + fcAa, fcF.x)) * smoothstep(fcLo - fcAa, fcLo + fcAa, fcF.y) * (1.0 - smoothstep(fcHi - fcAa, fcHi + fcAa, fcF.y)),
            step(fcMx, fcF.x) * step(fcF.x, 1.0 - fcMx) * step(fcLo, fcF.y) * step(fcF.y, fcHi),
            fcNight
          );
          if (fcStyle > 3.5) {
            vec2 fcG = vec2(fcCell.x * 0.7, fcCell.y * 0.7);
            vec2 fcL = vec2(fract(fcG.x + fcG.y), fract(fcG.x - fcG.y));
            float fcLn = min(min(fcL.x, 1.0 - fcL.x), min(fcL.y, 1.0 - fcL.y));
            float fcW = 0.09 + fcAa * 0.85;
            fcIn = mix(smoothstep(fcW - fcAa, fcW + fcAa, fcLn), step(fcW, fcLn), fcNight);
            fcId = vec2(floor(fcG.x + fcG.y), floor(fcG.x - fcG.y));
          }
          float fcPix = smoothstep(0.028, 0.14, fcFw);
          float fcCellPx = 1.0 / max(fcFw, 1.0e-4);
          float fcThin = 1.0 - smoothstep(1.5, 4.0, fcCellPx);
          float fcLod = smoothstep(18.0, 45.0, fcCam);
          fcFar = mix(max(max(fcPix, fcLod), fcThin), 0.0, fcNight);
          if (uGlowWin > 0.5 && fcStyle < 3.5) {
            float fcBx = smoothstep(fcMx - 0.3, fcMx + 0.02, fcF.x) * (1.0 - smoothstep(1.0 - fcMx - 0.02, 1.0 - fcMx + 0.3, fcF.x));
            float fcBy = smoothstep(fcLo - 0.3, fcLo + 0.02, fcF.y) * (1.0 - smoothstep(fcHi - 0.02, fcHi + 0.3, fcF.y));
            fcBleed = fcBx * fcBy * (1.0 - fcIn) * (1.0 - fcFar) * (1.0 - fcNight);
          }
          float fcCx = 1.0 - abs(fcF.x - 0.5) * 2.0;
          float fcCy = 1.0 - abs(fcF.y - 0.5) * 2.0;
          fcCenter = pow(clamp(fcCx * fcCy, 0.0, 1.0), 1.4);
          fcWin = mix(fcIn, vFacade.z * (fcHi - fcLo), fcFar);
          vec2 fcK = fcId + vec2(fcSeed * 53.0, fcSeed * 29.0 + floor(vFaceU.y * 0.37) * 11.0);
          fcH1 = fcHash(fcK);
          fcH2 = fcHash(fcK + 17.3);
          fcH3 = fcHash(fcK + 71.9);
          fcHr = fcHash(vec2(floor(fcId.x / 3.0) + fcK.x - fcId.x, floor(fcId.y * 0.5) + fcK.y - fcId.y) + 133.7);
          fcHf = fcHash(vec2(fcK.y - fcId.y, floor(fcId.y * 0.5)) + 7.7);
          fcHc = fcHash(vec2(floor(fcCell.x / 4.0), floor(fcCell.y / 2.0)) + fcK - fcId + 311.1);
          float fcBand = fract(vWxW.y / vFacade.x);
          float fcBandAa = mix(max(0.04, fwidth(fcBand) * 1.5), 0.0, fcNight);
          fcSp = 1.0 - mix(0.12, 0.0, fcFar) * (1.0 - smoothstep(0.0, fcBandAa + 0.08, fcBand));
        }
        vec3 fcWall = diffuseColor.rgb;
        // curtain: AFK-like cool glass + sky bounce (owner 2026-12-11 "nhìn như thật"); punched keeps softer day panes
        vec3 fcGlass = fcCurtain
          ? fcWall * 0.1 + vec3(0.05, 0.09, 0.14) + uSkyRefl * (0.82 + 0.55 * fcH1)
          : fcWall * 0.22 + vec3(0.012, 0.022, 0.034) + uSkyRefl * 0.35;
        if (fcStyle < 1.5) fcGlass = mix(fcGlass, fcWall * 0.9, 0.55 * mix(step(0.86, fcH2), 0.14, fcFar));
        fcGlass = mix(fcGlass, fcWall * 0.55 + uSkyRefl * 0.35, fcCurtain ? 0.06 : 0.48);
        // at night the walls take the night's dark (they are not lit) and an unlit window is dark blue-grey glass
        float fcDark = smoothstep(0.1, 0.7, uNightF);
        fcGlass = mix(fcGlass, vec3(0.03, 0.045, 0.08) + fcWall * 0.07 + uSkyRefl * 0.12, fcDark);
        // AFK night walls are nearly black (compare wide 22h); far faces even darker so glow is the silhouette
        float fcWallK = mix(1.0, mix(0.14, 0.08, fcFar), fcDark);
        diffuseColor.rgb = mix(fcWall * fcSp * (0.8 + 0.2 * smoothstep(0.0, 1.5, vWxW.y)) * fcWallK, fcGlass, fcWin);
        // at night: which windows are lit (more as it deepens; a crown and the shop fronts more than the floors between)
        // (flats fill in through the evening and stay; offices light up early and empty late; the crown and the shop
        // fronts are lit more; all in all about two windows in five)
        // (round 4: AFK City at night is a dark city with sparse lights, about a quarter of the windows, more low down and early)
        float fcLow = 1.0 + 0.7 * (1.0 - smoothstep(0.0, 7.0, vWxW.y));
        float fcOff = 0.3 * smoothstep(0.0, 0.45, uNightF) * (1.0 - 0.45 * smoothstep(0.6, 1.0, uNightF)) * fcLow;
        float fcProb = fcStyle > 3.5 ? fcOff * 0.9 : fcStyle > 2.5 ? mix(0.2, 0.5, uNightF) : fcStyle > 1.5 ? mix(0.35, 0.7, uNightF) : fcCurtain ? fcOff : mix(0.04, 0.17, smoothstep(0.0, 0.7, uNightF)) * fcLow;
        // (far off, no single window is told apart: the share lit stands for them, so there is no speckle)
        // offices: whole floors are lit or dark (a few windows apart); flats and shops: rooms of two windows, most of them
        // soft edges (not hard step): a hair of camera motion must not flip panes on and off (owner, 2026-12-11);
        // the thresholds are round 4's (a quarter lit, rooms, the coarse share far off); far softens more so skyline
        // glow is a warm mass, not salt-and-pepper (AFK night / owner 2026-12-11)
        // night: hard step lit/dark from seed — soft thresholds were salt-pepper that crawled (owner 2026-12-11)
        float fcNightLit = smoothstep(0.15, 0.4, uNightF);
        float fcE = mix(0.09, 0.16, fcFar) * (1.0 - fcNightLit);
        float fcOn3 = mix(smoothstep(0.03 + fcE, 0.03 - fcE, fcH2), step(fcH2, 0.03), fcNightLit);
        float fcOn80 = mix(smoothstep(0.8 + fcE, 0.8 - fcE, fcH2), step(fcH2, 0.8), fcNightLit);
        float fcFl = mix(smoothstep(fcProb * 1.1 + fcE, fcProb * 1.1 - fcE, fcHf), step(fcHf, fcProb * 1.1), fcNightLit);
        float fcOnP = mix(smoothstep(fcProb * 0.5 + fcE, fcProb * 0.5 - fcE, fcH2), step(fcH2, fcProb * 0.5), fcNightLit);
        float fcOnR = mix(smoothstep(fcProb + fcE, fcProb - fcE, fcHr) * smoothstep(0.88 + fcE, 0.88 - fcE, fcH2), step(fcHr, fcProb) * step(fcH2, 0.88), fcNightLit);
        float fcRm = mix(smoothstep(0.85 + fcE, 0.85 - fcE, fcH3), step(fcH3, 0.85), fcNightLit);
        float fcLitD = fcCurtain ? mix(fcOn3, fcOn80, fcFl) : mix(fcOnP, fcOnR, fcRm);
        float fcCoarse = uFacadeLite > 0.5 ? fcProb : mix(smoothstep(fcProb * 0.9 + fcE, fcProb * 0.9 - fcE, fcHc) * 0.7, step(fcHc, fcProb * 0.9) * 0.7, fcNightLit);
        float fcMass = fcProb * 0.85;
        float fcLit = mix(fcLitD, mix(fcCoarse, fcMass, smoothstep(0.45, 0.95, fcFar)), fcFar) * fcWin;
        vec3 fcAmber = mix(vec3(1.0, 0.76, 0.46), vec3(1.0, 0.87, 0.64), fcH1);
        float fcPk = fract(vFacade.w * 5.3);
        vec3 fcCrown = fcPk < 0.55 ? vec3(1.0, 0.86, 0.6) : fcPk < 0.8 ? vec3(1.0, 0.7, 0.36) : fcPk < 0.93 ? vec3(0.86, 0.93, 1.0) : vec3(0.5, 0.86, 1.0);
        // soft cool-white mix (hard step(0.93) blinked as hashes crossed the threshold)
        float fcCool = smoothstep(0.9, 0.97, fcH3) * (1.0 - fcFar);
        vec3 fcCol = fcStyle > 1.5 && fcStyle < 2.5 ? fcCrown : mix(fcAmber, vec3(0.86, 0.92, 1.0), max(fcCool, 0.02 * fcFar));
        // near glow capped — over-bright centre made panes "pulse" under camera motion
        float fcGlow = mix(mix(0.6, 1.15, fcCenter), 1.05, fcFar) * mix(0.78 + 0.4 * fcH1, 0.95, fcFar);
        fcEmit = fcLit * fcCol * fcGlow * (fcStyle > 1.5 && fcStyle < 2.5 ? 0.75 : 0.68);
        fcEmit += fcLitD * fcBleed * fcCol * mix(0.35, 0.05, fcFar);
        // far faces get a faint floor of city glow so mass never goes dead black beside the heroes
        fcEmit += fcCol * 0.04 * fcFar * fcDark * vFacade.z;
        // the street's light spilling up the walls, warm, fading by the sixth tile
        fcEmit += vec3(1.0, 0.55, 0.2) * 0.06 * (1.0 - smoothstep(0.0, 7.0, vWxW.y)) * fcDark;
        } // day/dusk grid (night uses solid wall + mass glow above)
      }`,
    )
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.2, fcWin);')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += fcEmit * smoothstep(0.06, 0.5, uNightF) * 1.15;');
}

/** Add the wind to a material's vertex shader: higher vertices move more, each instance at its own moment. */
function addSway(shader: WebGLProgramParametersWithUniforms, shared: Shared): void {
  shader.uniforms.uTime = shared.time;
  shader.uniforms.uSway = shared.sway;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uSway;')
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec2 swayAt = instanceMatrix[3].xz;
      #else
        vec2 swayAt = vec2(0.0);
      #endif
      float swayH = max(0.0, position.y);
      // stronger crown sway (owner 2026-12-11 AFK palms "cành lá đung đưa")
      float swayK = uSway * swayH * swayH * 0.055;
      float swayP = uTime * 1.45 + swayAt.x * 0.7 + swayAt.y * 0.45;
      transformed.x += sin(swayP) * swayK;
      transformed.z += cos(swayP * 0.85 + 1.3) * swayK * 0.7;`,
    );
}

/**
 * The water (owner, 2026-11-26: "sao biển/nước xấu vậy", next to pictures of a cosier game's ponds). How deep a point
 * is comes from its vertex colour: the terrain paints the water from WATER_SHALLOW at the shoreline to WATER_DEEP a
 * couple of tiles out (terrain.ts waterAt), so the shader can read the depth back off the colour without an attribute
 * of its own. From it: clear water at the shore (the sandy bed, the fish and the pebbles show through) going deeper
 * and more opaque out in the middle; a soft bright rim where the water meets the land, with small waves lapping in;
 * and a slow web of light over the surface (caustics), never the lattice of round dots it had before.
 */
function addWater(shader: WebGLProgramParametersWithUniforms, shared: Shared): void {
  shader.uniforms.uTime = shared.time;
  shader.uniforms.uSway = shared.sway;
  shader.uniforms.uNight = shared.night;
  shader.uniforms.uMoon = shared.moon;
  shader.uniforms.uShallow = { value: WATER_SHALLOW };
  shader.uniforms.uDeep = { value: WATER_DEEP };
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uSway;\nvarying vec3 vWorld;')
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float wv = sin(position.x * 3.1 + uTime * 1.4) * 0.5 + sin(position.z * 2.7 - uTime * 1.1) * 0.5;
      transformed.y += wv * 0.012 * uSway;`,
    )
    .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uSway;\nuniform float uNight;\nuniform vec4 uMoon;\nuniform vec3 uShallow;\nuniform vec3 uDeep;\nvarying vec3 vWorld;')
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      // how deep: read back off the colour the terrain painted (shallow at the shore, deep out in the middle)
      vec3 dd = uDeep - uShallow;
      float depth = clamp(dot(diffuseColor.rgb - uShallow, dd) / max(dot(dd, dd), 1e-5), 0.0, 1.0);
      float tt = uTime * uSway;
      vec3 glint = mix(vec3(1.0, 0.99, 0.94), vec3(0.42, 0.47, 0.72), uNight);
      // a slow web of light: warped crossing waves, bright only where they cancel out (thin lines, no dots)
      vec2 q = vWorld.xz * 1.25;
      q += 0.5 * vec2(sin(q.y * 1.3 + tt * 0.45), sin(q.x * 1.1 - tt * 0.38));
      float web = abs(sin(q.x * 2.2 + tt * 0.32) + sin(q.y * 2.0 - tt * 0.27) + sin((q.x + q.y) * 1.35 + tt * 0.22));
      float caustic = pow(clamp(1.0 - web * 0.6, 0.0, 1.0), 6.0);
      diffuseColor.rgb += caustic * glint * mix(0.26, 0.1, depth);
      // the rim where the water meets the land, a little in and out, and small waves lapping towards it
      float lap = 0.03 * sin(tt * 1.5 + vWorld.x * 0.8 + vWorld.z * 0.6);
      float rim = 1.0 - smoothstep(0.02, 0.11, depth + lap);
      float waves = smoothstep(0.72, 1.0, sin(depth * 26.0 - tt * 2.0 + sin(vWorld.x * 0.7 + vWorld.z * 0.5) * 1.5)) * (1.0 - smoothstep(0.08, 0.3, depth));
      float foam = max(rim, waves * 0.5);
      diffuseColor.rgb = mix(diffuseColor.rgb, glint, foam * 0.88);
      // clear at the shore, deeper out
      diffuseColor.a = clamp(mix(0.34, 0.86, smoothstep(0.0, 0.9, depth)) + foam * 0.5, 0.0, 1.0);
      // the moon: its light reflected off small slanted wavelets towards the eye, a scatter of glints that gathers
      // into a path on the side the moon is on (the wavelets lean up to about 30 degrees, so a path shows from most
      // ways the camera turns, thicker towards the moon)
      float moonGlint = 0.0;
      if (uMoon.w > 0.001) {
        vec3 eyeDir = normalize(cameraPosition - vWorld);
        vec2 g = vWorld.xz * 2.4;
        float mt = tt * 0.55;
        vec3 wn = normalize(vec3(sin(g.x * 1.7 + mt) * 0.3 + sin(g.y * 2.9 - mt * 1.3) * 0.3, 1.7, sin(g.y * 1.9 + mt * 0.8) * 0.3 + sin(g.x * 3.1 - mt) * 0.3));
        float lobe = pow(max(dot(reflect(-eyeDir, wn), uMoon.xyz), 0.0), 60.0);
        // (a twinkle: a wavelet catches it and lets it go; most of the water is dark between)
        float tw = smoothstep(0.3, 0.95, sin(g.x * 5.3 + mt * 2.3) * sin(g.y * 4.7 - mt * 1.9));
        // and a soft silver sheen where the flat water would mirror the moon: the path the glints lie along
        float sheen = pow(max(dot(reflect(-eyeDir, vec3(0.0, 1.0, 0.0)), uMoon.xyz), 0.0), 7.0);
        moonGlint = (lobe * tw * 1.4 + sheen * 0.3) * uMoon.w * smoothstep(0.05, 0.4, depth);
        diffuseColor.a = max(diffuseColor.a, min(1.0, moonGlint * 1.5));
      }`,
    )
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(0.86, 0.9, 1.0) * moonGlint * 1.7;');
}

export function makeMaterials(): Materials {
  const shared: Shared = { time: { value: 0 }, sway: { value: 1 }, night: { value: 0 }, holes: { value: [new Vector4(), new Vector4()] }, holeFloor: { value: [0, 0] }, tunnel: { value: [new Vector4(0, 0, 0, 0), new Vector4(0, 0, 0, 0)] }, weather: makeWeatherUniforms(), facadeLite: { value: 0 }, glowWin: { value: 0 }, moon: { value: new Vector4(0, 1, 0, 0) }, glint: { value: new Vector4(0, 1, 0, 0) }, glintColour: { value: new Color(1, 1, 1) }, winVar: { value: 0 } };
  // dithering OFF — three's default screen dither crawled as salt-and-pepper on night walls (owner 2026-12-11)
  const std = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, dithering: false });
  std.onBeforeCompile = (s) => {
    addHoles(s, shared);
    addWeather(s, shared.weather, { wet: true, shade: true, mist: true });
    addFacade(s, shared);
  };
  std.customProgramCacheKey = () => 'town-std-nightflat7';
  const hot = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, emissive: '#fff4dc', emissiveIntensity: 0.14, dithering: false });
  hot.onBeforeCompile = (s) => {
    addHoles(s, shared);
    addWeather(s, shared.weather, { wet: true, shade: true, mist: true });
    addFacade(s, shared);
  };
  hot.customProgramCacheKey = () => 'town-hot-nightflat7';
  const faded = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false, dithering: false });
  const glassList: { mat: MeshStandardMaterial; glow: number }[] = [];
  let night = 0;
  const paintGlass = (m: MeshStandardMaterial, glow: number) => {
    m.color.copy(GLASS_DAY).lerp(GLASS_NIGHT, night);
    m.emissive.copy(GLOW);
    m.emissiveIntensity = (0.08 + night * 1.6) * glow;
  };
  // one material per glow step (a twentieth): places with the same share of lines lit share their glass
  const glass = (glow: number) => {
    const g = Math.round(Math.max(0, Math.min(1, glow)) * 20) / 20;
    const hit = glassList.find((e) => e.glow === g);
    if (hit) return hit.mat;
    const mat = new MeshStandardMaterial({ color: C.glass, roughness: 0.25, metalness: 0.05 });
    mat.onBeforeCompile = (s) => addWindows(s, shared);
    mat.customProgramCacheKey = () => 'town-glass';
    glassList.push({ mat, glow: g });
    paintGlass(mat, g);
    return mat;
  };
  const bulb = new MeshStandardMaterial({ color: '#fff4d6', emissive: GLOW, emissiveIntensity: 0.2, roughness: 0.4 });
  const sway = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
  sway.onBeforeCompile = (s) => {
    addSway(s, shared);
    addHoles(s, shared);
    addWeather(s, shared.weather, { shade: true, mist: true });
  };
  sway.dithering = false;
  sway.customProgramCacheKey = () => 'town-sway-nightflat7';
  const water = new MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.0, transparent: true, opacity: 1, depthWrite: false });
  water.onBeforeCompile = (s) => {
    addWater(s, shared);
    addWeather(s, shared.weather, { mist: true });
  };
  water.customProgramCacheKey = () => 'town-water';
  const sea = makeSeaMaterial(shared);
  const fish = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, metalness: 0 });
  fish.onBeforeCompile = (s) => {
    s.uniforms.uTime = shared.time;
    s.uniforms.uSway = shared.sway;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uSway;\nattribute vec3 aSwim;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float ang = uTime * aSwim.y * max(uSway, 0.15) + aSwim.z;
        // the tail swishes
        transformed.z += sin(uTime * 7.0 + aSwim.z * 3.0) * 0.35 * max(0.0, -transformed.x) * max(uSway, 0.15);
        // nose along the circle's way round
        float face = ang + 1.5707963 * sign(aSwim.y);
        float fc = cos(face);
        float fs = sin(face);
        transformed = vec3(fc * transformed.x - fs * transformed.z, transformed.y, fs * transformed.x + fc * transformed.z);
        transformed += vec3(cos(ang), 0.0, sin(ang)) * aSwim.x;`,
      );
  };
  fish.customProgramCacheKey = () => 'town-fish';
  const halo = new MeshBasicMaterial({ color: '#ffcf7a', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  const all: Material[] = [std, hot, faded, bulb, sway, water, sea, fish, halo];
  return {
    shared,
    std,
    hot,
    faded,
    glass,
    bulb,
    sway,
    water,
    sea,
    fish,
    halo,
    setNight: (k) => {
      night = k;
      shared.night.value = k;
      for (const g of glassList) paintGlass(g.mat, g.glow);
      bulb.emissiveIntensity = 0.15 + k * 2.4;
      halo.opacity = 0.55 * Math.max(0, (k - 0.3) / 0.7);
    },
    dispose: () => {
      for (const m of all) m.dispose();
      for (const g of glassList) g.mat.dispose();
      glassList.length = 0;
    },
  };
}
