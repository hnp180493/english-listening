import { describe, expect, it } from 'vitest';
import { CITY_PLACES, CITY_ROWS } from '../../../data/cityWorld';
import { makeRoutes } from '../../../core/town/dispatchRoads';
import { AMBULANCE_NEAR, ambulanceCircles, ambulanceStep, besideAmbulance, insideAmbulance, parkedAmbulance } from './ambulance';

const straight = (_a: { x: number; y: number }, b: { x: number; y: number }) => [b];

describe('the hospital ambulance', () => {
  it('stays parked until there is a crash, then comes, waits, and carries the learner home', () => {
    const home = { x: 0, y: 0 };
    const crash = { x: 20, y: 0 };
    let amb = parkedAmbulance(home);
    expect(ambulanceStep(amb, 0.5, null, home, false, straight).amb.phase).toBe('parked');
    let arrived = false;
    for (let i = 0; i < 80 && amb.phase !== 'waiting'; i++) {
      amb = ambulanceStep(amb, 0.1, crash, home, false, straight).amb;
    }
    expect(amb.phase).toBe('waiting');
    expect(Math.hypot(crash.x - amb.x, crash.y - amb.y)).toBeLessThanOrEqual(AMBULANCE_NEAR + 0.05);
    for (let i = 0; i < 80 && !arrived; i++) {
      const step = ambulanceStep(amb, 0.1, crash, home, true, straight);
      amb = step.amb;
      arrived = step.arrived;
    }
    expect(arrived).toBe(true);
    expect(amb.phase).toBe('parked');
    expect(amb.x).toBe(home.x);
    expect(amb.y).toBe(home.y);
  });

  it('the bay at the hospital door has a road to a crash on Station Avenue', () => {
    const door = CITY_PLACES.find((p) => (p.id as string) === 'osei')!.door;
    const home = { x: door.x + 0.5, y: door.y + 0.5 };
    const route = makeRoutes(CITY_ROWS);
    const crash = { x: home.x - 8, y: home.y };
    expect(route(home, crash).length).toBeGreaterThan(0);
    let amb = parkedAmbulance(home);
    for (let i = 0; i < 120 && amb.phase !== 'waiting'; i++) amb = ambulanceStep(amb, 0.1, crash, home, false, route).amb;
    expect(amb.phase).toBe('waiting');
    expect(Math.hypot(crash.x - amb.x, crash.y - amb.y)).toBeLessThanOrEqual(AMBULANCE_NEAR + 0.2);
  });

  it('its circles cover the body, and a walker standing in the flank is stepped to the side', () => {
    const amb = { x: 10, y: 10, heading: 0 };
    const cs = ambulanceCircles(amb);
    expect(cs.length).toBe(3);
    expect(cs[0].x).toBeLessThan(10);
    expect(cs[2].x).toBeGreaterThan(10);
    expect(insideAmbulance({ x: 10, y: 10 }, amb)).toBe(true);
    expect(insideAmbulance({ x: 10, y: 11.4 }, amb)).toBe(false);
    const beside = besideAmbulance({ x: 10, y: 10.1 }, amb);
    expect(beside).not.toBeNull();
    expect(insideAmbulance(beside!, amb)).toBe(false);
    expect(besideAmbulance({ x: 10, y: 12 }, amb)).toBeNull();
  });
});
