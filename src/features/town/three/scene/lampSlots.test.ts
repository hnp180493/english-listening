import { describe, expect, it } from 'vitest';
import type { Lamp } from './layout';
import { emptySlots, LAMP_FADE_S, stepLampSlots } from './lampSlots';

const lamp = (x: number): Lamp => ({ x, y: 2, z: 0, k: 1 });

describe('lamp lights follow the walker without a pop (owner, 2026-12-11: "lập loè")', () => {
  it('a new lamp fades in over LAMP_FADE_S, never at full strength at once', () => {
    const a = lamp(0);
    const slots = emptySlots(2);
    stepLampSlots(slots, [a], 1 / 60);
    expect(slots[0]).toMatchObject({ lamp: a, k: 0 });
    stepLampSlots(slots, [a], 1 / 60);
    expect(slots[0].k).toBeCloseTo(1 / 60 / LAMP_FADE_S);
    for (let i = 0; i < 60; i++) stepLampSlots(slots, [a], 1 / 60);
    expect(slots[0].k).toBe(1);
  });

  it('no light ever changes strength by more than one frame of fade, while the nearest lamps change under a walker', () => {
    const lamps = Array.from({ length: 12 }, (_, i) => lamp(i * 3));
    const slots = emptySlots(3);
    const dt = 1 / 60;
    let prev = slots.map((s) => ({ lamp: s.lamp, k: s.k }));
    for (let f = 0; f < 60 * 12; f++) {
      const x = f * 0.05; // walking along the row of lamps
      const near = [...lamps].sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x)).slice(0, 3);
      stepLampSlots(slots, near, dt);
      slots.forEach((s, i) => {
        const p = prev[i];
        // the light where it hangs: a lamp's strength steps by at most one frame's fade
        if (s.lamp === p.lamp) expect(Math.abs(s.k - p.k)).toBeLessThanOrEqual(dt / LAMP_FADE_S + 1e-9);
        // a light only moves when it is dark, and arrives dark
        else {
          expect(p.k).toBeLessThanOrEqual(dt / LAMP_FADE_S + 1e-9);
          expect(s.k).toBe(0);
        }
      });
      prev = slots.map((s) => ({ lamp: s.lamp, k: s.k }));
    }
    // by the end, the lamps nearest the walker are lit
    expect(slots.filter((s) => s.k > 0.9).length).toBeGreaterThan(0);
  });

  it('a lamp that stays near keeps its light (no flicker when the near list is reordered)', () => {
    const a = lamp(0);
    const b = lamp(5);
    const slots = emptySlots(2);
    for (let i = 0; i < 100; i++) stepLampSlots(slots, i % 2 ? [a, b] : [b, a], 0.05);
    expect(slots.map((s) => s.k)).toEqual([1, 1]);
    expect(new Set(slots.map((s) => s.lamp))).toEqual(new Set([a, b]));
  });
});
