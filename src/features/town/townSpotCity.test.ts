import { afterEach, describe, expect, it, vi } from 'vitest';
import { KEYS, saveJSON } from '../../core/storage';
import { cityAddress, opensCity } from './townSpot';

// QA BUG-13: a bare #/town whose last street spot was in Westbay still opens Westbay (a reload, the menu's "Thị trấn"
// from Westbay), and the address is put right to #/town?at=city.

function stubWindow() {
  const map = new Map<string, string>();
  vi.stubGlobal('window', {
    localStorage: { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) },
    addEventListener: () => {},
  });
}

const spot = (map: 'town' | 'city') => ({ map, x: 10, y: 10, heading: 0, yaw: 0, zoom: 1, at: 1 });

describe('a bare #/town after Westbay', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('opens Westbay and says so in the address', () => {
    stubWindow();
    saveJSON(KEYS.townSpot, spot('city'));
    expect(opensCity({})).toBe(true);
    expect(cityAddress({})).toEqual({ at: 'city' });
    expect(cityAddress({ r: 'soft' })).toEqual({ r: 'soft', at: 'city' });
  });

  it('leaves the address alone when it already says Westbay, decides itself, or the last spot was the town', () => {
    stubWindow();
    saveJSON(KEYS.townSpot, spot('city'));
    expect(cityAddress({ at: 'city' })).toBeNull();
    expect(cityAddress({ from: 'city' })).toBeNull();
    saveJSON(KEYS.townSpot, spot('town'));
    expect(cityAddress({})).toBeNull();
  });
});
