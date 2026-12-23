// The one way into the game's time (docs/town.md §33 "Waiting for an hour"): `gameNow(real)`. The game's clock is a
// function of the real time, the same on every machine (./clockMath.ts, ./sky.ts), except that a learner may sleep in
// their hideout until the evening (18:00) or the morning (06:00): THIS machine's clock then runs on by a few hours of
// the game, for a while, and comes back to the shared clock by itself at the first moment both clocks show the same
// light (both night, or both day), so the jump back is not seen as a change of light.
//
// What moves with it: everything that reads the hour (./sky.ts gameMinutes / gameHour / clockLabel and skyAt's hour,
// hence the light, the sun, the HUD, Bay FM's time and forecast, Westbay's opening hours, the phone's call-back
// deadlines, the jobs' appointments). What does NOT: the weather (its stretches are the real time's on every machine:
// sleeping never dodges the rain), and anything counted per REAL day or that pays (the daily tasks and allowances, the
// office's word of the game day, the hideout's rest of the hour, an episode's re-listen): those read the real time, so
// a sleep is never a way to a new day's rewards (tested: gameClock.test.ts).
//
// The relationship and mood rules count GAME days (owner 2026-12-19, docs/town.md §48): not by this clock directly (it is
// this machine's own) but by the story's clock (./storyClock.ts, ./storyLedger.ts), which writes down when each game
// day began here and on the learner's other machines. A sleep across midnight begins a day there too ("talk it over
// tomorrow" ends); what it brings is a day of the story, never pay. A sleep may be taken at any time, as often as the
// learner likes (owner 2026-12-19: "bỏ giới hạn thời gian đi, thích ngủ lúc nào thì ngủ"; it had been once a real hour).
//
// Stored per browser (KEYS.gameClock, device-local: never synced, never in a backup).

import { ADMIN } from '../admin';
import { KEYS, loadJSON, onAppWrite, saveJSON, STORAGE_PREFIX } from '../storage';
import { clockMinutes, GAME_DAY_MS, GAME_HOUR_MS, GAME_MINUTE_MS, glowOf, nightOf } from './clockMath';

/** This machine's clock, moved on by a sleep: shown time = real time + `offset` while the real time is before `until`. */
export interface Shift {
  /** Real ms added to the real time (a part of a game day: 0 … GAME_DAY_MS). */
  offset: number;
  /** The real time the clock comes back to the shared one (later by the time held since the sleep: `heldShift`). */
  until: number;
  /** The real time of the last sleep. */
  slept: number;
  /**
   * Whole game days this machine's clock has moved on by sleeps (a sleep that wakes on a later game day). Kept on
   * after the clock rejoins: the HUD's "Ngày n" is 1 + days. Counts only sleeps, never the real time (the rewards and
   * the daily tasks still count the real day).
   */
  days: number;
  /**
   * Whole game days (ms, a multiple of GAME_DAY_MS) the clock has moved on for good: the part of a sleep beyond a day
   * (two sleeps to the next morning back to back, or one from just before dawn). Never comes back, so every sleep to
   * the next morning is a new day on the HUD and in the story. Missing in older saves: 0.
   */
  skip?: number;
  /** Real ms the clock had stood still in all at the sleep (the hold's total). Missing in older saves: `until` as it is. */
  held?: number;
}
/** After a sleep the clock stays moved on at least this long (real ms: two hours of the game), then rejoins. */
export const MIN_SHIFT_MS = 2 * GAME_HOUR_MS;

export type SleepTo = 'evening' | 'morning';
/** The hour a sleep wakes at. */
export const WAKE_HOUR: Readonly<Record<SleepTo, number>> = { evening: 18, morning: 6 };

/** The part of a shift that comes back by itself: real ms ahead of the shared clock's hour (0 once it rejoined). */
export function aheadAt(real: number, shift: Shift | null): number {
  return shift && real < shift.until ? shift.offset : 0;
}

/** Real ms added at a real time: the whole days skipped for good, plus the part still ahead (0 without a shift). */
export function offsetAt(real: number, shift: Shift | null): number {
  return (shift?.skip ?? 0) + aheadAt(real, shift);
}

/** The game's time (ms on the game's clock) at a real time, by a shift. */
export function shownAt(real: number, shift: Shift | null): number {
  return real + offsetAt(real, shift);
}

/**
 * A shift once the clock has stood still for `held` ms in all: it lasts as much later as the clock stood still since the
 * sleep (away from the town, the app shut, a talk), so the evening slept for is still there on the way back.
 */
export function heldShift(shift: Shift | null, held: number): Shift | null {
  if (shift?.held === undefined || held <= shift.held) return shift;
  return { ...shift, until: shift.until + held - shift.held };
}

/** Which sleep fits an hour of the game: by day, to the evening; in the evening and the night, to the morning. */
export const sleepFor = (hour: number): SleepTo => {
  const h = ((hour % 24) + 24) % 24;
  return h >= WAKE_HOUR.morning && h < WAKE_HOUR.evening ? 'evening' : 'morning';
};

/**
 * When a clock moved on by `offset` comes back: the first moment, at least MIN_SHIFT_MS after `from`, when the shared
 * clock and the moved one show the same light (night and gold within a hair). Pure; within three game days (a day's
 * offset is the shared clock itself, so it always ends).
 */
export function rejoinAt(from: number, offset: number): number {
  const step = 5 * GAME_MINUTE_MS;
  for (let t = from + MIN_SHIFT_MS; t < from + 3 * GAME_DAY_MS; t += step) {
    const real = clockMinutes(t) / 60;
    const moved = clockMinutes(t + offset) / 60;
    if (Math.abs(nightOf(real) - nightOf(moved)) < 0.02 && Math.abs(glowOf(real) - glowOf(moved)) < 0.1) return t;
  }
  return from + MIN_SHIFT_MS;
}

/**
 * The shift after sleeping now until `to` (the next 18:00 or 06:00 of the clock as it shows now; on top of a shift
 * still running). With `nextDay`, the morning is the 06:00 of the NEXT game day, so the sleep always crosses midnight.
 * `lead` is what else moves the clock the learner sees (gameNow minus shownAt: the time held by talks and time away,
 * the admin's speed), so the wake is at 18:00 / 06:00 as the HUD shows it. The part that comes back (`offset`) is kept
 * within a game day (a whole day more is the same light); the whole days beyond it are skipped for good (`skip`), so
 * the clock never goes back a day and every sleep across a midnight is a new day. The midnights a sleep crosses are
 * counted in `days`.
 */
export function sleepShift(real: number, to: SleepTo, prev: Shift | null, nextDay = false, lead = 0): Shift {
  const skip = prev?.skip ?? 0;
  const before = aheadAt(real, prev);
  const shownMs = real + skip + before + lead;
  const day0 = Math.floor(shownMs / GAME_DAY_MS);
  let wakeAt = day0 * GAME_DAY_MS + WAKE_HOUR[to] * GAME_HOUR_MS;
  if (nextDay) wakeAt += GAME_DAY_MS;
  else if (wakeAt < shownMs) wakeAt += GAME_DAY_MS;
  const ahead = wakeAt - shownMs;
  const total = before + ahead;
  const whole = Math.floor(total / GAME_DAY_MS);
  const offset = total - whole * GAME_DAY_MS;
  const crossed = Math.floor((shownMs + ahead) / GAME_DAY_MS) - day0;
  return {
    offset,
    until: offset === 0 ? real : rejoinAt(real + lead, offset) - lead,
    slept: real,
    days: (prev?.days ?? 0) + crossed,
    skip: skip + whole * GAME_DAY_MS,
  };
}

/** The game's day number on this machine: day 1 until a sleep has crossed a midnight, then one more per day. */
export function gameDayNumber(shift: Shift | null = currentShift()): number {
  return 1 + (shift?.days ?? 0);
}

/** A stored value, cleaned (anything broken counts as no shift). */
export function parseShift(raw: unknown): Shift | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const ok = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
  if (!ok(r.offset) || !ok(r.until) || !ok(r.slept)) return null;
  if (r.offset < 0 || r.offset >= GAME_DAY_MS) return null;
  // stored before the day count existed: no midnight crossed yet
  const days = r.days === undefined ? 0 : r.days;
  if (!ok(days) || days < 0 || !Number.isInteger(days)) return null;
  // stored before whole days were skipped for good: none
  const skip = r.skip === undefined ? 0 : r.skip;
  if (!ok(skip) || skip < 0 || skip % GAME_DAY_MS !== 0) return null;
  if (r.held !== undefined && (!ok(r.held) || r.held < 0)) return null;
  return { offset: r.offset, until: r.until, slept: r.slept, days, skip, ...(r.held === undefined ? {} : { held: r.held }) };
}

// ───────────────────────── this browser's shift ─────────────────────────

let cached: Shift | null | undefined;
let hooked = false;
const listeners = new Set<() => void>();

/** Hear what is written to the clock elsewhere: a sleep, the game started over, the hold as another tab counted it. */
function hookUp(): void {
  if (hooked || typeof window === 'undefined') return;
  hooked = true;
  onAppWrite((key) => {
    if (key === KEYS.gameClock) cached = undefined;
    else if (key === '*') forgetGameClock();
  });
  try {
    window.addEventListener('storage', (e) => {
      if (e.key === null || e.key === STORAGE_PREFIX + KEYS.gameHold) catchUp(Date.now());
      if (e.key === null || e.key === STORAGE_PREFIX + KEYS.gameClock) {
        cached = undefined;
        listeners.forEach((fn) => fn());
      }
    });
  } catch {
    // no DOM
  }
}

function current(): Shift | null {
  if (cached === undefined) {
    cached = typeof window === 'undefined' ? null : parseShift(loadJSON<unknown>(KEYS.gameClock, null));
    hookUp();
  }
  return cached;
}

/**
 * The stored clock was changed or removed behind this page ("Chơi lại thị trấn từ đầu", "Xóa dữ liệu", a reset that came
 * from another machine at the start): forget the one in memory, or the next save writes the old day back.
 */
export function forgetGameClock(): void {
  cached = undefined;
  catchUp(Date.now());
}

/** This browser's shift as stored (null: the shared clock). Against a time, read `liveShift`. */
export const currentShift = (): Shift | null => current();

/** This browser's shift at a real time, its end moved on by the time the clock stood still since the sleep. */
export function liveShift(real: number = Date.now()): Shift | null {
  return heldShift(current(), heldAt(real));
}

// ───────────────────────── admin: the clock's speed ─────────────────────────
// Admin mode only (owner, 2026-12-11: a slider to speed the game's time up to watch the day and night look). One
// multiplier on how fast the game's clock runs, applied here, the one gate: sky, light, night windows, street lights,
// the people's day parts, Westbay's opening hours, the phone's call-back deadlines and the jobs' appointments (all
// read gameNow) move with it. What does NOT: anything on the real time (Date.now: talks, audio, a job's or call's
// countdown in real seconds, walking, animation, physics), the weather (real stretches) and what is counted per real
// day. Held in memory only (never stored, never synced), so a reload, or admin off (which reloads), is back to 1×.
// Real play: `setTimeScale` does nothing outside admin mode.

/** The speeds the slider offers (0 = paused). */
export const TIME_SCALES: readonly number[] = [0, 1, 2, 5, 10, 30, 60, 120];

interface Scale {
  mult: number;
  /** The real time the multiplier was set at. */
  at: number;
  /** Game ms added on top of the shown time at `at` (what earlier speeds gained or lost). */
  extra: number;
}
let scale: Scale = { mult: 1, at: 0, extra: 0 };
const scaleListeners = new Set<() => void>();

/** Game ms gained (or lost, when paused) over the shown time at a real time. */
function extraAt(real: number, s: Scale): number {
  return s.mult === 1 ? s.extra : s.extra + (real - s.at) * (s.mult - 1);
}

/** The multiplier now (1 = normal, 0 = paused). */
export const timeScale = (): number => scale.mult;

/**
 * Set the clock's speed from `real` on, without a jump in the time shown. Refused (false) outside admin mode;
 * `allowed` is for tests only.
 */
export function setTimeScale(mult: number, real: number = Date.now(), allowed: boolean = ADMIN): boolean {
  if (!allowed || !Number.isFinite(mult) || mult < 0 || mult > 1000) return false;
  if (mult === scale.mult) return true;
  scale = { mult, at: real, extra: extraAt(real, scale) };
  scaleListeners.forEach((fn) => fn());
  return true;
}

/** Subscribe to the speed changing. */
export function onTimeScale(fn: () => void): () => void {
  scaleListeners.add(fn);
  return () => scaleListeners.delete(fn);
}

/** Tests only: back to 1×. */
export function resetTimeScaleForTests(): void {
  scale = { mult: 1, at: 0, extra: 0 };
}

// ───────────────────────── talks: the clock runs at half speed ─────────────────────────
// Owner (2026-12-13): a short talk must not run the game on to another day; while a conversation was open on this
// browser the game's time stood still. Owner (2026-12-14): "lúc nghe thì thời gian trôi chậm lại một nửa": a talk now
// holds back half of its real time (TALK_HELD), being away from the town still all of it. `holdGameClock` starts a
// reason, `releaseGameClock` ends it; the held real time is kept (total) so the clock never skips. Device-local
// (KEYS.gameHold).
//
// Two tabs share one hold. Every save counts the open stretch up to its own time (`at`), and a page that finds another
// page's save goes on from it (`catchUp`): its total, and its own stretch only from there. So time is held once however
// many tabs are open, and a tab left on another page never takes back what was played in the town in this one: while a
// page in the town goes on beating, a page outside it writes nothing.

interface Hold {
  /** Real ms held up to `at` (the open stretch's on top of it: `since`). */
  total: number;
  /** The game's day index (game days since the epoch) that is day 1 on this machine (null: not yet set). */
  dayBase: number | null;
  /** The real time the open hold began (null: no hold open). */
  since: number | null;
  /** The share of real time the open hold holds back (1: still; TALK_HELD: half speed). In memory, like `since`. */
  frac: number;
  /** The real time the page was closed (null: it was not closed: still open, or it died without saying so). */
  awayFrom: number | null;
  /** The last real time the page beat while open and in front (a crash, a sleeping laptop or a killed tab leave no close). */
  seen: number | null;
  /** The real time `total` is counted up to: the last save (null: none, or saved before it was kept). */
  at: number | null;
  /** The page of that save was in the town, its clock running. */
  town: boolean;
}
let hold: Hold | null = null;
/** The stored hold (JSON) as this page last read or wrote it. */
let known = 'null';
/** The last save was another page's. */
let theirs = false;

/** A stored hold, cleaned. */
function parseHold(raw: unknown): Hold {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const time = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const total = Math.max(0, time(r.total) ?? 0);
  // a talk still open when the page went away is ended there (the stored start is not trusted: see pagehide)
  const dayBase = typeof r.dayBase === 'number' && Number.isInteger(r.dayBase) ? r.dayBase : null;
  return { total, dayBase, since: null, frac: 0, awayFrom: time(r.awayFrom), seen: time(r.seen), at: time(r.at), town: r.town === true };
}

function currentHold(): Hold {
  if (hold === null) {
    const raw = typeof window === 'undefined' ? null : loadJSON<unknown>(KEYS.gameHold, null);
    hold = parseHold(raw);
    known = JSON.stringify(raw);
    theirs = raw !== null;
    hookUp();
  }
  return hold;
}

/**
 * The stored hold is not the one this page last knew: another page counted the time up to its save, so this page takes
 * its total and holds its own open stretch from there; removed (the game started over), it starts anew at `real`.
 */
function catchUp(real: number): void {
  if (hold === null || typeof window === 'undefined') return;
  const raw = loadJSON<unknown>(KEYS.gameHold, null);
  const text = JSON.stringify(raw);
  if (text === known) return;
  known = text;
  theirs = raw !== null;
  const next = parseHold(raw);
  const share = heldShare();
  // (that page closed; this one is open)
  if (resumed) next.awayFrom = null;
  Object.assign(hold, next, { since: share > 0 ? Math.max(hold.since ?? 0, next.at ?? real) : null, frac: share });
}

/** Another page of this browser is in the town, beating: the clock runs there. */
function townElsewhere(h: Hold, real: number): boolean {
  return theirs && h.town && h.at !== null && Math.abs(real - h.at) <= SEEN_GAP_MS;
}

/** The share of real time a talk holds back: the game's time runs at half speed while one is open. */
export const TALK_HELD = 0.5;

/**
 * Whether this page has held the time the app was shut (`resumeAwayHold`, called when the app mounts). Until it has, the
 * shut time is held as it goes (`pendingShut`): the clock read before that (the story's ledger at the app's start, the
 * first render) is the clock as it stood when the app was shut, not the hours it stayed shut run on in the game (owner
 * 2026-12-19: Lily "needs 7 more days" from day 7 to day 11: the ledger wrote the shut hours' game days at the start,
 * then the clock went back and the story's days stood still until it caught up).
 */
let resumed = false;

/**
 * When the app was shut, as the stored hold tells it: a close says when; without one, the last save of a page outside
 * the town (the clock stood still from there anyway), or a silence since the last beat.
 */
function shutFrom(h: Hold, real: number): number | null {
  if (h.awayFrom !== null) return h.awayFrom;
  if (h.since !== null) return null;
  if (h.at !== null && !h.town) return h.at;
  const last = h.at ?? h.seen;
  return last !== null && real - last > SEEN_GAP_MS ? last : null;
}

/** The shut time not held yet (before this page resumed): real ms from when the app was shut. */
function pendingShut(real: number): number {
  if (resumed) return 0;
  const from = shutFrom(currentHold(), real);
  return from === null ? 0 : Math.max(0, real - from);
}

/** Real ms a stored hold has held at `real`, for a reader that is not its page: its total and the time shut since. */
export function storedHeldAt(raw: unknown, real: number): number {
  const h = parseHold(raw);
  const from = shutFrom(h, real);
  return h.total + (from === null ? 0 : Math.max(0, real - from));
}

/**
 * The machine slept with this page open in the town: real ms from its last beat to `real`, once that beat is longer ago
 * (at `now`) than SEEN_GAP_MS. Read as well as counted (`count`), so what reads the clock on waking before the first
 * beat (the story's ledger) does not see the hours slept. A page outside the town holds them already.
 */
function asleep(h: Hold, real: number, now: number): number {
  if (!resumed || openHolds.has('away') || h.at === null || now - h.at <= SEEN_GAP_MS) return 0;
  return Math.max(0, Math.min(real, now) - h.at);
}

/** Real ms the clock has stood still for talks, up to a real time. */
function heldAt(real: number): number {
  const h = currentHold();
  const slept = Math.round(asleep(h, real, Date.now()) * (1 - h.frac));
  return h.total + (h.since !== null ? Math.round(Math.max(0, real - h.since) * h.frac) : 0) + slept + pendingShut(real);
}

function writeHold(h: Hold): void {
  if (typeof window !== 'undefined' && saveJSON(KEYS.gameHold, h)) known = JSON.stringify(h);
}

/** Count the time held up to `real` into the total, on top of what another page counted: before every change and save. */
function count(real: number): Hold {
  const h = currentHold();
  catchUp(real);
  const from = !resumed || h.awayFrom !== null ? shutFrom(h, real) : null;
  if (from !== null) {
    h.total += Math.max(0, real - from);
    h.awayFrom = null;
    h.seen = null;
    h.at = real;
    if (h.since !== null) h.since = real;
  }
  // (what an open talk does not hold of it: the rest is the talk's, below)
  const slept = asleep(h, real, real);
  if (slept > 0) {
    h.total += Math.round(slept * (1 - h.frac));
    h.at = real;
  }
  if (h.since !== null && !(openHolds.has('away') && townElsewhere(h, real))) {
    h.total += Math.round(Math.max(0, real - h.since) * h.frac);
    h.since = real;
  }
  return h;
}

/** Save what `count` just counted (a page outside the town leaves it to the page in the town, if there is one). */
function saveHold(h: Hold, real: number): void {
  const away = openHolds.has('away');
  if (away && townElsewhere(h, real)) return;
  h.at = real;
  h.town = !away;
  theirs = false;
  writeHold(h);
}

/** Why the clock stands still: a conversation, or the player is outside the town (the time is not theirs there). */
export type HoldWhy = 'talk' | 'away';

/** The reasons open on this page (in memory: a reload ends them, see `leaveAwayHold`). */
const openHolds = new Set<HoldWhy>();

/** The open reasons' share of real time held back: away (or the app shut) all of it, a talk alone half. */
function heldShare(): number {
  return openHolds.has('away') ? 1 : openHolds.has('talk') ? TALK_HELD : 0;
}

/** The reasons changed at `real`: the time held so far is counted at the old share, and a new stretch begins. */
function restretch(real: number, change: () => void): void {
  const h = count(real);
  change();
  const share = heldShare();
  h.since = share > 0 ? real : null;
  h.frac = share;
  saveHold(h, real);
}

/** A conversation opened (the time runs at half speed), or the player went away from the town (it stands still). */
export function holdGameClock(real: number = Date.now(), why: HoldWhy = 'talk'): void {
  if (openHolds.has(why)) return;
  restretch(real, () => openHolds.add(why));
}

/** The reason ended: the time it held is counted and the clock goes on from where it stood. */
export function releaseGameClock(real: number = Date.now(), why: HoldWhy = 'talk'): void {
  if (!openHolds.has(why)) return;
  restretch(real, () => openHolds.delete(why));
}

/**
 * The player is in the town (`inTown`) or away from it. Away holds the game's time; back in the town it goes on.
 * Called on every page change.
 */
export function setTownHold(inTown: boolean, real: number = Date.now()): void {
  if (inTown) releaseGameClock(real, 'away');
  else holdGameClock(real, 'away');
}

/**
 * The page is closing (from the town or from another page): the away hold is counted up to now, and the time until
 * the page opens again is remembered, so the game's clock does not run while the app is shut.
 */
export function leaveAwayHold(real: number, away: boolean): void {
  const h = count(real);
  const elsewhere = away && townElsewhere(h, real);
  // (a talk ends here too: its own end, called after this one, would count the clock on and undo the close)
  openHolds.clear();
  h.since = null;
  h.frac = 0;
  if (elsewhere) return;
  h.awayFrom = real;
  h.seen = null;
  h.at = real;
  h.town = false;
  theirs = false;
  writeHold(h);
}

/**
 * A page that stops beating for longer than this (real ms) without closing was shut or asleep: its silence is held, by
 * the page opened next (`shutFrom`) or by the same page when it wakes (`asleep`).
 */
export const SEEN_GAP_MS = 90 * 1000;

/** The page is open and in front: it was seen now (a few times a minute). */
export function beatGameClock(real: number = Date.now()): void {
  const h = count(real);
  h.seen = real;
  saveHold(h, real);
}

/**
 * The page opened: the time it was shut is held, wherever it was left (a close says when; without a close, the page
 * died, or the laptop slept: the silence since its last beat); then the away hold starts again if still away.
 */
export function resumeAwayHold(real: number, away: boolean): void {
  const h = count(real);
  resumed = true;
  h.seen = null;
  setTownHold(!away, real);
  saveHold(h, real);
}

/** Tests only: no hold, nothing stored. */
export function resetHoldForTests(): void {
  openHolds.clear();
  resumed = false;
  hold = parseHold(null);
  known = 'null';
  theirs = false;
}

/**
 * The game's day number now, counted by the clock's midnights: day 1 is the day this machine first shows the game's
 * clock (a sleep that crosses midnight adds one, as the clock does). Counts from `gameDayNumber`'s sleep days too, so an
 * older save keeps its days.
 */
export function gameDay(real: number = Date.now()): number {
  const h = currentHold();
  if (h.dayBase === null) catchUp(real);
  const now = gameNow(real);
  if (h.dayBase === null) {
    h.dayBase = Math.floor(now / GAME_DAY_MS) - gameDayNumber(current() ?? null) + 1;
    writeHold(h);
  }
  return 1 + Math.floor(now / GAME_DAY_MS) - h.dayBase;
}

/** Real ms this machine's clock is off the shared one at a real time: the sleeps, the time held, the admin's speed. */
export function clockLead(real: number = Date.now(), shift: Shift | null = liveShift(real)): number {
  return offsetAt(real, shift) + extraAt(real, scale) - heldAt(real);
}

/** THE game's time now (or at a real time), as this machine's clock shows it. */
export function gameNow(real: number = Date.now()): number {
  return real + clockLead(real);
}

/** Sleep now until the evening or the morning (`nextDay`: the morning of the next game day). Always allowed. */
export function sleepUntil(to: SleepTo, real: number = Date.now(), nextDay = false): Shift {
  const prev = liveShift(real);
  const next = { ...sleepShift(real, to, prev, nextDay, gameNow(real) - shownAt(real, prev)), held: heldAt(real) };
  cached = next;
  saveJSON(KEYS.gameClock, next);
  listeners.forEach((fn) => fn());
  return next;
}

/** Subscribe to the shift changing (a sleep, another tab). */
export function onShift(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Tests only: a shift held in memory (null: none), nothing stored. */
export function setShiftForTests(s: Shift | null): void {
  cached = s;
}
