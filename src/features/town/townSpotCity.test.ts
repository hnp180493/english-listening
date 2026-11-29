import { afterEach, describe, expect, it, vi } from 'vitest';
import { KEYS, saveJSON } from '../../core/storage';
import { cityAddress, cityRefused, forgetCitySpot, mayBeInCity, opensCity, readTownSpot } from './townSpot';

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

// Owner, 2026-11-29: "tao tắt chế độ admin rồi sao vẫn ở thành phố vậy?": the real data opened #/town?at=city once (the
// back button after the admin mode was turned off), its own `town-spot` became Westbay, and it stayed there.
describe('Westbay only for a learner bus no. 9 runs for', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('the bus station built, or the admin sandbox: may be there; else not', () => {
    expect(mayBeInCity(true, false)).toBe(true);
    expect(mayBeInCity(false, true)).toBe(true);
    expect(mayBeInCity(false, false)).toBe(false);
  });

  it('refused: an address asking for Westbay, or a spot remembered there; never for one who may', () => {
    stubWindow();
    expect(cityRefused({ at: 'city' }, false)).toBe(true);
    expect(cityRefused({ at: 'city' }, true)).toBe(false);
    expect(cityRefused({}, false)).toBe(false);
    saveJSON(KEYS.townSpot, spot('city'));
    expect(cityRefused({}, false)).toBe(true);
    expect(cityRefused({}, true)).toBe(false);
  });

  it('an old spot in Westbay is forgotten, so the next bare #/town opens the town; a spot in the town is kept', () => {
    stubWindow();
    saveJSON(KEYS.townSpot, spot('city'));
    forgetCitySpot();
    expect(readTownSpot()).toBeNull();
    expect(opensCity({})).toBe(false);
    saveJSON(KEYS.townSpot, spot('town'));
    forgetCitySpot();
    expect(readTownSpot()?.map).toBe('town');
  });
});
