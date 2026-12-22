import type { Material } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { toonUpkeep } from './toonUpkeep';

const toon = (o: object = {}) => ({ opacity: 1, alphaTest: 0, map: null, update: vi.fn(), ...o });
const run = (m: object[], bound: object[] = []) => toonUpkeep(m as Material[], new Set(bound));

describe('the upkeep of toon materials', () => {
  it('does a still one once, and again when its look changes', () => {
    const m = toon();
    const tick = run([m]);
    for (let i = 0; i < 5; i++) tick(0.016);
    expect(m.update).toHaveBeenCalledTimes(1);
    m.opacity = 0.5;
    tick(0.016);
    tick(0.016);
    expect(m.update).toHaveBeenCalledTimes(2);
    (m as { map: unknown }).map = {};
    tick(0.016);
    expect(m.update).toHaveBeenCalledTimes(3);
  });
  it('does one that scrolls, or that an expression changes, every frame', () => {
    const scroll = toon({ uvAnimationScrollXSpeedFactor: 0.2 });
    const blush = toon();
    const tick = run([scroll, blush, {}], [blush]);
    for (let i = 0; i < 5; i++) tick(0.016);
    expect(scroll.update).toHaveBeenCalledTimes(5);
    expect(scroll.update).toHaveBeenCalledWith(0.016);
    expect(blush.update).toHaveBeenCalledTimes(5);
  });
});
