// Pure helpers for DictationPage: the URL ⇄ filter contract, storage events and links to one sentence. Kept free of
// React so they can be unit-tested. What a check records is core/practice/outcome.ts.

import { isTrackedWord } from '../../core/dictation/heardWords';
import { parseFocus, parseLevel, parseMode, type DictMode } from '../../core/dictation/modes';
import { STORAGE_PREFIX } from '../../core/storage';
import { MINE_TOPIC } from './constants';
import type { DictFilters } from './session';

/** What the page shows: the filters plus the topic select (topic only applies to normal / cloze). */
export interface DictView {
  filters: DictFilters;
  topic: string; // '' = all topics, MINE_TOPIC = my sentences, else a topic label
}

export const usesTopic = (mode: DictMode): boolean => mode === 'normal' || mode === 'cloze';

/** Route params that make a #/dictation link explicit. */
export const FILTER_PARAMS = ['mode', 'level', 'focus', 'word', 'topic'] as const;

export const hasFilterParams = (params: Record<string, string>): boolean => FILTER_PARAMS.some((k) => !!params[k]);

/** A topic value that the select can show, or '' (all topics). */
export function validTopic(t: unknown, topics: readonly string[]): string {
  return typeof t === 'string' && (t === MINE_TOPIC || topics.includes(t)) ? t : '';
}

/** The view a URL asks for: missing params mean the defaults (normal, all levels, any phenomenon, all topics). */
export function viewFromParams(params: Record<string, string>, topics: readonly string[]): DictView {
  const filters: DictFilters = {
    mode: parseMode(params.mode),
    level: parseLevel(params.level),
    focus: parseFocus(params.focus),
    word: isTrackedWord(params.word) ? params.word : '',
  };
  return { filters, topic: usesTopic(filters.mode) ? validTopic(params.topic, topics) : '' };
}

/** Identity of a view as the URL sees it (the topic only counts in modes that use it). */
export function viewKey(v: DictView): string {
  const { mode, level, focus, word } = v.filters;
  return `${mode}|${level}|${focus ?? ''}|${usesTopic(mode) ? v.topic : ''}${word ? `|${word}` : ''}`;
}

/** Route params for a view (defaults are left out so the URL stays short). */
export function paramsOf(v: DictView): Record<string, string | number | undefined> {
  const { mode, level, focus, word } = v.filters;
  return {
    mode: mode !== 'normal' ? mode : undefined,
    level: level || undefined,
    focus: focus ?? undefined,
    word: word || undefined,
    topic: usesTopic(mode) && v.topic ? v.topic : undefined,
  };
}

/**
 * The view to show for a #/dictation URL. A URL with any filter param is a complete request (a link from
 * another page starts from "all topics" unless it names one); a bare #/dictation keeps `current` — the same
 * rule whether the page is just mounting (current = last session) or already open (current = on screen). But for a small
 * word: few sentences have it, and it is asked for by a link each time.
 */
export function resolveView(params: Record<string, string>, current: DictView, topics: readonly string[]): DictView {
  if (hasFilterParams(params)) return viewFromParams(params, topics);
  return { filters: { ...current.filters, word: '' }, topic: validTopic(current.topic, topics) };
}

/** True when a 'storage' event (another tab) may have changed `key`; a null key means storage was cleared. */
export function storageEventTouches(eventKey: string | null, key: string): boolean {
  return eventKey === null || eventKey === STORAGE_PREFIX + key;
}

/** Scroll behaviour that honours the OS "reduce motion" setting (kept as an alias of the shared helper). */
export { scrollBehavior } from '../../core/motion';

// ------------------------------------------------------------ sentence links (#/dictation?id=…)

/** The facts about a linked sentence that decide which mode / topic can show it. */
export interface LinkedSentence {
  custom: boolean; // one of the learner's own sentences
  topic: string; // its topic label ('' for custom sentences)
  cloze: boolean; // "Điền từ" can make at least one blank in it
  review: boolean; // "Ôn đến hạn" serves it now (its dict card is due)
}

/** The `id` route param when it names a sentence the page knows, else ''. */
export function linkedId(raw: unknown, known: (id: string) => boolean): string {
  return typeof raw === 'string' && raw !== '' && known(raw) ? raw : '';
}

/**
 * The view to open for a link to one sentence: the requested view, with the mode / topic changed only when
 * they cannot contain that sentence (a built-in sentence linked with mode=custom opens in "Chép cả câu",
 * a custom one linked with mode=normal opens in "Câu của tôi", and so on). Level and focus are kept: the
 * linked sentence is put first in the queue even when they would filter it out.
 */
export function viewForSentence(v: DictView, s: LinkedSentence): DictView {
  const { mode } = v.filters;
  const to = (m: DictMode, topic: string): DictView =>
    m === mode && topic === v.topic ? v : { filters: { ...v.filters, mode: m }, topic };
  if (mode === 'review') {
    if (s.review) return v;
    return s.custom ? to('custom', '') : to('normal', '');
  }
  if (s.custom) {
    if (mode === 'custom') return v;
    // "Câu của tôi" topic of normal / cloze also holds custom sentences
    if (v.topic === MINE_TOPIC) return mode === 'cloze' && !s.cloze ? to('normal', MINE_TOPIC) : v;
    return to('custom', '');
  }
  if (mode === 'custom') return to('normal', '');
  const topic = v.topic && v.topic !== s.topic ? '' : v.topic;
  return to(mode === 'cloze' && !s.cloze ? 'normal' : mode, topic);
}

/** What the page compares to notice a new request in the URL: the view, plus the linked sentence if any. */
export function routeSignature(v: DictView, id: string): string {
  return id ? `${viewKey(v)}#${id}` : viewKey(v);
}

/** `ids` with `first` moved (or added) to the front. */
export function withFirst(ids: readonly string[], first: string): string[] {
  return [first, ...ids.filter((id) => id !== first)];
}
