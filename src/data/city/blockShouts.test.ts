import { describe, expect, it } from 'vitest';
import { BLOCK_HIT, BLOCK_OUT, BLOCK_SHOUTS, blockShout } from './blockShouts';

describe('a driver held in the lane', () => {
  it('swears, and the next line is not the one just said', () => {
    expect(BLOCK_SHOUTS.length).toBeGreaterThan(3);
    for (const s of [...BLOCK_SHOUTS, BLOCK_OUT, BLOCK_HIT]) {
      expect(s.text.length).toBeGreaterThan(8);
      expect(s.vi.length).toBeGreaterThan(4);
    }
    expect(BLOCK_SHOUTS.some((s) => /hell|idiot|deaf|damn/i.test(s.text))).toBe(true);
    const first = blockShout(2);
    expect(blockShout(2, first.id).id).not.toBe(first.id);
  });
});
