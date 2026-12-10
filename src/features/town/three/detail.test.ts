import { describe, expect, it } from 'vitest';
import { autoTier, DETAIL_SPECS, lighter, parseDetailPick, tierFor, type DeviceHints } from './detail';

const pc = (o: Partial<DeviceHints> = {}): DeviceHints => ({ cores: 8, memoryGb: 8, mobile: false, gpu: '', ...o });

describe('detail tiers', () => {
  it('get lighter from high to low on every count', () => {
    const [h, m, l] = [DETAIL_SPECS.high, DETAIL_SPECS.medium, DETAIL_SPECS.low];
    for (const k of ['pixelRatio', 'shadowPeople', 'fullMotion'] as const) {
      expect(h[k]).toBeGreaterThan(m[k]);
      expect(m[k]).toBeGreaterThan(l[k]);
    }
    expect([h.shadows, m.shadows, l.shadows]).toEqual(['high', 'low', 'off']);
    expect(l.springs).toBe(false);
    expect(l.farEvery).toBeGreaterThanOrEqual(m.farEvery);
  });

  it('parses a stored pick, anything else is auto', () => {
    expect(parseDetailPick('low')).toBe('low');
    expect(parseDetailPick('high')).toBe('high');
    for (const junk of [undefined, null, 'ultra', 3, {}]) expect(parseDetailPick(junk)).toBe('auto');
  });

  it('auto starts from the device', () => {
    expect(autoTier(pc({ gpu: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)' }))).toBe('high');
    expect(autoTier(pc({ gpu: 'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)' }))).toBe('medium');
    expect(autoTier(pc({ gpu: 'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11)' }))).toBe('medium');
    expect(autoTier(pc({ cores: 4, gpu: 'ANGLE (NVIDIA, GeForce GTX 1050)' }))).toBe('low');
    expect(autoTier(pc({ memoryGb: 4 }))).toBe('low');
    expect(autoTier(pc({ mobile: true, gpu: 'Apple GPU' }))).toBe('medium');
    expect(autoTier(pc({ mobile: true, cores: 4 }))).toBe('low');
    // a name the browser hides: by the threads
    expect(autoTier(pc({ cores: 12 }))).toBe('high');
    expect(autoTier(pc({ cores: 6 }))).toBe('medium');
    // unknown everything (0): not taken as small
    expect(autoTier(pc({ cores: 0, memoryGb: 0 }))).toBe('medium');
  });

  it('a pick is held; auto is the device start', () => {
    expect(tierFor('low', pc({ gpu: 'RTX 4090' }))).toBe('low');
    expect(tierFor('auto', pc({ gpu: 'RTX 4090' }))).toBe('high');
    expect([lighter('high'), lighter('medium'), lighter('low')]).toEqual(['medium', 'low', null]);
  });
});
