import { describe, expect, it } from 'vitest';
import { REAL_CLIPS } from '../data/realClips';
import { REAL_PHRASES } from '../data/realPhrases';
import { decode } from './decoder';
import type { LessonMeta, LessonProgress } from './lessons';
import {
  cameBack,
  chooseRealListen,
  EMPTY_STATE,
  finished,
  leftApp,
  MAX_AWAY_MS,
  MAX_LINES_DECODED,
  MIN_SENTENCES,
  OFFER_TTL_MS,
  opened,
  realListenText,
  recentMisses,
  rowMode,
  sanitizeState,
  stateFor,
  weakLately,
  type RealListenInput,
  type RealListenState,
  type RealMediaItem,
  type RowContext,
} from './realListen';
import { localDay, type Attempt } from './stats';
import { DEVICE_LOCAL_KEYS, KEYS } from './storage';
import { PHENOMENA, type Phenomenon } from './types';

const at = (y: number, m: number, d: number, h = 9, min = 0) => new Date(y, m - 1, d, h, min).getTime();
const NOW = at(2026, 12, 22);
const DAY = 86_400_000;
const MIN = 60_000;

/** `n` different sentences with `p`, the first `missed` of them missed. */
function heard(p: Phenomenon, n: number, missed: number, over: Partial<Attempt> = {}): Attempt[] {
  return Array.from({ length: n }, (_, i) => ({
    at: NOW - DAY,
    module: 'dictation' as const,
    itemId: `${p}-${i}`,
    correct: i >= missed,
    seen: [p],
    missed: i < missed ? [p] : [],
    ...over,
  }));
}

const lesson = (p: Phenomenon | null, id: string = p ?? 'intro'): LessonMeta => ({ id, course: 'connected', order: 1, title: id, summary: '', phenomenon: p, minutes: 8 });
const LESSONS = [lesson(null), ...PHENOMENA.map((p) => lesson(p))];
const passed = (...ids: string[]): LessonProgress => Object.fromEntries(ids.map((id, i) => [id, { completedAt: NOW - (i + 1) * DAY, bestScore: 1, attempts: 1 }]));

const video = (over: Partial<RealMediaItem> = {}): RealMediaItem => ({
  id: 'm1',
  kind: 'youtube',
  title: 'A talk',
  createdAt: 1,
  units: [{ text: 'Yes.' }, { text: 'I went there last night with my brother' }, { text: 'We should do it next week I think' }, { text: 'So how are you' }],
  progress: { unitIndex: 0, done: [], scores: {} },
  ...over,
});

const input = (over: Partial<RealListenInput> = {}): RealListenInput => ({
  attempts: [],
  lessons: LESSONS,
  lessonProgress: {},
  media: () => [],
  youtubeInApp: true,
  ...over,
});
const weakElision = input({ attempts: heard('elision', 12, 6) });

describe('what is missed lately', () => {
  it('no data: nothing', () => {
    expect(weakLately([], NOW)).toEqual([]);
    expect(weakLately(null, NOW)).toEqual([]);
  });

  it('a small sample names nothing, however bad it looks', () => {
    expect(weakLately(heard('elision', MIN_SENTENCES - 1, MIN_SENTENCES - 1), NOW)).toEqual([]);
    expect(weakLately(heard('elision', MIN_SENTENCES, MIN_SENTENCES), NOW)).toEqual(['elision']);
  });

  it('missed now and then is not "hay hụt"', () => {
    expect(weakLately(heard('elision', 20, 5), NOW)).toEqual([]);
  });

  it('a clear weakest stands alone; near ties come together, most missed first', () => {
    expect(weakLately([...heard('elision', 20, 14), ...heard('linking', 20, 8)], NOW)).toEqual(['elision']);
    expect(weakLately([...heard('linking', 20, 9), ...heard('elision', 20, 10)], NOW)).toEqual(['elision', 'linking']);
  });

  it('the same sentence again counts once, as it went the last time', () => {
    const again = Array.from({ length: 30 }, (_, i) => ({ ...heard('elision', 1, 1)[0], at: NOW - DAY + i }));
    expect(recentMisses(again, NOW).find((r) => r.phenomenon === 'elision')).toMatchObject({ sentences: 1, missed: 1 });
    const better = [...heard('elision', 12, 12, { at: NOW - 3 * DAY }), ...heard('elision', 12, 0)];
    expect(weakLately(better, NOW)).toEqual([]);
  });

  it('only typed full tries of the last 28 days count', () => {
    for (const over of [{ module: 'pairs' as const }, { module: 'shadowing' as const }, { module: 'lesson' as const }, { light: true }, { at: NOW - 28 * DAY }, { at: NOW + 2 * DAY }]) {
      expect(weakLately(heard('elision', 20, 20, over), NOW), JSON.stringify(over)).toEqual([]);
    }
    expect(weakLately(heard('elision', 20, 20, { module: 'media', at: NOW - 27 * DAY }), NOW)).toEqual(['elision']);
  });
});

describe('the piece of the day', () => {
  it('no data and no lesson: nothing, even with a video in the library', () => {
    expect(chooseRealListen(input({ media: () => [video()] }), NOW)).toBeNull();
  });

  it('not enough data: follows the lessons passed, and does not say anything is missed', () => {
    const pick = chooseRealListen(input({ attempts: heard('linking', 4, 4), lessonProgress: passed('elision', 'intro') }), NOW)!;
    expect(pick).toMatchObject({ phenomenon: 'elision', why: 'lesson', source: 'clip' });
    expect(realListenText(pick, () => []).detail).toBe('Bài bạn đã học: Nuốt âm');
    expect(realListenText(pick, () => []).title).toBe('Nghe người thật nói “last night”');
  });

  it('own video first: the first line with the sound change, not dictated, from where the learner left off', () => {
    const pick = chooseRealListen({ ...weakElision, media: () => [video()] }, NOW)!;
    expect(pick).toMatchObject({ source: 'media', mediaId: 'm1', unit: 1, phenomenon: 'elision', why: 'missed' });
    expect(realListenText(pick, () => [video()])).toEqual({
      title: 'Nghe câu 2 trong “A talk”',
      detail: 'Dạo này bạn hay hụt âm /t/, /d/ bị nuốt',
      href: '#/media?id=m1&unit=1',
      external: false,
    });
    const progress = (p: Partial<RealMediaItem['progress']>) => ({ ...weakElision, media: () => [video({ progress: { unitIndex: 0, done: [], scores: {}, ...p } })] });
    expect(chooseRealListen(progress({ scores: { 1: 0.4 } }), NOW)!.unit).toBe(2);
    expect(chooseRealListen(progress({ done: [1] }), NOW)!.unit).toBe(2);
    expect(chooseRealListen(progress({ unitIndex: 2 }), NOW)!.unit).toBe(2);
    expect(chooseRealListen(progress({ unitIndex: 3 }), NOW)!.unit).toBe(1); // wraps around
    expect(chooseRealListen(progress({ scores: { 1: 1, 2: 1 } }), NOW)!.source).toBe('clip');
  });

  it('a video that plays at once before a file to pick again; no YouTube video where it cannot play (file://)', () => {
    const file = video({ id: 'f1', kind: 'file', openedAt: NOW });
    expect(chooseRealListen({ ...weakElision, media: () => [file, video()] }, NOW)!.mediaId).toBe('m1');
    expect(chooseRealListen({ ...weakElision, youtubeInApp: false, media: () => [video(), file] }, NOW)!.mediaId).toBe('f1');
    expect(chooseRealListen({ ...weakElision, youtubeInApp: false, media: () => [video()] }, NOW)!.source).toBe('clip');
  });

  it('looks through a limited number of lines, over all videos together; the kept choice looks through none', () => {
    let read = 0;
    const plain = { get text() { read += 1; return 'We are so happy in here'; } }; // no elision
    const long = (id: string) => video({ id, units: Array.from({ length: 1000 }, () => plain) });
    const library = { ...weakElision, media: () => [long('a'), long('b'), long('c'), video()] };
    const s = stateFor(EMPTY_STATE, NOW, library);
    expect(s.pick!.source).toBe('clip');
    expect(read).toBe(MAX_LINES_DECODED);
    expect(stateFor(s, NOW + MIN, library)).toBe(s);
    expect(read).toBe(MAX_LINES_DECODED);
  });

  it('no video: the real clips, then YouGlish phrases, nothing twice before all had their day', () => {
    let s: RealListenState = EMPTY_STATE;
    const keys: string[] = [];
    for (let d = 0; d < 14; d++) {
      s = stateFor(s, at(2026, 12, 22 + d), { ...weakElision, attempts: heard('elision', 12, 6, { at: at(2026, 12, 22 + d) }) });
      keys.push(s.pick!.key);
    }
    expect(keys[0]).toBe('clip:elision');
    expect(new Set(keys.slice(0, 7)).size).toBe(7);
    expect(keys.slice(7)).toEqual(keys.slice(0, 7));
  });

  it('near ties take turns day by day', () => {
    const tie = [...heard('linking', 20, 9), ...heard('elision', 20, 10)];
    let s: RealListenState = EMPTY_STATE;
    const seen: Phenomenon[] = [];
    for (let d = 0; d < 4; d++) seen.push((s = stateFor(s, NOW + d * DAY, input({ attempts: tie }))).pick!.phenomenon);
    expect(seen).toEqual(['elision', 'linking', 'elision', 'linking']);
  });

  it('YouGlish is a search for the phrase, said to leave the app', () => {
    const t = realListenText({ key: 'yg:last night', source: 'youglish', phenomenon: 'elision', why: 'missed', phrase: 'last night' }, () => []);
    expect(t).toMatchObject({ href: 'https://youglish.com/pronounce/last%20night/english/us', external: true });
    expect(t.title).toBe('Nghe “last night” trên YouGlish');
  });

  it('every phrase really has its sound change, is 2–4 words, and every sound change has a clip and phrases', () => {
    const bad: string[] = [];
    for (const p of PHENOMENA) {
      expect(REAL_CLIPS[p]?.length, p).toBeGreaterThan(0);
      for (const t of REAL_PHRASES[p]) {
        if (!decode(t).annotations.some((a) => a.type === p)) bad.push(`${p}: ${t}`);
        const words = t.split(' ').length;
        expect(words >= 2 && words <= 4, t).toBe(true);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('the day', () => {
  it('the same piece all local day, whatever is practised meanwhile; a new one after midnight', () => {
    const first = stateFor(EMPTY_STATE, at(2026, 12, 22, 0, 1), weakElision);
    const busy = input({ attempts: heard('linking', 30, 30), lessonProgress: passed('flap-t') });
    expect(stateFor(first, at(2026, 12, 22, 23, 59), busy)).toBe(first);
    const next = stateFor(first, at(2026, 12, 23, 0, 0), busy);
    expect(next.day).toBe('2026-12-23');
    expect(next.pick!.phenomenon).toBe('linking');
    expect(next.past.map((x) => x.day)).toEqual(['2026-12-22', '2026-12-23']);
  });

  it('DST: one piece per calendar day on 23 h and 25 h days, and the window keeps its 28 days', () => {
    // every zone: walk the hours of a whole year's change days; the piece may change only when the date does
    for (const from of [at(2026, 3, 7, 0), at(2026, 3, 28, 0), at(2026, 10, 24, 0), at(2026, 10, 31, 0)]) {
      let s: RealListenState = EMPTY_STATE;
      const byDay = new Map<string, Set<string>>();
      for (let h = 0; h < 72; h++) {
        const t = from + h * 3_600_000;
        s = stateFor(s, t, input({ attempts: heard('elision', 12, 6, { at: from }) }));
        expect(s.day).toBe(localDay(t));
        byDay.set(s.day, (byDay.get(s.day) ?? new Set()).add(s.pick!.key));
      }
      expect([...byDay.values()].every((k) => k.size === 1)).toBe(true);
      expect(new Set([...byDay.values()].map((k) => [...k][0])).size).toBe(byDay.size);
      const lastDay = new Date(from);
      lastDay.setDate(lastDay.getDate() + 27);
      expect(weakLately(heard('elision', 12, 6, { at: from + 60_000 }), lastDay.getTime())).toEqual(['elision']);
      lastDay.setDate(lastDay.getDate() + 1);
      expect(weakLately(heard('elision', 12, 6, { at: from + 60_000 }), lastDay.getTime())).toEqual([]);
    }
  });

  it('chooses again when the video is gone or its line was dictated, or the history was erased', () => {
    const withVideo = { ...weakElision, media: () => [video()] };
    const s = stateFor(EMPTY_STATE, NOW, withVideo);
    expect(stateFor(s, NOW + MIN, weakElision).pick!.source).toBe('clip');
    expect(stateFor(s, NOW + MIN, { ...weakElision, media: () => [video({ progress: { unitIndex: 1, done: [], scores: { 1: 1 } } })] }).pick!.unit).toBe(2);
    const erased = stateFor(s, NOW + MIN, input());
    expect(erased.pick).toBeNull();
    expect(stateFor(erased, NOW + 2 * MIN, input())).toBe(erased); // settles: no write per minute
    expect(stateFor(finished(s), NOW + MIN, weakElision).done).toBe(true); // done stays done
  });
});

describe('after opening it', () => {
  const yg = (): RealListenState => ({ day: localDay(NOW), pick: { key: 'yg:last night', source: 'youglish', phenomenon: 'elision', why: 'missed', phrase: 'last night' }, past: [] });
  /** Opened in a tab that came to the front: left the app at once. */
  const gone = (t = NOW) => leftApp(opened(yg(), t), t);
  const ctx = (over: Partial<RowContext> = {}): RowContext => ({ goal: 30, minutesToday: 0, hasTimer: false, loggedAt: [], ...over });

  it('inside the app: done for today, never an offer (the player logs what it can measure)', () => {
    const s = opened(stateFor(EMPTY_STATE, NOW, weakElision), NOW);
    expect(rowMode(s, NOW, ctx()).kind).toBe('plain');
    expect(cameBack(s, NOW + 5 * MIN)).toBe(s);
  });

  it('YouGlish: offers whole minutes away, rounded down, once back', () => {
    const out = gone();
    expect(rowMode(out, NOW + 4 * MIN, ctx()).kind).toBe('suggest');
    const back = cameBack(out, NOW + 4 * MIN + 50_000);
    expect(cameBack(back, NOW + 20 * MIN)).toBe(back); // the first return counts
    expect(rowMode(back, NOW + 5 * MIN, ctx())).toMatchObject({ kind: 'offer', minutes: 4 });
    expect(rowMode(finished(back), NOW + 5 * MIN, ctx()).kind).toBe('plain');
    expect(rowMode(back, back.backAt! + OFFER_TTL_MS, ctx()).kind).toBe('plain');
  });

  it('under a minute: the suggestion stays and can be opened again; too long away: no number is offered', () => {
    const quick = cameBack(gone(), NOW + 40_000);
    expect(rowMode(quick, NOW + MIN, ctx()).kind).toBe('suggest');
    expect(opened(quick, NOW + 2 * MIN)).toMatchObject({ openedAt: NOW + 2 * MIN });
    expect(opened(quick, NOW + 2 * MIN)).not.toHaveProperty('leftAt');
    expect(opened(quick, NOW + 2 * MIN)).not.toHaveProperty('backAt');
    const long = cameBack(gone(), NOW + MAX_AWAY_MS + 1);
    expect(rowMode(long, long.backAt!, ctx()).kind).toBe('plain');
  });

  it('opened in a tab behind the app: measured from leaving; never seen leaving, or only long after = no offer', () => {
    const open = opened(yg(), NOW);
    const back = cameBack(leftApp(open, NOW + 12 * MIN), NOW + 15 * MIN);
    expect(rowMode(back, back.backAt!, ctx())).toMatchObject({ kind: 'offer', minutes: 3 });
    // logged by hand before leaving: other minutes
    expect(rowMode(back, back.backAt!, ctx({ loggedAt: [NOW + 5 * MIN] })).kind).toBe('offer');
    expect(leftApp(back, NOW + 20 * MIN)).toBe(back); // the first time counts
    expect(cameBack(open, NOW + 5 * MIN)).toBe(open);
    expect(leftApp(open, NOW + MAX_AWAY_MS)).toBe(open);
    expect(leftApp(yg(), NOW)).toMatchObject({ day: localDay(NOW) });
    expect(leftApp(yg(), NOW)).not.toHaveProperty('leftAt');
  });

  it('never offers minutes already logged or being timed', () => {
    const back = cameBack(gone(), NOW + 5 * MIN);
    expect(rowMode(back, back.backAt!, ctx({ loggedAt: [NOW + 6 * MIN] })).kind).toBe('plain');
    expect(rowMode(back, back.backAt!, ctx({ loggedAt: [NOW - MIN] })).kind).toBe('offer');
    expect(rowMode(back, back.backAt!, ctx({ hasTimer: true })).kind).toBe('plain');
  });

  it('left before midnight, back after it: the offer first, then the new day', () => {
    const late = at(2026, 12, 22, 23, 58);
    const out = gone(late);
    expect(stateFor(out, late + 4 * MIN, weakElision)).toBe(out);
    const back = cameBack(out, late + 4 * MIN);
    expect(stateFor(back, late + 5 * MIN, weakElision)).toBe(back);
    expect(rowMode(back, late + 5 * MIN, ctx()).kind).toBe('offer');
    expect(stateFor(finished(back), late + 6 * MIN, weakElision).day).toBe('2026-12-23');
  });

  it('the goal reached or off: the usual row', () => {
    const s = stateFor(EMPTY_STATE, NOW, weakElision);
    expect(rowMode(s, NOW, ctx()).kind).toBe('suggest');
    expect(rowMode(s, NOW, ctx({ minutesToday: 30 })).kind).toBe('plain');
    expect(rowMode(s, NOW, ctx({ goal: 0 })).kind).toBe('plain');
  });
});

describe('storage', () => {
  it('is device-local', () => expect(DEVICE_LOCAL_KEYS.has(KEYS.realListen)).toBe(true));

  it('round-trips a state and survives junk', () => {
    const s = cameBack(leftApp(opened({ ...stateFor(EMPTY_STATE, NOW, weakElision), pick: { key: 'yg:last night', source: 'youglish', phenomenon: 'elision', why: 'missed', phrase: 'last night' } }, NOW), NOW), NOW + MIN);
    expect(sanitizeState(JSON.parse(JSON.stringify(s)))).toEqual(s);
    for (const junk of [null, 3, [], 'x', {}, { day: 'x', pick: {} }, { day: '2026-12-22', pick: { key: 'a', source: 'media', phenomenon: 'elision', unit: -1 } }, { day: '2026-12-22', pick: { key: 'a', source: 'clip', phenomenon: 'nope', phrase: 'x' } }]) {
      expect(sanitizeState(junk).pick, JSON.stringify(junk)).toBeNull();
    }
  });
});
