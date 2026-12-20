// "Chơi lại thị trấn từ đầu" (Cài đặt → Dữ liệu): the town and Westbay start over, the learning stays.
//
// Cleared, on this browser and (by the reset marker, core/syncMarkers) on every machine of the account:
//   - the synced game keys (GAME_SYNCED_KEYS): the town's progress (xu, purchases, lines understood in the game, level,
//     hearts, episodes, fish, farm, eggs, wardrobe, garage, achievements, friendship, typed checks), the mystery, the
//     café, Westbay (scenes, shifts, jobs, hideout), the house, the learner's character, courtship, marriage and
//     children, the CG album, the story's days (story-days: its calendar starts over with them), and the texts with
//     the residents with what they remember (they forget the learner);
//   - the device-local game keys (GAME_DEVICE_KEYS): the game clock, where the player stood, Westbay's heat, the
//     phone's missed calls; and in town-ui only the game's memory (Play-menu unlocks and tour, greetings said, the
//     welcome, the garage's ride), never the learner's choices there (sound, greetings on/off, avatars, voices).
//     Device-local keys never travel, so another machine clears its own when it first starts after it has seen the
//     reset (applyGameResetHere, a boot step in main.tsx; the device-local GAME_RESET_SEEN remembers which reset).
//
// Kept: everything of learning. Ôn tập's cards (talk lines, jobs, dispatch, `write:` cards of the texts included),
// writing-notes, stats, history, the listening log, lessons, checkups, dictation, settings, AI config. Also town-ear
// ("Trong game: nghe 1 lần là đúng" of Báo cáo): it is a measurement of the ear, and its `met` keeps a job or call heard
// before the reset from counting as a first listen again. The game's fame counts only the calls met after the last
// game reset (metSinceGameReset), so it starts over with the rest of the game.
//
// What is lost of learning: the town's own record of the lines understood (town-progress `lines`) was also what told
// Chép chính tả that a sentence had been answered in the town before (features/dictation metInTown). The town has not
// said dictation sentences since 2026-12-05, so this only touches sentences answered in the town before then and
// never done in dictation: one of them may now count as a first listen there.

import type { StorageLike } from '../backup';
import { KEYS, loadJSON, STORAGE_PREFIX } from '../storage';
import { parseReset, withReset, type ResetMarker } from '../syncMarkers';

/** Synced keys of the game: removed, and each gets a reset marker time so other machines drop their older copy. */
export const GAME_SYNCED_KEYS: readonly string[] = [
  KEYS.town,
  KEYS.townCases,
  KEYS.townCafe,
  KEYS.townCity,
  KEYS.townShifts,
  KEYS.townJobs,
  KEYS.townHome,
  KEYS.townHideout,
  KEYS.townLife,
  KEYS.townCg,
  KEYS.chatThreads,
  KEYS.chatMemory,
  KEYS.townMood,
  KEYS.storyDays,
];

/** Device-local keys of the game: removed here, and on each other machine once it has seen the reset. */
export const GAME_DEVICE_KEYS: readonly string[] = [KEYS.gameClock, KEYS.gameHold, KEYS.storyAhead, KEYS.townSpot, KEYS.townHeat, KEYS.townPhone, KEYS.chatPartnerNext, KEYS.maxStamps, KEYS.carWear, KEYS.carScratch];

/** The marker key whose time says when the game was last started over. */
const MARK_KEY = KEYS.town;

const full = (short: string) => STORAGE_PREFIX + short;
const RESET_FULL = full(KEYS.reset);
const SEEN_FULL = full(KEYS.gameResetSeen);
const UI_FULL = full(KEYS.townUi);

/** town-ui's stored value → the same with the game's memory dropped (features/town/townUi freshGameTownUi). */
export type TownUiRestart = (raw: unknown) => unknown;

function readJson(storage: StorageLike, key: string): unknown {
  try {
    const raw = storage.getItem(key);
    return raw == null ? null : (JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

/**
 * When the game was last started over (ms), 0 = never. A game reset made before the last "Xóa dữ liệu" or restore
 * (`all`) no longer counts: what was restored after it is a game of its own.
 */
export function gameResetAt(m: ResetMarker): number {
  const at = Object.prototype.hasOwnProperty.call(m.keys, MARK_KEY) ? m.keys[MARK_KEY] : 0;
  return at > m.all ? at : 0;
}

/** The game reset time of this browser's stored marker. */
export function storedGameResetAt(storage: StorageLike): number {
  return gameResetAt(parseReset(readJson(storage, RESET_FULL)));
}

/** The game reset time of the app's own storage (0 when it cannot be read). Never throws. */
export function gameResetAtNow(): number {
  try {
    return gameResetAt(parseReset(loadJSON<unknown>(KEYS.reset, null)));
  } catch {
    return 0;
  }
}

/** The ids of `met` (town-ear: id → when first met) met at or after `at`. */
export function metSince(met: Readonly<Record<string, number>>, at: number): string[] {
  return Object.keys(met).filter((id) => at <= 0 || met[id] >= at);
}

/** Something of the game is stored on this browser (the button has something to clear). */
export function hasGameData(storage: StorageLike): boolean {
  try {
    return [...GAME_SYNCED_KEYS, ...GAME_DEVICE_KEYS].some((k) => storage.getItem(full(k)) != null);
  } catch {
    return false;
  }
}

function clearDevice(storage: StorageLike, restartUi: TownUiRestart, at: number): void {
  for (const k of GAME_DEVICE_KEYS) storage.removeItem(full(k));
  const ui = storage.getItem(UI_FULL);
  if (ui != null) {
    const next = restartUi(readJson(storage, UI_FULL));
    if (next == null) storage.removeItem(UI_FULL);
    else storage.setItem(UI_FULL, JSON.stringify(next));
  }
  storage.setItem(SEEN_FULL, JSON.stringify(at));
}

/**
 * "Chơi lại thị trấn từ đầu" on this browser: remove the game's keys, record the reset in the marker (account sync then
 * pushes the empty game and other machines drop theirs). Returns how many stored keys were removed. Throws when storage
 * refuses a write (nothing learning-related is touched either way).
 */
export function resetGame(storage: StorageLike, restartUi: TownUiRestart, now: number = Date.now()): number {
  const prev = parseReset(readJson(storage, RESET_FULL));
  const marker = withReset(prev, now, GAME_SYNCED_KEYS);
  // the marker first: a write that fails later still lets sync drop the old game elsewhere
  storage.setItem(RESET_FULL, JSON.stringify(marker));
  let n = 0;
  for (const k of GAME_SYNCED_KEYS) {
    if (storage.getItem(full(k)) == null) continue;
    storage.removeItem(full(k));
    n++;
  }
  clearDevice(storage, restartUi, gameResetAt(marker));
  return n;
}

/**
 * A game reset made on another machine reached this one (through account sync): clear this browser's device-local game
 * keys once. Returns true when it cleared them.
 */
export function applyGameResetHere(storage: StorageLike, restartUi: TownUiRestart): boolean {
  const at = storedGameResetAt(storage);
  if (at <= 0) return false;
  const seen = readJson(storage, SEEN_FULL);
  if (typeof seen === 'number' && seen >= at) return false;
  clearDevice(storage, restartUi, at);
  return true;
}
