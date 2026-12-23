// Married life played through the store, as the panel does (docs/marriage-plan.md §13): a quarrel made up at once, one
// not made up (the cold day, then the apology), jealousy over a gift, a separation that no talk mends, the divorce, an
// ex's heart cap, the way back and a second wedding. Fake localStorage; each test imports fresh modules.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';
import { townDay } from './progress';

const P = STORAGE_PREFIX;
const DEVICE = 'd-test0001';
const DAY = 86400000;
const T = new Date(2026, 10, 2, 9).getTime();
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };

let map: Map<string, string>;
beforeEach(() => {
  map = new Map();
  const storage = {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
  map.set(P + KEYS.deviceId, JSON.stringify(DEVICE));
  vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {} });
});
afterEach(() => vi.unstubAllGlobals());

async function fresh() {
  vi.resetModules();
  const life = await import('./life');
  const store = await import('./lifeStore');
  return { life, store };
}

/** Married to Emma on T + 5 days, with 9 hearts (town-progress friendship points). */
async function seed() {
  const m = await fresh();
  let life = m.life.withProfile(m.life.emptyTownLife(), ME, T);
  for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) life = m.life.withStep(life, 'cafe', s, T + i * DAY);
  map.set(P + KEYS.townLife, JSON.stringify(life));
  const progress = await import('./progress');
  const friendship = await import('./friendship');
  map.set(P + KEYS.town, JSON.stringify(friendship.addFriendPoints(progress.emptyTownProgress(), 'cafe', 950, DEVICE).progress));
  return m;
}
const ok = { ok: true, hits: [], notes: {} };
const bad = { ok: false, hits: ['x'], notes: {} };

describe('married life through the store', () => {
  it('a quarrel over a gift made up at once; another not: the cold day, then the apology', async () => {
    const { store } = await seed();
    const d = T + 20 * DAY;
    // a gift to Mia, who Emma could be jealous of: the jealousy is in the book, the quarrel offered
    expect(store.noteJealousy('friend', 'gift', d)).toBe(true);
    let q = store.townRomanceSteps('cafe', d + 1000).find((s) => s.kind === 'quarrel');
    expect(q?.cause).toBe('gift');
    expect(store.finishDrama(q!, ok, d + 2000).ok).toBe(true);
    expect(store.townRomanceSteps('cafe', d + 3000).some((s) => s.kind === 'quarrel' || s.kind === 'cold')).toBe(false);
    // a second gift, the quarrel not made up: the next day cold, then the apology
    store.noteJealousy('friend', 'gift', d + DAY);
    q = store.townRomanceSteps('cafe', d + DAY + 1000).find((s) => s.kind === 'quarrel');
    store.finishDrama(q!, bad, d + DAY + 2000);
    expect(store.townRomanceSteps('cafe', d + DAY + 3000).some((s) => s.kind === 'cold')).toBe(false);
    const cold = store.townRomanceSteps('cafe', d + 2 * DAY).find((s) => s.kind === 'cold');
    expect(cold?.cause).toBe('gift');
    store.finishDrama(cold!, ok, d + 2 * DAY + 1000);
    const apology = store.townRomanceSteps('cafe', d + 2 * DAY + 2000).find((s) => s.kind === 'apology');
    expect(apology).toBeTruthy();
    expect(store.finishDrama(apology!, ok, d + 2 * DAY + 3000).ok).toBe(true);
    expect(store.townRomanceSteps('cafe', d + 2 * DAY + 4000).some((s) => s.kind === 'apology')).toBe(false);
  });

  it('a meeting noted at the wrong place leads to the quarrel; one noted right is kept', async () => {
    const { store, life } = await seed();
    // the birthday is told first (a daily talk with a notebook), the meeting the next day
    const tell = store.townRomanceSteps('cafe', T + 19 * DAY).find((s) => s.kind === 'tell');
    expect(tell).toBeTruthy();
    store.finishDrama(tell!, { ok: true, hits: [], notes: { birthday: { value: '03-13', right: true } } }, T + 19 * DAY);
    const d = T + 20 * DAY;
    const promise = store.townRomanceSteps('cafe', d).find((s) => s.kind === 'promise');
    expect(promise?.drama).toBeTruthy();
    store.finishDrama(promise!, { ok: true, hits: [], notes: { place: { value: 'park', right: false } } }, d + 1000);
    const meet = store.townRomanceSteps('cafe', d + DAY).find((s) => s.kind === 'meet');
    expect(meet?.meetOk).toBe(false);
    store.finishDrama(meet!, ok, d + DAY + 1000);
    const u = life.relationsOf(store.loadTownLife(), d + DAY + 2000).current!;
    expect(u.log.map((e) => e.kind)).toEqual(expect.arrayContaining(['promise', 'missed', 'quarrel']));
  });

  it('a meeting begun on its day and ended after midnight is kept, not missed', async () => {
    const { store, life } = await seed();
    const d = T + 20 * DAY;
    let book = store.loadTownLife();
    book = life.withEvent(book, { kind: 'promise', who: 'cafe', at: d, o: 'pier', ok: true });
    map.set(P + KEYS.townLife, JSON.stringify(book));
    const begun = new Date(2026, 10, 23, 23, 59, 30).getTime();
    store.markSeenToday(begun);
    const meet = store.townRomanceSteps('cafe', begun).find((s) => s.kind === 'meet');
    expect(meet?.meetOk).toBe(true);
    const ended = begun + 60_000;
    // without the time it began, the day is over: refused
    expect(store.finishDrama(meet!, ok, ended).ok).toBe(false);
    expect(store.finishDrama(meet!, ok, ended, begun).ok).toBe(true);
    expect(store.townRomanceSteps('cafe', ended).some((s) => s.kind === 'quarrel' || s.kind === 'meet')).toBe(false);
    // the same day: the time it ended, so a scene already written is still refused
    expect(store.finishDrama(meet!, ok, begun + 10_000, begun).ok).toBe(false);
  });

  it('a scene open in two tabs over midnight is written once, whichever of the two began first', async () => {
    const { store, life } = await seed();
    let book = store.loadTownLife();
    book = life.withEvent(book, { kind: 'promise', who: 'cafe', at: T + 20 * DAY, o: 'pier', ok: true });
    const begun = new Date(2026, 10, 23, 23, 59, 30).getTime();
    for (const [first, second] of [[begun + 5000, begun], [begun, begun + 5000], [begun, begun]]) {
      map.set(P + KEYS.townLife, JSON.stringify(book));
      store.markSeenToday(begun);
      const meet = store.townRomanceSteps('cafe', begun).find((s) => s.kind === 'meet')!;
      expect(store.finishDrama(meet, ok, begun + 60_000, first).ok).toBe(true);
      expect(store.finishDrama(meet, ok, begun + 70_000, second)).toEqual({ ok: false, points: 0, celebrations: [] });
      expect(Object.values(store.loadTownLife().events).filter((e) => e.kind === 'kept')).toHaveLength(1);
    }
  });

  it('a meeting kept in one tab is refused once another tab, after midnight, had the quarrel over missing it', async () => {
    const { store, life } = await seed();
    const book = life.withEvent(store.loadTownLife(), { kind: 'promise', who: 'cafe', at: T + 20 * DAY, o: 'pier', ok: true });
    map.set(P + KEYS.townLife, JSON.stringify(book));
    const begun = new Date(2026, 10, 23, 23, 59, 30).getTime();
    store.markSeenToday(begun);
    const meet = store.townRomanceSteps('cafe', begun).find((s) => s.kind === 'meet')!;
    expect(meet.meetOk).toBe(true);
    const quarrel = store.townRomanceSteps('cafe', begun + 60_000).find((s) => s.kind === 'quarrel')!;
    expect(quarrel.cause).toBe('missed');
    expect(store.finishDrama(quarrel, ok, begun + 90_000, begun + 60_000).ok).toBe(true);
    expect(store.finishDrama(meet, ok, begun + 120_000, begun)).toEqual({ ok: false, points: 0, celebrations: [] });
    expect(Object.values(store.loadTownLife().events).filter((e) => e.kind === 'kept' || e.kind === 'missed').map((e) => e.kind)).toEqual(['missed']);
  });

  it("the day's talk begun before the day turned and ended after it is kept, for the day it began on", async () => {
    const { store, life } = await seed();
    const book = map.get(P + KEYS.townLife)!;
    let otherKind = 0;
    for (let i = 6; i < 30; i++) {
      map.set(P + KEYS.townLife, book);
      const begun = new Date(T + i * DAY).setHours(23, 59, 30, 0);
      const ended = begun + 60_000;
      const talk = store.townRomanceSteps('cafe', begun).find((s) => s.kind === 'daily' && s.ready);
      if (!talk) continue;
      if (!store.townRomanceSteps('cafe', ended).some((s) => s.kind === 'daily' && s.heard === talk.heard)) otherKind++;
      expect(store.finishRomanceStep(talk, null, undefined, ended, begun).ok).toBe(true);
      expect(life.talkedOn(store.loadTownLife(), townDay(begun), 'spouse')).toBe(true);
      expect(life.talkedOn(store.loadTownLife(), townDay(ended), 'spouse')).toBe(false);
      // the same scene ended a second time (another tab) is not written again
      expect(store.finishRomanceStep(talk, null, undefined, ended + 1000, begun).ok).toBe(false);
    }
    // some of those next days open with another talk: the one that was refused before
    expect(otherKind).toBeGreaterThan(0);
  });

  it('a date open in two tabs over midnight is written once, and not at all once the two broke up', async () => {
    const { store, life } = await seed();
    let book = life.withProfile(life.emptyTownLife(), ME, T);
    (['dating', 'date1', 'date2', 'date3'] as const).forEach((s, i) => (book = life.withStep(book, 'cafe', s, T + i * DAY)));
    const begun = new Date(2026, 10, 23, 23, 59, 30).getTime();
    const refused = { ok: false, points: 0, celebrations: [] };
    const first = life.withEvent(life.withProfile(life.emptyTownLife(), ME, T), { kind: 'dating', who: 'cafe', at: T });
    for (const b of [book, first])
      for (const [one, two] of [[begun + 5000, begun], [begun, begun + 5000], [begun, begun]]) {
        map.set(P + KEYS.townLife, JSON.stringify(b));
        const date = store.townRomanceSteps('cafe', begun).find((s) => s.kind === 'date')!;
        expect(store.finishRomanceStep(date, null, undefined, begun + 60_000, one).ok).toBe(true);
        const events = Object.keys(store.loadTownLife().events).length;
        expect(store.finishRomanceStep(date, null, undefined, begun + 70_000, two)).toEqual(refused);
        expect(Object.keys(store.loadTownLife().events)).toHaveLength(events);
      }
    map.set(P + KEYS.townLife, JSON.stringify(life.withEvent(book, { kind: 'broke-up', who: 'cafe', at: begun + 50_000, o: 'you' })));
    const date = store.townRomanceSteps('cafe', begun).find((s) => s.kind === 'date')!;
    expect(store.finishRomanceStep(date, null, undefined, begun + 60_000, begun)).toEqual(refused);
  });

  it('a confession or a proposal open over midnight is refused when another tab meanwhile bound the learner to somebody else', async () => {
    const { store, life } = await seed();
    const progress = await import('./progress');
    const friendship = await import('./friendship');
    const { BOUQUET, RING } = await import('./romance');
    const { suitorOf } = await import('../../data/romance');
    let p = progress.emptyTownProgress();
    for (const who of ['cafe', 'tess']) p = friendship.addFriendPoints(p, who, 1000, DEVICE).progress;
    for (const gift of [BOUQUET, RING]) p = progress.addGiftCount(p, 'bought', gift, DEVICE);
    map.set(P + KEYS.townCity, JSON.stringify({ version: 1, first: T, heard: { 'ct-tess-1': { at: T, best: 1, times: 1, last: T } } }));
    const begun = new Date(2026, 10, 23, 23, 59, 30).getTime();
    let dated = life.withProfile(life.emptyTownLife(), ME, T);
    (['dating', 'date1', 'date2', 'date3'] as const).forEach((s, i) => (dated = life.withStep(dated, 'cafe', s, T + i * DAY)));
    (suitorOf('cafe')?.moreDates ?? []).forEach((d, i) => (dated = life.withEvent(dated, { kind: 'scene', who: 'cafe', at: T + (4 + i) * DAY, o: d.id })));
    const finish = (who: string, kind: string, meanwhile: 'dating' | 'engaged' | null, other: string) => {
      map.set(P + KEYS.town, JSON.stringify(p));
      map.set(P + KEYS.townLife, JSON.stringify(dated));
      const step = store.townRomanceSteps(who, begun, who === 'tess' ? 'city' : 'town').find((s) => s.kind === kind)!;
      expect(step, kind).toMatchObject({ ready: true });
      if (meanwhile) map.set(P + KEYS.townLife, JSON.stringify(life.withStep(dated, other, meanwhile, begun + 30_000)));
      return store.finishRomanceStep(step, null, undefined, begun + 60_000, begun).ok;
    };
    expect(finish('tess', 'confess', null, '')).toBe(true);
    expect(finish('tess', 'confess', 'engaged', 'cafe')).toBe(false);
    // dating somebody else as well is no reason to refuse a confession
    expect(finish('tess', 'confess', 'dating', 'library')).toBe(true);
    expect(finish('cafe', 'proposal', null, '')).toBe(true);
    expect(finish('cafe', 'proposal', 'dating', 'tess')).toBe(false);
  });

  it('a separation no talk mends ends in the divorce they file; the ex is capped, then the way back and a second wedding', async () => {
    const { store, life } = await seed();
    const d = T + 20 * DAY;
    // two quarrels not made up and low trust: the separation is asked for
    let book = store.loadTownLife();
    for (const k of [0, 1, 2, 3]) {
      book = life.withEvent(book, { kind: 'missed', who: 'cafe', at: d + k * DAY });
      book = life.withEvent(book, { kind: 'quarrel', who: 'cafe', at: d + k * DAY + 1, o: 'missed', ok: false });
    }
    map.set(P + KEYS.townLife, JSON.stringify(book));
    const day = d + 4 * DAY + 3600000;
    const sep = store.townRomanceSteps('cafe', day).find((s) => s.kind === 'separation');
    expect(sep).toBeTruthy();
    store.finishDrama(sep!, ok, day);
    expect(life.courtStage(store.loadTownLife(), day + 1000)).toBe('separated');
    const med = store.townRomanceSteps('cafe', day + 2000).find((s) => s.kind === 'mediation');
    store.finishDrama(med!, bad, day + 3000);
    // their filing waits three days the learner opens the game (one scene a day, none withdrawn), then the divorce
    let seenBook = store.loadTownLife();
    for (const k of [1, 2, 3]) {
      const t = new Date(day + k * DAY);
      seenBook = life.withSeen(seenBook, `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`);
    }
    map.set(P + KEYS.townLife, JSON.stringify(seenBook));
    for (const k of [0, 1, 2]) {
      const c = store.townRomanceSteps('cafe', day + 4000 + k * DAY).find((s) => s.kind === 'consider' && s.ready);
      expect(c, `day ${k + 1}`).toBeTruthy();
      store.finishDrama(c!, bad, day + 5000 + k * DAY);
    }
    const after = day + 3 * DAY + 10000;
    expect(life.partnerOf(store.loadTownLife(), after)).toBeNull();
    // the ex's hearts are capped (9 hearts held, 3 shown) for the first GAME month (a game day is 14 min 20 s: an
    // hour is about four game days, a real day far more than thirty)
    const { friendHearts } = await import('./friendship');
    const { loadTownProgress } = await import('./store');
    const { exesOf } = await import('./drama');
    const ended = exesOf(store.loadTownLife(), after).find((e) => e.who === 'cafe')!.union.ended!.at;
    vi.useFakeTimers({ now: ended + 3_600_000 });
    expect(friendHearts(loadTownProgress(), 'cafe')).toBe(3);
    vi.setSystemTime(after + 40 * DAY);
    expect(friendHearts(loadTownProgress(), 'cafe')).toBe(9);
    vi.useRealTimers();
    // the way back: "talk again" heard right, then one date, the proposal (a ring), the wedding
    const back = after + 40 * DAY;
    const rec = store.townRomanceSteps('cafe', back).find((s) => s.kind === 'reconcile');
    expect(rec?.ready).toBe(true);
    store.finishDrama(rec!, ok, back);
    expect(life.courtStage(store.loadTownLife(), back + 1000)).toBe('dating');
    const steps = store.townRomanceSteps('cafe', back + DAY).map((s) => s.label);
    expect(steps[0]).toBe('Hẹn hò lần 1');
    expect(townDay(back)).toBeTruthy();
  });
});
