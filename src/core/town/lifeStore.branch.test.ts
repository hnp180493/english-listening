// A branching date through the store (docs/romance-branching.md): every pick kept under its branch point's key and paid
// once, the crisis's two cold choices with a low bond ending it (a break-up by her), a "not yet" that keeps the ring.
// Fake localStorage and Date; each run imports fresh modules.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';
import type { TownLife } from './life';

const P = STORAGE_PREFIX;
const DEVICE = 'd-test0001';
const DAY = 86400000;
const T = new Date(2026, 11, 1, 9).getTime();
const ME = { gender: 'male' as const, name: 'An', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };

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
  vi.useFakeTimers({ now: T, toFake: ['Date'] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** Zoe dated up to date 8 (dates 4–7 heard), each earlier choice the worst one: the route's bond is low. */
async function coldRoute(): Promise<number> {
  const store = await import('./lifeStore');
  const { withChoice, withEvent, withStep } = await import('./life');
  const { saveJSON } = await import('../storage');
  const { SUITOR: ZOE } = await import('../../data/romance/cinema');
  store.saveProfile(ME, T);
  let life: TownLife = withStep(store.loadTownLife(), 'cinema', 'dating', T);
  const worst = (options: readonly { id: string; points: number }[]) => [...options].sort((a, b) => a.points - b.points)[0].id;
  if (ZOE.confess.choice) life = withChoice(life, ZOE.confess.id, worst(ZOE.confess.choice.options), T).life;
  let at = T;
  ZOE.dates.forEach((d, i) => {
    at += DAY;
    life = withStep(life, 'cinema', (['date1', 'date2', 'date3'] as const)[i], at);
    if (d.choice) life = withChoice(life, d.id, worst(d.choice.options), at).life;
  });
  for (const d of ZOE.moreDates!.slice(0, 4)) {
    at += DAY;
    life = withEvent(life, { kind: 'scene', who: 'cinema', at, o: d.id });
    if (d.choice) life = withChoice(life, d.id, worst(d.choice.options), at).life;
  }
  saveJSON(KEYS.townLife, life);
  // the cinema stands (a date there waits for it), with xu earned for it
  const town = await import('./store');
  const progress = await import('./progress');
  town.commitTown(progress.addEarned(town.loadTownProgress(), DEVICE, 200), T);
  expect(town.buyTownItem('cinema').ok).toBe(true);
  return at + DAY;
}

describe('a branching date through the store', () => {
  it('the crisis: agreeing, then walking out, with a low bond: she ends it, no date points', async () => {
    vi.resetModules();
    const now = await coldRoute();
    vi.setSystemTime(now);
    const store = await import('./lifeStore');
    const { relationsOf } = await import('./life');
    const { BOND_LOW_FLAG } = await import('./romanceBranch');
    const step = store.townRomanceSteps('cinema', now).find((s) => s.kind === 'date')!;
    expect(step).toMatchObject({ ready: true, heard: 'cinema-date-8' });
    expect(step.memory?.flags.has(BOND_LOW_FLAG)).toBe(true);
    const picks = [
      { key: 'cinema-date-8', id: 'cinema-date-8-d', points: -5 },
      { key: 'cinema-date-8:again', id: 'cinema-date-8-c2', points: -10, ends: 'part' as const },
    ];
    const r = store.finishRomanceStep(step, picks, undefined, now);
    expect(r).toMatchObject({ ok: true, parted: true });
    const life = store.loadTownLife();
    expect(life.choices['cinema-date-8']?.o).toBe('cinema-date-8-d');
    expect(life.choices['cinema-date-8:again']?.o).toBe('cinema-date-8-c2');
    const rel = relationsOf(life, now + 10);
    expect(rel.active).toEqual([]);
    expect(rel.unions[0].ended).toMatchObject({ how: 'broke-up', by: 'them' });
    // a week, then "Nói chuyện lại" (the way back that was already there)
    expect(store.townRomanceSteps('cinema', now + 8 * DAY)[0]).toMatchObject({ kind: 'reconcile' });
  });

  it('every pick of a scene kept once: the second play pays nothing', async () => {
    vi.resetModules();
    const now = await coldRoute();
    vi.setSystemTime(now);
    const store = await import('./lifeStore');
    const step = store.townRomanceSteps('cinema', now).find((s) => s.kind === 'date')!;
    const picks = [
      { key: 'cinema-date-8', id: 'cinema-date-8-d', points: -5 },
      { key: 'cinema-date-8:again', id: 'cinema-date-8-c1', points: 12 },
    ];
    const r = store.finishRomanceStep(step, picks, undefined, now);
    expect(r.ok).toBe(true);
    expect(r.parted).toBeUndefined();
    expect(store.loadTownLife().choices['cinema-date-8:again']?.o).toBe('cinema-date-8-c1');
    expect(store.townRomanceSteps('cinema', now).find((s) => s.kind === 'date')?.ready).toBe(false);
  });

  it('a date that went badly: its flag, its scene kept with ok false, her mood; the make-up date the next day ends it', async () => {
    vi.resetModules();
    const store = await import('./lifeStore');
    const { withStep } = await import('./life');
    const { saveJSON } = await import('../storage');
    const { moodNow } = await import('./moodStore');
    const { badDateFlag } = await import('./romanceTypes');
    const { suitorOf } = await import('../../data/romance');
    const mia = suitorOf('friend') as { moreDates?: unknown };
    const before = suitorOf('friend')!.moreDates!;
    const flag = badDateFlag('friend', 4);
    const option = (id: string, sets?: string[]) => ({ id, en: 'Okay.', vi: 'Ừ.', points: sets ? -10 : 20, reply: [], ...(sets ? { sets, rejoin: 'end' } : {}) });
    const four = { id: 'friend-date-4', title: 't', scene: 's', lines: [{ who: 'them', en: 'Hi.', vi: 'Chào.' }], choice: { after: 0, q: 'q', options: [option('friend-date-4-t1'), option('friend-date-4-t2', [flag])] } };
    const fourB = { id: 'friend-date-4b', title: 't', scene: 's', lines: [{ who: 'them', en: 'Hi.', vi: 'Chào.' }], if: flag };
    mia.moreDates = [four, fourB, ...before.filter((d) => !d.id.startsWith('friend-date-4'))];
    try {
      const play = (pick: string | null, now: number) => {
        vi.setSystemTime(now);
        const step = store.townRomanceSteps('friend', now).find((s) => s.kind === 'date')!;
        return { heard: step.heard, r: store.finishRomanceStep(step, pick ? [{ key: step.heard!, id: pick, points: -10 }] : null, undefined, now) };
      };
      const start = () => {
        store.saveProfile(ME, T);
        let life = withStep(store.loadTownLife(), 'friend', 'dating', T);
        (['date1', 'date2', 'date3'] as const).forEach((d, i) => (life = withStep(life, 'friend', d, T + (i + 1) * DAY)));
        saveJSON(KEYS.townLife, life);
      };
      const kept = () => Object.values(store.loadTownLife().events).find((e) => e.o === 'friend-date-4');
      start();
      const at = T + 4 * DAY;
      const good = play('friend-date-4-t1', at);
      expect(good).toMatchObject({ heard: 'friend-date-4', r: { ok: true } });
      expect(good.r.bad).toBeUndefined();
      expect(kept()?.ok).toBeUndefined();
      expect(moodNow('friend', at + 1).why).toBe('date');

      saveJSON(KEYS.townLife, { ...store.loadTownLife(), events: {}, choices: {} });
      start();
      expect(play('friend-date-4-t2', at)).toMatchObject({ heard: 'friend-date-4', r: { ok: true, bad: true } });
      expect(kept()?.ok).toBe(false);
      expect(moodNow('friend', at + 1)).toMatchObject({ why: 'bad-date', strength: 2, decline: 'cold' });
      expect(moodNow('friend', at + DAY)).toMatchObject({ why: 'bad-date', strength: 1, decline: null });
      expect(play(null, at + DAY)).toMatchObject({ heard: 'friend-date-4b', r: { ok: true } });
      expect(moodNow('friend', at + DAY + 1).why).toBe('date');
    } finally {
      mia.moreDates = before;
    }
  });

  it('a "not yet" at the proposal gives the ring back and records no engagement', async () => {
    vi.resetModules();
    let now = await coldRoute();
    const store = await import('./lifeStore');
    const town = await import('./store');
    const friendship = await import('./friendship');
    const progress = await import('./progress');
    const { withEvent } = await import('./life');
    const { saveJSON } = await import('../storage');
    const { SUITOR: ZOE } = await import('../../data/romance/cinema');
    // the rest of the longer courtship heard
    let life = store.loadTownLife();
    for (const d of ZOE.moreDates!.slice(4)) {
      life = withEvent(life, { kind: 'scene', who: 'cinema', at: now, o: d.id });
      now += DAY;
    }
    saveJSON(KEYS.townLife, life);
    vi.setSystemTime(now);
    let p = town.loadTownProgress();
    p = friendship.addFriendPoints(p, 'cinema', 2000, DEVICE, now).progress;
    p = progress.addEarned(p, DEVICE, 400);
    town.commitTown(p, now);
    expect(town.buyTownGift('ring', now).ok).toBe(true);
    const step = store.townRomanceSteps('cinema', now).find((s) => s.kind === 'proposal')!;
    expect(step).toMatchObject({ ready: true, heard: 'cinema-proposal-later' });
    expect(step.records).toBeUndefined();
    expect(store.finishRomanceStep(step, null, undefined, now).ok).toBe(true);
    expect(friendship.giftInHand(town.loadTownProgress(), 'ring')).toBe(1);
    expect(store.loadTownLife().court.cinema?.engaged).toBeUndefined();
    // the next day: the first make-up date
    expect(store.townRomanceSteps('cinema', now + DAY)[0]).toMatchObject({ kind: 'date', heard: 'cinema-mend-1', ready: true });
  });
});
