import { beforeEach, describe, expect, it } from 'vitest';
import { clampStage, dragStage, loadStageSize, saveStageSize, stageMax, STAGE_EDGE, STAGE_MIN_H, STAGE_MIN_W, type StageRoom } from './stageSize';
import { DEVICE_LOCAL_KEYS, KEYS } from '../storage';

// 1825 × 1216 window, sidebar to 264px, page column 378–1618 (the owner's screenshot, 2026-12-20)
const ROOM: StageRoom = { center: 998, left: 264, right: 1825, height: 1216 };

describe('stage size', () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    (globalThis as { window?: unknown }).window = { localStorage: {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
      key: (i: number) => [...m.keys()][i] ?? null,
      get length() {
        return m.size;
      },
    } };
  });

  it('may grow out to the nearer edge on both sides, and to the window height', () => {
    const max = stageMax(ROOM);
    expect(max.w).toBe(2 * (998 - 264 - STAGE_EDGE));
    expect(max.h).toBe(1216 - 24);
  });

  it('never goes below the minimum or above the room', () => {
    expect(clampStage({ w: 100, h: 100 }, ROOM)).toEqual({ w: STAGE_MIN_W, h: STAGE_MIN_H });
    expect(clampStage({ w: 5000, h: 5000 }, ROOM)).toEqual(stageMax(ROOM));
    expect(clampStage({ w: Number.NaN, h: 600 }, ROOM)).toEqual({ w: STAGE_MIN_W, h: 600 });
  });

  it('a corner dragged right grows the centred stage by twice the move, so the corner follows the pointer', () => {
    expect(dragStage({ w: 1240, h: 880 }, 50, 100, ROOM)).toEqual({ w: 1340, h: 980 });
    expect(dragStage({ w: 1240, h: 880 }, -200, -100, ROOM)).toEqual({ w: 840, h: 780 });
  });

  it('a tiny window still allows the minimum', () => {
    expect(stageMax({ center: 250, left: 0, right: 400, height: 300 })).toEqual({ w: STAGE_MIN_W, h: STAGE_MIN_H });
  });

  it('is kept per browser and cleared back to the CSS size', () => {
    expect(DEVICE_LOCAL_KEYS.has(KEYS.townStageSize)).toBe(true);
    expect(loadStageSize()).toBeNull();
    saveStageSize({ w: 1400.4, h: 900.6 });
    expect(loadStageSize()).toEqual({ w: 1400, h: 901 });
    saveStageSize(null);
    expect(loadStageSize()).toBeNull();
  });
});
