// CardId → what the Ôn tập session renders (docs/review-system.md §6.1). Pure: the page passes the
// learner's custom sentences and media library in; the static content is imported here.

import { toSentence, type CustomSentence } from '../../core/dictation/custom';
import { parseCardId, parseMediaRef } from '../../core/review/ids';
import { PAIR_REVIEW_SIZE } from '../../core/review/constants';
import type { CardId } from '../../core/review/types';
import { wordIndex, type WordSource } from '../../core/review/words';
import { speakerName } from '../../core/town/episodes';
import type { StorySpeaker } from '../../core/town/story';
import { allStoryLines, storyLineById } from '../../core/town/storyLines';
import { allChatLineIds, chatLineById } from '../../core/town/chatLines';
import { allJobRefs, jobLineByRef } from '../../data/city/jobs';
import { allDramaRefs, DRAMA_LEVEL, dramaLineByRef } from '../../core/town/dramaAudio';
import { cityPerson } from '../../core/town/cityPeople';
import { allDispatchRefs, DISPATCH_CALLER, DISPATCH_TITLE, dispatchCallByRef, dispatchVoice } from '../../data/city/dispatch';
import { provideTalkIds } from '../../core/review/catalog';
import { invalidateReview } from '../../core/review/api';
import { jobVoice, revealedName } from '../../core/town/jobVoice';
import { voiceOf } from '../../core/town/voices';
import type { SpeakVoice } from '../../core/tts';
import type { DictionaryName } from '../../i18n/load';
import { tl } from '../../i18n';
import type { Chunk, Sentence } from '../../core/types';
import type { WritingNote } from '../../core/chat/types';
import { cardWorthy } from '../../core/chat/notes';
import { townPlace } from '../../data/town';
import { CHUNKS } from '../../data/chunks';
import { LESSONS, type Lesson } from '../../data/lessons';
import { PAIR_SETS, type PairSet } from '../../data/pairs';
import { SENTENCES } from '../../data/sentences';
import { lazySentence } from '../dictation/lazySentence';
import { sanitizeChunks } from '../drill/chunkData';
import { playWindow, type MediaItem } from '../media/library';
import type { ClipSpec } from './clip';
import { createRng, itemPriority, type PairsProgress, type Question } from '../pairs/game';

// The lines a talk card can be: this page has them (the town's stories, quick chats and street talks, Westbay's jobs and calls), the app's entry does
// not (core/review/catalog.ts provideTalkIds): from now on the catalog knows exactly which talk cards have content.
provideTalkIds([...allStoryLines().map((l) => l.id), ...allChatLineIds(), ...allJobRefs(), ...allDispatchRefs(), ...allDramaRefs()]);
invalidateReview();

export const ALL_CHUNKS: readonly Chunk[] = sanitizeChunks(CHUNKS);

const SENTENCE_BY_ID = new Map(SENTENCES.map((s) => [s.id, s]));
const CHUNK_BY_ID = new Map(ALL_CHUNKS.map((c) => [c.id, c]));
const LESSON_BY_ID = new Map(LESSONS.filter((l) => l.quiz.length > 0).map((l) => [l.id, l]));
const SET_BY_ID = new Map(PAIR_SETS.filter((s) => s.items.some((i) => i.options.length >= 2)).map((s) => [s.id, s]));

export type Resolved =
  | { kind: 'dict'; id: CardId; ref: string; sentence: Sentence; custom: boolean }
  | { kind: 'media'; id: CardId; ref: string; sentence: Sentence; itemId: string; unit: number; title: string; clip?: ClipSpec }
  | { kind: 'pair'; id: CardId; ref: string; set: PairSet }
  | { kind: 'lesson'; id: CardId; ref: string; lesson: Lesson }
  | { kind: 'chunk'; id: CardId; ref: string; chunk: Chunk }
  | { kind: 'word'; id: CardId; ref: string; source: WordSource }
  /**
   * A line missed in town (an episode's, a quick chat's, a street talk's; episodeOrder 0 = not an episode) or in a
   * Westbay job / call / married life's drama (`job`: the voice): a dictation of it, said in its speaker's voice.
   */
  | { kind: 'talk'; id: CardId; ref: string; sentence: Sentence; who: StorySpeaker; placeId: string; speaker: string; episodeTitle: string; episodeOrder: number; job?: SpeakVoice }
  /** A message the learner sent in "Nhắn tin" with a real mistake (core/chat/notes): write it again, then see the fix. */
  | { kind: 'write'; id: CardId; ref: string; note: WritingNote; to: string };

export interface ResolveSources {
  customs: readonly CustomSentence[];
  media: readonly MediaItem[];
  /** The chat notes ("Nhắn tin"); absent = none. */
  notes?: readonly WritingNote[];
}

export interface Resolver {
  resolve(id: CardId): Resolved | null;
  /** Main phenomenon of an item (spreads phenomena inside a session block). */
  phenomenonOf(id: CardId): string | undefined;
}

/** A transcript line served as TTS dictation. */
export function mediaSentence(id: CardId, item: Pick<MediaItem, 'title'>, text: string): Sentence {
  return lazySentence({ id, text, vi: '', topic: item.title });
}

/**
 * Who says a talk card in Ôn tập (items/DictItem): a Westbay job's, drama's or dispatch call's speaker (`job`), else the
 * town speaker's own voice, so the card plays the same shipped clip as the town did (core/town/replayKeys.test.ts).
 */
export function talkVoice(item: Pick<Extract<Resolved, { kind: 'talk' }>, 'job' | 'who' | 'placeId'>): SpeakVoice {
  return item.job ?? voiceOf(item.who, item.placeId);
}

/** Where a talk card was heard: "Tập 3: …", "Phi vụ ở Westbay: …", or the chat's own title. */
export function talkSource(item: Pick<Extract<Resolved, { kind: 'talk' }>, 'job' | 'episodeOrder' | 'episodeTitle'>): string {
  if (item.job) return tl`Phi vụ ở Westbay: ${item.episodeTitle}`;
  return item.episodeOrder > 0 ? tl`Tập ${item.episodeOrder}: ${item.episodeTitle}` : item.episodeTitle;
}

/** A line of a town episode served as a dictation: its text, authored connected spelling and meaning. */
export function talkSentence(id: CardId, line: { text: string; vi: string; say?: string }, episode: { level: Sentence['level']; title: string }): Sentence {
  const s = lazySentence({ id, text: line.text, vi: line.vi, level: episode.level, topic: episode.title });
  if (line.say) s.say = line.say;
  return s;
}

/**
 * Resolving a card must stay cheap: every card of the store goes through it to pick a session of a dozen (sessionPlan
 * queueFrom), so nothing here runs the decoder (lazySentence).
 */
export function createResolver(src: ResolveSources): Resolver {
  const customs = new Map(src.customs.map((c) => [c.id, c]));
  const media = new Map(src.media.map((m) => [m.id, m]));
  const notes = new Map((src.notes ?? []).map((n) => [n.id, n]));
  const memo = new Map<CardId, Resolved | null>();

  const build = (id: CardId): Resolved | null => {
    const p = parseCardId(id);
    if (!p) return null;
    const { kind, ref } = p;
    switch (kind) {
      case 'dict': {
        const builtin = SENTENCE_BY_ID.get(ref);
        if (builtin) return { kind, id, ref, sentence: builtin, custom: false };
        const c = customs.get(ref);
        if (!c || !c.text.trim()) return null;
        return { kind, id, ref, sentence: lazySentence(toSentence(c)), custom: true };
      }
      case 'media': {
        const m = parseMediaRef(ref);
        const item = m ? media.get(m.itemId) : undefined;
        const unit = m && item ? item.units[m.unit] : undefined;
        if (!m || !item || !unit || !unit.text.trim()) return null;
        return {
          kind,
          id,
          ref,
          sentence: mediaSentence(id, item, unit.text.trim()),
          itemId: item.id,
          unit: m.unit,
          title: item.title,
          ...(item.kind === 'youtube' && item.youtubeId ? { clip: { videoId: item.youtubeId, ...playWindow(item.units, m.unit) } } : {}),
        };
      }
      case 'pair': {
        const set = SET_BY_ID.get(ref);
        return set ? { kind, id, ref, set } : null;
      }
      case 'lesson': {
        const lesson = LESSON_BY_ID.get(ref);
        return lesson ? { kind, id, ref, lesson } : null;
      }
      case 'chunk': {
        const chunk = CHUNK_BY_ID.get(ref);
        return chunk ? { kind, id, ref, chunk } : null;
      }
      case 'word': {
        const source = wordIndex().byId.get(id);
        return source ? { kind, id, ref, source } : null;
      }
      case 'talk': {
        // a line of a Westbay job (data/city/jobs): its speaker in the browser's voice, as in the city
        const job = jobLineByRef(ref);
        if (job) {
          const voice = jobVoice(job.line.who);
          if (!voice) return null;
          return { kind, id, ref, sentence: talkSentence(id, job.line, job.job), who: job.line.who, placeId: 'westbay', speaker: revealedName(job.line), episodeTitle: job.job.title, episodeOrder: 0, job: voice };
        }
        // a line of married life's drama (docs/marriage-plan.md): a town resident in their own voice, else a browser's
        const drama = dramaLineByRef(ref);
        if (drama) {
          const voice = jobVoice(drama.line.who);
          if (!voice) return null;
          const westbay = drama.line.who === 'penrose' || !!cityPerson(drama.line.who);
          return { kind, id, ref, sentence: talkSentence(id, drama.line, { level: DRAMA_LEVEL, title: drama.scene.title }), who: drama.line.who, placeId: westbay ? 'westbay' : drama.partner, speaker: drama.line.who === 'penrose' ? 'Bà Penrose' : speakerName(drama.line.who, drama.partner), episodeTitle: drama.scene.title, episodeOrder: 0, job: voice };
        }
        // a call to Rico's dispatch office (data/city/dispatch): the caller in the browser's voice
        const call = dispatchCallByRef(ref);
        if (call) return { kind, id, ref, sentence: talkSentence(id, call, { level: call.level, title: DISPATCH_TITLE }), who: 'caller', placeId: 'westbay', speaker: DISPATCH_CALLER, episodeTitle: DISPATCH_TITLE, episodeOrder: 0, job: dispatchVoice(call) };
        // a resident's line of a quick chat or a street talk: their own voice, as in the town
        const chat = chatLineById(ref);
        if (chat) return { kind, id, ref, sentence: talkSentence(id, chat.line, { level: chat.line.level, title: chat.title }), who: 'them', placeId: chat.placeId, speaker: speakerName('them', chat.placeId), episodeTitle: chat.title, episodeOrder: 0 };
        const found = storyLineById(ref);
        if (!found || !found.line.text.trim()) return null;
        const { line, episode } = found;
        return {
          kind,
          id,
          ref,
          sentence: talkSentence(id, line, episode),
          who: line.who,
          placeId: episode.placeId,
          speaker: speakerName(line.who, episode.placeId),
          episodeTitle: episode.title,
          episodeOrder: episode.order,
        };
      }
      case 'write': {
        const note = notes.get(ref);
        if (!note || !cardWorthy(note)) return null;
        return { kind, id, ref, note, to: townPlace(note.who)?.resident ?? cityPerson(note.who)?.name ?? '' };
      }
    }
  };

  const resolve = (id: CardId): Resolved | null => {
    if (!memo.has(id)) memo.set(id, build(id));
    return memo.get(id) ?? null;
  };

  const phenomenonOf = (id: CardId): string | undefined => {
    const r = resolve(id);
    if (!r) return undefined;
    switch (r.kind) {
      case 'dict':
      case 'media':
      case 'talk':
        return r.sentence.focus[0];
      case 'pair':
        return r.set.phenomenon;
      case 'lesson':
        return r.lesson.phenomenon ?? undefined;
      case 'chunk':
        return r.chunk.phenomena[0];
      case 'word':
        return `lesson:${r.source.lessonId}`; // words of one lesson spread apart inside a block
      case 'write':
        return `write:${r.note.mistakes.find((m) => m.kind === 'error')?.cat ?? ''}`;
    }
  };

  return { resolve, phenomenonOf };
}

/**
 * The English dictionaries the cards of a session need beyond 'ui' and 'content' (docs/i18n.md §4): a line of the town
 * ('talk:' of a story) the town's, a Westbay job's or dispatch call's the town's and the city's (their meanings live in
 * the 'city' bundle, their titles and speakers in the town's). None for a session without such a card.
 */
export function dictionariesFor(ids: readonly CardId[]): DictionaryName[] {
  const out = new Set<DictionaryName>();
  for (const id of ids) {
    const p = parseCardId(id);
    if (p?.kind !== 'talk') continue;
    out.add('town');
    if (jobLineByRef(p.ref) || dispatchCallByRef(p.ref)) out.add('city');
  }
  return [...out];
}

/** FNV-1a: a stable seed from a string. */
export function hashSeed(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Random jitter added to item priority, as in a pairs round. */
const JITTER = 0.4;

/**
 * The questions of one pair-set review: PAIR_REVIEW_SIZE distinct items, weakest first (itemPriority desc with
 * a seeded jitter), each with a seeded random answer. Deterministic for a given seed.
 */
export function pairReviewQuestions(set: PairSet, progress: PairsProgress, now: number, seed: number): Question[] {
  const rng = createRng(seed);
  const seen = new Set<string>();
  const scored: { id: string; options: number; score: number }[] = [];
  for (const item of set.items) {
    if (item.options.length < 2 || seen.has(item.id)) continue;
    seen.add(item.id);
    scored.push({ id: item.id, options: item.options.length, score: itemPriority(progress.items[item.id], now) + rng() * JITTER });
  }
  scored.sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
  return scored.slice(0, PAIR_REVIEW_SIZE).map((c) => ({
    key: `${c.id}#0`,
    setId: set.id,
    itemId: c.id,
    answer: Math.floor(rng() * c.options),
    requeue: false,
  }));
}
