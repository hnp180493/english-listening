// Which card ids still have content (docs/review-system.md §3.8). Light: only ids and unit counts are
// kept. Pair data comes from data/pairIndex so the 34 kB pairs file stays out of the main bundle.

import { sanitizeCustom } from '../dictation/custom';
import { KEYS, loadJSON } from '../storage';
import { CHUNKS } from '../../data/chunks';
import { LESSONS } from '../../data/lessons';
import { PAIR_SET_ITEMS } from '../../data/pairIndex';
import { SENTENCES } from '../../data/sentences';
import { sanitizeChunks } from '../../features/drill/chunkData';
import { sanitizeLibrary, type MediaItem } from '../../features/media/library';
import { cardWorthy, parseNotes } from '../chat/notes';
import { parseCardId, parseMediaRef } from './ids';
import { wordIndex } from './words';
import type { CardId } from './types';

export interface Catalog {
  has(id: CardId): boolean;
}

export interface CatalogInput {
  builtinSentenceIds: ReadonlySet<string>;
  customSentenceIds: ReadonlySet<string>;
  lessonIds: ReadonlySet<string>;
  chunkIds: ReadonlySet<string>;
  pairSetIds: ReadonlySet<string>;
  media: ReadonlyMap<string, number>; // itemId → unitCount
  /** Refs of word cards ('<word>~<sound>', core/review/words). Absent → no word card has content. */
  wordRefs?: ReadonlySet<string>;
  /**
   * Ids of the lines a talk card can be (the town's stories, Westbay's jobs and calls). Absent → not known yet: every
   * well-formed talk card counts (provideTalkIds).
   */
  storyLineIds?: ReadonlySet<string>;
  /** Ids of the chat notes a write card can be (core/chat/notes: live, with a real error). Absent → none. */
  writeRefs?: ReadonlySet<string>;
}

export function buildCatalog(input: CatalogInput): Catalog {
  return {
    has(id: CardId): boolean {
      const p = parseCardId(id);
      if (!p) return false;
      switch (p.kind) {
        case 'dict':
          return input.builtinSentenceIds.has(p.ref) || input.customSentenceIds.has(p.ref);
        case 'lesson':
          return input.lessonIds.has(p.ref);
        case 'chunk':
          return input.chunkIds.has(p.ref);
        case 'pair':
          return input.pairSetIds.has(p.ref);
        case 'media': {
          const m = parseMediaRef(p.ref);
          if (!m) return false;
          const units = input.media.get(m.itemId);
          return units !== undefined && m.unit < units;
        }
        case 'word':
          return !!input.wordRefs?.has(p.ref);
        case 'talk':
          // (the lines not known yet: any talk card counts until they are: provideTalkIds)
          return input.storyLineIds ? input.storyLineIds.has(p.ref) : p.ref.length > 0;
        case 'write':
          return !!input.writeRefs?.has(p.ref);
      }
    },
  };
}

// ───────────── static content ids (computed once, on first use) ─────────────

interface StaticIds {
  builtinSentenceIds: ReadonlySet<string>;
  lessonIds: ReadonlySet<string>;
  chunkIds: ReadonlySet<string>;
  pairSetIds: ReadonlySet<string>;
  wordRefs: ReadonlySet<string>;
  /** The talk lines, once a page that has them said so (provideTalkIds); absent before. */
  storyLineIds?: ReadonlySet<string>;
}

let staticIds: StaticIds | null = null;
/**
 * The lines a talk card can be. They are the town's stories and Westbay's jobs and calls: most of a megabyte of text,
 * so the app's entry does not import them (every page would download them, and three.js behind the city's map). A page
 * that has them anyway tells the catalog (features/review/resolve.ts: the Ôn tập page; its sessions are then exact);
 * until then a talk card with a ref counts (the badge of cards due may count one whose line was removed since).
 */
let talkIds: ReadonlySet<string> | null = null;

export function provideTalkIds(ids: Iterable<string>): void {
  talkIds = new Set(ids);
  if (staticIds) staticIds = { ...staticIds, storyLineIds: talkIds };
  cached = null;
}

export function staticContentIds(): StaticIds {
  staticIds ??= {
    builtinSentenceIds: new Set(SENTENCES.map((s) => s.id)),
    lessonIds: new Set(LESSONS.filter((l) => l.quiz.length > 0).map((l) => l.id)),
    chunkIds: new Set(sanitizeChunks(CHUNKS).map((c) => c.id)),
    pairSetIds: new Set(Object.keys(PAIR_SET_ITEMS)),
    wordRefs: new Set(wordIndex().all.map((w) => w.ref)),
    ...(talkIds ? { storyLineIds: talkIds } : {}),
  };
  return staticIds;
}

/**
 * Ids of the learner's own dictation sentences, as DictationPage and Ôn tập see them (sanitizeCustom: duplicate
 * texts dropped, broken ids repaired), so a card counts only when the session can serve it.
 */
export function readCustomSentenceIds(): Set<string> {
  return new Set(sanitizeCustom(loadJSON<unknown>(KEYS.customSentences, [])).map((c) => c.id));
}

/** The chat notes that can be write cards ("Nhắn tin", core/chat/notes cardWorthy): live, with a real error. */
export function readWriteRefs(): Set<string> {
  return new Set(parseNotes(loadJSON<unknown>(KEYS.writingNotes, null)).notes.filter(cardWorthy).map((n) => n.id));
}

/** Saved media items (session-only items are never stored). */
function readMediaItems(): MediaItem[] {
  return sanitizeLibrary(loadJSON<unknown>(KEYS.media, null)).items;
}

let cached: Catalog | null = null;
/** The saved videos `cached` was made from. */
let library: MediaItem[] = [];

/** IO; cached until invalidateCatalog(). */
export function readCatalog(): Catalog {
  if (cached) return cached;
  const s = staticContentIds();
  library = readMediaItems();
  cached = buildCatalog({
    ...s,
    customSentenceIds: readCustomSentenceIds(),
    media: new Map(library.map((it) => [it.id, it.units.length])),
    writeRefs: readWriteRefs(),
  });
  return cached;
}

/** Custom sentences, the media library or the chat notes changed. */
export function invalidateCatalog(): void {
  cached = null;
}

/**
 * The media library was written: false when it still says what the catalog was made from, so only the progress, the
 * dates or the settings moved (every next line, first play and check of a video does that). Titles and texts count
 * too: a resolver of Ôn tập holds them for a whole snapshot (features/review/sessionPlan.ts).
 */
export function mediaContentChanged(): boolean {
  if (!cached) return true;
  const now = readMediaItems();
  if (now.length !== library.length) return true;
  const before = new Map(library.map((it) => [it.id, it]));
  return now.some((it) => {
    const b = before.get(it.id);
    return !b || b.title !== it.title || b.units.length !== it.units.length || it.units.some((u, i) => u.text !== b.units[i].text);
  });
}
