// What "Thị trấn" remembers about THIS browser only (KEYS.townUi, device-local: never synced, never in a backup):
// whether its sound effects are on (default on), whether the welcome bubble was closed, whether residents greet the
// learner walking up ("Lời chào của cư dân", default on, docs/town.md §12) and which greeting each said last and when
// (so one is never said twice in a row, and a resident greets at most once in GREET_EVERY_MS).

import { useSyncExternalStore } from 'react';
import { KEYS, loadJSON, onAppWrite, saveJSON } from '../../core/storage';
import { EMPTY_GROW, parseGrowMemory, type GrowMemory } from '../../core/town/grow';
import { EMPTY_MENU, parseMenuMemory, type MenuMemory } from '../../core/town/playMenuMemory';

export interface TownUi {
  sound: boolean;
  welcomed: boolean;
  /** Residents say a short greeting when the learner walks up to them. */
  greet: boolean;
  /** Per resident (place id): the greeting said last and when (epoch ms). */
  hi: Record<string, { id: string; at: number }>;
  /** Memory greetings said on this browser, by greeting id (core/town/friendship MEMORY_GREETING_PLAYS). */
  said: Record<string, number>;
  /**
   * How the residents who have a VRoid avatar are shown (data/townVrm.ts): as it ('anime', the default) or as the
   * body built in code like everybody else ('classic'). Per browser: an avatar is heavy for a weak phone.
   */
  people: 'anime' | 'classic';
  /**
   * How the avatars move. Always 'code': the ready-made clips hunched every back (their idle stands bent past the
   * skeleton's bind, and that bend was copied onto the avatars; the jog twisted the chest). The walk made in code
   * is the one that stands straight. The field stays so a stored 'clips' still parses.
   */
  motion: 'clips' | 'code';
  /** The vehicle of the garage (data/townGarage.ts) the "Gọi …" button brings; '' = the dearest one owned. */
  ride: string;
  /** "Đủ xu mua nhà" was said once on this browser (docs/town.md "Nhà riêng"): never again. */
  homeHint: boolean;
  /**
   * Westbay's people (core/town/cityVoices.ts, owner 2026-11-30): their Gemini clips where the owner has made them
   * ('gemini', the default; a line without one is the browser's voice), or the browser's voice always ('browser').
   */
  cityVoice: 'gemini' | 'browser';
  /**
   * The "Chơi" menu opening bit by bit (core/town/playMenu, docs/town.md §10b): what this browser has seen open, the
   * tiles with a dot, the tour cards waiting. Per browser on purpose: a second machine takes in silently what is open.
   */
  menu: MenuMemory;
  /**
   * The celebrations whose first card was closed or acted on here ('egg', 'achievement', 'project', 'friend'): the
   * first of a kind teaches where to go and stays until then; later ones pass after a reading time (album/Celebrations).
   */
  taught: string[];
  /** The local day "Hôm nay … ghé nhà bạn chơi" was last said on this browser (core/town/home visitorToday). */
  visitTold: string;
  /** The quest list's re-listens row (QuestTracker) open: kept, so it is not folded again every time (owner 2026-12-14). */
  practiceOpen: boolean;
  /** "Nhắn tin" fills the whole stage on a wide screen (the ⤢ beside ✕, owner 2026-12-19): kept for the next time. */
  chatWide: boolean;
  /**
   * The town growing with the xu earned (core/town/grow.ts): the steps this browser has watched come up, per world.
   * Per browser on purpose, like `menu`: a second machine takes in silently what is there.
   */
  grow: GrowMemory;
}

export const DEFAULT_TOWN_UI: TownUi = { sound: true, welcomed: false, greet: true, hi: {}, said: {}, people: 'anime', motion: 'code', ride: '', homeHint: false, cityVoice: 'gemini', menu: EMPTY_MENU, taught: [], visitTold: '', practiceOpen: false, chatWide: false, grow: EMPTY_GROW };

const HI_ID = /^[a-z][a-z0-9-]{0,59}$/;

function parseHi(raw: unknown): TownUi['hi'] {
  const out: TownUi['hi'] = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>).slice(0, 40)) {
    if (!HI_ID.test(k) || !v || typeof v !== 'object') continue;
    const { id, at } = v as Record<string, unknown>;
    if (typeof id === 'string' && HI_ID.test(id) && typeof at === 'number' && Number.isFinite(at) && at > 0) out[k] = { id, at };
  }
  return out;
}

function parseSaid(raw: unknown): TownUi['said'] {
  const out: TownUi['said'] = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>).slice(0, 300)) {
    if (HI_ID.test(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) out[k] = Math.min(99, Math.floor(v));
  }
  return out;
}

const TAUGHT = new Set(['egg', 'achievement', 'project', 'friend']);
const parseTaught = (raw: unknown): string[] => (Array.isArray(raw) ? [...new Set(raw.filter((x): x is string => typeof x === 'string' && TAUGHT.has(x)))].sort() : []);

/** Anything stored → a well-formed value (unknown fields dropped, wrong types back to the default). */
export function parseTownUi(raw: unknown): TownUi {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...DEFAULT_TOWN_UI, hi: {}, said: {}, menu: parseMenuMemory(null), taught: [], grow: parseGrowMemory(null) };
  const r = raw as Record<string, unknown>;
  return { sound: typeof r.sound === 'boolean' ? r.sound : DEFAULT_TOWN_UI.sound, welcomed: r.welcomed === true, greet: typeof r.greet === 'boolean' ? r.greet : DEFAULT_TOWN_UI.greet, hi: parseHi(r.hi), said: parseSaid(r.said), people: r.people === 'classic' ? 'classic' : 'anime', motion: 'code', ride: typeof r.ride === 'string' && HI_ID.test(r.ride) ? r.ride : '', homeHint: r.homeHint === true, cityVoice: r.cityVoice === 'browser' ? 'browser' : 'gemini', menu: parseMenuMemory(r.menu), taught: parseTaught(r.taught), visitTold: typeof r.visitTold === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.visitTold) ? r.visitTold : '', practiceOpen: r.practiceOpen === true, chatWide: r.chatWide === true, grow: parseGrowMemory(r.grow) };
}

/**
 * "Chơi lại thị trấn từ đầu" (core/town/gameReset.ts): the stored value with the game's memory dropped (the welcome,
 * the greetings said, the garage's ride, the "đủ xu mua nhà" hint, the Play menu's unlocks and tour) and the learner's
 * choices kept (sound, greetings on/off, avatars, Westbay's voices).
 */
export function freshGameTownUi(raw: unknown): TownUi {
  const ui = parseTownUi(raw);
  return { ...parseTownUi(null), sound: ui.sound, greet: ui.greet, people: ui.people, motion: ui.motion, cityVoice: ui.cityVoice, practiceOpen: ui.practiceOpen, chatWide: ui.chatWide };
}

let cache: TownUi | null = null;
const listeners = new Set<() => void>();

function read(): TownUi {
  if (!cache) cache = parseTownUi(loadJSON<unknown>(KEYS.townUi, null));
  return cache;
}

export function getTownUi(): TownUi {
  return read();
}

export function setTownUi(patch: Partial<TownUi>): void {
  cache = { ...read(), ...patch };
  // a blocked storage keeps the choice for this session (the cache)
  saveJSON(KEYS.townUi, cache);
  for (const fn of [...listeners]) fn();
}

let hooked = false;
function subscribe(fn: () => void): () => void {
  if (!hooked) {
    hooked = true;
    // "Xóa dữ liệu" removes the key outside setTownUi
    onAppWrite((key) => {
      if (key !== '*') return;
      cache = null;
      for (const l of [...listeners]) l();
    });
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useTownUi(): TownUi {
  return useSyncExternalStore(subscribe, read, read);
}

/** For tests. */
export function _resetTownUi(): void {
  cache = null;
}
