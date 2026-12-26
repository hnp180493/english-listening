// localStorage wrapper. Every read/write is guarded: storage can be missing or throw
// (private mode, blocked site data). The app must keep working without it.

import { ADMIN, ADMIN_PREFIX } from './admin';

// (the admin mode plays a sandbox of its own: core/admin.ts)
const PREFIX = ADMIN ? ADMIN_PREFIX : 'nghe-noi-am:';
/** Every key this app writes starts with this prefix (used by backup export/import). */
export const STORAGE_PREFIX = PREFIX;

/** 'array' | 'object' | 'null' | typeof: the JSON shape of a value. */
function shapeOf(v: unknown): string {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  return typeof v;
}

/**
 * Parsed value of a key, or `fallback` when it is missing, unreadable, or not the same JSON shape as a non-null
 * fallback (an object fallback never gets null, an array or a string). A hand-edited, truncated or hostile value
 * (backup file, synced folder) then reads as "no data" instead of crashing every page on load. With a null
 * fallback anything parsed is returned: those callers sanitize an `unknown`.
 */
export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    const v: unknown = JSON.parse(raw);
    if (fallback !== null && fallback !== undefined && shapeOf(v) !== shapeOf(fallback)) return fallback;
    return v as T;
  } catch {
    return fallback;
  }
}

/** Returns false when the write failed (storage unavailable or full); callers may ignore it. */
export function saveJSON<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    notifyWrite(key);
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
    notifyWrite(key);
  } catch {
    // ignore
  }
}

/** Called with the short key after every successful app write (saveJSON / removeKey). */
export type WriteListener = (key: string) => void;
const writeListeners = new Set<WriteListener>();

/** Account sync uses this to notice local changes. Returns an unsubscribe function. */
export function onAppWrite(fn: WriteListener): () => void {
  writeListeners.add(fn);
  return () => writeListeners.delete(fn);
}

/** Tell write listeners that app data changed outside saveJSON/removeKey (backup import, clear all). */
export function notifyWrite(key: string): void {
  for (const fn of writeListeners) {
    try {
      fn(key);
    } catch {
      // a listener must never break a save
    }
  }
}

/** Storage keys used across the app — keep them unique per module. */
export const KEYS = {
  settings: 'settings',
  stats: 'stats',
  drill: 'drill-cards',
  dictation: 'dictation-progress',
  customSentences: 'custom-sentences', // user-added dictation sentences
  lessons: 'lessons-progress',
  pairs: 'pairs-progress',
  shadowing: 'shadowing-progress',
  media: 'media-library', // saved transcripts (YouTube ids / file names + cues)
  onboarding: 'onboarding',
  review: 'review-cards', // spaced-repetition cards of Ôn tập, see docs/review-system.md
  listeningLog: 'listening-log', // "Nhật ký nghe" entries (synced; tombstones for deletes), see core/listening.ts
  checkups: 'checkup-results', // finished "Kiểm tra định kỳ" results (synced), see core/benchmark.ts
  history: 'progress-history', // daily-aggregate archive for the progress report (synced), see core/history.ts
  town: 'town-progress', // "Thị trấn": lines understood, xu earned per device, purchases, daily tasks (synced), see core/town/progress.ts
  townCases: 'town-cases', // "Thị trấn": the mystery's solved chapters (synced), see core/town/cases.ts
  townCafe: 'town-cafe', // "Thị trấn": the café game's best score, skill, days (synced), see core/town/cafe.ts
  townCity: 'town-city', // "Thị trấn": Westbay, the city: the scenes heard there (synced), see core/town/city.ts
  townShifts: 'town-shifts', // "Thị trấn": Westbay's work shifts (taxi rank, flower stall): best scores, missed requests, days (synced), see core/town/shift.ts
  townJobs: 'town-jobs', // "Thị trấn": Westbay's jobs ("phi vụ"): per job best grade, first time, times, flags later jobs read (synced), see core/town/jobProgress.ts
  townHome: 'town-home', // "Thị trấn": how the learner arranged their own house: places, wall, floor (synced, one value with changedAt), see core/town/homeLook.ts
  townHideout: 'town-hideout', // "Thị trấn": the learner's hideout in Westbay: when bought, the last rest, upgrades (synced), see core/town/hideout.ts
  townEar: 'town-ear', // "Thị trấn": first-listen counts of Westbay's jobs and dispatch calls, per browser and day (synced), see core/town/gameEar.ts
  townLife: 'town-life', // "Thị trấn": the learner's own character, courtship, marriage, children (synced), see core/town/life.ts
  storyDays: 'story-days', // "Thị trấn": when each game day began on each machine, the days the relationship and mood rules count (synced), see core/town/storyClock.ts
  townCg: 'town-cg', // "Thị trấn": the romance routes' event CGs seen ("Kỷ niệm" album; synced), see core/town/cg.ts
  chatThreads: 'chat-threads', // "Nhắn tin": the last messages with each person (synced; "Xóa đoạn chat" travels as a time), see core/chat/threads.ts
  chatMemory: 'chat-memory', // "Nhắn tin": what each person remembers about the learner, notes + a rolling summary (synced; tombstones, "Quên hết" travels as a time), see core/chat/memory.ts
  weekly: 'weekly-challenge', // "Thử thách tuần": the best score of each week's challenge (synced), see core/weekly.ts
  townMood: 'town-mood', // "Thị trấn": apologies made outside the scenes, how presents were taken (synced, a union of notes), see core/town/moodNotes.ts
  writingNotes: 'writing-notes', // "Nhắn tin": what the AI noticed in the learner's own messages (synced; dismissals kept in the record), see core/chat/notes.ts
  chatDays: 'chat-days', // what the learner wrote and said in the chats: turns, turns with an error, kinds, words, per browser and day (synced), see core/chat/produced.ts
  situations: 'talk-situations', // "Tình huống": the talks with a goal got through, when, with or without a hint (synced), see core/chat/situations.ts
  tombstones: 'tombstones', // deleted custom sentences / media items (synced, pruned after a while), see core/syncMarkers.ts
  reset: 'reset', // "Xóa dữ liệu" / restore / "Xóa lịch sử" marker (synced): older data elsewhere is dropped, see core/syncMarkers.ts
  // ── device-local (never synced, never in a backup; see DEVICE_LOCAL_KEYS) ──
  listeningTimer: 'listening-timer', // the running "Bắt đầu nghe" stopwatch of this browser
  listeningPending: 'listening-pending', // in-app video seconds not yet worth an entry (< 1 minute)
  checkupDraft: 'checkup-draft', // an unfinished checkup, so a reload can resume it
  checkupAbandoned: 'checkup-abandoned', // forms whose test was left after hearing something ("Bỏ bài")
  deviceId: 'device-id', // random id of this browser (its own bucket in KEYS.history)
  voiceAi: 'voice-ai', // true: this browser chose the paid AI voice (Settings.voiceEngine 'ai' never travels)
  townUi: 'town-ui', // "Thị trấn" on this browser: sound effects on/off (default on), welcome bubble seen (features/town/townUi.ts)
  shortcuts: 'shortcuts', // the shared practice keys of this browser's keyboard (core/shortcuts.ts)
  gameClock: 'game-clock', // "Thị trấn": this browser's game clock moved on by a sleep in the hideout (core/town/gameClock.ts)
  gameHold: 'game-hold', // "Thị trấn": time this browser's game clock stood still for talks (core/town/gameClock.ts holdGameClock)
  storyAhead: 'story-ahead', // "Thị trấn": game days this browser's story days run ahead of its game clock, after the clock went back (core/town/storyLedger.ts)
  townSpot: 'town-spot', // "Thị trấn": where the player last stood in the street (town or Westbay) and the camera's turn and zoom (features/town/townSpot.ts)
  townHeat: 'town-heat', // Westbay: the heat of the jobs and the streets on this browser, cooled by the time away (core/town/jobSaves.ts)
  townPhone: 'town-phone', // Westbay: the phone's missed calls, voice messages and offers gone till the next game day (core/town/jobSaves.ts)
  graphics: 'graphics', // "Đồ họa" of the town and Westbay on this browser: auto | low | medium | high | ultra (core/town/graphics.ts)
  townStageSize: 'town-stage-size', // the town's / Westbay's stage dragged bigger on this browser (core/town/stageSize.ts; device-local: each screen its own)
  soft3d: 'soft-3d', // the 3D town on a machine without a graphics card: "Vẫn thử vẽ 3D" chosen, the fps measured (core/town/soft3d.ts)
  maxStamps: 'max-stamps', // Max's drama: the game's time this browser first saw each event it waits on (core/town/maxClock.ts; device-local: the game clock is)
  chatPartnerNext: 'chat-partner-next', // "Nhắn tin": when each partner texts first next on this browser, in this browser's game time (core/chat/partnerText.ts; device-local: the game clock is)
  chatPhotoDay: 'chat-photo-day', // "Nhắn tin": how many photos this browser had made today (each a paid image request; core/chat/photos.ts)
  chatSeen: 'chat-seen', // "Nhắn tin": when each thread was last open on this browser, for the unread signs (core/chat/pings.ts)
  chatVoice: 'chat-voice', // "Nhắn tin": voice messages turned off on this browser (features/chat/voiceOn.ts; device-local: its voices and where it is used)
  carScratch: 'car-scratch', // the scratches a light bump left on each own car (core/town/carWearStore.ts; device-local)
  carWear: 'car-wear', // Westbay: the durability of each of the learner's own cars on this browser (core/town/carWearStore.ts; device-local like the streets' heat)
  shadowBlind: 'shadow-blind', // Shadowing on this browser: "Ẩn chữ" left on, so the next visit starts with the text hidden
  practiceFeel: 'practice-feel', // "Âm thanh khi chấm bài" on this browser: a short sound on a check, the missed spot played slow (core/feel.ts)
  realListen: 'real-listen', // Hôm nay's real-speech suggestion of the day on this browser, and the ones before it (core/realListen.ts)
  requestLines: 'request-lines', // "Nhờ việc" of the day on this browser: the line each resident asked for, once shown (core/town/requestStore.ts)
  reviewLeft: 'review-left', // how much of Ôn tập is left today, for Daily English on the same address to say (core/dailyEnglish.ts)
  gameResetSeen: 'game-reset-seen', // "Chơi lại thị trấn từ đầu": the game reset this browser's device-local game keys were cleared for (core/town/gameReset.ts)
} as const;

/**
 * Short keys that belong to this browser only: they are left out of backup export, account sync and backup
 * import (an import never writes nor clears them), and their writes do not mark account sync dirty. "Xóa dữ
 * liệu" (clearAll) still removes them.
 */
export const DEVICE_LOCAL_KEYS: ReadonlySet<string> = new Set<string>([
  KEYS.shadowBlind,
  KEYS.listeningTimer,
  KEYS.listeningPending,
  KEYS.checkupDraft,
  KEYS.checkupAbandoned,
  KEYS.deviceId,
  KEYS.voiceAi,
  KEYS.townUi,
  KEYS.shortcuts,
  KEYS.gameClock,
  KEYS.gameHold,
  KEYS.storyAhead,
  KEYS.townSpot,
  KEYS.townHeat,
  KEYS.townPhone,
  KEYS.requestLines,
  KEYS.reviewLeft,
  KEYS.gameResetSeen,
  KEYS.realListen,
  KEYS.practiceFeel,
  KEYS.graphics,
  KEYS.townStageSize,
  KEYS.soft3d,
  KEYS.maxStamps,
  KEYS.chatPartnerNext,
  KEYS.chatPhotoDay,
  KEYS.chatSeen,
  KEYS.chatVoice,
  KEYS.carWear,
  KEYS.carScratch,
]);

/** True for a device-local key, given as a short key ('listening-timer') or a full storage key (with prefix). */
export function isDeviceLocalKey(key: string): boolean {
  if (typeof key !== 'string') return false;
  const short = key.startsWith(PREFIX) ? key.slice(PREFIX.length) : key;
  return DEVICE_LOCAL_KEYS.has(short);
}
