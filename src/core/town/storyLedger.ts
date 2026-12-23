// The story's clock in the app (docs/town.md §48, the arithmetic in ./storyClock.ts): this browser writes each game
// day that begins on its clock (./gameClock gameNow: sleeps, talks and time away move it, and it stands still outside
// the town) into the synced ledger KEYS.storyDays, and the relationship and mood rules read the days from it. Loaded
// for its side effect at the app's start (main.tsx) and by ./lifeStore: in a browser it installs the clock at once.
//
// Reads never write: a game day not written yet is counted in memory from its first read, and a timer writes it
// within a few seconds (a write inside a render would wake the stores mid-render).

import { KEYS, loadJSON, onAppWrite, saveJSON, STORAGE_PREFIX } from '../storage';
import { deviceId } from '../history';
import { GAME_DAY_MS } from './clockMath';
import { gameNow } from './gameClock';
import { ledgerClock, mergeStoryLedgers, parseStoryLedger, setStoryClock, storyAhead, withGameDay, type StoryClock, type StoryLedger } from './storyClock';

/** How often the timer looks for a new game day (real ms). */
const TICK_MS = 5000;

let stored: StoryLedger | null = null;
let version = 0;
let cache: { key: string; clock: StoryClock } | null = null;
const listeners = new Set<() => void>();

function load(): StoryLedger {
  stored ??= parseStoryLedger(loadJSON<unknown>(KEYS.storyDays, null));
  return stored;
}

function forget(): void {
  stored = null;
  ahead = null;
  version += 1;
  cache = null;
}

/**
 * Read the ledger again: this module read it at the app's start, before the account sync wrote the other machines' days
 * straight into storage (main.tsx). Without it the next game day saves the old one over them.
 */
export const reloadStoryDays = (): void => forget();

/** Game days this browser's story days run ahead of its game clock (./storyClock storyAhead; device-local). */
let ahead: number | null = null;

function loadAhead(): number {
  if (ahead === null) {
    const v = loadJSON<unknown>(KEYS.storyAhead, null);
    ahead = typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : 0;
  }
  return ahead;
}

/** This browser's game day now (the index the ledger keys its days by), with the days it runs ahead. */
function gameIdx(real: number): number {
  const raw = Math.floor(gameNow(real) / GAME_DAY_MS);
  ahead = storyAhead(load(), deviceId(), raw, loadAhead());
  return raw + ahead;
}

/** The ledger as it stands at `real`, with this browser's game day counted (not written). */
function liveLedger(real: number): { ledger: StoryLedger; idx: number } {
  const idx = gameIdx(real);
  // a new day keeps the time it was first read at, so writing it later never moves a time back to the day before
  if (pending?.idx !== idx) pending = { idx, at: real };
  return { ledger: withGameDay(load(), deviceId(), idx, pending.at), idx };
}

/** The game day this browser is on and the real time it was first seen on it. */
let pending: { idx: number; at: number } | null = null;

/** The clock now: the stored ledger plus this browser's current game day. */
function current(): StoryClock {
  const real = Date.now();
  const key = `${version}:${gameIdx(real)}`;
  if (cache?.key !== key) cache = { key, clock: ledgerClock(liveLedger(real).ledger) };
  return cache.clock;
}

/** The installed clock: every read goes to the ledger as it stands now. */
const LIVE: StoryClock = {
  day: (t) => current().day(t),
  days: (a, b) => current().days(a, b),
  start: (day) => current().start(day),
  after: (at, days, now) => current().after(at, days, now),
};

/** Write this browser's game day if a new one began (true when one did). */
export function tickStoryDays(real: number = Date.now()): boolean {
  const before = load();
  const was = loadJSON<unknown>(KEYS.storyAhead, null);
  const { ledger: live } = liveLedger(real);
  // (read before the writes below: each write makes this module forget what it holds)
  const now = loadAhead();
  if (now !== was && !(now === 0 && was === null)) saveJSON(KEYS.storyAhead, now);
  if (live === before) return false;
  // with the days in storage now: the account sync writes straight into it, and what it brought must stay
  const ledger = mergeStoryLedgers(parseStoryLedger(loadJSON<unknown>(KEYS.storyDays, null)), live);
  const isStart = !before.dev[deviceId()];
  stored = ledger;
  saveJSON(KEYS.storyDays, ledger);
  if (!isStart) listeners.forEach((fn) => fn());
  return !isStart;
}

/** Subscribe to a new story day beginning on this browser (the town marks the day seen: ./lifeStore). */
export function onStoryDay(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

let installed = false;

/** Install the ledger's clock and its timer (once; a browser only). */
export function installStoryClock(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  setStoryClock(LIVE);
  onAppWrite((key) => {
    if (key === KEYS.storyDays || key === KEYS.storyAhead || key === '*') forget();
  });
  try {
    window.addEventListener('storage', (e) => {
      if (e.key === null || e.key === STORAGE_PREFIX + KEYS.storyDays) forget();
    });
    window.setInterval(() => {
      try {
        tickStoryDays();
      } catch {
        // storage full or blocked: the day is still counted in memory
      }
    }, TICK_MS);
  } catch {
    // no DOM
  }
  try {
    tickStoryDays();
  } catch {
    // as above
  }
}

// (not under the tests: a store's test fakes a window, and its times are not today's: the rules' tests install a clock)
if (typeof window !== 'undefined' && import.meta.env.MODE !== 'test') installStoryClock();
