// The game's clock as Max's drama reads it (./maxDrama MaxClock): every wait counts from the moment THIS browser first saw
// the event it waits on, in the game's time (./gameClock gameNow: it stands still while the app is shut or the player is
// away from the town, so closing the app never costs a deadline). The stamps are device-local: a book is shared between
// machines, each machine's game clock is its own.

import { KEYS, loadJSON, saveJSON } from '../storage';
import { gameDay, gameNow } from './gameClock';
import { setHomeAngerDays } from './drama';
import { townDay } from './progress';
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

/** The live clock: unstamped events count as seen just now (never early). */
export function liveMaxClock(real: number = Date.now(), atDoor = false): MaxClock {
  const stamps = load();
  const game = gameNow(real);
  const seenAt = (e: LifeEvent): number => {
    return stamps[eventId(e.kind, e.who, e.at)] ?? game;
  };
  return { game, seenAt, since: (e) => Math.max(0, game - seenAt(e)), atDoor };
}

// ───────────────────────── a quarrel at home: "tomorrow" by the game's day too ─────────────────────────
// The game day this browser was on when a quarrel at home happened (keyed by its time; device-local like the stamps
// above: the game clock is). A new game day after it (the clock's midnight, a sleep across it) ends the "wait".

const quarrelKey = (at: number): string => `home-q:${at}`;

/** Note the game day a quarrel at home happened on (its finisher calls it; a first read does it for an older one). */
export function stampHomeQuarrel(at: number, real: number = Date.now()): void {
  const stamps = load();
  if (stamps[quarrelKey(at)] !== undefined) return;
  stamps[quarrelKey(at)] = gameDay(real);
  saveJSON(KEYS.maxStamps, stamps);
}

/** A new day since a quarrel at home: the real date, or the game's day on this browser. */
export function homeAngerNewDay(at: number, now: number): boolean {
  if (townDay(at) < townDay(now)) return true;
  const day = load()[quarrelKey(at)];
  if (day === undefined) {
    stampHomeQuarrel(at, now);
    return false;
  }
  return gameDay(now) > day;
}

/** Let ./drama homeAngerOf count game days (the app; the node tests keep the real date only). */
export function installHomeAngerDays(): void {
  setHomeAngerDays(homeAngerNewDay);
}
if (typeof window !== 'undefined') installHomeAngerDays();
