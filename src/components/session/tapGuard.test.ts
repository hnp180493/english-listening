import { describe, expect, it } from 'vitest';
import { TAP_GUARD_MS, tapTooSoon } from './tapGuard';

describe('tapTooSoon', () => {
  it('drops the second tap of a double tap', () => {
    expect(tapTooSoon(1000, 1000 + 170, 1)).toBe(true);
    expect(tapTooSoon(1000, 1000 + 170, 2)).toBe(true);
  });

  it('lets through the first tap, a later one, and every key press', () => {
    expect(tapTooSoon(0, 100, 1)).toBe(false);
    expect(tapTooSoon(1000, 1000 + TAP_GUARD_MS, 1)).toBe(false);
    expect(tapTooSoon(1000, 1050, 0)).toBe(false);
  });
});
