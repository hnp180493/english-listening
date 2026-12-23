import { afterEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_PREFIX } from '../../core/storage';
import { createItem, type MediaLibrary } from './library';

function stubWindow() {
  const map = new Map<string, string>();
  const handlers: ((e: { key: string | null }) => void)[] = [];
  const state = { full: false, map, fire: (key: string | null) => handlers.forEach((fn) => fn({ key })) };
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (state.full) throw new Error('QuotaExceededError');
        map.set(k, v);
      },
      removeItem: (k: string) => void map.delete(k),
    },
    addEventListener: (type: string, fn: (e: { key: string | null }) => void) => {
      if (type === 'storage') handlers.push(fn);
    },
    removeEventListener: () => {},
  });
  return state;
}

async function freshStore() {
  vi.resetModules();
  return import('./store');
}

const UNITS = [{ start: 0, end: 3, text: 'Hello there.' }];

afterEach(() => {
  vi.unstubAllGlobals();
});

const KEY = STORAGE_PREFIX + 'media-library';
const video = (id: string, at = 1) => createItem({ kind: 'youtube', title: id, youtubeId: 'dQw4w9WgXcQ', units: UNITS }, at, id);

/** What another tab does to the stored library. */
function otherTab(storage: ReturnType<typeof stubWindow>, change: (lib: MediaLibrary) => MediaLibrary) {
  storage.map.set(KEY, JSON.stringify(change(JSON.parse(storage.map.get(KEY)!) as MediaLibrary)));
  storage.fire(KEY);
}

describe('two tabs', () => {
  it("a tab with no media page open still takes the other tab's library, so its next save keeps it", async () => {
    const storage = stubWindow();
    const store = await freshStore();
    store.addItem(video('v1'));
    otherTab(storage, (lib) => ({ ...lib, items: [video('v2', 2), ...lib.items] }));
    store.updateItem('v1', (it) => ({ ...it, openedAt: 9 }));
    expect((JSON.parse(storage.map.get(KEY)!) as MediaLibrary).items.map((i) => i.id)).toEqual(['v2', 'v1']);
    // everything cleared in the other tab
    storage.map.clear();
    storage.fire(null);
    expect(store.getLibrary().items).toEqual([]);
  });

  it('progress this tab could not save is kept beside what the other tab saved or deleted', async () => {
    const storage = stubWindow();
    const store = await freshStore();
    store.addItem(video('v1', 0)); // an item from before createdAt was kept
    store.addItem(video('v3', 3));
    storage.full = true;
    store.updateItem('v1', (it) => ({ ...it, progress: { ...it.progress, done: [0] } }));
    storage.map.set(STORAGE_PREFIX + 'tombstones', JSON.stringify({ version: 1, custom: {}, media: { v3: 50 } }));
    otherTab(storage, (lib) => ({ ...lib, items: [video('v2', 2), ...lib.items.filter((i) => i.id !== 'v3')] }));
    expect(store.getLibrary().items.map((i) => [i.id, i.progress.done])).toEqual([
      ['v2', []],
      ['v1', [0]],
    ]);
    storage.full = false;
    store.setPrefs({ speed: 0.75 });
    expect((JSON.parse(storage.map.get(KEY)!) as MediaLibrary).items.find((i) => i.id === 'v1')?.progress.done).toEqual([0]);
  });
});

describe('media store save warning', () => {
  it('flags a failed progress save for an existing item and clears it on the next successful save', async () => {
    const storage = stubWindow();
    const store = await freshStore();
    const item = createItem({ kind: 'youtube', title: 'Demo', youtubeId: 'dQw4w9WgXcQ', units: UNITS }, 1, 'id1');
    expect(store.addItem(item)).toEqual({ ok: true });

    storage.full = true;
    expect(store.updateItem('id1', (it) => ({ ...it, title: 'Mới' }))).toBe(false);
    // the change stays in memory even though it could not be written
    expect(store.getLibrary().items[0].title).toBe('Mới');

    expect(store.getSaveFailed()).toBe(true);

    storage.full = false;
    expect(store.updateItem('id1', (it) => ({ ...it, title: 'Lại' }))).toBe(true);
    expect(store.getSaveFailed()).toBe(false);
  });

  it('does not report a failure when nothing changed', async () => {
    const storage = stubWindow();
    const store = await freshStore();
    storage.full = true;
    expect(store.updateItem('missing', (it) => it)).toBe(true);
    expect(store.getSaveFailed()).toBe(false);
  });

  it('can be dismissed', async () => {
    const storage = stubWindow();
    const store = await freshStore();
    store.addItem(createItem({ kind: 'youtube', title: 'Demo', youtubeId: 'dQw4w9WgXcQ', units: UNITS }, 1, 'id1'));
    storage.full = true;
    store.updateItem('id1', (it) => ({ ...it, openedAt: 2 }));
    expect(store.getSaveFailed()).toBe(true);
    store.dismissSaveWarning();
    expect(store.getSaveFailed()).toBe(false);
  });

  it('stays dismissed while storage is still full, and returns after a save succeeded then failed again', async () => {
    const storage = stubWindow();
    const store = await freshStore();
    store.addItem(createItem({ kind: 'youtube', title: 'Demo', youtubeId: 'dQw4w9WgXcQ', units: UNITS }, 1, 'id1'));
    storage.full = true;
    store.updateItem('id1', (it) => ({ ...it, openedAt: 2 }));
    store.dismissSaveWarning();
    // every later check fails too: the warning must not pop back after each one
    store.updateItem('id1', (it) => ({ ...it, openedAt: 3 }));
    expect(store.getSaveFailed()).toBe(false);

    storage.full = false;
    expect(store.updateItem('id1', (it) => ({ ...it, openedAt: 4 }))).toBe(true);
    storage.full = true;
    store.updateItem('id1', (it) => ({ ...it, openedAt: 5 }));
    expect(store.getSaveFailed()).toBe(true);
  });

  it('a failed save of a session-only item does not raise the warning', async () => {
    const storage = stubWindow();
    const store = await freshStore();
    storage.full = true;
    const res = store.addItem(createItem({ kind: 'youtube', title: 'Demo', youtubeId: 'dQw4w9WgXcQ', units: UNITS }, 1, 'id1'));
    expect(res.ok).toBe(false);
    expect(store.isSessionOnly('id1')).toBe(true);
    store.updateItem('id1', (it) => ({ ...it, openedAt: 2 }));
    expect(store.getSaveFailed()).toBe(false);
  });
});
