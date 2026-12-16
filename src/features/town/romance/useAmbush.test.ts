import { describe, expect, it } from 'vitest';
import { AMBUSH_AGAIN_MS, AMBUSH_CALM_MS, ambushFocus, ambushOf, mayAmbush } from './useAmbush';

describe('the ones dated at once stop the learner in the street', () => {
  it('after a moment of calm; run away from, again a while later', () => {
    const now = 1_000_000_000;
    expect(mayAmbush(AMBUSH_CALM_MS - 1, 0, now)).toBe(false);
    expect(mayAmbush(AMBUSH_CALM_MS, 0, now)).toBe(true);
    expect(mayAmbush(AMBUSH_CALM_MS, now - AMBUSH_AGAIN_MS + 1, now)).toBe(false);
    expect(mayAmbush(AMBUSH_CALM_MS, now - AMBUSH_AGAIN_MS, now)).toBe(true);
  });

  it('the panel knows whose scene to begin, and an ordinary focus stays one', () => {
    expect(ambushOf(ambushFocus('cafe'))).toBe('cafe');
    expect(ambushOf('cafe')).toBeNull();
    expect(ambushOf(null)).toBeNull();
  });
});
