// The size of the town's / Westbay's stage the learner dragged it to (owner 2026-12-20: "màn hình game tao có thể tự
// do kéo thả để tăng kích thước chiều cao/rộng được không?"). A corner handle on a wide screen sets width and height
// together; the stage stays centred on the page column, so it can grow out past the column into the empty sides.
// Stored per browser (KEYS.townStageSize, device-local: a laptop and a big screen each keep their own size).
// Pure and tested (stageSize.test.ts); the handle is features/town/StageResize.tsx.
import { KEYS, loadJSON, removeKey, saveJSON } from '../storage';

export interface StageSize {
  w: number;
  h: number;
}

/** What the stage may fill: the page column's centre and the room on each side of it, the window's height. */
export interface StageRoom {
  /** x of the page column's centre (px from the window's left). */
  center: number;
  /** left edge of the main area (right of the sidebar) and the window's width. */
  left: number;
  right: number;
  /** the window's inner height. */
  height: number;
}

export const STAGE_MIN_W = 480;
export const STAGE_MIN_H = 400;
/** kept clear between the stage and the window's (or the sidebar's) edge, and below it for the page's own tail */
export const STAGE_EDGE = 16;
/** the room kept above the stage at most height (the page's title row stays one scroll away) */
export const STAGE_TOP_ROOM = 24;

/** The widest and tallest stage this room allows (never below the minimum). */
export function stageMax(room: StageRoom): StageSize {
  const half = Math.min(room.center - room.left, room.right - room.center) - STAGE_EDGE;
  return { w: Math.max(STAGE_MIN_W, Math.floor(half * 2)), h: Math.max(STAGE_MIN_H, Math.floor(room.height - STAGE_TOP_ROOM)) };
}

/** A size held inside the minimum and what the room allows, in whole pixels. */
export function clampStage(size: StageSize, room: StageRoom): StageSize {
  const max = stageMax(room);
  const fit = (v: number, lo: number, hi: number) => Math.round(Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo)));
  return { w: fit(size.w, STAGE_MIN_W, max.w), h: fit(size.h, STAGE_MIN_H, max.h) };
}

/**
 * The size while the corner is dragged by (dx, dy) from where it started: the stage is centred, so the corner follows
 * the pointer when the width grows by twice the move.
 */
export function dragStage(start: StageSize, dx: number, dy: number, room: StageRoom): StageSize {
  return clampStage({ w: start.w + 2 * dx, h: start.h + dy }, room);
}

function isSize(v: unknown): v is StageSize {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return typeof o.w === 'number' && typeof o.h === 'number' && Number.isFinite(o.w) && Number.isFinite(o.h) && o.w > 0 && o.h > 0;
}

/** The stored size, or null (the stage's own CSS size). */
export function loadStageSize(): StageSize | null {
  const v = loadJSON<unknown>(KEYS.townStageSize, null);
  return isSize(v) ? { w: Math.round(v.w), h: Math.round(v.h) } : null;
}

export function saveStageSize(size: StageSize | null): void {
  if (size) saveJSON(KEYS.townStageSize, { w: Math.round(size.w), h: Math.round(size.h) });
  else removeKey(KEYS.townStageSize);
}
