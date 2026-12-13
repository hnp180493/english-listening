import { describe, expect, it } from 'vitest';
import { BRAWL_SWINGS, brawlStep, startBrawl, type Brawl, type BrawlEvent } from './streetBrawl';
import { doorOf } from './fight';
import { STREET_BRAWL } from '../../../data/city/brawlLines';

const car = { x: 10, y: 10 };
const heading = 0;

function run(b0: Brawl, secs: number, them: () => { x: number; y: number } | null): { b: Brawl; events: BrawlEvent[] } {
  let b = b0;
  const events: BrawlEvent[] = [];
  for (let t = 0; t < secs && b.phase !== 'done'; t += 1 / 30) {
    const s = brawlStep(b, 1 / 30, them());
    b = s.brawl;
    events.push(...s.events);
  }
  return { b, events };
}

describe('a driver and a passer-by come to blows', () => {
  it('the driver walks up, they trade punches in turn, and the driver goes back to the car', () => {
    const { b, events } = run(startBrawl(3, 'kit', car, heading), 30, () => ({ x: 12, y: 10.5 }));
    expect(events[0]).toBe('squareUp');
    const punches = events.filter((e) => e === 'driverPunch' || e === 'theirPunch');
    expect(punches).toHaveLength(BRAWL_SWINGS);
    expect(punches[0]).toBe('driverPunch');
    expect(punches[1]).toBe('theirPunch');
    expect(events).toContain('over');
    expect(b.phase).toBe('done');
    const door = doorOf(car, heading);
    expect(Math.hypot(b.x - door.x, b.y - door.y)).toBeLessThan(0.05);
  });

  it('the passer-by gone (inside, walked off): no punches, the driver goes back', () => {
    const { b, events } = run(startBrawl(3, 'kit', car, heading), 10, () => null);
    expect(events).not.toContain('driverPunch');
    expect(b.phase).toBe('done');
  });

  it('lines for both sides, the passer-by marked as such', () => {
    expect(STREET_BRAWL.some((l) => l.who === 'them')).toBe(true);
    expect(STREET_BRAWL.some((l) => !l.who)).toBe(true);
  });
});
