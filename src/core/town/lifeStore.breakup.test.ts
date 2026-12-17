// The break-up scene through the store, as the love panel plays it (docs/town.md "Chia tay"): the break-up is written once,
// when the scene ends, with the reason, the bond and how the learner left; nothing before (leaving or reloading midway
// changes nothing); dating several at once; engaged and Westbay partners keep the plain question. Fake localStorage.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';

const P = STORAGE_PREFIX;
const DEVICE = 'd-test0001';
const DAY = 86400000;
const T = new Date(2026, 11, 1, 9).getTime();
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
  const branch = await import('./romanceBranch');
  const breakup = await import('./breakup');
  const drama = await import('./drama');
  return { life, store, branch, breakup, drama };
}

/** Dating `who` since T (each with its own dating step), the book written as the game would. */
async function seed(who: string[], stages: Record<string, readonly string[]> = {}) {
  const m = await fresh();
  let life = m.life.withProfile(m.life.emptyTownLife(), ME, T);
  who.forEach((w, i) => {
    for (const [j, s] of ['dating', ...(stages[w] ?? [])].entries()) life = m.life.withStep(life, w, s as 'dating', T + i * 1000 + j * DAY);
  });
  map.set(P + KEYS.townLife, JSON.stringify(life));
  return m;
}

/** The picks a player would make: `why` then `leave` (what StoryChat hands back as SceneDone.picks). */
const picks = (who: string, why: string, leave: string) => [
  { key: `${who}-breakup`, id: `bu-${who}-${why}`, points: 0 },
  { key: `${who}-breakup:leave`, id: `bu-${who}-${why}-${leave}`, points: 0 },
];

describe('the break-up through the store', () => {
  it('Emma: the step carries the scene; played to its end it is written once, with the reason, the bond and how the learner left', async () => {
    const { store, life: L } = await seed(['cafe']);
    const now = T + 2 * DAY;
    const step = store.townRomanceSteps('cafe', now).find((s) => s.kind === 'break-up')!;
    expect(step.scene?.id).toBe('cafe-breakup');
    // the scene is staged at her own place
    expect(step.spot).toEqual({ kind: 'place', id: 'cafe' });
    const r = store.finishBreakUp(step, picks('cafe', 'c', 'quiet'), now);
    expect(r.ok).toBe(true);
    expect(r.points).toBe(0);
    const book = store.loadTownLife();
    const e = Object.values(book.events).filter((x) => x.kind === 'broke-up');
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ who: 'cafe', at: now, o: 'you', why: 'c', bond: 'high', leave: 'quiet' });
    expect(L.relationsOf(book, now + 1000).active).toHaveLength(0);
    // no friendship points, no review note, no choice recorded (the route's bond is not touched)
    expect(Object.keys(book.choices)).toHaveLength(0);
    // …and the second time is refused: it applies exactly once (another tab, a double click)
    expect(store.finishBreakUp(step, picks('cafe', 'a', 'kind'), now + 5000).ok).toBe(false);
    expect(Object.values(store.loadTownLife().events).filter((x) => x.kind === 'broke-up')).toHaveLength(1);
  });

  it('leaving midway or reloading writes nothing: half a scene is not a break-up', async () => {
    const { store, life: L } = await seed(['cafe']);
    const now = T + 2 * DAY;
    const step = store.townRomanceSteps('cafe', now).find((s) => s.kind === 'break-up')!;
    const before = map.get(P + KEYS.townLife);
    // only the reason picked, then the page is closed: nothing was handed to the store at all; and if it were, it is refused
    expect(store.finishBreakUp(step, picks('cafe', 'a', 'kind').slice(0, 1), now).ok).toBe(false);
    expect(store.finishBreakUp(step, [], now).ok).toBe(false);
    // "someone else" with "stay friends" is not a scene that exists
    expect(store.finishBreakUp(step, picks('cafe', 'c', 'friends'), now).ok).toBe(false);
    expect(map.get(P + KEYS.townLife)).toBe(before);
    // after a reload the learner is still with her and the step is still there
    const again = await fresh();
    expect(again.life.relationsOf(again.store.loadTownLife(), now).active.map((u) => u.who)).toEqual(['cafe']);
    expect(again.store.townRomanceSteps('cafe', now).some((s) => s.kind === 'break-up' && s.ready)).toBe(true);
    expect(L).toBeDefined();
  });

  it('the bond is the route\'s: low when the learner picked the cold answers, and the scene is played with it', async () => {
    const { store, life: L, branch } = await seed(['cafe']);
    const { suitorOf } = await import('../../data/romance');
    const { suitorScenes } = await import('./romanceTypes');
    // the worst answer at every branch point of Emma's route
    let book = store.loadTownLife();
    for (const s of suitorScenes(suitorOf('cafe')!)) {
      for (const { key, choice } of branch.allChoices(s)) {
        const worst = [...choice.options].sort((a, b) => a.points - b.points)[0];
        book = L.withChoice(book, key, worst.id, T + 1000).life;
      }
    }
    map.set(P + KEYS.townLife, JSON.stringify(book));
    const now = T + 2 * DAY;
    const step = store.townRomanceSteps('cafe', now).find((s) => s.kind === 'break-up')!;
    expect(step.memory?.flags.has(branch.BOND_LOW_FLAG)).toBe(true);
    expect(store.finishBreakUp(step, picks('cafe', 'b', 'friends'), now).ok).toBe(true);
    expect(Object.values(store.loadTownLife().events).find((x) => x.kind === 'broke-up')).toMatchObject({ why: 'b', bond: 'low', leave: 'friends' });
  });

  it('dating several at once: breaking up with one leaves the others, and no week to wait while there is still somebody', async () => {
    const { store, life: L, drama } = await seed(['cafe', 'friend']);
    const now = T + 2 * DAY;
    const mia = store.townRomanceSteps('friend', now).find((s) => s.kind === 'break-up')!;
    expect(mia.scene?.id).toBe('friend-breakup');
    expect(store.finishBreakUp(store.townRomanceSteps('cafe', now).find((s) => s.kind === 'break-up')!, picks('cafe', 'a', 'kind'), now).ok).toBe(true);
    const book = store.loadTownLife();
    expect(L.relationsOf(book, now + 1000).active.map((u) => u.who)).toEqual(['friend']);
    // Mia still has her own scene, and breaking up with her is its own break-up
    const step = store.townRomanceSteps('friend', now + 2000).find((s) => s.kind === 'break-up')!;
    expect(step.scene?.id).toBe('friend-breakup');
    expect(store.finishBreakUp(step, picks('friend', 'c', 'kind'), now + 3000).ok).toBe(true);
    const events = Object.values(store.loadTownLife().events).filter((x) => x.kind === 'broke-up');
    expect(events.map((x) => `${x.who}:${x.why}`).sort()).toEqual(['cafe:a', 'friend:c']);
    // single again: the week before anybody new counts from the last one
    expect(drama.courtAgainAt(store.loadTownLife(), now + 4000)).toBe(now + 3000 + 7 * DAY);
  });

  it('an engaged partner keeps the plain question (no scene), a Westbay partner too; both break up as they did', async () => {
    const eng = await seed(['cafe'], { cafe: ['date1', 'date2', 'date3', 'engaged'] });
    const now = T + 10 * DAY;
    const step = eng.store.townRomanceSteps('cafe', now).find((s) => s.kind === 'break-up')!;
    expect(step.scene).toBeNull();
    expect(eng.store.finishBreakUp(step, picks('cafe', 'a', 'kind'), now).ok).toBe(false);
    expect(eng.store.finishDrama(step, { ok: true, hits: [], notes: {} }, now).ok).toBe(true);
    const e = Object.values(eng.store.loadTownLife().events).find((x) => x.kind === 'broke-up')!;
    expect(e.why).toBeUndefined();
    // Westbay: no pack
    const { breakupSceneOf } = await import('./breakup');
    expect(breakupSceneOf('hana')).toBeNull();
    expect(breakupSceneOf('cafe')).not.toBeNull();
  });

  it('while the week lasts the ex and the town say their lines; after it, nothing', async () => {
    const { store, breakup } = await seed(['cafe']);
    const now = T + 2 * DAY;
    store.finishBreakUp(store.townRomanceSteps('cafe', now).find((s) => s.kind === 'break-up')!, picks('cafe', 'c', 'kind'), now);
    const { breakupGreetingNow } = await import('./gossipStore');
    const g = breakupGreetingNow('cafe', () => 0, now + DAY);
    expect(g?.text).toBe('What can I get you?');
    expect(breakupGreetingNow('home', () => 0, now + DAY)?.text).toBe('Did you hear? He left Emma for someone else.');
    expect(breakupGreetingNow('cafe', () => 0, now + 8 * DAY)).toBeNull();
    expect(breakup.BREAKUP_WAIT_DAYS).toBe(7);
  });
});
