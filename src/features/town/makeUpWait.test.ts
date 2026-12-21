import { afterEach, describe, expect, it } from 'vitest';
import { GAME_DAY_MS } from '../../core/town/clockMath';
import { ledgerClock, setStoryClock, steadyLedger, withGameDay } from '../../core/town/storyClock';
import { makeUpWaitHours, resetMakeUpWaitsForTests, startMakeUpWait, WAIT_HOURS } from './makeUpWait';

const G = GAME_DAY_MS;
/** A game midnight. */
const S0 = Math.floor(new Date(2026, 11, 1, 9).getTime() / G) * G;
const at = (n: number, part: number) => S0 + (n + part) * G;

afterEach(() => {
  resetMakeUpWaitsForTests();
  setStoryClock(null);
});

describe('the wait after a wrong word on the make-up card (owner 2026-12-21)', () => {
  it('counts down in game hours and ends', () => {
    setStoryClock(ledgerClock(steadyLedger(S0 - G, S0 + 10 * G)));
    expect(makeUpWaitHours('lily', at(0, 0.1))).toBeNull();
    startMakeUpWait('lily', at(0, 0.1));
    expect(WAIT_HOURS).toBe(17);
    expect(makeUpWaitHours('lily', at(0, 0.1))).toBe(17);
    expect(makeUpWaitHours('lily', at(0, 0.5))).toBe(8);
    expect(makeUpWaitHours('lily', at(0, 0.79))).toBe(1);
    expect(makeUpWaitHours('lily', at(0, 0.81))).toBeNull();
    // once over it stays over
    expect(makeUpWaitHours('lily', at(0, 0.5))).toBeNull();
  });

  it('a new day ends it, even an hour after the wrong word', () => {
    setStoryClock(ledgerClock(steadyLedger(S0 - G, S0 + 10 * G)));
    startMakeUpWait('lily', at(0, 0.9));
    expect(makeUpWaitHours('lily', at(0, 0.95))).toBeGreaterThan(10);
    expect(makeUpWaitHours('lily', at(1, 0.01))).toBeNull();
  });

  it('a sleep to the next morning ends it at once', () => {
    // day 1 begins early: a sleep at 0.3 of day 0
    const ledger = withGameDay(steadyLedger(S0 - G, S0), 'd-steady01', S0 / G + 1, at(0, 0.3));
    setStoryClock(ledgerClock(ledger));
    startMakeUpWait('lily', at(0, 0.2));
    expect(makeUpWaitHours('lily', at(0, 0.29))).toBeGreaterThan(10);
    expect(makeUpWaitHours('lily', at(0, 0.31))).toBeNull();
  });

  it('is kept per person', () => {
    setStoryClock(ledgerClock(steadyLedger(S0 - G, S0 + 10 * G)));
    startMakeUpWait('lily', at(0, 0.1));
    expect(makeUpWaitHours('emma', at(0, 0.2))).toBeNull();
  });
});
