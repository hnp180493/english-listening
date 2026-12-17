import { describe, expect, it } from 'vitest';
import { OUTFIT_OF, hasOutfit, outfitFor, sceneOutfitOf } from './outfits';

describe('outfits', () => {
  it('Lily and Zoe have both a date and a home outfit', () => {
    for (const id of ['park', 'cinema']) for (const s of ['date', 'home'] as const) expect(hasOutfit(id, s)).toBe(true);
  });
  it('people with no drawn outfit keep what they wear', () => {
    expect(outfitFor('square', 'date')).toBeNull();
    expect(Object.keys(OUTFIT_OF).sort()).toEqual(['cinema', 'park']);
  });
  it('only date and home dress the body', () => {
    expect(sceneOutfitOf('date')).toBe('date');
    expect(sceneOutfitOf('home')).toBe('home');
    expect(sceneOutfitOf('wedding')).toBeNull();
    expect(sceneOutfitOf('everyday')).toBeNull();
  });
});
