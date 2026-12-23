// The game's clock as Max's drama reads it (./maxDrama MaxClock): every wait counts from the moment THIS browser first saw
// the event it waits on, in the game's time (./gameClock gameNow: it stands still while the app is shut or the player is
// away from the town, so closing the app never costs a deadline). The stamps are device-local: a book is shared between
// machines, each machine's game clock is its own.

import { KEYS, loadJSON, saveJSON } from '../storage';
import { gameNow } from './gameClock';
import { eventId, type LifeEvent, type TownLife } from './life';
import type { MaxClock } from './maxDrama';

type Stamps = Record<string, number>;

const load = (): Stamps => {
  const raw = loadJSON<Record<string, unknown>>(KEYS.maxStamps, {});
  const out: Stamps = {};
  for (const [k, v] of Object.entries(raw)) if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
  return out;
};

/** The events the drama waits on (its own codes and the scenes' start). */
const WAITED = (e: LifeEvent): boolean => e.kind === 'dating' || e.kind === 'scene' || e.kind === 'broke-up';

/**
 * Stamp every event of the book not stamped yet with the game's time now (the hook does it before asking what is due; a
 * finisher stamps what it writes). Returns whether anything was added.
 */
export function stampSeen(life: TownLife, real: number = Date.now()): boolean {
  const stamps = load();
  const at = gameNow(real);
  let added = false;
  for (const [id, e] of Object.entries(life.events)) {
    if (stamps[id] === undefined && WAITED(e)) {
      stamps[id] = at;
      added = true;
    }
  }
  return added && saveJSON(KEYS.maxStamps, stamps);
}

/** The live clock: unstamped events count as seen just now (never early). `game`: read at another moment of the game. */
export function liveMaxClock(real: number = Date.now(), atDoor = false, game: number = gameNow(real)): MaxClock {
  const stamps = load();
  const seenAt = (e: LifeEvent): number => {
    return stamps[eventId(e.kind, e.who, e.at)] ?? game;
  };
  return { game, seenAt, since: (e) => Math.max(0, game - seenAt(e)), atDoor };
}

