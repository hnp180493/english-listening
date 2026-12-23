// "Nhắn tin"'s photos (docs/chat.md §11): a person sends a picture when the learner asks for one. The message says so
// (ChatMsg.photo, synced: a short description and the machine that made it); the picture itself stays on that machine
// (IndexedDB here, never synced, never in a backup: a few hundred kB each would fill the account and localStorage).
// Also kept here: which pictures are being made or failed (in memory, for the thread to show) and how many were made
// today on this browser (each one is a paid request: PHOTOS_PER_DAY at most).

import { ADMIN } from '../admin';
import { KEYS, loadJSON, saveJSON } from '../storage';
import { localDay } from '../stats';

/** Pictures a day on this browser at most (each is one paid image request). */
export const PHOTOS_PER_DAY = 5;
/** Pictures kept on this browser at most (the oldest go first). */
export const PHOTOS_KEPT = 120;

/** The admin sandbox has its own (core/admin.ts): clearing it, or filling it, must not touch the learner's pictures. */
const DB = ADMIN ? 'nghe-noi-am-admin-photos' : 'nghe-noi-am-photos';
const STORE = 'photos';

interface Stored {
  id: string;
  blob: Blob;
  at: number;
}

let opening: Promise<IDBDatabase | null> | null = null;
/** When IndexedDB is not there (a test, a locked-down browser): this tab only. */
const memory = new Map<string, Stored>();

function open(): Promise<IDBDatabase | null> {
  if (opening) return opening;
  opening = new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'id' }).createIndex('at', 'at');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return opening;
}

function done<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** The picture of a message, if this browser has it. */
export async function loadPhoto(id: string): Promise<Blob | null> {
  const db = await open();
  if (!db) return memory.get(id)?.blob ?? null;
  try {
    const row = (await done(db.transaction(STORE).objectStore(STORE).get(id))) as Stored | undefined;
    return row?.blob ?? null;
  } catch {
    return null;
  }
}

/** Keeps a picture (and drops the oldest beyond PHOTOS_KEPT). */
export async function savePhoto(id: string, blob: Blob, at: number): Promise<void> {
  const db = await open();
  if (!db) {
    memory.set(id, { id, blob, at });
    return;
  }
  try {
    const store = db.transaction(STORE, 'readwrite').objectStore(STORE);
    await done(store.put({ id, blob, at } satisfies Stored));
    const keys = (await done(db.transaction(STORE).objectStore(STORE).index('at').getAllKeys())) as IDBValidKey[];
    if (keys.length > PHOTOS_KEPT) {
      const tx = db.transaction(STORE, 'readwrite').objectStore(STORE);
      for (const k of keys.slice(0, keys.length - PHOTOS_KEPT)) tx.delete(k);
    }
  } catch {
    memory.set(id, { id, blob, at });
  }
}

/** Forgets every picture on this browser: "Xóa dữ liệu", and the game started over (its threads are gone). */
export async function clearPhotos(): Promise<void> {
  memory.clear();
  const db = await open();
  if (!db) return;
  try {
    await done(db.transaction(STORE, 'readwrite').objectStore(STORE).clear());
  } catch {
    // best-effort: the clear of the rest goes on
  }
}

// ── what is being made now (this tab) ──

export type PhotoState = { kind: 'making' } | { kind: 'failed'; message: string } | { kind: 'ready' };
const states = new Map<string, PhotoState>();
const listeners = new Set<() => void>();
let version = 0;

export function photoState(id: string): PhotoState | undefined {
  return states.get(id);
}

export function setPhotoState(id: string, s: PhotoState | null): void {
  if (s) states.set(id, s);
  else states.delete(id);
  version++;
  for (const fn of listeners) fn();
}

export function subscribePhotos(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function photosVersion(): number {
  return version;
}

// ── today's count on this browser (device-local) ──

interface DayCount {
  day: string;
  n: number;
}

/** How many more pictures may be made today on this browser. */
export function photosLeftToday(now: number): number {
  const c = loadJSON<DayCount>(KEYS.chatPhotoDay, { day: '', n: 0 });
  return c.day === localDay(now) ? Math.max(0, PHOTOS_PER_DAY - c.n) : PHOTOS_PER_DAY;
}

/** One picture asked for now (counted before the request: a failed one still cost a try). */
export function countPhoto(now: number): void {
  const day = localDay(now);
  const c = loadJSON<DayCount>(KEYS.chatPhotoDay, { day: '', n: 0 });
  saveJSON(KEYS.chatPhotoDay, { day, n: (c.day === day ? c.n : 0) + 1 });
}
