import { describe, expect, it } from 'vitest';
import { doorOf, PUNCH_AT, rageStep, startRage } from './roadRage';

describe('a driver held too long', () => {
  it('gets out on the door side, walks up, punches, and goes back', () => {
    const car = { x: 10, y: 10 };
    const door = doorOf(car, 0);
    expect(door.y).toBeLessThan(car.y);
    let rage = startRage(3, car, 0);
    const player = { x: door.x, y: door.y - 1.4 };
    let struck = false;
    let done = false;
    for (let i = 0; i < 80 && !done; i++) {
      const step = rageStep(rage, 0.1, player, () => true);
      rage = step.rage;
      struck = struck || step.struck;
      done = step.done;
      if (step.shove) {
        expect(step.shove.y).toBeLessThan(player.y);
      }
    }
    expect(struck).toBe(true);
    expect(done).toBe(true);
    expect(rage.punchT).toBeGreaterThanOrEqual(PUNCH_AT);
  });

  it('gives up and walks back if the learner is already far from the car', () => {
    let rage = startRage(1, { x: 4, y: 4 }, 0);
    let done = false;
    for (let i = 0; i < 40 && !done; i++) {
      const step = rageStep(rage, 0.1, { x: 4, y: 20 }, () => true);
      rage = step.rage;
      done = step.done;
      expect(step.struck).toBe(false);
    }
    expect(done).toBe(true);
  });
});
