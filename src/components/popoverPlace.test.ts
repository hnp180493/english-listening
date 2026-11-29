import { describe, expect, it } from 'vitest';
import { shiftInto } from './popoverPlace';

describe('shiftInto', () => {
  const span = { left: 100, right: 500 };
  it('leaves a panel that fits where it is', () => {
    expect(shiftInto(120, 480, span)).toBe(0);
  });
  it("moves a panel that runs past the left edge to the right (the talk panel's hearts)", () => {
    expect(shiftInto(-60, 240, span)).toBe(160);
  });
  it('moves a panel that runs past the right edge to the left', () => {
    expect(shiftInto(300, 620, span)).toBe(-120);
  });
  it('never pushes the left edge out when the panel is wider than the span', () => {
    expect(shiftInto(120, 560, { left: 110, right: 400 })).toBe(-10);
  });
});
