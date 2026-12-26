// The behaviour table of "Practice outcome" (docs/progress-report.md §4), tested at its interface: what the four stores
// hold after a check. Fresh modules per test: stats, history and review keep session copies after a failed save.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SENTENCES } from '../../data/sentences';
import type { DictMode } from '../dictation/modes';
import type { ProgressMap } from '../dictation/progress';
import { dayOf, type DayAgg } from '../history';
import type { Attempt } from '../stats';
import { STORAGE_PREFIX as P } from '../storage';
import type { PracticePlace, TypedCheck } from './outcome';

const NOW = new Date(2026, 11, 22, 12, 0).getTime();
const HOUR = 3_600_000;
const ID = SENTENCES[0].id;
const LINE = 'm1abc2:14';
const TALK = 'cafe-1-03';

let map: Map<string, string>;
let failing: Set<string>; // storage keys whose write throws
let unreadable: boolean;

beforeEach(() => {
  map = new Map();
  failing = new Set();
  unreadable = false;
  vi.resetModules();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => {
        if (unreadable) throw new Error('blocked');
        return map.get(k) ?? null;
      },
      setItem: (k: string, v: string) => {
        if (unreadable || failing.has(k)) throw new Error('QuotaExceededError');
        map.set(k, v);
      },
      removeItem: (k: string) => void map.delete(k),
    },
    addEventListener: () => {},
  });
});
afterEach(() => vi.unstubAllGlobals());

const read = (key: string) => JSON.parse(map.get(P + key) ?? 'null');
const attempts = (): Attempt[] => read('stats')?.attempts ?? [];
const last = (): Attempt | undefined => attempts().at(-1);
const day = (): DayAgg => (Object.values(read('progress-history')?.devices ?? {})[0] as Record<string, DayAgg> | undefined)?.[dayOf(NOW)] ?? {};
const progress = (id = ID) => read('dictation-progress')?.[id];
const card = (id: string) => read('review-cards')?.cards?.[id];

const one = { normal: 1, slow: 0, chunks: 0 };
const PERFECT: TypedCheck = { score: 1, seen: ['linking'], missed: [], hinted: false, total: 6, matched: 6, extra: 0, revealed: false, listens: one };
const MISSED: TypedCheck = { ...PERFECT, score: 5 / 6, matched: 5, missed: ['linking'] };
const EXTRA: TypedCheck = { ...PERFECT, score: 6 / 7, extra: 1 };
const HINTED: TypedCheck = { ...PERFECT, hinted: true };
/** The whole answer typed, then "Chịu, xem đáp án" pressed instead of "Kiểm tra". */
const REVEALED: TypedCheck = { ...PERFECT, revealed: true };
const CLOZE: TypedCheck = { score: 1, seen: ['linking'], missed: [], hinted: false };

const page = (o: Partial<Extract<PracticePlace, { at: 'dictation' }>> = {}) => ({ at: 'dictation' as const, id: ID, mode: 'normal' as DictMode, retry: false, known: false, ...o });
const video = (o: Partial<Extract<PracticePlace, { at: 'video' }>> = {}) => ({ at: 'video' as const, ref: LINE, retry: false, dictatedBefore: false, fresh: true, sessionOnly: false, ...o });
const review = (kind: 'dict' | 'media' | 'talk', ref: string, ctx: 'review' | 'practice' = 'review') => ({ at: 'card' as const, kind, ref, ctx });

async function record(place: PracticePlace, check: TypedCheck, now = NOW) {
  const { recordTypedCheck } = await import('./outcome');
  return recordTypedCheck(place, check, now);
}

describe('right, but heard hard', () => {
  const six = { normal: 6, slow: 0, chunks: 0 };
  it('a new sentence comes back tomorrow instead of in 4 days, still correct, and says why', async () => {
    expect((await record(page(), PERFECT)).review).toMatchObject({ grade: 'easy', current: { interval: 4 } });
    map.clear();
    vi.resetModules();
    const out = await record(page(), { ...PERFECT, listens: six });
    expect(out.correct).toBe(true);
    expect(out.review).toMatchObject({ grade: 'good', current: { interval: 1 } });
    expect(out.review?.note).toContain('ngày mai');
    expect(out.review?.note).toContain('6 lần');
  });
  it('a learned card waits less than after a clear answer; one still being learned is not asked again in minutes', async () => {
    const DAY = 24 * HOUR;
    await record(page(), PERFECT);
    const again = await record(review('dict', ID), { ...PERFECT, listens: { normal: 1, slow: 1, chunks: 0 } }, NOW + 4 * DAY);
    expect(again.review).toMatchObject({ grade: 'hard', current: { interval: 5 } });
    expect(again.review?.why).toContain('chậm');
    map.clear();
    vi.resetModules();
    await record(page(), MISSED);
    const learning = await record(review('dict', ID), { ...PERFECT, listens: six }, NOW + HOUR);
    expect(learning.review).toMatchObject({ grade: 'good', current: { interval: 1 } });
    expect(learning.review?.why).toBeUndefined();
  });
  it('says "sooner" only when it is: a wait of two days grows to three either way', async () => {
    const { applyReview } = await import('../review/schedule');
    const base = { id: `dict:${ID}`, due: NOW, interval: 2, ease: 2.3, reps: 1, lapses: 1, last: NOW - 48 * HOUR, lastGrade: 'good' } as const;
    const due = (g: 'good' | 'hard') => applyReview(base, base.id as never, g, { ctx: 'review', enrol: true, enrolLeft: 1, now: NOW }).card?.due;
    expect(due('hard')).toBe(due('good'));
    map.set(P + 'review-cards', JSON.stringify({ version: 1, cards: { [base.id]: base }, daily: { day: '', ids: [], exempt: [], extraSec: 0, enrolled: 0 }, since: NOW - 9e8 }));
    const out = await record(review('dict', ID), { ...PERFECT, listens: six });
    expect(out.review).toMatchObject({ grade: 'hard', current: { interval: 3 } });
    expect(out.review?.why).toBeUndefined();
  });
  it('says nothing for a card whose day has not come, and leaves a line of a video alone', async () => {
    await record(page(), PERFECT);
    const early = await record(page(), { ...PERFECT, listens: six }, NOW + HOUR);
    expect(early.review?.why).toBeUndefined();
    const v = await record(video(), { ...PERFECT, listens: six });
    expect(v.review?.grade).toBe('good');
    expect(card(`media:${LINE}`)).toBeUndefined();
  });
});

describe('what counts as correct: one definition everywhere', () => {
  const places: [string, PracticePlace][] = [
    ['Chép chính tả', page()],
    ['Video thật', video()],
    ['Ôn tập', review('dict', ID)],
  ];
  const checks: [string, TypedCheck, boolean][] = [
    ['every word right', PERFECT, true],
    ['a missed word', MISSED, false],
    ['an extra word', EXTRA, false],
    ['the hint shown', HINTED, false],
    ['"Chịu, xem đáp án" over a right answer', REVEALED, false],
  ];
  for (const [where, place] of places)
    it.each(checks)(`${where}: %s`, async (_, check, correct) => {
      const out = await record(place, check);
      expect(out.correct).toBe(correct);
      expect(last()?.correct).toBe(correct);
    });

  it('"Điền từ" has no word counts: its score decides, and "Chịu" is not correct there either', async () => {
    expect((await record(page({ mode: 'cloze' }), CLOZE)).correct).toBe(true);
    expect((await record(page({ mode: 'cloze' }), { ...CLOZE, score: 0.5 })).correct).toBe(false);
    expect((await record(page({ mode: 'cloze' }), { ...CLOZE, revealed: true })).correct).toBe(false);
  });
});

describe('Chép chính tả', () => {
  it('first full try: archived with its first listen, saved, graded easy, and the note says when it is back', async () => {
    const out = await record(page(), PERFECT);
    expect(attempts()).toEqual([{ at: NOW, module: 'dictation', itemId: ID, correct: true, seen: ['linking'], missed: [] }]);
    expect(day()).toMatchObject({ mod: { dictation: { n: 1, ok: 1 } }, once: { n: 1, ok: 1 } });
    expect(progress()).toEqual({ best: 1, attempts: 1, lastAt: NOW, cleanAt: NOW });
    expect(out.progress).toEqual({ [ID]: progress() });
    expect(card(`dict:${ID}`)).toMatchObject({ lastGrade: 'easy', interval: 4 });
    expect(out.review).toMatchObject({ grade: 'easy', current: { id: `dict:${ID}` }, note: 'Câu này sẽ quay lại trong Ôn tập sau 4 ngày.' });
  });

  it('the small words go with the attempt, and the word the round was opened for', async () => {
    await record(page({ word: 'him' }), { ...PERFECT, words: ['him', 'to'], lost: ['to'] });
    expect(last()).toMatchObject({ words: ['him', 'to'], lost: ['to'], told: 'him' });
    await record(page({ id: 's002' }), { ...PERFECT, words: ['of'] });
    expect(last()).toMatchObject({ itemId: 's002', words: ['of'] });
    expect(last()).not.toHaveProperty('lost');
    await record(page({ id: 's003', word: 'him' }), { ...PERFECT, words: [], lost: [] });
    expect(last()).not.toHaveProperty('words');
    expect(last()).not.toHaveProperty('told');
  });

  it('dictated before: counts for the day, not in the archive, no first listen, good instead of easy', async () => {
    await record(page(), MISSED);
    const out = await record(page(), PERFECT, NOW + 3 * HOUR);
    expect(attempts()).toHaveLength(2);
    expect(day()).toMatchObject({ mod: { dictation: { n: 1, ok: 0 } }, once: { n: 1, ok: 0 } });
    expect(progress()).toMatchObject({ attempts: 2, best: 1 });
    expect(out.review?.grade).toBe('good');
  });

  it('a retry on screen: only the progress moves', async () => {
    await record(page(), MISSED);
    const before = [map.get(P + 'stats'), map.get(P + 'progress-history'), map.get(P + 'review-cards')];
    const out = await record(page({ retry: true, known: true }), PERFECT, NOW + 1000);
    expect([map.get(P + 'stats'), map.get(P + 'progress-history'), map.get(P + 'review-cards')]).toEqual(before);
    expect(progress()).toMatchObject({ attempts: 2, best: 1 });
    expect(out.review).toBeNull();
  });

  it('"Điền từ": a light attempt for the day, nothing else', async () => {
    const out = await record(page({ mode: 'cloze' }), CLOZE);
    expect(last()).toMatchObject({ correct: true, light: true });
    expect(read('progress-history')).toBeNull();
    expect(read('dictation-progress')).toBeNull();
    expect(read('review-cards')).toBeNull();
    expect(out).toEqual({ correct: true, review: null, progress: null });
  });

  it('"Ôn lại" never archives, even a sentence never dictated, and is graded as a review without the first-try bonus', async () => {
    const out = await record(page({ mode: 'review' }), PERFECT);
    expect(last()?.light).toBeUndefined();
    expect(day().mod).toBeUndefined();
    expect(day().once).toBeUndefined();
    expect(progress()).toMatchObject({ attempts: 1 });
    expect(out.review?.grade).toBe('good');
  });

  it('"Chịu, xem đáp án": light, archived as a miss, graded again', async () => {
    const out = await record(page(), REVEALED);
    expect(last()).toMatchObject({ correct: false, light: true });
    expect(day()).toMatchObject({ mod: { dictation: { n: 1, ok: 0 } }, once: { n: 1, ok: 0 } });
    expect(out.review?.grade).toBe('again');
  });

  it('the hint: archived as a miss, graded hard, remembered in the progress', async () => {
    const out = await record(page(), HINTED);
    expect(day().mod).toEqual({ dictation: { n: 1, ok: 0 } });
    expect(progress()).toMatchObject({ hints: 1, hintAt: NOW });
    expect(out.review?.grade).toBe('hard');
  });

  it('a whole-sentence check without word counts is recorded but not graded', async () => {
    const { total: _, ...uncounted } = PERFECT;
    for (const place of [page(), video()]) expect((await record(place, uncounted)).review).toBeNull();
    expect(attempts()).toHaveLength(2);
    expect(read('review-cards')).toBeNull();
  });

  it('known, not played, or played more than once: what the first-listen number takes', async () => {
    const [a, b, c] = SENTENCES.map((s) => s.id);
    await record(page({ id: a, known: true }), PERFECT);
    await record(page({ id: b }), { ...PERFECT, listens: { normal: 0, slow: 0, chunks: 0 } });
    expect(day().once).toBeUndefined();
    await record(page({ id: c }), { ...PERFECT, listens: { normal: 2, slow: 0, chunks: 0 } });
    expect(day()).toMatchObject({ mod: { dictation: { n: 3, ok: 3 } }, once: { n: 1, ok: 0 } });
  });
});

describe('Video thật', () => {
  it('first dictation of a line met for the first time: archived with its real-speech first listen; a perfect line is not enrolled', async () => {
    const out = await record(video(), PERFECT);
    expect(last()).toEqual({ at: NOW, module: 'media', itemId: LINE, correct: true, seen: ['linking'], missed: [] });
    expect(day()).toMatchObject({ mod: { media: { n: 1, ok: 1 } }, onceReal: { n: 1, ok: 1 } });
    expect(day().once).toBeUndefined();
    expect(out).toMatchObject({ progress: null, review: { grade: 'good', current: null, note: null } });
    expect(card(`media:${LINE}`)).toBeUndefined();
    expect(read('dictation-progress')).toBeNull();
  });

  it('dictated before: counts for the day, not in the archive', async () => {
    await record(video({ dictatedBefore: true, fresh: false }), PERFECT);
    expect(attempts()).toHaveLength(1);
    expect(day().mod).toBeUndefined();
    expect(day().onceReal).toBeUndefined();
  });

  it('played or shown but never dictated: archived, no first listen', async () => {
    await record(video({ fresh: false }), PERFECT);
    expect(day()).toEqual({ mod: { media: { n: 1, ok: 1 } } });
  });

  it('an imperfect line enters Ôn tập, with the note', async () => {
    const out = await record(video(), MISSED);
    expect(card(`media:${LINE}`)).toMatchObject({ lastGrade: 'hard' });
    expect(out.review?.note).toContain('Câu này sẽ quay lại trong Ôn tập');
  });

  it('a perfect line that already has a card still grades it', async () => {
    await record(video(), MISSED);
    const out = await record(video({ dictatedBefore: true, fresh: false }), PERFECT, NOW + 3 * HOUR);
    expect(card(`media:${LINE}`)).toMatchObject({ lastGrade: 'good', last: NOW + 3 * HOUR });
    expect(out.review).toMatchObject({ grade: 'good', current: { lastGrade: 'good' } });
  });

  it('a long line forgives two errors', async () => {
    expect((await record(video(), { ...MISSED, score: 11 / 13, total: 13, matched: 11 })).review?.grade).toBe('hard');
    expect((await record(video({ ref: 'm1:2' }), { ...MISSED, score: 10 / 12, total: 12, matched: 10 })).review?.grade).toBe('again');
  });

  it('a retry records nothing; a line kept only in memory counts but has no card', async () => {
    expect((await record(video({ retry: true }), MISSED)).review).toBeNull();
    expect(map.size).toBe(0);
    expect((await record(video({ sessionOnly: true }), MISSED)).review).toBeNull();
    expect(attempts()).toHaveLength(1);
    expect(read('review-cards')).toBeNull();
  });
});

describe('a card of Ôn tập / Câu trong game', () => {
  it('a sentence: its progress moves, the grade counts as a review, the attempt stays out of the archive', async () => {
    const out = await record(review('dict', ID), PERFECT);
    expect(last()).toMatchObject({ module: 'dictation', itemId: ID, correct: true });
    expect(day().mod).toBeUndefined();
    expect(day().once).toBeUndefined();
    expect(progress()).toMatchObject({ attempts: 1 });
    expect(out.review).toMatchObject({ grade: 'good', current: { id: `dict:${ID}` } }); // a re-test is never `easy`
  });

  it('a video line records as media, a game line as dictation; neither touches the sentences’ progress', async () => {
    await record(review('media', LINE), MISSED);
    expect(last()).toMatchObject({ module: 'media', itemId: LINE });
    const out = await record(review('talk', TALK, 'practice'), MISSED);
    expect(last()).toMatchObject({ module: 'dictation', itemId: TALK });
    expect(card(`talk:${TALK}`)).toMatchObject({ lastGrade: 'hard' });
    expect(out.review?.note).toBe('Câu này đã vào mục Câu trong game để bạn luyện lại.');
    expect(read('dictation-progress')).toBeNull();
    expect(day().mod).toBeUndefined();
  });

  it('a perfect video line is enrolled here (it was a card already)', async () => {
    expect((await record(review('media', LINE), PERFECT)).review?.current).toMatchObject({ id: `media:${LINE}` });
  });

  it('"Chịu, xem đáp án" is a light attempt here too', async () => {
    const out = await record(review('dict', ID), REVEALED);
    expect(last()).toMatchObject({ correct: false, light: true });
    expect(out.review?.grade).toBe('again');
  });
});

describe('a store that cannot be written never blocks the others', () => {
  it.each(['dictation-progress', 'review-cards', 'stats', 'progress-history'])('%s full', async (key) => {
    failing.add(P + key);
    const out = await record(page(), PERFECT);
    const written = {
      'dictation-progress': !!progress(),
      'review-cards': !!card(`dict:${ID}`),
      stats: attempts().length === 1,
      'progress-history': day().mod?.dictation?.n === 1,
    };
    expect(written).toEqual({ 'dictation-progress': true, 'review-cards': true, stats: true, 'progress-history': true, [key]: false });
    expect(out).toMatchObject({ correct: true, review: { grade: 'easy' } });
    expect(out.progress?.[ID].attempts).toBe(1); // the page still shows what just happened
  });

  it('a card always gets its grade back, so the session can go on', async () => {
    for (const key of ['dictation-progress', 'review-cards', 'stats', 'progress-history']) failing.add(P + key);
    expect((await record(review('dict', ID), PERFECT)).review?.grade).toBe('good');
    unreadable = true;
    expect((await record(review('talk', TALK, 'practice'), MISSED)).review?.grade).toBe('hard');
  });

  describe('a step that throws', () => {
    const boom = () => {
      throw new Error('boom');
    };
    afterEach(() => {
      for (const m of ['../stats', '../review/api', '../review/copy']) vi.doUnmock(m);
    });

    it('the stats: the progress and the card are saved', async () => {
      vi.doMock('../stats', async (real) => ({ ...(await real<object>()), recordAttempt: boom }));
      const out = await record(page(), PERFECT);
      expect(attempts()).toHaveLength(0);
      expect(progress()).toMatchObject({ attempts: 1 });
      expect(card(`dict:${ID}`)).toBeDefined();
      expect(out.review?.note).toContain('Ôn tập');
    });

    it('the schedule: the progress and the stats are saved, the grade comes back', async () => {
      vi.doMock('../review/api', async (real) => ({ ...(await real<object>()), recordReview: boom }));
      const out = await record(review('dict', ID), PERFECT);
      expect(progress()).toMatchObject({ attempts: 1 });
      expect(attempts()).toHaveLength(1);
      expect(out.review).toEqual({ grade: 'good', current: null, note: null });
    });

    it('the note: the scheduled card still comes back', async () => {
      vi.doMock('../review/copy', async (real) => ({ ...(await real<object>()), reviewNoteVi: boom }));
      const out = await record(page(), PERFECT);
      expect(out.review).toMatchObject({ grade: 'easy', current: { id: `dict:${ID}` }, note: null });
      expect(attempts()).toHaveLength(1);
    });
  });

  it('storage blocked: builds on the copy the page holds', async () => {
    unreadable = true;
    const memory: ProgressMap = { [ID]: { best: 0.5, attempts: 2, lastAt: 1 } };
    const out = await record(page({ memory }), PERFECT);
    expect(out.progress?.[ID].attempts).toBe(3);
    expect(out.review?.grade).toBe('good');
  });

  it('readable storage wins over the page’s copy (another tab may have changed it)', async () => {
    const memory: ProgressMap = { [ID]: { best: 1, attempts: 9, lastAt: 1 } };
    expect((await record(page({ memory }), PERFECT)).progress?.[ID].attempts).toBe(1);
  });
});

describe('a sentence of your own whose words were changed on a machine with a faster clock', () => {
  const EDITED = NOW + 5 * 60_000;
  const own = (o: object) => map.set(P + 'custom-sentences', JSON.stringify([{ id: 'u-1', text: 'New words', vi: '', level: 1, createdAt: NOW - HOUR, ...o }]));

  it('the score of the new words is not older than they are, so the next merge keeps it', async () => {
    own({ updatedAt: EDITED, textAt: EDITED });
    await record(page({ id: 'u-1' }), PERFECT);
    expect(progress('u-1')).toMatchObject({ best: 1, lastAt: EDITED, cleanAt: EDITED });
    const { mergeData } = await import('../syncMerge');
    const here = Object.fromEntries(map);
    const there = { [P + 'custom-sentences']: map.get(P + 'custom-sentences')!, [P + 'dictation-progress']: JSON.stringify({ 'u-1': { best: 0.5, attempts: 3, lastAt: NOW - HOUR } }) };
    for (const m of [mergeData(here, there, true), mergeData(there, here, false)]) expect(JSON.parse(m[P + 'dictation-progress'])['u-1']).toMatchObject({ best: 1, attempts: 1 });
    expect(last()?.at).toBe(NOW); // the attempt itself has the clock's time
  });

  it('a check after it is later still: clean, then needing the hint, reads in that order', async () => {
    own({ updatedAt: EDITED, textAt: EDITED });
    await record(page({ id: 'u-1' }), PERFECT);
    await record(page({ id: 'u-1' }), { ...PERFECT, hinted: true }, NOW + 60_000);
    const p = progress('u-1') as { cleanAt: number; hintAt: number };
    expect(p.hintAt).toBeGreaterThan(p.cleanAt);
  });

  it('the plain time otherwise', async () => {
    own({ updatedAt: NOW - 5, textAt: NOW - 5 });
    await record(page({ id: 'u-1' }), PERFECT);
    expect(progress('u-1')).toMatchObject({ lastAt: NOW });
    own({ updatedAt: EDITED, textAt: NOW - 5 }); // only the meaning was changed there
    await record(page({ id: 'u-1' }), PERFECT, NOW + 1);
    expect(progress('u-1')).toMatchObject({ lastAt: NOW + 1 });
    own({});
    await record(page({ id: 'u-1' }), PERFECT, NOW + 1);
    expect(progress('u-1')).toMatchObject({ lastAt: NOW + 1 });
  });
});
