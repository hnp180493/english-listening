import { describe, expect, it } from 'vitest';
import type { PlaceId } from '../../../data/townWorld';
import { AMBUSH_AGAIN_MS, AMBUSH_CALM_MS, ambushFocus, ambushOf, comeRound, mayAmbush } from './useAmbush';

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

describe('who comes and stands by the one courted', () => {
  const asked = (rivals?: string[], guests?: string[]) => {
    const calls: unknown[][] = [];
    const some = comeRound({ joinTalk: (...a) => void calls.push(a) }, 'cafe' as PlaceId, rivals, guests);
    return { some, calls };
  };
  it('the ones dated at once have it out; a guest of a date only stands there; nobody asks for nothing', () => {
    expect(asked(['clinic'], ['shop'])).toEqual({ some: true, calls: [['cafe', ['clinic'], true]] });
    expect(asked(undefined, ['shop'])).toEqual({ some: true, calls: [['cafe', ['shop']]] });
    expect(asked([], [])).toEqual({ some: false, calls: [] });
    expect(asked()).toEqual({ some: false, calls: [] });
  });
});
