import { describe, expect, it } from 'vitest';
import { listensOnTheMove, panelHoldsPlayer, stageHeld } from './rideRadio';
import { CAR_RADIO, PIRATE_RADIO } from './things';

describe('the vehicle radio heard on the move (owner, 2026-12-07: "nghe radio thì không di chuyển được à?")', () => {
  it('only the vehicle radio (Bay FM, the pirate station) is heard on the move', () => {
    expect(listensOnTheMove(CAR_RADIO)).toBe(true);
    expect(listensOnTheMove(PIRATE_RADIO)).toBe(true);
    for (const f of ['thing:radio', 'thing:bench-0', 'thing:bus', 'event:games', null, undefined]) expect(listensOnTheMove(f)).toBe(false);
  });

  it('riding with the radio panel open: the player still drives', () => {
    expect(stageHeld({ ready: true, panel: { listen: true, focus: CAR_RADIO } })).toBe(false);
    expect(stageHeld({ ready: true, panel: { listen: true, focus: PIRATE_RADIO } })).toBe(false);
    expect(panelHoldsPlayer({ listen: true, focus: CAR_RADIO })).toBe(false);
  });

  it('a talk face to face, the map, a stop or an unready world still hold the player, radio or not', () => {
    const radio = { listen: true, focus: CAR_RADIO };
    expect(stageHeld({ ready: true, talk: true, panel: null })).toBe(true);
    expect(stageHeld({ ready: true, talk: true, panel: radio })).toBe(true);
    expect(stageHeld({ ready: true, map: true, panel: radio })).toBe(true);
    expect(stageHeld({ ready: true, other: true, panel: radio })).toBe(true);
    expect(stageHeld({ ready: false, panel: radio })).toBe(true);
  });

  it('every other panel holds the player as before (the café radio and a bench sit them down, games, events)', () => {
    for (const focus of ['thing:radio', 'thing:bench-2', 'thing:bus', 'event:games', null]) expect(stageHeld({ ready: true, panel: { listen: true, focus } })).toBe(true);
    // another panel whose focus happens to read like the radio (it is not a listen panel) still holds
    expect(stageHeld({ ready: true, panel: { listen: false, focus: CAR_RADIO } })).toBe(true);
    expect(stageHeld({ ready: true, panel: { listen: false } })).toBe(true);
  });

  it('nothing open: the player walks', () => {
    expect(stageHeld({ ready: true })).toBe(false);
    expect(stageHeld({ ready: true, panel: null })).toBe(false);
  });
});
