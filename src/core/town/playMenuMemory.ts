// This browser's memory of the "Chơi" menu opening bit by bit (./playMenu, docs/town.md §10b). Pure, with no imports:
// features/town/townUi parses it, and townUi sits in a chunk that must not pull the rules' content (a chunk circle
// cityVoices → townUi → friendship → romance-drama → cityVoices, caught by npm run smoke on 2026-12-10).
//
//   settleMenu(memory, open)      the memory after a look at what the rules open now
//   menuShown(memory, open, all)  ids the menu shows: open now, or ever seen open here (nothing ever closes again)
//   menuUsed / tourAnswered       what opening a tile / answering its tour card does to the memory

/** The tiles of the menu the schedule rules, in its order ("Nhắn tin" is not one: it shows once it can be used, features/chat). */
export const PLAY_TILES = ['cafe', 'journal', 'character', 'delivery', 'eggs', 'fish', 'gifts', 'wardrobe', 'farm', 'album', 'case', 'garage', 'love', 'memories', 'chat', 'home'] as const;
export type PlayTile = (typeof PLAY_TILES)[number];
export const isPlayTile = (id: string): id is PlayTile => (PLAY_TILES as readonly string[]).includes(id);

/**
 * This browser's memory of the menu (device-local, features/town/townUi `menu`):
 * - known: every tile this browser has seen open (null: never looked yet, the next look takes them in silently);
 * - fresh: open, never used since: the tile carries a dot;
 * - tours: waiting for their tour card, in order.
 */
export interface MenuMemory {
  known: PlayTile[] | null;
  fresh: PlayTile[];
  tours: PlayTile[];
}

export const EMPTY_MENU: MenuMemory = { known: null, fresh: [], tours: [] };

const inOrder = (ids: Iterable<PlayTile>): PlayTile[] => {
  const set = new Set(ids);
  return PLAY_TILES.filter((id) => set.has(id));
};

/** The memory after a look at what is open now: what is new gets a dot and a tour; the first look takes all in quietly. */
export function settleMenu(m: MenuMemory, open: readonly PlayTile[]): MenuMemory {
  if (m.known === null) return { known: inOrder(open), fresh: [], tours: [] };
  const fresh = open.filter((id) => !m.known!.includes(id));
  if (fresh.length === 0) return m;
  return { known: inOrder([...m.known, ...fresh]), fresh: inOrder([...m.fresh, ...fresh]), tours: inOrder([...m.tours, ...fresh]) };
}

/** Ids the menu shows: open now or ever open on this browser (nothing closes again); everything with `all`. */
export function menuShown(m: MenuMemory, open: readonly PlayTile[], all = false): PlayTile[] {
  return all ? [...PLAY_TILES] : inOrder([...open, ...(m.known ?? [])]);
}

/** A tile was opened (from the menu, a card, another panel, a link): no dot, no card, open from now on. */
export function menuUsed(m: MenuMemory, id: PlayTile): MenuMemory {
  if (m.known?.includes(id) && !m.fresh.includes(id) && !m.tours.includes(id)) return m;
  return { known: inOrder([...(m.known ?? []), id]), fresh: m.fresh.filter((x) => x !== id), tours: m.tours.filter((x) => x !== id) };
}

/** Its tour card was answered ("Để sau"): no card again; the dot stays until it is opened. */
export function tourAnswered(m: MenuMemory, id: PlayTile): MenuMemory {
  return m.tours.includes(id) ? { ...m, tours: m.tours.filter((x) => x !== id) } : m;
}

/** The tour to show now: the first waiting that the menu shows. */
export function nextTour(m: MenuMemory, shown: readonly PlayTile[]): PlayTile | null {
  return m.tours.find((id) => shown.includes(id)) ?? null;
}

/** Anything stored → a well-formed memory. */
export function parseMenuMemory(raw: unknown): MenuMemory {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...EMPTY_MENU, fresh: [], tours: [] };
  const r = raw as Record<string, unknown>;
  const ids = (v: unknown): PlayTile[] => (Array.isArray(v) ? inOrder(v.filter((x): x is PlayTile => typeof x === 'string' && isPlayTile(x))) : []);
  return { known: Array.isArray(r.known) ? ids(r.known) : null, fresh: ids(r.fresh), tours: ids(r.tours) };
}
