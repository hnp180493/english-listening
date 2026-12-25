// The few materials of the 3D town, shared by everything: the vertex-coloured standard material of all merged
// geometry, the glass of windows and the bulbs of lamps (they glow at night), the swaying material of trees, tufts
// and flowers, and the animated water. Time and sway come in as shared uniforms set once a frame.

import { AdditiveBlending, BackSide, Color, Vector2, Vector4, DoubleSide, LineBasicMaterial, MeshBasicMaterial, MeshStandardMaterial, type IUniform, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { C } from './palette3d';
import { addWeather, makeWeatherUniforms, type WeatherUniforms } from './weather3d';
import { makeSeaMaterial } from './sea';
import { MOVE_VERTEX } from './motion';
import { addSurface } from './surfaces';
import { addGrassShade, addGround, makeGroundUniforms, type GroundUniforms } from './groundMap';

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
  /**
   * The sky the sea mirrors (sea.ts, seaLook.ts seaSkyLook; world3d.ts setSky sets it from the dome): the vault
   * overhead and at the horizon (linear), the dawn/dusk band (rgb linear, w = how strong) and the sun's bearing on the
   * ground (x, z unit).
   */
  seaSky: { top: IUniform<Color>; low: IUniform<Color>; glow: IUniform<Vector4>; sun: IUniform<Vector2> };
  /**
   * The lit city the night sea mirrors as streaks (sea.ts; seaLook.ts cityLightLook / cityLightStrength; world3d.ts
   * sets it): at = centre x, z, reach, skyline height; k = how strong now (0 by day).
   */
  cityLight: { at: IUniform<Vector4>; k: IUniform<number> };
}

/** The water's colour at the shoreline and out in the middle (terrain.ts paints between them; the shader reads it back). */
export const WATER_SHALLOW = new Color(C.waterShallow);
export const WATER_DEEP = new Color(C.waterDeep);

export interface Materials {
  shared: Shared;
  /** Every merged thing: colours in the vertices. */
  std: MeshStandardMaterial;
  /** The ground: grass, lanes, the square and the shade at the foot of things, painted over plain quads (groundMap.ts). */
  ground: MeshStandardMaterial;
  /** Its two textures and where the round square is (terrain.ts sets them). */
  groundMap: GroundUniforms;
  /**
   * The same again, for what is drawn as many instances (the traffic, the birds). One material on single meshes and on
   * instances both made three look its program up again at every change between them, twice a frame and more
   * (docs/town.md §52).
   */
  stdMany: MeshStandardMaterial;
  /** The same, a little brighter (under the pointer). */
  hot: MeshStandardMaterial;
  /** The same, see-through (a house in front of the player). */
  faded: MeshStandardMaterial;
  /** Window glass: blue by day, warm light at night (emissive set per place by its lit share). */
  glass: (glow: number) => MeshStandardMaterial;
  /** Lamp bulbs, the cinema's marquee, string lights: glow at night. */
  bulb: MeshStandardMaterial;
  /** Plants in a mesh of their own (a bought blossom tree, flower beds): sway with the wind. */
  sway: MeshStandardMaterial;
  /**
   * The trees (nature.ts buildTrees): the sway, and each tree's own colour (its instance colour) on the crown only, the
   * trunk left brown (the geometry's `aBark` = 1), so a crown can turn gold or rust without a red trunk.
   */
  tree: MeshStandardMaterial;
  /** Blades of grass and flowers (foliage.ts): one triangle thin, both sides lit as the ground they stand on. */
  grass: MeshStandardMaterial;
  /** The small water of props (a fountain, a well, the creek above the falls). */
  water: MeshStandardMaterial;
  /** The sea and the lakes (terrain.ts, backdrop.ts): coloured by the distance from land in its vertex colour (sea.ts). */
  sea: MeshStandardMaterial;
  /** The fish under the lakes' surface: each swims a circle round its instance's place (aSwim: radius, speed, phase). */
  fish: MeshStandardMaterial;
  /** Soft additive halos round lamps at night and fireflies. */
  halo: MeshBasicMaterial;
  /**
   * Thin cables drawn as lines (the bay bridge's stays): pale steel by day, dark by night, see-through so that from afar
   * the many of them read as a light fan (draw them after the sea, CABLE_ORDER).
   */
  cable: LineBasicMaterial;
  /** Set the night amount (0..1) everywhere it shows. */
  setNight: (k: number) => void;
  dispose: () => void;
}

const GLASS_DAY = new Color(C.glass);
const GLASS_NIGHT = new Color('#3b3f6b');
const GLOW = new Color(C.glow);
export const CABLE_DAY = new Color('#d3d8de');
export const CABLE_NIGHT = new Color('#3e4555');
/** How solid the cables are by day and by night (a dark line over the dark sea needs more of itself to show). */
export const CABLE_OPACITY_DAY = 0.45;
export const CABLE_OPACITY_NIGHT = 0.85;
/** Cables are drawn after the sea (2, see-through and not in the depth buffer), so the sea doesn't cover them. */
export const CABLE_ORDER = 3;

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
      // floor slabs and night sparkle. Uniforms/varyings kept so the engine can still write them.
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
 * Zoom-in shimmer (owner 2026-12-11): distance-scaled window density, fwidth mullion floor, settle AA,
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
}
// how much of [x - w/2, x + w/2] lies on the part [a, b] of each unit cell: a window (or a mullion) averaged over the
// pixel's own width, so a window drawn smaller than a pixel is its share, never a pixel flipping on and off
float fcInt(float x, float a, float b) {
  return floor(x) * (b - a) + clamp(fract(x), a, b) - a;
}
float fcBox(float x, float a, float b, float w) {
  w = max(w, 1.0e-4);
  return (fcInt(x + 0.5 * w, a, b) - fcInt(x - 0.5 * w, a, b)) / w;
}`,
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      if (vFacade.x > 0.0 && vFaceU.y > 0.0) {
        // (owner, 2026-12-11: towers shimmered as the walker passed, wanting AFK City's mirrored glass.) The grid is
        // fixed on the wall: it used to grow and shrink with the camera's distance, so every step of the walker slid
        // and re-counted the windows. Windows and mullions are box-filtered over the pixel (fcBox), so a far face is
        // the windows' average by itself; a window's own numbers (lit, blinds, tint) fade to their means once it is a
        // few pixels wide (fcFar). The glass mirrors the sky by the angle it is seen at (brighter at a glance).
        float fcStyle = floor(vFacade.w + 0.001);
        bool fcCurtain = (fcStyle > 0.5 && fcStyle < 1.5) || fcStyle > 3.5;
        bool fcCrownStyle = fcStyle > 1.5 && fcStyle < 2.5;
        float fcLo = fcCurtain ? 0.11 : 0.2;
        float fcHi = fcCurtain ? 0.9 : 0.82;
        float fcSeed = fract(vFacade.w);
        // the numbers a window is picked by, as whole numbers: seed and face length come in interpolated, a hair different
        // at every pixel, and the hash turned that hair into a different window at every pixel, salt and pepper that
        // changed with each step of the camera (owner 2026-12-12: walls still flickered on zoom and walking)
        float fcSeedI = floor(fcSeed * 97.0 + 0.5);
        float fcLenI = floor(vFaceU.y * 4.0 + 0.5);
        // a curtain wall's frames are thick enough to read as a grid from afar (AFK City's towers), light by day
        float fcMx = fcCurtain ? max(0.1, (1.0 - vFacade.z) * 0.5) : max(0.05, (1.0 - vFacade.z) * 0.5);
        float fcNb = max(1.0, floor(vFaceU.y / vFacade.y * (fcCurtain ? 1.6 : 1.25) + 0.5));
        vec2 fcCell = vec2(vFaceU.x / vFaceU.y * fcNb, vWxW.y / (vFacade.x * 0.5));
        vec2 fcId = floor(fcCell);
        vec2 fcF = fract(fcCell);
        vec2 fcW = fwidth(fcCell);
        float fcFw = max(fcW.x, fcW.y);
        float fcHalo = 0.0;
        if (uFacadeLite > 0.5) {
          fcWin = (1.0 - 2.0 * fcMx) * (fcHi - fcLo);
          fcFw = 1.0;
        } else if (fcStyle > 3.5) {
          // diagrid: diamond panes between crossing members
          vec2 fcG = fcCell * 0.7;
          vec2 fcR = vec2(fcG.x + fcG.y, fcG.x - fcG.y);
          vec2 fcRw = fwidth(fcR);
          fcWin = fcBox(fcR.x, 0.09, 0.91, fcRw.x) * fcBox(fcR.y, 0.09, 0.91, fcRw.y);
          fcId = floor(fcR);
          fcF = fract(fcR);
          fcFw = max(fcRw.x, fcRw.y);
        } else {
          fcWin = fcBox(fcCell.x, fcMx, 1.0 - fcMx, fcW.x) * fcBox(fcCell.y, fcLo, fcHi, fcW.y);
          // (the halo's part of the cell kept inside [0, 1]: fcInt is only continuous there; past it, it jumped at every
          // cell edge and a pixel across one was a thin white line down the lit shop windows, owner 2026-12-12)
          if (uGlowWin > 0.5) fcHalo = max(0.0, fcBox(fcCell.x, max(0.0, fcMx - 0.18), min(1.0, 1.0 - fcMx + 0.18), fcW.x) * fcBox(fcCell.y, max(0.0, fcLo - 0.18), min(1.0, fcHi + 0.18), fcW.y) - fcWin);
        }
        // a window under about eight pixels starts to merge into its neighbours, under four it is their average (lit or
        // dark one by one, two-pixel windows were salt and pepper at night)
        float fcFar = uFacadeLite > 0.5 ? 1.0 : smoothstep(0.1, 0.25, fcFw);
        vec2 fcK = fcId + vec2(fcSeedI * 7.0, fcSeedI * 13.0 + fcLenI * 5.0);
        float fcH1 = fcHash(fcK);
        float fcH2 = fcHash(fcK + 17.3);
        float fcH3 = fcHash(fcK + 71.9);
        float fcHr = fcHash(vec2(floor(fcId.x / 3.0) + fcK.x - fcId.x, floor(fcId.y * 0.5) + fcK.y - fcId.y) + 133.7);
        float fcHf = fcHash(vec2(fcK.y - fcId.y, floor(fcId.y * 0.5)) + 7.7);
        // a thin darker line at each floor's slab, filtered like the windows
        float fcSlab = vWxW.y / vFacade.x;
        float fcSp = 1.0 - 0.12 * fcBox(fcSlab, 0.0, 0.08, fwidth(fcSlab));
        vec3 fcWall = diffuseColor.rgb;
        vec3 fcFrame = fcCurtain ? mix(fcWall, vec3(0.86, 0.89, 0.92), 0.5) : fcWall;
        // the glass: its own tint plus the sky it mirrors, more of the sky at a glancing angle (Fresnel)
        vec3 fcN = normalize(vWn);
        vec3 fcV = normalize(cameraPosition - vWxW);
        float fcFr = pow(1.0 - clamp(dot(fcN, fcV), 0.0, 1.0), 3.0);
        vec3 fcRv = reflect(-fcV, fcN);
        vec3 fcSky = uSkyRefl * mix(0.72, 1.22, clamp(fcRv.y * 0.5 + 0.5, 0.0, 1.0));
        // each pane catches the light a little differently (a mirror wall is never one flat colour); far off, the mean
        float fcPane = mix(0.84 + 0.32 * fcH1, 1.0, fcFar);
        vec3 fcGlass = fcCurtain
          ? (fcWall * 0.3 + vec3(0.03, 0.06, 0.1)) * 0.8 + fcSky * (0.6 + 0.7 * fcFr) * fcPane
          : fcWall * 0.2 + vec3(0.015, 0.025, 0.04) + fcSky * (0.3 + 0.45 * fcFr) * fcPane;
        // punched windows: some have their blinds down
        if (!fcCurtain) fcGlass = mix(fcGlass, fcWall * 0.85, 0.5 * mix(step(0.86, fcH2), 0.14, fcFar));
        // at night the walls take the night's dark and an unlit window is dark blue-grey glass with a little sky in it
        float fcDark = smoothstep(0.1, 0.7, uNightF);
        fcGlass = mix(fcGlass, vec3(0.03, 0.045, 0.08) + fcWall * 0.05 + fcSky * (0.12 + 0.3 * fcFr), fcDark);
        float fcWallK = mix(1.0, mix(0.14, 0.09, fcFar), fcDark);
        diffuseColor.rgb = mix(fcFrame * fcSp * (0.8 + 0.2 * smoothstep(0.0, 1.5, vWxW.y)) * fcWallK, fcGlass, fcWin);
        // at night: which windows are lit (round 4's shares, a fifth more since the owner's night references of 2026-12-18:
        // about a third, more low down and early; offices by
        // whole floors, flats and shops by rooms of two windows). Each is a step on a number fixed to that window,
        // so nothing flips while the camera moves; far off, the share lit stands for them.
        float fcLow = 1.0 + 0.7 * (1.0 - smoothstep(0.0, 7.0, vWxW.y));
        float fcOff = 0.36 * smoothstep(0.0, 0.45, uNightF) * (1.0 - 0.45 * smoothstep(0.6, 1.0, uNightF)) * fcLow;
        float fcProb = fcStyle > 3.5 ? fcOff * 0.9 : fcStyle > 2.5 ? mix(0.2, 0.5, uNightF) : fcStyle > 1.5 ? mix(0.35, 0.7, uNightF) : fcCurtain ? fcOff : mix(0.05, 0.21, smoothstep(0.0, 0.7, uNightF)) * fcLow;
        float fcOn3 = step(fcH2, 0.03);
        float fcOn80 = step(fcH2, 0.8);
        float fcFl = step(fcHf, fcProb * 1.1);
        float fcOnP = step(fcH2, fcProb * 0.5);
        float fcOnR = step(fcHr, fcProb) * step(fcH2, 0.88);
        float fcRm = step(fcH3, 0.85);
        float fcLitD = fcCurtain ? mix(fcOn3, fcOn80, fcFl) : mix(fcOnP, fcOnR, fcRm);
        float fcLit = mix(fcLitD, fcProb * 0.85, fcFar) * fcWin;
        vec3 fcAmber = mix(vec3(1.0, 0.76, 0.46), vec3(1.0, 0.87, 0.64), mix(fcH1, 0.5, fcFar));
        float fcPk = fract((fcStyle + fcSeedI / 97.0) * 5.3);
        vec3 fcCrown = fcPk < 0.55 ? vec3(1.0, 0.86, 0.6) : fcPk < 0.8 ? vec3(1.0, 0.7, 0.36) : fcPk < 0.93 ? vec3(0.86, 0.93, 1.0) : vec3(0.5, 0.86, 1.0);
        float fcCool = step(0.93, fcH3) * (1.0 - fcFar);
        vec3 fcCol = fcCrownStyle ? fcCrown : mix(fcAmber, vec3(0.86, 0.92, 1.0), fcCool);
        // a window's centre a little brighter than its edges, only while it is big enough to show it
        float fcCenter = pow(clamp((1.0 - abs(fcF.x - 0.5) * 2.0) * (1.0 - abs(fcF.y - 0.5) * 2.0), 0.0, 1.0), 1.4);
        float fcGlow = mix(mix(0.7, 1.1, fcCenter), 0.95, fcFar) * mix(0.8 + 0.35 * fcH1, 0.97, fcFar);
        fcEmit = fcLit * fcCol * fcGlow * (fcCrownStyle ? 0.75 : 0.68);
        fcEmit += fcLitD * fcHalo * fcCol * 0.3 * (1.0 - fcFar);
        // far faces keep a faint floor of city glow so the mass never goes dead black
        fcEmit += fcCol * 0.04 * fcFar * fcDark * vFacade.z;
        // the street's light spilling up the walls, warm, fading by the sixth tile
        fcEmit += vec3(1.0, 0.55, 0.2) * 0.06 * (1.0 - smoothstep(0.0, 7.0, vWxW.y)) * fcDark;
      } else if (vFacade.x < -1.5) {
        // a City Kit building (cityKit.ts): its panes are geometry, each with a number of its own (vFacade.y)
        float fcDark = smoothstep(0.1, 0.7, uNightF);
        if (vFacade.x > -2.5) {
          vec3 fcN = normalize(vWn);
          vec3 fcV = normalize(cameraPosition - vWxW);
          float fcFr = pow(1.0 - clamp(dot(fcN, fcV), 0.0, 1.0), 3.0);
          vec3 fcDay = diffuseColor.rgb * 0.5 + uSkyRefl * (0.28 + 0.6 * fcFr) * (0.85 + 0.3 * mix(vFacade.y, 0.5, smoothstep(0.04, 0.12, length(fwidth(vWxW)))));
          diffuseColor.rgb = mix(fcDay, vec3(0.03, 0.045, 0.08) + uSkyRefl * (0.12 + 0.3 * fcFr), fcDark);
          fcWin = 1.0;
          // (one share for every pane, whatever its height: by the pixel's own height a pane was cut across)
          float fcProb = 0.68 * smoothstep(0.0, 0.45, uNightF) * (1.0 - 0.4 * smoothstep(0.6, 1.0, uNightF));
          // panes under about three pixels give way to the average of lit and dark, or they would twinkle as the camera moves
          float fcFar = smoothstep(0.04, 0.12, length(fwidth(vWxW)));
          float fcNo = vFacade.z > 0.01 ? fcHash(vec2(floor(vFacade.y * 97.0 + 0.5), floor(vWxW.y / vFacade.z - 0.22))) : vFacade.y;
          fcEmit = mix(step(fcNo, fcProb), fcProb * 0.85, fcFar) * mix(vec3(1.0, 0.68, 0.34), vec3(1.0, 0.82, 0.56), mix(fract(fcNo * 37.0), 0.5, fcFar)) * (vFacade.z > 0.01 ? 0.42 : 0.75);
        } else {
          diffuseColor.rgb *= mix(1.0, 0.36, fcDark);
          fcEmit = vec3(1.0, 0.55, 0.2) * 0.05 * (1.0 - smoothstep(0.0, 7.0, vWxW.y)) * fcDark;
        }
      } else if (vFacade.x < -0.5) {
        // an accent light (Facades.accent: a lit strip round a roof's edge): a trim in its colour by day, its colour
        // glowing at night (2026-12-18, owner's night reference: lit tops and edges)
        // (a strip a few hundredths of a tile tall is under a pixel from afar, and a lit line under a pixel crawls and
        // twinkles as the camera moves: below about two pixels it dims to a faint trace, owner 2026-12-18 on flicker)
        float fcPx = max(length(fwidth(vWxW)), 1e-4);
        fcEmit = diffuseColor.rgb * 1.5 * mix(0.2, 1.0, smoothstep(0.8, 2.2, ${glf(ACCENT_STRIP)} / fcPx));
        diffuseColor.rgb *= mix(1.0, 0.3, smoothstep(0.1, 0.7, uNightF));
      }`,
    )
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.2, fcWin);')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += fcEmit * smoothstep(0.06, 0.5, uNightF) * 1.15;');
}

/** The pieces that move by the clock (motion.ts: cranes, a train, smoke), in the town's shared material. */
function addMotion(shader: WebGLProgramParametersWithUniforms, shared: Shared): void {
  shader.uniforms.uTime = shared.time;
  shader.uniforms.uSway = shared.sway;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec4 aMove;\nuniform float uTime;\nuniform float uSway;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + MOVE_VERTEX);
}

/** Add the wind to a material's vertex shader: higher vertices move more, each instance at its own moment. */
function addSway(shader: WebGLProgramParametersWithUniforms, shared: Shared, more = 1): void {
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
      // stronger crown sway (owner 2026-12-11 AFK palms)
      float swayK = uSway * swayH * swayH * ${glf(0.055 * more)};
      float swayP = uTime * 1.45 + swayAt.x * 0.7 + swayAt.y * 0.45;
      transformed.x += sin(swayP) * swayK;
      transformed.z += cos(swayP * 0.85 + 1.3) * swayK * 0.7;`,
    );
}

/**
 * The bulbs' light (2026-12-18, owner's night reference: red lights on the tall things, coloured lights): each glows in
 * its own vertex colour, not one warm white for all; a red one (aviation red: red, little green) pulses.
 *
 * The pulse is slow and soft on purpose (owner 2026-12-18: "mấy cái đèn đừng gây bug đó, từng có bug lấp loé nhức mắt"):
 * one smooth rise and fall every RED_PULSE_S seconds (a third of a hertz, far under the rates that strain the eye), never
 * dark and never a hard on/off, and every red light in step, so no light can split across two phases. Under reduced
 * motion (uSway 0) it holds still. `redPulse` is the same curve in TypeScript, for the tests.
 */
/** How tall a roof's lit strip is (midrise.ts ACCENT_H): the facade shader dims it once it is under about two pixels. */
export const ACCENT_STRIP = 0.035;
export const RED_PULSE_S = 3.2;
export const RED_PULSE_LOW = 0.35;
export const RED_PULSE_HIGH = 1.1;
export const RED_PULSE_STILL = 0.8;
/** The red lights' brightness at time t (seconds): a raised cosine squared, from RED_PULSE_LOW to RED_PULSE_HIGH. */
export function redPulse(t: number): number {
  const k = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / RED_PULSE_S);
  return RED_PULSE_LOW + (RED_PULSE_HIGH - RED_PULSE_LOW) * k * k;
}
/** A number as a GLSL float literal. */
const glf = (n: number) => {
  const r = Number(n.toFixed(4));
  return Number.isInteger(r) ? `${r}.0` : `${r}`;
};
export const BULB_VERTEX = /* glsl */ `
#include <worldpos_vertex>
vBulbW = (modelMatrix * vec4(transformed, 1.0)).xyz;
`;
export const BULB_LIGHT = /* glsl */ `
#include <emissivemap_fragment>
{
  float bRed = step(0.7, vColor.r) * (1.0 - smoothstep(0.18, 0.3, vColor.g));
  float bK = 0.5 - 0.5 * cos(6.2831853 * uTime / ${glf(RED_PULSE_S)});
  float bOn = ${glf(RED_PULSE_LOW)} + ${glf(RED_PULSE_HIGH - RED_PULSE_LOW)} * bK * bK;
  totalEmissiveRadiance *= vColor.rgb * mix(1.0, mix(${glf(RED_PULSE_STILL)}, bOn, uSway), bRed);
}
`;

/** Whether a bulb (linear vertex colour) is a red aviation light that blinks: the same test as BULB_LIGHT. */
export function isRedBulb(c: { r: number; g: number }): boolean {
  return c.r >= 0.7 && c.g < 0.24;
}

/**
 * The village's lamp glass (bulbs of C.glow, and no other yellow; 2026-12-23): milky by day, not a mustard ball, and amber
 * at night, not burnt out to white. Every other light keeps its own colour (string lights, paper lanterns, neon, the red
 * ones), and so does all of Westbay (uWinVar 1). `isLampGlass` is the same test in TypeScript, for the tests.
 */
const LAMP_AMBER = [0.62, 0.42, 0.22] as const;
const LAMP_GLOW = new Color(C.glow).toArray();
const LAMP_GLASS = /* glsl */ `
#include <color_fragment>
float lampK = (1.0 - uWinVar) * (1.0 - smoothstep(0.03, 0.09, distance(vColor.rgb, vec3(${LAMP_GLOW.map(glf).join(', ')}))));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.88, 0.78), 0.7 * (1.0 - uNight) * lampK);
`;
/** How far a bulb (linear vertex colour) is warm lamp glass, 0 … 1. */
export function isLampGlass(c: { r: number; g: number; b: number }): number {
  const step = (a: number, b: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  return 1 - step(0.03, 0.09, Math.hypot(c.r - LAMP_GLOW[0], c.g - LAMP_GLOW[1], c.b - LAMP_GLOW[2]));
}

function addBulb(shader: WebGLProgramParametersWithUniforms, shared: Shared): void {
  shader.uniforms.uTime = shared.time;
  shader.uniforms.uSway = shared.sway;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vBulbW;')
    .replace('#include <worldpos_vertex>', BULB_VERTEX);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uSway;\nvarying vec3 vBulbW;')
    .replace('#include <emissivemap_fragment>', BULB_LIGHT);
  shader.uniforms.uNight = shared.night;
  shader.uniforms.uWinVar = shared.winVar;
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float uNight;\nuniform float uWinVar;')
    .replace('#include <color_fragment>', LAMP_GLASS)
    .replace('totalEmissiveRadiance *= vColor.rgb *', `totalEmissiveRadiance *= vColor.rgb * mix(vec3(1.0), vec3(${LAMP_AMBER.map(glf).join(', ')}), uNight * lampK) *`);
}

/**
 * A tree's own colour on its crown only: the instance colour, not on the vertices the geometry marks as bark (nature.ts
 * treeGeometry `aBark`). Every tree geometry carries the attribute (0 where there is no trunk to keep).
 */
export const BARK_VERTEX = /* glsl */ `
#if defined( USE_COLOR_ALPHA )
  vColor = color;
#elif defined( USE_COLOR )
  vColor = vec4(color, 1.0);
#else
  vColor = vec4(1.0);
#endif
#ifdef USE_INSTANCING_COLOR
  vColor.rgb *= mix(instanceColor.rgb, vec3(1.0), aBark);
#endif
`;

function addBark(shader: WebGLProgramParametersWithUniforms): void {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float aBark;')
    .replace('#include <color_vertex>', BARK_VERTEX);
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
  const shared: Shared = { time: { value: 0 }, sway: { value: 1 }, night: { value: 0 }, holes: { value: [new Vector4(), new Vector4()] }, holeFloor: { value: [0, 0] }, tunnel: { value: [new Vector4(0, 0, 0, 0), new Vector4(0, 0, 0, 0)] }, weather: makeWeatherUniforms(), facadeLite: { value: 0 }, glowWin: { value: 0 }, moon: { value: new Vector4(0, 1, 0, 0) }, glint: { value: new Vector4(0, 1, 0, 0) }, glintColour: { value: new Color(1, 1, 1) }, winVar: { value: 0 }, seaSky: { top: { value: new Color(0, 0, 0) }, low: { value: new Color(0, 0, 0) }, glow: { value: new Vector4(0, 0, 0, 0) }, sun: { value: new Vector2(0, 1) } }, cityLight: { at: { value: new Vector4(0, 0, 1, 0) }, k: { value: 0 } } };
  // dithering OFF — three's default screen dither crawled as salt-and-pepper on night walls (owner 2026-12-11)
  const makeStd = (): MeshStandardMaterial => {
    const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, dithering: false });
    m.onBeforeCompile = (s) => {
      addHoles(s, shared);
      addWeather(s, shared.weather, { wet: true, shade: true, mist: true });
      addFacade(s, shared);
      addMotion(s, shared);
      addSurface(s);
    };
    m.customProgramCacheKey = () => 'town-std-surfaces2';
    return m;
  };
  const std = makeStd();
  const groundMap = makeGroundUniforms();
  const ground = new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, dithering: false });
  ground.onBeforeCompile = (s) => {
    addWeather(s, shared.weather, { wet: true, shade: true, mist: true });
    addGround(s, groundMap);
  };
  ground.customProgramCacheKey = () => 'town-ground1';
  const stdMany = makeStd();
  const hot = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, emissive: '#fff4dc', emissiveIntensity: 0.14, dithering: false });
  hot.onBeforeCompile = (s) => {
    addHoles(s, shared);
    addWeather(s, shared.weather, { wet: true, shade: true, mist: true });
    addFacade(s, shared);
    addSurface(s);
  };
  hot.customProgramCacheKey = () => 'town-hot-surfaces2';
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
  // (each bulb glows in its own vertex colour: the string lights' blue, green, pink and gold, the arena's cool ring, the
  // red lights on the tall things, which blink; addBulb)
  const bulb = new MeshStandardMaterial({ vertexColors: true, color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.2, roughness: 0.4 });
  bulb.onBeforeCompile = (s) => addBulb(s, shared);
  bulb.customProgramCacheKey = () => 'town-bulb-colour3';
  const sway = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
  sway.onBeforeCompile = (s) => {
    addSway(s, shared);
    addHoles(s, shared);
    addWeather(s, shared.weather, { shade: true, mist: true });
  };
  sway.dithering = false;
  sway.customProgramCacheKey = () => 'town-sway-nightflat7';
  // a leaf and a blade are one triangle thin: seen from both sides, always lit by the normal they carry
  const bothSides = (s: WebGLProgramParametersWithUniforms) => {
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  // (only the far side of a crown casts: thin leaves would speckle themselves with their own shadow)
  const tree = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: DoubleSide, shadowSide: BackSide, dithering: false });
  tree.onBeforeCompile = (s) => {
    addSway(s, shared);
    addBark(s);
    addHoles(s, shared);
    addWeather(s, shared.weather, { shade: true, mist: true });
    bothSides(s);
  };
  tree.customProgramCacheKey = () => 'town-tree-leafy1';
  const grass = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: DoubleSide, dithering: false });
  grass.onBeforeCompile = (s) => {
    addSway(s, shared, 1.6);
    // (wet too: in the rain the lawn round it goes dark; no puddles on petals)
    addWeather(s, shared.weather, { wet: true, puddles: false, shade: true, mist: true });
    addGrassShade(s, groundMap);
    bothSides(s);
  };
  grass.customProgramCacheKey = () => 'town-grass1';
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
  const cable = new LineBasicMaterial({ color: CABLE_DAY.clone(), transparent: true, opacity: CABLE_OPACITY_DAY, depthWrite: false });
  const all: Material[] = [std, ground, stdMany, hot, faded, bulb, sway, tree, grass, water, sea, fish, halo, cable];
  return {
    shared,
    std,
    ground,
    groundMap,
    stdMany,
    hot,
    faded,
    glass,
    bulb,
    sway,
    tree,
    grass,
    water,
    sea,
    fish,
    halo,
    cable,
    setNight: (k) => {
      night = k;
      shared.night.value = k;
      for (const g of glassList) paintGlass(g.mat, g.glow);
      bulb.emissiveIntensity = 0.15 + k * 2.4;
      halo.opacity = 0.55 * Math.max(0, (k - 0.3) / 0.7);
      cable.color.copy(CABLE_DAY).lerp(CABLE_NIGHT, k);
      cable.opacity = CABLE_OPACITY_DAY + (CABLE_OPACITY_NIGHT - CABLE_OPACITY_DAY) * k;
    },
    dispose: () => {
      for (const m of all) m.dispose();
      for (const g of glassList) g.mat.dispose();
      glassList.length = 0;
    },
  };
}
