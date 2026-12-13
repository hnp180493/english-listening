// The 3D town and Westbay on a machine without a graphics card (owner, 2026-12-11: his work machine has only
// "Microsoft Basic Render Driver", the CPU draws; afkcity.com plays there, "làm đi"). Such a browser has WebGL 2, but
// through a software renderer: the town is not drawn by default there (the list of residents instead), and the flat
// page offers "Vẫn thử vẽ 3D". The choice is remembered on this browser, with the frames a second measured in the
// first seconds of each place (so we learn what such a machine gets). A hardware GPU never sees any of it.
//
// Stored per browser (KEYS.soft3d, device-local: never synced nor in a backup). The decision is pure and tested.

import { KEYS, loadJSON, onAppWrite, saveJSON } from '../storage';

/** What the browser can draw with: a graphics card, only a software renderer (the CPU), or no WebGL 2 at all. */
export type WebglSupport = 'gpu' | 'software' | 'none';

/** What the town's page shows: the 3D stage, the list with the offer to draw anyway, or the list alone. */
export type StageMode = 'stage' | 'offer' | 'flat';

/**
 * The page's choice. `flatAsked`: a dev build's `?r=flat`; `softAsked`: a dev or probe build's `?r=soft` (draws on a
 * software renderer as if chosen).
 */
export function stageModeFor(support: WebglSupport, optedIn: boolean, flatAsked = false, softAsked = false): StageMode {
  if (flatAsked || support === 'none') return 'flat';
  if (support === 'gpu') return 'stage';
  return optedIn || softAsked ? 'stage' : 'offer';
}

export type SoftPlace = 'town' | 'city';

/** The frames a second measured in a place's first seconds, at a level, when (ms since 1970). */
export interface SoftFps {
  fps: number;
  level: string;
  at: number;
}

export interface Soft3d {
  /** "Vẫn thử vẽ 3D" chosen on this browser. */
  on: boolean;
  fps: Partial<Record<SoftPlace, SoftFps>>;
}

/** Below this many frames a second (measured over the first seconds) the stage suggests the list, once. */
export const SOFT_SLOW_FPS = 12;

const EMPTY: Soft3d = { on: false, fps: {} };

/** Anything stored → a state (unknown fields dropped, wrong ones ignored). */
export function parseSoft3d(raw: unknown): Soft3d {
  if (!raw || typeof raw !== 'object') return { on: false, fps: {} };
  const r = raw as { on?: unknown; fps?: unknown };
  const fps: Soft3d['fps'] = {};
  if (r.fps && typeof r.fps === 'object') {
    for (const place of ['town', 'city'] as const) {
      const f = (r.fps as Record<string, unknown>)[place] as Partial<SoftFps> | undefined;
      if (f && typeof f.fps === 'number' && Number.isFinite(f.fps) && typeof f.at === 'number') fps[place] = { fps: f.fps, level: typeof f.level === 'string' ? f.level : '', at: f.at };
    }
  }
  return { on: r.on === true, fps };
}

let cache: Soft3d | null = null;
const listeners = new Set<() => void>();

export function getSoft3d(): Soft3d {
  if (cache === null) cache = parseSoft3d(loadJSON<unknown>(KEYS.soft3d, EMPTY));
  return cache;
}

function put(next: Soft3d): void {
  cache = next;
  // a blocked storage keeps it for this session (the cache)
  saveJSON(KEYS.soft3d, next);
  for (const fn of [...listeners]) fn();
}

/** "Vẫn thử vẽ 3D" (true) or back to the list (false). */
export function setSoft3dOn(on: boolean): void {
  const s = getSoft3d();
  if (s.on !== on) put({ ...s, on });
}

/** The frames a second of a place's first seconds (the last measurement of each place is kept). */
export function recordSoftFps(place: SoftPlace, fps: number, level: string, at = Date.now()): void {
  const s = getSoft3d();
  put({ ...s, fps: { ...s.fps, [place]: { fps: Math.round(fps * 10) / 10, level, at } } });
}

let hooked = false;
export function subscribeSoft3d(fn: () => void): () => void {
  if (!hooked) {
    hooked = true;
    // "Xóa dữ liệu" removes the key outside this module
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
export function _resetSoft3d(): void {
  cache = null;
}
