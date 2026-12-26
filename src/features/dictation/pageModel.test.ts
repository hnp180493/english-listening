import { afterEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../../core/storage';
import { MINE_TOPIC } from './constants';
import {
  hasFilterParams,
  linkedId,
  paramsOf,
  resolveView,
  routeSignature,
  scrollBehavior,
  storageEventTouches,
  viewForSentence,
  viewFromParams,
  viewKey,
  withFirst,
  type DictView,
  type LinkedSentence,
} from './pageModel';

const TOPICS = ['Ăn uống', 'Công việc'];
const DEFAULT: DictView = { filters: { mode: 'normal', level: 0, focus: null, word: '' }, topic: '' };

describe('dictation URL contract', () => {
  it('a link with filter params starts from all topics, even when a topic was picked before', () => {
    const current: DictView = { filters: { mode: 'normal', level: 2, focus: null, word: '' }, topic: MINE_TOPIC };
    const v = resolveView({ focus: 'h-dropping' }, current, TOPICS);
    expect(v).toEqual({ filters: { mode: 'normal', level: 0, focus: 'h-dropping', word: '' }, topic: '' });
    const lv = resolveView({ level: '3' }, { ...current, topic: 'Ăn uống' }, TOPICS);
    expect(lv.topic).toBe('');
    expect(lv.filters.level).toBe(3);
  });

  it('a bare #/dictation keeps the current view (same rule on mount and while open)', () => {
    const current: DictView = { filters: { mode: 'review', level: 1, focus: 'flap-t', word: '' }, topic: 'Công việc' };
    expect(resolveView({}, current, TOPICS)).toEqual(current);
    expect(resolveView({ unrelated: 'x' }, current, TOPICS)).toEqual(current);
    // … without the small word of a round, asked for by its own link
    expect(resolveView({}, { ...current, filters: { ...current.filters, word: 'him' } }, TOPICS)).toEqual(current);
    // a stale topic that no longer exists falls back to all topics
    expect(resolveView({}, { ...current, topic: 'Gone' }, TOPICS).topic).toBe('');
  });

  it('round-trips the topic through the URL and validates it', () => {
    const v: DictView = { filters: { mode: 'cloze', level: 2, focus: null, word: '' }, topic: 'Ăn uống' };
    const params = Object.fromEntries(
      Object.entries(paramsOf(v)).filter(([, x]) => x !== undefined).map(([k, x]) => [k, String(x)]),
    );
    expect(params).toEqual({ mode: 'cloze', level: '2', topic: 'Ăn uống' });
    expect(viewFromParams(params, TOPICS)).toEqual(v);
    expect(viewFromParams({ topic: MINE_TOPIC }, TOPICS).topic).toBe(MINE_TOPIC);
    expect(viewFromParams({ topic: 'nope' }, TOPICS).topic).toBe('');
    expect(hasFilterParams({ topic: 'Ăn uống' })).toBe(true);
    expect(hasFilterParams({})).toBe(false);
  });

  it('one small word through the URL; a word that is not followed is no filter', () => {
    const v: DictView = { filters: { mode: 'normal', level: 0, focus: null, word: "'ll" }, topic: '' };
    expect(paramsOf(v)).toMatchObject({ word: "'ll" });
    expect(viewFromParams({ word: "'ll" }, TOPICS)).toEqual(v);
    expect(viewKey(v)).not.toBe(viewKey(DEFAULT));
    expect(viewFromParams({ word: 'kitchen' }, TOPICS)).toEqual(DEFAULT);
    expect(hasFilterParams({ word: 'him' })).toBe(true);
  });

  it('modes without a topic select leave the topic out of the URL and the key', () => {
    const v: DictView = { filters: { mode: 'review', level: 0, focus: null, word: '' }, topic: 'Ăn uống' };
    expect(paramsOf(v).topic).toBeUndefined();
    expect(viewKey(v)).toBe(viewKey({ ...v, topic: '' }));
    expect(viewKey({ ...DEFAULT, topic: 'Ăn uống' })).not.toBe(viewKey(DEFAULT));
    expect(viewFromParams({ mode: 'custom', topic: 'Ăn uống' }, TOPICS).topic).toBe('');
  });
});

describe('storage events', () => {
  it('matches storage events for its key or a full clear', () => {
    expect(storageEventTouches(null, KEYS.dictation)).toBe(true);
    expect(storageEventTouches(STORAGE_PREFIX + KEYS.dictation, KEYS.dictation)).toBe(true);
    expect(storageEventTouches(STORAGE_PREFIX + KEYS.stats, KEYS.dictation)).toBe(false);
  });
});

describe('scrollBehavior', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('honours prefers-reduced-motion and survives a missing matchMedia', () => {
    vi.stubGlobal('window', { matchMedia: (q: string) => ({ matches: q.includes('reduce') }) });
    expect(scrollBehavior()).toBe('auto');
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
    expect(scrollBehavior()).toBe('smooth');
    vi.stubGlobal('window', {});
    expect(scrollBehavior()).toBe('smooth');
  });
});

describe('sentence links (#/dictation?id=…)', () => {
  const builtin: LinkedSentence = { custom: false, topic: 'Ăn uống', cloze: true, review: false };
  const mine: LinkedSentence = { custom: true, topic: '', cloze: true, review: false };
  const view = (mode: DictView['filters']['mode'], topic = '', level: 0 | 1 | 2 | 3 = 0): DictView => ({
    filters: { mode, level, focus: null, word: '' },
    topic,
  });

  it('only accepts ids the page knows', () => {
    const known = (id: string) => id === 's001' || id === 'u-abc';
    expect(linkedId('s001', known)).toBe('s001');
    expect(linkedId('u-abc', known)).toBe('u-abc');
    expect(linkedId('s999', known)).toBe('');
    expect(linkedId('', known)).toBe('');
    expect(linkedId(undefined, known)).toBe('');
  });

  it('keeps a view that already contains the sentence (same object, so nothing is rebuilt)', () => {
    const n = view('normal', '', 2);
    expect(viewForSentence(n, builtin)).toBe(n);
    const c = view('custom');
    expect(viewForSentence(c, mine)).toBe(c);
    const m = view('normal', MINE_TOPIC);
    expect(viewForSentence(m, mine)).toBe(m);
    const t = view('cloze', 'Ăn uống');
    expect(viewForSentence(t, builtin)).toBe(t);
  });

  it('a built-in sentence linked with mode=custom opens in normal mode, all topics', () => {
    expect(viewForSentence(view('custom', '', 3), builtin)).toEqual(view('normal', '', 3));
  });

  it('a custom sentence linked with mode=normal opens in "Câu của tôi"', () => {
    expect(viewForSentence(view('normal', 'Ăn uống'), mine)).toEqual(view('custom'));
    expect(viewForSentence(view('cloze'), mine)).toEqual(view('custom'));
  });

  it('drops a topic that cannot hold the built-in sentence', () => {
    expect(viewForSentence(view('normal', 'Công việc'), builtin)).toEqual(view('normal'));
    expect(viewForSentence(view('normal', MINE_TOPIC), builtin)).toEqual(view('normal'));
  });

  it('leaves cloze for normal when the sentence has no blank to make', () => {
    expect(viewForSentence(view('cloze'), { ...builtin, cloze: false })).toEqual(view('normal'));
    expect(viewForSentence(view('cloze', MINE_TOPIC), { ...mine, cloze: false })).toEqual(view('normal', MINE_TOPIC));
  });

  it('review mode keeps the sentence only when it needs review', () => {
    const r = view('review');
    expect(viewForSentence(r, { ...builtin, review: true })).toBe(r);
    expect(viewForSentence(r, builtin)).toEqual(view('normal'));
    expect(viewForSentence(r, mine)).toEqual(view('custom'));
  });

  it('the route signature notices a new link but settles once the id is stripped', () => {
    const v = view('normal');
    expect(routeSignature(v, 's001')).not.toBe(routeSignature(v, 's002'));
    expect(routeSignature(v, 's001')).not.toBe(routeSignature(v, ''));
    // without an id it is the plain view key, so the URL sync that drops the id does not change the view
    expect(routeSignature(v, '')).toBe(viewKey(v));
  });

  it('puts the linked sentence first, adding it when the filters left it out', () => {
    expect(withFirst(['a', 'b', 'c'], 'b')).toEqual(['b', 'a', 'c']);
    expect(withFirst(['a', 'b'], 'x')).toEqual(['x', 'a', 'b']);
    expect(withFirst([], 'x')).toEqual(['x']);
  });
});
