// "Đồ họa" of the 3D town and Westbay (owner, 2026-12-10: "cho thêm setting đồ hoạ đi, máy yếu chạy được thì đồ hoạ như
// cức à?"): so a strong machine is never held back to what a weak one can draw. Five choices: Tự động (the default: a
// level from the device, then the engine's own step down on slow frames) and Thấp / Vừa / Cao / Rất cao (the ceiling
// and the starting point; the slow-frame step down still works under it). Each level is a handful of real switches
// (flagsFor): the pixel ratio (Rất cao draws more pixels than the screen has), the shadows and their size, edge
// smoothing, the colour grade, how many trees and cars, the things out at sea.
//
// Pure and tested (graphics.test.ts). Stored per browser (KEYS.graphics, device-local: each machine has its own GPU,
// so it is never synced nor in a backup).

import { KEYS, loadJSON, onAppWrite, saveJSON } from '../storage';

export const GFX_CHOICES = ['auto', 'low', 'medium', 'high', 'ultra'] as const;
export type GfxChoice = (typeof GFX_CHOICES)[number];
/**
 * The levels drawn. 'min' ("Tối thiểu") is not a choice: "Tự động" lands there on a software renderer (no graphics
 * card: WARP / "Microsoft Basic Render", SwiftShader, llvmpipe), where the CPU draws every pixel (owner, 2026-12-11).
 */
export type GfxLevel = 'min' | Exclude<GfxChoice, 'auto'>;
export const GFX_LEVELS: readonly GfxLevel[] = ['min', 'low', 'medium', 'high', 'ultra'];

/** What a level turns on (every field is read by the engine or the scene; none is decoration). */
export interface GfxFlags {
  level: GfxLevel;
  /** The least / most pixels per CSS pixel the town is drawn at (the least above 1 draws more than the screen has). */
  pixelRatioMin: number;
  pixelRatioMax: number;
  shadows: boolean;
  /** The sun's shadow map, a side in pixels. */
  shadowSize: number;
  /** Edge smoothing of the canvas (fixed when the stage starts). */
  antialias: boolean;
  /** Westbay's colour grade by the hour (gold at dusk, cool at night); the village's is always on (three/scene/villageLight.ts). */
  grade: boolean;
  /** The share of the trees drawn (0 … 1). */
  treeShare: number;
  /** The trees near the camera wear every leaf (true), or all of them their light shape with fewer, bigger ones. */
  leafyNear: boolean;
  /** The share of the grass clumps and flowers drawn (0 … 1). */
  grassShare: number;
  /** How far out the far city (Westbay's blocks past the map's north and west sides) is drawn, in tiles from the map's edge. */
  farCityReach: number;
  /** A glow at night: a halo round every lit window, a pool of light under every lamp (both worlds), halos on the hero buildings' lights (Vừa and up). */
  nightGlow: boolean;
  /** Westbay's sea landmarks: the island, the ships, the turbines. */
  seaLandmarks: boolean;
  /** At most this many frames a second (0: as many as the screen shows). What heats a phone is drawing every screen
   * frame (120 on many), not one slow frame: flagsFor caps a phone harder. */
  frameCap: number;
  /** Westbay's towers: each window drawn (false) or only their average shade and glow (true, the cheap form). */
  facadeLite: boolean;
}

const FLAGS: Record<GfxLevel, GfxFlags> = {
  // the CPU draws every pixel: half the pixels each way (a quarter of the work, scaled up by the browser), 30 frames at most
  min: { level: 'min', pixelRatioMin: 0.5, pixelRatioMax: 0.5, shadows: false, shadowSize: 1024, antialias: false, grade: false, treeShare: 0.3, leafyNear: false, grassShare: 0.12, farCityReach: 16, nightGlow: false, seaLandmarks: false, frameCap: 30, facadeLite: true },
  low: { level: 'low', pixelRatioMin: 0.75, pixelRatioMax: 1, shadows: false, shadowSize: 1024, antialias: false, grade: false, treeShare: 0.5, leafyNear: false, grassShare: 0.2, farCityReach: 38, nightGlow: false, seaLandmarks: false, frameCap: 60, facadeLite: false },
  medium: { level: 'medium', pixelRatioMin: 1, pixelRatioMax: 1.5, shadows: true, shadowSize: 1024, antialias: true, grade: true, treeShare: 0.8, leafyNear: true, grassShare: 0.7, farCityReach: 64, nightGlow: true, seaLandmarks: true, frameCap: 60, facadeLite: false },
  high: { level: 'high', pixelRatioMin: 1, pixelRatioMax: 2, shadows: true, shadowSize: 2048, antialias: true, grade: true, treeShare: 1, leafyNear: true, grassShare: 1, farCityReach: 96, nightGlow: true, seaLandmarks: true, frameCap: 60, facadeLite: false },
  ultra: { level: 'ultra', pixelRatioMin: 1.5, pixelRatioMax: 2.5, shadows: true, shadowSize: 4096, antialias: true, grade: true, treeShare: 1, leafyNear: true, grassShare: 1, farCityReach: 120, nightGlow: true, seaLandmarks: true, frameCap: 0, facadeLite: false },
};

/**
 * What `level` turns on. On a phone the cap is lower (owner, 2026-12-17: "mobile chơi một lúc là bị nóng máy"):
 * Thấp / Vừa draw 30 frames a second, Cao / Rất cao 60; a desktop draws 60, Rất cao as many as the screen shows.
 * The game's pace never hangs on the cap: the sim runs on the time passed.
 */
export function flagsFor(level: GfxLevel, device: { phone?: boolean } = {}): GfxFlags {
  const f = { ...FLAGS[level] };
  if (device.phone && level !== 'min') {
    f.frameCap = level === 'high' || level === 'ultra' ? 60 : 30;
    // the towers' windows averaged from afar (the software level's cheap facade): less pixel work, less heat
    if (level === 'low' || level === 'medium') f.facadeLite = true;
  }
  return f;
}

/** The pixel ratio a screen of `dpr` is drawn at on this level. */
export function pixelRatioFor(f: GfxFlags, dpr: number): number {
  const d = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  return Math.max(f.pixelRatioMin, Math.min(f.pixelRatioMax, d));
}

/** Anything stored → a choice (unknown or wrong type → 'auto'). */
export function parseGfx(raw: unknown): GfxChoice {
  return typeof raw === 'string' && (GFX_CHOICES as readonly string[]).includes(raw) ? (raw as GfxChoice) : 'auto';
}

/** What the browser tells about the device (all of it may be missing). */
export interface DeviceInfo {
  /** The GPU's name as WebGL reports it (WEBGL_debug_renderer_info), '' when hidden. */
  gpu: string;
  dpr: number;
  /** navigator.deviceMemory (GB, capped at 8 by browsers), null when not reported. */
  memoryGb: number | null;
  cores: number | null;
  phone: boolean;
}

const LEVEL_ORDER: Record<GfxLevel, number> = { min: -1, low: 0, medium: 1, high: 2, ultra: 3 };
const atMost = (a: GfxLevel, b: GfxLevel): GfxLevel => (LEVEL_ORDER[a] <= LEVEL_ORDER[b] ? a : b);

/** The GPU's name says the CPU draws (WARP / "Microsoft Basic Render Driver", SwiftShader, llvmpipe, softpipe). */
export function isSoftwareGpu(gpu: string): boolean {
  return /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i.test(gpu);
}

/** A level from the GPU's name alone, or null when it says nothing. */
export function levelFromGpu(gpu: string): GfxLevel | null {
  const g = gpu.toLowerCase().replace(/\((r|tm)\)/g, '');
  if (!g) return null;
  if (isSoftwareGpu(g)) return 'min';
  if (/apple m\d/.test(g)) return /\bm[2-9]\b|max|pro|ultra/.test(g) ? 'ultra' : 'high';
  if (/apple (gpu|a\d)/.test(g)) return 'medium';
  if (/geforce (rtx|gtx 1[06]|gtx 9[0-9]0)|rtx|radeon rx (5[5-9]|[6-9])\d{2}|radeon pro|arc a[5-7]/.test(g)) return 'ultra';
  if (/geforce (gtx|mx)|radeon (rx|r[579])|quadro|arc|iris xe|iris pro|vega/.test(g)) return 'high';
  if (/adreno \(?tm\)? ?[78]\d\d/.test(g) || /immortalis|mali-g(7|9)\d/.test(g)) return 'medium';
  if (/intel.*(uhd|hd graphics|iris)|mali|adreno|powervr|videocore/.test(g)) return /iris xe|uhd graphics (7|8|9)\d\d/.test(g) ? 'medium' : 'low';
  return null;
}

/**
 * The level "Tự động" starts at on this device. A phone never starts above Vừa (heat, battery); little memory or few
 * cores hold it down; an unknown GPU on a roomy machine is trusted to Cao, otherwise Vừa. The engine still steps down
 * from here when frames are slow, and back up when they are easy.
 */
export function levelForDevice(d: DeviceInfo): GfxLevel {
  let level: GfxLevel = levelFromGpu(d.gpu) ?? (!d.phone && (d.cores ?? 4) >= 8 && (d.memoryGb ?? 4) >= 8 ? 'high' : 'medium');
  if (d.phone) level = atMost(level, 'medium');
  if (d.memoryGb !== null && d.memoryGb <= 2) level = atMost(level, 'low');
  else if (d.memoryGb !== null && d.memoryGb <= 4) level = atMost(level, 'medium');
  if (d.cores !== null && d.cores <= 2) level = atMost(level, 'low');
  else if (d.cores !== null && d.cores <= 4) level = atMost(level, 'high');
  // a screen of three or more device pixels per CSS pixel has a lot to draw
  if (d.dpr >= 3) level = atMost(level, 'high');
  // the CPU draws: nothing above the software level, whatever the rest says
  if (isSoftwareGpu(d.gpu)) level = 'min';
  return level;
}

/** The level a choice means on this device. */
export function resolveGfx(choice: GfxChoice, d: DeviceInfo): GfxLevel {
  return choice === 'auto' ? levelForDevice(d) : choice;
}

/** Reads the device from the browser (the GPU name through a throwaway WebGL context; '' where it is hidden). */
export function readDevice(): DeviceInfo {
  const nav = typeof navigator === 'undefined' ? null : (navigator as Navigator & { deviceMemory?: number });
  let gpu = '';
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    if (gl && ext) gpu = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    gpu = '';
  }
  const ua = nav?.userAgent ?? '';
  return {
    gpu,
    dpr: typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1,
    memoryGb: typeof nav?.deviceMemory === 'number' ? nav.deviceMemory : null,
    cores: typeof nav?.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : null,
    phone: /android|iphone|ipad|ipod|mobile/i.test(ua) || (typeof window !== 'undefined' && 'ontouchstart' in window && Math.min(window.screen?.width ?? 1024, window.screen?.height ?? 1024) < 600),
  };
}

// ── the stored choice (this browser only) ──

let cache: GfxChoice | null = null;
const listeners = new Set<() => void>();

export function getGfxChoice(): GfxChoice {
  if (cache === null) cache = parseGfx(loadJSON<unknown>(KEYS.graphics, 'auto'));
  return cache;
}

export function setGfxChoice(choice: GfxChoice): void {
  cache = parseGfx(choice);
  // a blocked storage keeps the choice for this session (the cache)
  saveJSON(KEYS.graphics, cache);
  for (const fn of [...listeners]) fn();
}

let hooked = false;
export function subscribeGfx(fn: () => void): () => void {
  if (!hooked) {
    hooked = true;
    // "Xóa dữ liệu" removes the key outside setGfxChoice
    onAppWrite((key) => {
      if (key !== '*') return;
      cache = null;
      for (const l of [...listeners]) l();
    });
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** For tests. */
export function _resetGfx(): void {
  cache = null;
}
