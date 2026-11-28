import { describe, expect, it } from 'vitest';
import { approachForDelivery } from './deliveryWalk';

// QA BUG-07: the order is handed over only on arrival; no way there is not a wrong hand.

describe('approachForDelivery', () => {
  it('hands over only when the walk arrives', () => {
    let gave = 0;
    let arrive: (() => void) | null = null;
    const r = approachForDelivery(true, (then) => ((arrive = then), true), () => gave++);
    expect(r).toBe('walking');
    expect(gave).toBe(0);
    arrive!();
    expect(gave).toBe(1);
  });

  it('no way there: nothing handed over (no miss counted)', () => {
    let gave = 0;
    expect(approachForDelivery(true, () => false, () => gave++)).toBe('unreachable');
    expect(gave).toBe(0);
  });

  it('a walk given up never hands over', () => {
    let gave = 0;
    approachForDelivery(true, () => true, () => gave++);
    expect(gave).toBe(0);
  });

  it('the list without 3D (nobody walks): handed over at once', () => {
    let gave = 0;
    expect(approachForDelivery(false, () => true, () => gave++)).toBe('give');
    expect(gave).toBe(1);
  });
});
