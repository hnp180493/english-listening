import { describe, expect, it } from 'vitest';
import { NEXT_GUARD_MS, tooSoonAfterCheck } from './constants';

describe('Enter after a check goes on at once', () => {
  it('a quick second Enter (200 ms after the check) is not swallowed', () => {
    // the owner pressed Enter right after the check and nothing happened (2026-12-06): the guard was 450 ms
    expect(tooSoonAfterCheck(10_000, 10_200)).toBe(false);
    expect(NEXT_GUARD_MS).toBeLessThanOrEqual(150);
  });

  it('only a stray double-hit inside the guard is ignored; before any check nothing is', () => {
    expect(tooSoonAfterCheck(10_000, 10_000 + NEXT_GUARD_MS - 1)).toBe(true);
    expect(tooSoonAfterCheck(10_000, 10_000 + NEXT_GUARD_MS)).toBe(false);
    expect(tooSoonAfterCheck(0, 50)).toBe(false);
  });
});
