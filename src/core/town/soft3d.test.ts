import { beforeEach, describe, expect, it } from 'vitest';
import { DEVICE_LOCAL_KEYS, KEYS } from '../storage';
import { _resetSoft3d, getSoft3d, parseSoft3d, recordSoftFps, setSoft3dOn, SOFT_SLOW_FPS, stageModeFor } from './soft3d';

describe('what the town page shows (stageModeFor)', () => {
  it('a software renderer only: the list with the offer, until the learner chooses 3D', () => {
    expect(stageModeFor('software', false)).toBe('offer');
    expect(stageModeFor('software', true)).toBe('stage');
  });

  it('no WebGL 2 at all: the list, as before, whatever was chosen', () => {
    expect(stageModeFor('none', false)).toBe('flat');
    expect(stageModeFor('none', true)).toBe('flat');
  });

  it('a graphics card: the 3D stage, unchanged; the choice is not asked of it', () => {
    expect(stageModeFor('gpu', false)).toBe('stage');
    expect(stageModeFor('gpu', true)).toBe('stage');
  });

  it('a dev build can still force the list (?r=flat) or the stage (?r=soft)', () => {
    expect(stageModeFor('gpu', false, true)).toBe('flat');
    expect(stageModeFor('software', true, true)).toBe('flat');
    expect(stageModeFor('software', false, false, true)).toBe('stage');
    expect(stageModeFor('none', false, false, true)).toBe('flat');
  });
});

describe('the remembered choice', () => {
  beforeEach(() => {
    _resetSoft3d();
    setSoft3dOn(false);
    _resetSoft3d();
  });

  it('stays on this device: never synced, never in a backup', () => {
    expect(DEVICE_LOCAL_KEYS.has(KEYS.soft3d)).toBe(true);
  });

  it('is off until chosen, then on, then off again (the way back)', () => {
    expect(getSoft3d().on).toBe(false);
    setSoft3dOn(true);
    expect(getSoft3d().on).toBe(true);
    setSoft3dOn(false);
    expect(getSoft3d().on).toBe(false);
  });

  it('keeps the last fps of each place, with its level', () => {
    recordSoftFps('town', 14.26, 'min', 1000);
    recordSoftFps('city', 8, 'min', 2000);
    recordSoftFps('town', 17.04, 'min', 3000);
    expect(getSoft3d().fps).toEqual({ town: { fps: 17, level: 'min', at: 3000 }, city: { fps: 8, level: 'min', at: 2000 } });
    expect(getSoft3d().on).toBe(false);
  });

  it('reads nonsense as the empty state', () => {
    expect(parseSoft3d(null)).toEqual({ on: false, fps: {} });
    expect(parseSoft3d('x')).toEqual({ on: false, fps: {} });
    expect(parseSoft3d({ on: 'yes', fps: { town: { fps: 'fast', at: 1 }, city: { fps: 9, level: 3, at: 2 } } })).toEqual({ on: false, fps: { city: { fps: 9, level: '', at: 2 } } });
  });

  it('suggests the list under 12 frames a second', () => {
    expect(SOFT_SLOW_FPS).toBe(12);
  });
});
