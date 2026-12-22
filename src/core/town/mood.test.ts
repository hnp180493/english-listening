import { describe, expect, it } from 'vitest';
import { textAnger } from '../chat/upset';
import type { ChatMood, ChatMsg, ChatThreads } from '../chat/types';
import { declineOf, declineUntil, upsetOf } from './affection';
import { affectionTalkId, BAD_DATE_DAYS, marriedNow } from './drama';
import { emptyTownLife, withEvent, withProfile, withSeen, withStep, withTalked, type TownLife } from './life';
import { CALM_MOOD, faceOf, MOODS, moodCauses, personMood, temperOf, UPSET_MOODS, type MoodInput } from './mood';
import { gateSteps, giftPoints, greetEvery, hugFactor, isGlad, isUpset, mendOf, moodSign, patienceFactor, textGap } from './moodEffects';
import { emptyMoodNotes, mergeMoodNotes, parseMoodNotes, withMoodNote, type MoodNote } from './moodNotes';
import { emptyTownProgress, townDay, type TownProgress } from './progress';

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const T = new Date(2026, 10, 2, 9).getTime();
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };

function upTo(who: string, step: 'dating' | 'engaged' | 'married', at = T): TownLife {
  let life = withProfile(emptyTownLife(), ME, at);
  for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) {
    life = withStep(life, who, s, at + i * DAY);
    if (s === step) break;
  }
  return life;
}

/** Their replies, one a minute, the last one a minute before `now`; 'me' is the learner. */
function chat(who: string, now: number, ...said: (ChatMood | 'me')[]): ChatThreads {
  const msgs: ChatMsg[] = said.map((m, i) => ({
    id: `m${i}`,
    at: now - (said.length - i) * MIN,
    from: m === 'me' ? 'me' : 'them',
    text: 'x',
    ...(m === 'me' ? {} : { mood: m }),
  }));
  return { version: 1, threads: { [who]: { cleared: 0, msgs } } };
}
const NO_CHAT: ChatThreads = { version: 1, threads: {} };
const notes = (...list: MoodNote[]) => list.reduce(withMoodNote, emptyMoodNotes());

function input(over: Partial<MoodInput> & { who: string; now: number }): MoodInput {
  const life = over.life ?? emptyTownLife();
  return {
    life,
    married: marriedNow(life, over.now, () => null, (w) => w === 'cafe'),
    threads: NO_CHAT,
    notes: emptyMoodNotes(),
    hearts: 5,
    progress: emptyTownProgress(),
    ...over,
  };
}

describe('personMood', () => {
  it('nothing on record: calm, with no reason', () => {
    expect(personMood(input({ who: 'park', now: T }))).toEqual(CALM_MOOD);
  });

  it('angry texts turn them away, and wear off by themselves', () => {
    const now = T;
    const m = personMood(input({ who: 'cafe', now, threads: chat('cafe', now, 'angry', 'angry') }));
    expect(m).toMatchObject({ mood: 'angry', strength: 3, why: 'texts', decline: 'texts', fix: 'sorry' });
    expect(personMood(input({ who: 'cafe', now: now + 3 * HOUR, threads: chat('cafe', now, 'angry', 'angry') })).mood).toBe('calm');
  });

  it('the same wrong reads differently by temper', () => {
    const texts = (who: string) => personMood(input({ who, now: T, threads: chat(who, T, 'pout', 'pout') })).mood;
    expect(texts('cafe')).toBe('angry');
    expect(texts('park')).toBe('hurt');
    expect(texts('shop')).toBe('sulking');
    expect(texts('home')).toBe('hurt');
    expect(temperOf('somebody-new')).toBe(temperOf('somebody-new'));
  });

  it('a partner not seen for days misses the learner; days away from the app do not count', () => {
    let life = upTo('cafe', 'dating');
    const now = T + 10 * DAY;
    expect(personMood(input({ who: 'cafe', now, life })).mood).toBe('calm');
    for (let d = 4; d < 10; d++) life = withSeen(life, townDay(T + d * DAY));
    expect(personMood(input({ who: 'cafe', now, life }))).toMatchObject({ mood: 'missing', strength: 3, why: 'away', fix: 'visit', days: 6 });
    // a hug yesterday: seen
    const seen = withTalked(life, townDay(now - DAY), affectionTalkId('cafe'));
    expect(personMood(input({ who: 'cafe', now, life: seen })).mood).toBe('calm');
  });

  it('a date that went badly: hurt that day, a little cool after it, over with the next scene or a few days', () => {
    const at = T + 8 * DAY;
    const scene = (life: TownLife, when: number, o: string, ok?: boolean) => withEvent(life, { kind: 'scene', who: 'friend', at: when, o, ...(ok === undefined ? {} : { ok }) });
    let base = upTo('friend', 'dating');
    for (const [i, s] of (['date1', 'date2', 'date3'] as const).entries()) base = withStep(base, 'friend', s, T + (i + 1) * DAY);
    const well = scene(base, at, 'friend-date-4');
    expect(personMood(input({ who: 'friend', now: at + HOUR, life: well }))).toMatchObject({ mood: 'love', why: 'date', decline: null });

    const badly = scene(base, at, 'friend-date-4', false);
    const day = input({ who: 'friend', now: at + HOUR, life: badly });
    expect(personMood(day)).toMatchObject({ strength: 2, why: 'bad-date', decline: 'cold', fix: 'time' });
    expect(isUpset(personMood(day))).toBe(true);
    expect(moodCauses(day).map((c) => c.why)).toEqual(['bad-date']);
    expect(upsetOf(badly, 'friend', at + HOUR, null, false)).toBe('cold');
    expect(declineOf(badly, { kind: 'partner', who: 'friend', stage: 'dating', filed: false }, 'hug', at + HOUR, null)).toBe('cold');
    expect(declineUntil(badly, 'friend', 'cold', at + HOUR)).toBe('tomorrow');
    // a proposal, a date: waiting that day only
    const steps = [{ kind: 'date', ready: true, need: null }];
    expect(gateSteps(steps, personMood(day), 'x')[0]).toMatchObject({ ready: false, need: 'x' });
    const next = personMood(input({ who: 'friend', now: at + DAY, life: badly }));
    expect(next).toMatchObject({ mood: 'sulking', strength: 1, why: 'bad-date', decline: null, fix: 'scene' });
    expect(gateSteps(steps, next, 'x')[0]).toMatchObject({ ready: true });

    // the make-up date (or the next one) ends it at once; without one, the days do
    const made = scene(badly, at + DAY, 'friend-date-4b');
    expect(moodCauses(input({ who: 'friend', now: at + DAY + HOUR, life: made })).map((c) => c.why)).toEqual(['date']);
    expect(moodCauses(input({ who: 'friend', now: at + BAD_DATE_DAYS * DAY, life: badly })).some((c) => c.why === 'bad-date')).toBe(false);
  });

  it('a friend misses the learner only when close, an acquaintance never', () => {
    let life = emptyTownLife();
    for (let d = 1; d < 8; d++) life = withSeen(life, townDay(T + d * DAY));
    const c = { met: ['park'] } as unknown as TownProgress['daily'][string][string];
    const progress = { ...emptyTownProgress(), daily: { [townDay(T)]: { dev: c } } };
    const m = (hearts: number) => personMood(input({ who: 'park', now: T + 8 * DAY, life, hearts, progress }));
    expect(m(9)).toMatchObject({ mood: 'missing', strength: 2 });
    expect(m(6).mood).toBe('calm');
  });

  it('left by the learner: heartbroken, then sad, then over; only gone, never turned away', () => {
    const base = upTo('cafe', 'dating');
    const at = T + 2 * DAY;
    const life = withEvent(base, { kind: 'broke-up', who: 'cafe', at, o: 'you' });
    const m = (d: number) => personMood(input({ who: 'cafe', now: at + d * DAY, life }));
    expect(m(1)).toMatchObject({ mood: 'heartbroken', strength: 3, why: 'left-by-you', decline: null });
    expect(m(5)).toMatchObject({ mood: 'heartbroken', strength: 2 });
    expect(m(10)).toMatchObject({ mood: 'sad', strength: 1 });
    expect(m(20).mood).toBe('calm');
  });

  it('somebody barely known is not deeply anything', () => {
    const n = notes({ kind: 'gift', who: 'park', at: T, o: 'loves' });
    expect(personMood(input({ who: 'park', now: T + 1, notes: n, hearts: 1 }))).toMatchObject({ mood: 'happy', strength: 1 });
    expect(personMood(input({ who: 'park', now: T + 1, notes: n, hearts: 5 }))).toMatchObject({ mood: 'happy', strength: 2 });
  });

  it('good things: a new love, a hug, warm texts', () => {
    const life = upTo('cafe', 'dating');
    expect(personMood(input({ who: 'cafe', now: T + HOUR, life }))).toMatchObject({ mood: 'excited', why: 'together' });
    expect(personMood(input({ who: 'park', now: T, threads: chat('park', T, 'me', 'happy', 'me', 'laugh') }))).toMatchObject({ mood: 'happy', strength: 2, why: 'warm-texts' });
  });

  it('an upset that turns the learner away wins over everything nice', () => {
    const life = upTo('cafe', 'engaged');
    const now = T + 4 * DAY + HOUR;
    const m = personMood(input({ who: 'cafe', now, life, threads: chat('cafe', now, 'hurt', 'angry') }));
    expect(m.why).toBe('texts');
    expect(moodCauses(input({ who: 'cafe', now, life, threads: chat('cafe', now, 'hurt', 'angry') })).map((c) => c.why)).toContain('engaged');
  });

  it('the admin sets a mood, an apology or "off" ends it', () => {
    const set: MoodNote = { kind: 'set', who: 'park', at: T, o: 'angry:3' };
    expect(personMood(input({ who: 'park', now: T + 1, notes: notes(set) }))).toMatchObject({ mood: 'angry', strength: 3, why: 'admin', decline: 'texts' });
    expect(personMood(input({ who: 'park', now: T + 9, notes: notes(set, { kind: 'set', who: 'park', at: T + 5, o: 'off:0' }) })).mood).toBe('calm');
    expect(personMood(input({ who: 'park', now: T + 9, notes: notes(set, { kind: 'sorry', who: 'park', at: T + 5, o: 'ok' }) })).why).toBe('made-up');
  });

  it('every mood has a face at every strength', () => {
    for (const m of MOODS) for (const s of [1, 2, 3] as const) expect(faceOf(m, s)).toBeTruthy();
  });
});

describe('textAnger and making up', () => {
  const at = (who: string, now: number, t: ChatThreads, ...n: MoodNote[]) => textAnger(t, who, now, notes(...n)).strength;

  it('a serious one only cools at one warm reply; an apology that was enough ends it, one that was not leaves it', () => {
    expect(at('cafe', T, chat('cafe', T, 'angry', 'angry', 'happy'))).toBe(2);
    expect(at('cafe', T, chat('cafe', T, 'angry', 'angry', 'happy', 'happy'))).toBe(0);
    const t = chat('cafe', T, 'angry', 'angry');
    expect(at('cafe', T, t, { kind: 'sorry', who: 'cafe', at: T - 1, o: 'soft' })).toBe(3);
    expect(at('cafe', T, t, { kind: 'sorry', who: 'cafe', at: T - 1, o: 'ok' })).toBe(0);
  });

  it('a loved present takes a level off and never ends a serious one', () => {
    const gift: MoodNote = { kind: 'gift', who: 'cafe', at: T - 1, o: 'loves' };
    expect(at('cafe', T, chat('cafe', T, 'angry', 'angry'), gift)).toBe(2);
    expect(at('cafe', T, chat('cafe', T, 'pout'), gift)).toBe(1);
  });

  it('an answer sent in pieces counts once, by its last piece', () => {
    const t = chat('cafe', T, 'sad');
    t.threads.cafe.msgs.unshift({ id: 'a', at: t.threads.cafe.msgs[0].at - 1, from: 'them', text: 'Hm.' });
    expect(textAnger(t, 'cafe', T).strength).toBe(0);
  });

  it('a lazy sorry does not fix a serious one; no "yes" from them, no making up', () => {
    expect(mendOf('yes', 3, ['sorry'])).toBe('soft');
    expect(mendOf('yes', 2, ['sorry ok'])).toBe('soft');
    expect(mendOf('yes', 2, ["I'm sorry I shouted at you in front of everyone, that was mean"])).toBe('ok');
    expect(mendOf('yes', 3, ["I'm sorry I shouted at you in front of everyone, that was mean"])).toBe('soft');
    expect(mendOf('yes', 3, ['sorry', "I'm sorry I shouted at you in front of everyone, that was mean"])).toBe('ok');
    expect(mendOf('no', 1, ["I'm sorry I shouted at you in front of everyone"])).toBe('no');
    expect(mendOf('a little', 2, ["I'm sorry, really"])).toBe('soft');
    expect(mendOf('yes', 2, ['what are you doing tonight my dear friend'])).toBe('no');
    expect(mendOf('maybe', 2, ['sorry'])).toBe('no');
    // a long message before the sorry says nothing about it
    expect(mendOf('yes', 2, ['Hi! How is the café doing today?', 'sorry'])).toBe('soft');
  });
});

describe('what a mood does (docs/mood.md §5)', () => {
  const m = (mood: (typeof MOODS)[number], strength: 0 | 1 | 2 | 3) => ({ mood, strength });
  it('cross: less patient, half the points, no sooner hello; glad: the other way', () => {
    expect(patienceFactor(m('angry', 3))).toBeLessThan(patienceFactor(m('calm', 0)));
    expect(patienceFactor(m('happy', 2))).toBeGreaterThan(1);
    expect(giftPoints(m('hurt', 2), 'likes', 45)).toBe(22);
    expect(giftPoints(m('hurt', 2), 'loves', 80)).toBe(80);
    expect(giftPoints(m('hurt', 2), 'dislikes', -20)).toBe(-20);
    expect(greetEvery(m('love', 2), 10 * MIN)).toBe(3 * MIN);
    expect(greetEvery(m('calm', 0), 10 * MIN)).toBe(10 * MIN);
    expect(hugFactor(m('love', 2))).toBe(2);
  });
  it('the sign over the head shows only a strong mood', () => {
    expect(moodSign(m('angry', 1))).toBeNull();
    expect(moodSign(m('sulking', 2))).toBe('cross');
    expect(moodSign(m('heartbroken', 3))).toBe('sad');
    expect(moodSign(m('missing', 2))).toBe('miss');
    expect(moodSign(m('love', 2))).toBe('love');
    for (const k of UPSET_MOODS) expect(isUpset(m(k, 2)) && !isGlad(m(k, 3))).toBe(true);
  });
  it('who texts first: the quiet stay silent while hurt, the missed-you come sooner', () => {
    expect(textGap(m('hurt', 2), 'park')).toBeNull();
    expect(textGap(m('angry', 2), 'cafe')).toBe(1);
    expect(textGap(m('missing', 1), 'park')).toBe(0.5);
  });
});

describe('mood notes', () => {
  it('a merge is a union, a broken note is dropped', () => {
    const a = notes({ kind: 'sorry', who: 'park', at: 5, o: 'ok' });
    const b = notes({ kind: 'gift', who: 'park', at: 6, o: 'loves' });
    expect(mergeMoodNotes(a, b)).toEqual(mergeMoodNotes(b, a));
    expect(Object.keys(mergeMoodNotes(a, b).notes)).toHaveLength(2);
    expect(parseMoodNotes({ notes: { x: { kind: 'sorry', who: 'Bad Who', at: 1, o: 'ok' } } })).toEqual(emptyMoodNotes());
    expect(parseMoodNotes('junk')).toEqual(emptyMoodNotes());
  });
});

describe('an ex keeps nothing of the courtship smiles (owner 2026-12-18: Zoe, left over Max, still "happy: made up")', () => {
  it('a street make-up before the break-up does not leave an ex happy', () => {
    const base = upTo('cafe', 'dating');
    const at = T + 2 * DAY;
    const life = withEvent(base, { kind: 'broke-up', who: 'cafe', at, o: 'them' });
    const n = notes({ kind: 'sorry', who: 'cafe', at: at - 3600_000, o: 'ok' });
    const m = personMood(input({ who: 'cafe', now: at + 3600_000, life, notes: n }));
    expect(m.why).not.toBe('made-up');
    expect(m).toMatchObject({ mood: 'sad', why: 'left-by-them' });
  });

  it('a make-up after the break-up (as friends) still counts', () => {
    const base = upTo('cafe', 'dating');
    const at = T + 2 * DAY;
    const life = withEvent(base, { kind: 'broke-up', who: 'cafe', at, o: 'them' });
    const n = notes({ kind: 'sorry', who: 'cafe', at: at + 20 * DAY, o: 'ok' });
    expect(personMood(input({ who: 'cafe', now: at + 20 * DAY + 1, life, notes: n })).why).toBe('made-up');
  });
});
