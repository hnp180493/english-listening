import { describe, expect, it } from 'vitest';
import type { StorageLike } from '../backup';
import { clearAllData } from '../backup';
import { DEVICE_LOCAL_KEYS, KEYS, STORAGE_PREFIX } from '../storage';
import { mergeData } from '../syncMerge';
import { parseReset } from '../syncMarkers';
import { applyGameResetHere, GAME_DEVICE_KEYS, GAME_SYNCED_KEYS, gameResetAt, hasGameData, metSince, resetGame, storedGameResetAt } from './gameReset';

const P = STORAGE_PREFIX;

class Mem implements StorageLike {
  map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  put(short: string, v: unknown) {
    this.map.set(P + short, JSON.stringify(v));
  }
  get(short: string): unknown {
    const v = this.map.get(P + short);
    return v == null ? null : JSON.parse(v);
  }
}

/** A stand-in for features/town/townUi freshGameTownUi: keeps `sound`, drops the rest. */
const restartUi = (raw: unknown) => ({ sound: (raw as { sound?: boolean } | null)?.sound ?? true, menu: null });

/** What learning keeps (values only need to be valid JSON here). */
const LEARNING: Record<string, unknown> = {
  [KEYS.review]: { cards: { 'talk:job-x:1': { due: 5 }, 'write:n1': { due: 6 } } },
  [KEYS.writingNotes]: { notes: [{ id: 'n1' }] },
  [KEYS.stats]: { attempts: [{ at: 1 }] },
  [KEYS.history]: { devices: {} },
  [KEYS.listeningLog]: { version: 1, entries: [] },
  [KEYS.lessons]: { l1: { completedAt: 5 } },
  [KEYS.checkups]: [],
  [KEYS.dictation]: { s1: 1 },
  [KEYS.settings]: { theme: 'dark', changedAt: 5 },
  [KEYS.townEar]: { version: 1, met: { 'dc-1': 10 }, devices: {} },
};

function played(): Mem {
  const s = new Mem();
  for (const k of GAME_SYNCED_KEYS) s.put(k, { game: k });
  for (const k of GAME_DEVICE_KEYS) s.put(k, { here: k });
  for (const [k, v] of Object.entries(LEARNING)) s.put(k, v);
  s.put(KEYS.townUi, { sound: false, welcomed: true, menu: { seen: ['x'] } });
  s.put(KEYS.shortcuts, { replay: 'x' });
  return s;
}

const asMap = (s: Mem): Record<string, string> => Object.fromEntries([...s.map].filter(([k]) => !DEVICE_LOCAL_KEYS.has(k.slice(P.length))));

describe('which keys', () => {
  it('every synced town key is the game, except town-ear (the ear measured in Báo cáo)', () => {
    const town = Object.values(KEYS).filter((k) => k.startsWith('town-') && !DEVICE_LOCAL_KEYS.has(k));
    expect(town.filter((k) => !GAME_SYNCED_KEYS.includes(k))).toEqual([KEYS.townEar]);
  });

  it('the residents forget the learner, but the writing notes stay', () => {
    expect(GAME_SYNCED_KEYS).toContain(KEYS.chatThreads);
    expect(GAME_SYNCED_KEYS).toContain(KEYS.chatMemory);
    expect(GAME_SYNCED_KEYS).not.toContain(KEYS.writingNotes);
    expect(GAME_SYNCED_KEYS).not.toContain(KEYS.review);
  });

  it('device keys are device-local, synced keys are not', () => {
    for (const k of GAME_DEVICE_KEYS) expect(DEVICE_LOCAL_KEYS.has(k)).toBe(true);
    for (const k of GAME_SYNCED_KEYS) expect(DEVICE_LOCAL_KEYS.has(k)).toBe(false);
    expect(DEVICE_LOCAL_KEYS.has(KEYS.gameResetSeen)).toBe(true);
  });
});

describe('resetGame', () => {
  it('clears the game and keeps every learning key', () => {
    const s = played();
    expect(hasGameData(s)).toBe(true);
    expect(resetGame(s, restartUi, 1000)).toBe(GAME_SYNCED_KEYS.length);
    for (const k of [...GAME_SYNCED_KEYS, ...GAME_DEVICE_KEYS]) expect(s.get(k)).toBeNull();
    for (const [k, v] of Object.entries(LEARNING)) expect(s.get(k)).toEqual(v);
    expect(s.get(KEYS.shortcuts)).toEqual({ replay: 'x' });
    // town-ui: the learner's choice kept, the game's memory dropped
    expect(s.get(KEYS.townUi)).toEqual({ sound: false, menu: null });
    expect(hasGameData(s)).toBe(false);
  });

  it('leaves a reset marker for each game key and nothing else', () => {
    const s = played();
    s.put(KEYS.reset, { version: 1, all: 500, keys: { stats: 700 } });
    resetGame(s, restartUi, 1000);
    const m = parseReset(s.get(KEYS.reset));
    expect(m.all).toBe(500);
    expect(m.keys.stats).toBe(700);
    for (const k of GAME_SYNCED_KEYS) expect(m.keys[k]).toBe(1000);
    expect(Object.keys(m.keys).sort()).toEqual([...GAME_SYNCED_KEYS, 'stats'].sort());
    expect(gameResetAt(m)).toBe(1000);
    expect(s.get(KEYS.gameResetSeen)).toBe(1000);
  });

  it('a clock behind an earlier reset still makes a newer one', () => {
    const s = played();
    resetGame(s, restartUi, 1000);
    resetGame(s, restartUi, 10);
    expect(storedGameResetAt(s)).toBe(1001);
  });

  it('no town-ui stored: none is written', () => {
    const s = played();
    s.removeItem(P + KEYS.townUi);
    resetGame(s, restartUi, 1000);
    expect(s.get(KEYS.townUi)).toBeNull();
  });
});

describe('account sync drops the old game', () => {
  it('the account copy of the game is not merged back (either side newer)', () => {
    const cloud = played();
    const here = played();
    resetGame(here, restartUi, 1000);
    here.put(KEYS.town, { game: 'new' }); // played again after the reset
    for (const remoteNewer of [true, false]) {
      const merged = mergeData(asMap(here), asMap(cloud), remoteNewer);
      expect(merged[P + KEYS.town]).toBe(JSON.stringify({ game: 'new' }));
      for (const k of GAME_SYNCED_KEYS.filter((k) => k !== KEYS.town)) expect(merged[P + k]).toBeUndefined();
      for (const k of Object.keys(LEARNING)) expect(merged[P + k]).toBeDefined();
    }
  });

  it('another machine that still has the old game drops it too', () => {
    const other = played();
    const here = played();
    resetGame(here, restartUi, 1000);
    const merged = mergeData(asMap(other), asMap(here), true);
    for (const k of GAME_SYNCED_KEYS) expect(merged[P + k]).toBeUndefined();
    expect(merged[P + KEYS.review]).toBe(JSON.stringify(LEARNING[KEYS.review]));
    expect(merged[P + KEYS.writingNotes]).toBe(JSON.stringify(LEARNING[KEYS.writingNotes]));
    // once both have the marker, a new game merges as usual
    const after = new Mem();
    for (const [k, v] of Object.entries(merged)) after.setItem(k, v);
    after.put(KEYS.townCity, { game: 'B' });
    here.put(KEYS.townCity, { game: 'A' });
    const again = mergeData(asMap(after), asMap(here), true);
    expect(again[P + KEYS.townCity]).toBeDefined();
  });
});

describe('the other machine’s device-local game keys', () => {
  it('cleared once after the reset arrives, never again', () => {
    const other = played();
    other.put(KEYS.reset, { version: 1, all: 0, keys: { [KEYS.town]: 1000 } });
    expect(applyGameResetHere(other, restartUi)).toBe(true);
    for (const k of GAME_DEVICE_KEYS) expect(other.get(k)).toBeNull();
    expect(other.get(KEYS.townUi)).toEqual({ sound: false, menu: null });
    other.put(KEYS.townSpot, { here: 'new' });
    expect(applyGameResetHere(other, restartUi)).toBe(false);
    expect(other.get(KEYS.townSpot)).toEqual({ here: 'new' });
  });

  it('nothing to do without a game reset, or when a full reset came after it', () => {
    const a = played();
    expect(applyGameResetHere(a, restartUi)).toBe(false);
    a.put(KEYS.reset, { version: 1, all: 2000, keys: { [KEYS.town]: 1000 } });
    expect(applyGameResetHere(a, restartUi)).toBe(false);
    expect(a.get(KEYS.townSpot)).not.toBeNull();
  });

  it('"Xóa dữ liệu" after a game reset: the game reset no longer counts', () => {
    const s = played();
    resetGame(s, restartUi, 1000);
    clearAllData(s, 2000);
    expect(storedGameResetAt(s)).toBe(0);
  });
});

describe('fame counts only the calls met since the game reset', () => {
  it('metSince', () => {
    const met = { 'dc-1': 500, 'dc-2': 1500, 'job-x': 2000 };
    expect(metSince(met, 0)).toEqual(['dc-1', 'dc-2', 'job-x']);
    expect(metSince(met, 1000)).toEqual(['dc-2', 'job-x']);
  });
});
