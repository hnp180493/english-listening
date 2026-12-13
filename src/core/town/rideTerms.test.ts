// The terms of a vehicle parked about (./rideTerms.ts; owner, 2026-11-29: "mấy cái xe này vẫn cho trộm thoải mái hả?").
import { describe, expect, it } from 'vitest';
import { TOWN_WORLD } from '../../data/townWorld';
import { CITY_WORLD } from '../../data/cityWorld';
import { RIDE_SHOUTS, rideShout } from '../../data/rideShouts';
import { cityPerson } from './cityPeople';
import { townPlace } from '../../data/town';
import { BORROW_HEARTS, KEEPER_SEES, keeperSees, RIDE_RENT_XU, rideTerms, TAKE_FRIEND_LOSS, TAKE_HEAT_SEEN, TAKE_HEAT_UNSEEN, takeOutcome, tookId, type RideTermsIn } from './rideTerms';

const town = (o: Partial<RideTermsIn> = {}): RideTermsIn => ({ keeper: 'station', city: false, hearts: 0, met: false, tookToday: false, balance: 100, ...o });

describe('borrow, rent or take', () => {
  it('a friend of the keeper borrows it for nothing (2 hearts in the town, met in Westbay)', () => {
    expect(rideTerms(town({ hearts: BORROW_HEARTS })).main).toBe('borrow');
    expect(rideTerms(town({ hearts: BORROW_HEARTS - 1 })).main).toBe('rent');
    expect(rideTerms(town({ keeper: 'rico', city: true, met: true })).main).toBe('borrow');
    expect(rideTerms(town({ keeper: 'rico', city: true, met: false, hearts: 10 })).main).toBe('rent');
  });

  it('anybody else rents it, and only with the xu for it (never below zero)', () => {
    expect(rideTerms(town({ balance: RIDE_RENT_XU }))).toEqual({ main: 'rent', can: true, why: null, take: true });
    expect(rideTerms(town({ balance: RIDE_RENT_XU - 1 }))).toEqual({ main: 'rent', can: false, why: 'xu', take: true });
  });

  it('nobody keeps it (hire scooters, the farm’s horse): locked to its dock, a rent only, never taken free', () => {
    expect(rideTerms(town({ keeper: null, hearts: 10, met: true }))).toEqual({ main: 'rent', can: true, why: null, take: false });
    expect(rideTerms(town({ keeper: null, city: true, met: true }))).toEqual({ main: 'rent', can: true, why: null, take: false });
    // too few xu: still no way round the rent, and the reason given
    expect(rideTerms(town({ keeper: null, balance: RIDE_RENT_XU - 1 }))).toEqual({ main: 'rent', can: false, why: 'xu', take: false });
    // every keeper-less vehicle of both maps is one of these
    for (const v of [...(TOWN_WORLD.vehicles ?? []), ...(CITY_WORLD.vehicles ?? [])]) {
      expect(rideTerms(town({ keeper: v.keeper ?? null, hearts: 0, met: false })).take, v.kind).toBe(!!v.keeper);
    }
  });

  it('a friend whose vehicle was taken today rents it like anybody (and is told why)', () => {
    expect(rideTerms(town({ hearts: 5, tookToday: true }))).toEqual({ main: 'rent', can: true, why: 'took', take: true });
  });

  it('the admin sandbox borrows everything, and can still take a kept vehicle', () => {
    expect(rideTerms(town({ keeper: null, balance: 0, admin: true })).main).toBe('borrow');
    expect(rideTerms(town({ keeper: 'sol', balance: 0, admin: true }))).toEqual({ main: 'borrow', can: true, why: null, take: true });
  });
});

describe('taking it without asking', () => {
  it('in the town, a keeper who sees it shouts; friendship lost once a day; they lend it no more today', () => {
    expect(takeOutcome({ keeper: 'station', city: false, sees: true, tookToday: false })).toEqual({ shout: true, friendLoss: TAKE_FRIEND_LOSS, heat: 0, note: true });
    // a second time the same day: the shout again, nothing more lost
    expect(takeOutcome({ keeper: 'station', city: false, sees: true, tookToday: true })).toEqual({ shout: true, friendLoss: 0, heat: 0, note: false });
  });

  it('in the town, unseen (or nobody keeps it): nobody knows', () => {
    expect(takeOutcome({ keeper: 'station', city: false, sees: false, tookToday: false })).toEqual({ shout: false, friendLoss: 0, heat: 0, note: false });
    expect(takeOutcome({ keeper: null, city: false, sees: true, tookToday: false })).toEqual({ shout: false, friendLoss: 0, heat: 0, note: false });
  });

  it('in Westbay, the heat: more in front of the keeper, a little unseen', () => {
    expect(takeOutcome({ keeper: 'rico', city: true, sees: true, tookToday: false })).toEqual({ shout: true, friendLoss: 0, heat: TAKE_HEAT_SEEN, note: true });
    expect(takeOutcome({ keeper: 'rico', city: true, sees: false, tookToday: false }).heat).toBe(TAKE_HEAT_UNSEEN);
    expect(takeOutcome({ keeper: null, city: true, sees: false, tookToday: false })).toEqual({ shout: false, friendLoss: 0, heat: TAKE_HEAT_UNSEEN, note: false });
  });

  it('a keeper sees within KEEPER_SEES tiles, and only when out', () => {
    expect(keeperSees({ x: 0, y: 0 }, { x: KEEPER_SEES, y: 0 })).toBe(true);
    expect(keeperSees({ x: 0, y: 0 }, { x: KEEPER_SEES + 0.1, y: 0 })).toBe(false);
    expect(keeperSees(null, { x: 0, y: 0 })).toBe(false);
  });

  it('the day’s note is a storable id', () => {
    expect(tookId('station')).toMatch(/^[a-z0-9-]+$/);
  });
});

describe('the keepers and their shouts', () => {
  it('every keeper is a real person of their map and has exactly one short shout; Westbay’s in the browser voice', () => {
    const keepers = [...(TOWN_WORLD.vehicles ?? []), ...(CITY_WORLD.vehicles ?? [])].map((v) => v.keeper).filter((k): k is string => !!k);
    expect(new Set(keepers)).toEqual(
      new Set(['square', 'school', 'station', 'cafe', 'shop', 'cinema', 'rico', 'pete', 'sol', 'jun', 'gus', 'frank', 'mei', 'nora', 'hal', 'kit', 'dana', 'colin', 'dev', 'fay', 'odile']),
    );
    for (const v of TOWN_WORLD.vehicles ?? []) if (v.keeper) expect(townPlace(v.keeper), v.keeper).toBeTruthy();
    for (const v of CITY_WORLD.vehicles ?? []) if (v.keeper) expect(cityPerson(v.keeper), v.keeper).toBeTruthy();
    for (const k of new Set(keepers)) {
      const s = rideShout(k);
      expect(s, k).toBeTruthy();
      expect(RIDE_SHOUTS.filter((x) => x.keeper === k)).toHaveLength(1);
      expect(s!.text.split(/\s+/).length, k).toBeLessThanOrEqual(7);
      expect(!!s!.city, k).toBe(!townPlace(k));
    }
    // the farm's horse and the hire scooters: nobody
    expect(TOWN_WORLD.vehicles?.find((v) => v.kind === 'horse')?.keeper).toBeUndefined();
    expect(CITY_WORLD.vehicles?.filter((v) => v.kind === 'scooter').every((v) => !v.keeper)).toBe(true);
  });
});
