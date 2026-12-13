import { describe, expect, it } from 'vitest';
import { ambulanceVehicleGeometry, CAR_SEAT_AT, CAR_STYLES, carSeatAt, policeVehicleGeometry, seatPlace, vehicleGeometry } from './vehicles3d';

describe('car silhouettes (owner 2026-12-11: xe nào cũng giống)', () => {
  it('builds eight different body styles without throwing', () => {
    expect(CAR_STYLES).toBe(8);
    expect(CAR_SEAT_AT).toHaveLength(CAR_STYLES);
    const sizes = [];
    for (let v = 0; v < CAR_STYLES; v++) {
      const g = vehicleGeometry('car', v);
      expect(g).toBeTruthy();
      sizes.push(g!.attributes.position.count);
      g!.dispose();
    }
    // every silhouette should not be a clone of the first (vertex counts diverge)
    const unique = new Set(sizes);
    expect(unique.size).toBeGreaterThanOrEqual(6);
  });

  it('same style different colour still builds', () => {
    const a = vehicleGeometry('car', 2)!;
    const b = vehicleGeometry('car', 2 + CAR_STYLES)!;
    expect(a.attributes.position.count).toBe(b.attributes.position.count);
    a.dispose();
    b.dispose();
  });

  it('pickup / van seat is in the cab, not the cargo (owner 2026-12-12 ngồi đằng sau)', () => {
    // style 5 = pickup (cab at +0.35); style 3 = van (cab at +0.5)
    expect(carSeatAt(5)).toBeGreaterThan(0.2);
    expect(carSeatAt(3)).toBeGreaterThan(0.3);
    const pick = seatPlace('car', 0, 5);
    expect(pick.x).toBeGreaterThan(0.2);
    expect(pick.x).toBeLessThan(0.55);
    const van = seatPlace('car', 0, 3);
    expect(van.x).toBeGreaterThan(0.35);
  });

  it('police car mesh builds (not a civilian coral sedan)', () => {
    const g = policeVehicleGeometry();
    expect(g).toBeTruthy();
    expect(g!.attributes.position.count).toBeGreaterThan(100);
    g!.dispose();
  });

  it('ambulance mesh builds', () => {
    const g = ambulanceVehicleGeometry();
    expect(g).toBeTruthy();
    expect(g!.attributes.position.count).toBeGreaterThan(100);
    g!.dispose();
  });
});
