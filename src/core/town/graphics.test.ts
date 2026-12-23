import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_TEST_DEVICE, device } from './graphicsTestDevice';
import { GFX_CHOICES, GFX_LEVELS, _resetGfx, flagsFor, isSoftwareGpu, getGfxChoice, levelForDevice, levelFromGpu, parseGfx, pixelRatioFor, resolveGfx, setGfxChoice } from './graphics';
import { DEVICE_LOCAL_KEYS, KEYS } from '../storage';

describe('the stored choice', () => {
  it('is auto unless it is one of the five', () => {
    expect(parseGfx(undefined)).toBe('auto');
    expect(parseGfx(null)).toBe('auto');
    expect(parseGfx(3)).toBe('auto');
    expect(parseGfx({})).toBe('auto');
    expect(parseGfx('HIGH')).toBe('auto');
    expect(parseGfx('ultra ')).toBe('auto');
    for (const c of GFX_CHOICES) expect(parseGfx(c)).toBe(c);
  });

  it('stays on this device: never synced, never in a backup', () => {
    expect(DEVICE_LOCAL_KEYS.has(KEYS.graphics)).toBe(true);
  });

  beforeEach(() => _resetGfx());
  it('is remembered for the session even where storage is blocked', () => {
    setGfxChoice('low');
    expect(getGfxChoice()).toBe('low');
    setGfxChoice('nonsense' as never);
    expect(getGfxChoice()).toBe('auto');
  });
});

describe('what each level turns on', () => {
  it('grows from Thấp to Rất cao, never the other way', () => {
    const f = GFX_LEVELS.map((l) => flagsFor(l));
    for (let i = 1; i < f.length; i++) {
      expect(f[i].pixelRatioMax).toBeGreaterThanOrEqual(f[i - 1].pixelRatioMax);
      expect(f[i].pixelRatioMin).toBeGreaterThanOrEqual(f[i - 1].pixelRatioMin);
      expect(f[i].shadowSize).toBeGreaterThanOrEqual(f[i - 1].shadowSize);
      expect(f[i].treeShare).toBeGreaterThanOrEqual(f[i - 1].treeShare);
      expect(f[i].grassShare).toBeGreaterThanOrEqual(f[i - 1].grassShare);
      expect(Number(f[i].leafyNear)).toBeGreaterThanOrEqual(Number(f[i - 1].leafyNear));
      expect(f[i].farCityReach).toBeGreaterThanOrEqual(f[i - 1].farCityReach);
      expect(Number(f[i].nightGlow)).toBeGreaterThanOrEqual(Number(f[i - 1].nightGlow));
      expect(Number(f[i].shadows)).toBeGreaterThanOrEqual(Number(f[i - 1].shadows));
      expect(Number(f[i].grade)).toBeGreaterThanOrEqual(Number(f[i - 1].grade));
      expect(Number(f[i].antialias)).toBeGreaterThanOrEqual(Number(f[i - 1].antialias));
      expect(Number(f[i].seaLandmarks)).toBeGreaterThanOrEqual(Number(f[i - 1].seaLandmarks));
    }
  });

  it('keeps Thấp light (no shadows, one pixel per pixel) and Rất cao rich (more pixels than the screen has)', () => {
    const low = flagsFor('low');
    expect(low.shadows).toBe(false);
    expect(low.pixelRatioMax).toBeLessThanOrEqual(1);
    const ultra = flagsFor('ultra');
    expect(ultra.pixelRatioMin).toBeGreaterThan(1);
    expect(pixelRatioFor(ultra, 1)).toBeGreaterThan(1);
    expect(pixelRatioFor(flagsFor('low'), 3)).toBe(1);
  });

  it('draws at the screen\'s own ratio inside the level\'s range, and survives a nonsense one', () => {
    const high = flagsFor('high');
    expect(pixelRatioFor(high, 1.25)).toBe(1.25);
    expect(pixelRatioFor(high, 3)).toBe(2);
    expect(pixelRatioFor(high, 0)).toBe(1);
    expect(pixelRatioFor(high, Number.NaN)).toBe(1);
  });

  it('gives a copy: changing it does not change the level', () => {
    const a = flagsFor('high');
    a.shadows = false;
    expect(flagsFor('high').shadows).toBe(true);
  });
});

describe('Tự động: a level from the device', () => {
  it('knows a few GPUs by name', () => {
    expect(levelFromGpu('')).toBeNull();
    expect(levelFromGpu('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)')).toBe('min');
    expect(levelFromGpu('ANGLE (Microsoft, Microsoft Basic Render Driver (0x0000008C) Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe('min');
    expect(levelFromGpu('ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe('ultra');
    expect(levelFromGpu('ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)')).toBe('ultra');
    expect(levelFromGpu('ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)')).toBe('high');
    expect(levelFromGpu('Apple GPU')).toBe('medium');
    expect(levelFromGpu('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe('low');
    expect(levelFromGpu('ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe('high');
    expect(levelFromGpu('Mali-G52')).toBe('low');
    expect(levelFromGpu('Some GPU nobody heard of')).toBeNull();
  });

  it('puts a strong desktop on Rất cao and a weak laptop on Thấp', () => {
    expect(levelForDevice(device({ gpu: 'NVIDIA GeForce RTX 3060', cores: 12, memoryGb: 8 }))).toBe('ultra');
    expect(levelForDevice(device({ gpu: 'Intel(R) UHD Graphics 620', cores: 4, memoryGb: 4 }))).toBe('low');
  });

  it('never starts a phone above Vừa, and a very big screen of dots no higher than Cao', () => {
    expect(levelForDevice(device({ gpu: 'NVIDIA GeForce RTX 3060', phone: true }))).toBe('medium');
    expect(levelForDevice(device({ gpu: 'Apple M2', dpr: 3 }))).toBe('high');
  });

  it('is held down by little memory or few cores, whatever the GPU says', () => {
    expect(levelForDevice(device({ gpu: 'NVIDIA GeForce RTX 3060', memoryGb: 2 }))).toBe('low');
    expect(levelForDevice(device({ gpu: 'NVIDIA GeForce RTX 3060', memoryGb: 4 }))).toBe('medium');
    expect(levelForDevice(device({ gpu: 'NVIDIA GeForce RTX 3060', cores: 2 }))).toBe('low');
    expect(levelForDevice(device({ gpu: 'NVIDIA GeForce RTX 3060', cores: 4 }))).toBe('high');
  });

  it('trusts an unknown GPU on a roomy machine to Cao, otherwise Vừa', () => {
    expect(levelForDevice(device({ gpu: '', cores: 16, memoryGb: 8 }))).toBe('high');
    expect(levelForDevice(device({ gpu: '', cores: 6, memoryGb: 8 }))).toBe('medium');
    expect(levelForDevice(device({ gpu: '', cores: null, memoryGb: null }))).toBe('medium');
  });

  it('turns a choice into a level: auto asks the device, the rest mean themselves', () => {
    const weak = device({ gpu: 'Intel(R) UHD Graphics 620', cores: 4, memoryGb: 4 });
    expect(resolveGfx('auto', weak)).toBe('low');
    expect(resolveGfx('ultra', weak)).toBe('ultra');
    expect(resolveGfx('low', DEFAULT_TEST_DEVICE)).toBe('low');
  });
});

describe('the software level: Tự động on a machine where the CPU draws', () => {
  const WARP = 'ANGLE (Microsoft, Microsoft Basic Render Driver (0x0000008C) Direct3D11 vs_5_0 ps_5_0, D3D11)';

  it('recognises the renderers that are the CPU', () => {
    expect(isSoftwareGpu(WARP)).toBe(true);
    expect(isSoftwareGpu('SwiftShader Device (Subzero)')).toBe(true);
    expect(isSoftwareGpu('llvmpipe (LLVM 15.0.7, 256 bits)')).toBe(true);
    expect(isSoftwareGpu('ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe(false);
    expect(isSoftwareGpu('')).toBe(false);
  });

  it('is where Tự động lands, whatever the cores and memory say', () => {
    expect(resolveGfx('auto', device({ gpu: WARP, cores: 16, memoryGb: 8 }))).toBe('min');
    expect(resolveGfx('auto', device({ gpu: WARP, phone: true }))).toBe('min');
  });

  it('is never a choice of its own: a chosen level is kept, even on the CPU', () => {
    expect(GFX_CHOICES).not.toContain('min');
    expect(resolveGfx('medium', device({ gpu: WARP }))).toBe('medium');
  });

  it('is lighter than Thấp in every lever: a quarter of the pixels, no shadows, AA or grade, fewer trees, a frame cap', () => {
    const min = flagsFor('min');
    const low = flagsFor('low');
    expect(min.pixelRatioMax).toBeLessThanOrEqual(0.5);
    expect(min.pixelRatioMax).toBeLessThan(low.pixelRatioMin);
    expect(min.shadows || min.antialias || min.grade || min.seaLandmarks).toBe(false);
    expect(min.treeShare).toBeLessThan(low.treeShare);
    expect(min.grassShare).toBeLessThan(low.grassShare);
    // (the leaves of a near tree are the heavier shape: the two lightest levels go without)
    expect(min.leafyNear || low.leafyNear).toBe(false);
    expect(min.farCityReach).toBeLessThan(low.farCityReach);
    expect(min.frameCap).toBe(30);
    expect(min.facadeLite).toBe(true);
    // a desktop draws 60 at most (Rất cao as many as the screen shows); none has the cheap facade
    for (const l of ['low', 'medium', 'high'] as const) expect(flagsFor(l).frameCap).toBe(60);
    expect(flagsFor('ultra').frameCap).toBe(0);
    // a phone draws fewer frames: that is what heats it
    for (const l of ['low', 'medium'] as const) expect(flagsFor(l, { phone: true }).frameCap).toBe(30);
    for (const l of ['high', 'ultra'] as const) expect(flagsFor(l, { phone: true }).frameCap).toBe(60);
    expect(flagsFor('min', { phone: true }).frameCap).toBe(30);
    expect(flagsFor('medium', { phone: false }).frameCap).toBe(60);
    for (const l of ['low', 'medium', 'high', 'ultra'] as const) expect(flagsFor(l).facadeLite).toBe(false);
    // a phone takes the cheap facade at Thấp / Vừa (less pixel work, less heat), never at Cao and up
    for (const l of ['low', 'medium'] as const) expect(flagsFor(l, { phone: true }).facadeLite).toBe(true);
    for (const l of ['high', 'ultra'] as const) expect(flagsFor(l, { phone: true }).facadeLite).toBe(false);
  });
});
