// The town reads the book (./gossip.ts, docs/marriage-plan.md §5 M2): every line that speaks of a thing has that thing
// in the book, its speaker can know it, and an empty book changes nothing.
import { describe, expect, it } from 'vitest';
import { emptyTownLife, relationsOf, withEvent, withStep, type LifeEvent, type TownLife } from './life';
import { CAST_VOICES } from './voices';
import {
  benchStory,
  gossipId,
  GOSSIPERS,
  gossipPair,
  gossipScene,
  greetingSlot,
  hostLine,
  hostStory,
  knowsStory,
  lifeGreeting,
  lifeStories,
  moodOf,
  radioItem,
  radioStories,
  streetLifeLine,
  type LifeStory,
} from './gossip';
import { TOWN_EVENTS } from './world';
import { GOSSIP_SCENES, HOST_LINES, LIFE_GREETINGS, RADIO_LIFE, STREET_LIFE } from '../../data/gossip';

const DAY = 86400000;
const T0 = new Date(2026, 10, 1, 10).getTime();
const RESIDENTS = Object.keys(CAST_VOICES).filter((id) => id !== 'player');
const PARTNERS = ['cafe', 'friend', 'office', 'clinic', 'park', 'cinema', 'priya', 'tess', 'marcus'];
const OTHERS = ['square', 'shop', 'station', 'school', 'board', 'friend', 'clinic', 'jonah'];

/** A small random number generator (the same books every run). */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** A random book over about 80 days: courtships, weddings, presents, trips, separations, divorces, remarriages. */
function randomBook(seed: number): TownLife {
  const r = rng(seed);
  let life = emptyTownLife();
  let t = T0;
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
  const ev = (e: LifeEvent) => (life = withEvent(life, e));
  for (let n = 0; n < 14; n++) {
    t += Math.floor(r() * 5 * DAY) + 3600000;
    const cur = relationsOf(life, t).current;
    if (!cur) {
      const exes = relationsOf(life, t).unions.map((u) => u.who);
      const who = exes.length && r() < 0.4 ? pick(exes) : pick(PARTNERS);
      life = withStep(life, who, 'dating', t);
      continue;
    }
    const x = r();
    if (cur.stage === 'dating' || cur.stage === 'engaged') {
      if (x < 0.5) life = withStep(life, cur.who, 'married', t);
      else if (x < 0.7) ev({ kind: 'jealous', who: cur.who, at: t, other: pick(OTHERS.filter((o) => o !== cur.who)), o: r() < 0.5 ? 'gift' : 'outing' });
      else if (x < 0.85) ev({ kind: 'broke-up', who: cur.who, at: t, o: r() < 0.5 ? 'you' : 'them' });
    } else if (cur.stage === 'married') {
      if (x < 0.3) ev({ kind: 'jealous', who: cur.who, at: t, other: pick(OTHERS.filter((o) => o !== cur.who)), o: r() < 0.5 ? 'gift' : 'outing' });
      else if (x < 0.55) ev({ kind: 'separated', who: cur.who, at: t });
      else if (x < 0.7) ev({ kind: 'filed', who: cur.who, at: t, o: 'you' });
    } else if (cur.stage === 'separated') {
      if (x < 0.4) ev({ kind: 'mediation', who: cur.who, at: t, other: 'home', ok: r() < 0.5 });
      else if (x < 0.6 && cur.filed) ev({ kind: 'withdrawn', who: cur.who, at: t });
    }
  }
  return life;
}

/** The book has what a story says. */
function inBook(life: TownLife, s: LifeStory, now: number): boolean {
  const evs = Object.values(life.events);
  const has = (kind: LifeEvent['kind'], at = s.at, other?: string) => evs.some((e) => e.kind === kind && e.who === s.who && e.at === at && (other === undefined || e.other === other));
  switch (s.kind) {
    case 'together':
    case 'again':
      return has('dating');
    case 'wedding':
    case 'remarried':
      return has('married');
    case 'gift':
    case 'outing':
      return evs.some((e) => e.kind === 'jealous' && e.who === s.who && e.at === s.at && e.other === s.other && e.o === s.kind);
    case 'separated':
      return has('separated');
    case 'divorced': {
      const u = relationsOf(life, now).unions.find((x) => x.who === s.who && x.ended?.how === 'divorced' && x.ended.at === s.at);
      return !!u && evs.some((e) => e.who === s.who && (e.kind === 'filed' || e.kind === 'separated') && e.at <= s.at);
    }
    case 'two':
      // both courtships began in the book, the other one at the story's moment
      return evs.some((e) => e.kind === 'dating' && e.who === s.other && e.at === s.at) && evs.some((e) => e.kind === 'dating' && e.who === s.who && e.at <= s.at);
  }
}

const BOOKS = Array.from({ length: 160 }, (_, i) => randomBook(i + 1));
const moments = (seed: number) => {
  const r = rng(seed * 7 + 3);
  return Array.from({ length: 10 }, () => T0 + Math.floor(r() * 90 * DAY));
};

describe('an empty book', () => {
  it('changes nothing anywhere', () => {
    const life = emptyTownLife();
    for (const now of moments(1)) {
      expect(lifeStories(life, now)).toEqual([]);
      expect(benchStory(life, now, new Set())).toBeNull();
      expect(radioStories(life, now)).toEqual([]);
      for (const p of RESIDENTS) {
        expect(moodOf(p, life, now)).toBeNull();
        expect(streetLifeLine(p, life, now, STREET_LIFE)).toBeNull();
        expect(lifeGreeting(p, life, now, LIFE_GREETINGS)).toBeNull();
        expect(greetingSlot(p, life, now, false)).toBeNull();
      }
      for (const e of TOWN_EVENTS) {
        expect(hostStory(e.host, life, now)).toBeNull();
        expect(hostLine(e.host, life, now, HOST_LINES, 'male')).toBeNull();
      }
    }
  });
});

describe('random books', { timeout: 60_000 }, () => {
  it('every story is in the book, with a unique id that fits the daily set', () => {
    BOOKS.forEach((life, i) => {
      for (const now of moments(i)) {
        const stories = lifeStories(life, now);
        expect(new Set(stories.map((s) => s.id)).size).toBe(stories.length);
        for (const s of stories) {
          expect(s.at).toBeLessThanOrEqual(now);
          expect(inBook(life, s, now), `${i} ${s.id}`).toBe(true);
          expect(gossipId(s)).toMatch(/^[a-z][a-z0-9-]{0,39}$/);
        }
      }
    });
  });

  it('a bench talks only of a story in the book, by two people not in it who can know it', () => {
    let seen = 0;
    BOOKS.forEach((life, i) => {
      for (const now of moments(i)) {
        const s = benchStory(life, now, new Set());
        if (!s) continue;
        seen++;
        expect(lifeStories(life, now).map((x) => x.id)).toContain(s.id);
        const cur = relationsOf(life, now).current?.who ?? null;
        const pair = gossipPair(s, cur);
        expect(pair[0]).not.toBe(pair[1]);
        for (const p of pair) {
          expect(RESIDENTS).toContain(p);
          expect([s.who, s.other, cur]).not.toContain(p);
        }
        const scene = gossipScene(s, GOSSIP_SCENES, 'male');
        expect(scene?.id).toBe(gossipId(s));
        // (said by two neighbours nobody has met: a resident is never heard in a voice that is not theirs)
        for (const l of scene!.lines) expect(GOSSIPERS).toContain(l.who);
        for (const l of scene!.lines) expect(l.text + l.vi).not.toMatch(/[{}]/);
        // heard: not again
        expect(benchStory(life, now, new Set([gossipId(s)]))?.id).not.toBe(s.id);
      }
    });
    expect(seen).toBeGreaterThan(50);
  });

  it('a mood, a greeting, a host line: always a story in the book the speaker knows', () => {
    let moods = 0;
    let greets = 0;
    let hosts = 0;
    BOOKS.forEach((life, i) => {
      for (const now of moments(i)) {
        const ids = new Set(lifeStories(life, now).map((s) => s.id));
        const cur = relationsOf(life, now).current?.who ?? null;
        for (const p of RESIDENTS) {
          const m = moodOf(p, life, now);
          if (m) {
            moods++;
            expect(ids.has(m.story.id)).toBe(true);
            expect(knowsStory(p, m.story, now, new Set(), cur)).toBe(true);
            expect([m.story.who, m.story.other, cur]).not.toContain(p);
            expect(streetLifeLine(p, life, now, STREET_LIFE)).not.toMatch(/[{}]/);
          } else expect(streetLifeLine(p, life, now, STREET_LIFE)).toBeNull();
          const g = lifeGreeting(p, life, now, LIFE_GREETINGS);
          if (g) {
            greets++;
            expect(p).not.toBe(cur);
            const stories = lifeStories(life, now);
            if (g.slot === 'glad') expect(stories.some((s) => (s.kind === 'wedding' || s.kind === 'remarried') && s.who !== p && now - s.at < 7 * DAY && now < s.until)).toBe(true);
            else expect(stories.some((s) => (s.kind === 'separated' || s.kind === 'divorced') && s.who !== p && now < s.until && knowsStory(p, s, now, new Set(), cur))).toBe(true);
          }
        }
        for (const e of TOWN_EVENTS) {
          const s = hostStory(e.host, life, now);
          if (!s) {
            expect(hostLine(e.host, life, now, HOST_LINES, 'female')).toBeNull();
            continue;
          }
          hosts++;
          expect(ids.has(s.id)).toBe(true);
          expect(knowsStory(e.host, s, now, new Set(), cur)).toBe(true);
          expect(s.who).not.toBe(e.host);
          expect(hostLine(e.host, life, now, HOST_LINES, 'female')?.text).not.toMatch(/[{}]/);
        }
      }
    });
    expect(moods).toBeGreaterThan(20);
    expect(greets).toBeGreaterThan(20);
    expect(hosts).toBeGreaterThan(20);
  }, 30_000);

  it('Bay FM reads only public stories touching Westbay, never jealousy or a separation', () => {
    BOOKS.forEach((life, i) => {
      for (const now of moments(i)) {
        for (const s of radioStories(life, now)) {
          expect(['wedding', 'remarried', 'divorced']).toContain(s.kind);
          expect(['priya', 'tess', 'marcus', 'board']).toContain(s.who);
          const item = radioItem(s, RADIO_LIFE, 'male');
          expect(item?.id).toBe(`life-${s.id}`);
          for (const l of item!.lines) expect(l.text + l.vi).not.toMatch(/[{}]/);
        }
      }
    });
  });
});

describe('who knows', () => {
  it('a new couple: the two at once, a friend only after a day or once the bench talk was overheard', () => {
    const life = withStep(emptyTownLife(), 'cafe', 'dating', T0);
    const [s] = lifeStories(life, T0 + 3600000);
    expect(s.kind).toBe('together');
    expect(knowsStory('cafe', s, T0)).toBe(true);
    const pair = gossipPair(s, 'cafe');
    const outsider = RESIDENTS.find((p) => p !== 'cafe' && !pair.includes(p))!;
    expect(knowsStory(pair[0], s, T0 + 3600000)).toBe(false);
    expect(knowsStory(pair[0], s, T0 + 3600000, new Set([gossipId(s)]), 'cafe')).toBe(true);
    expect(knowsStory(outsider, s, T0 + DAY)).toBe(true);
    // Emma's friends (Mia, Leo: data/townFriends.ts) are the ones who talk first
    expect(pair.every((p) => ['friend', 'square'].includes(p))).toBe(true);
  });

  it('a wedding: the whole town at once; glad greetings for a week, then nothing', () => {
    let life = withStep(emptyTownLife(), 'cafe', 'dating', T0);
    life = withStep(life, 'cafe', 'married', T0 + 5 * DAY);
    expect(greetingSlot('board', life, T0 + 5 * DAY + 60000, false)).toBe('glad');
    expect(greetingSlot('cafe', life, T0 + 6 * DAY, false)).toBeNull();
    expect(greetingSlot('board', life, T0 + 13 * DAY, false)).toBeNull();
    expect(moodOf('friend', life, T0 + 6 * DAY)?.mood).toBe('glad');
    expect(moodOf('office', life, T0 + 6 * DAY)).toBeNull(); // not Emma's friend
  });

  it('a divorce: a friend of the ex leans to the ex for 14 days, family for 30', () => {
    let life = withStep(emptyTownLife(), 'square', 'dating', T0);
    life = withStep(life, 'square', 'married', T0 + DAY);
    life = withEvent(life, { kind: 'filed', who: 'square', at: T0 + 10 * DAY, o: 'you' });
    const end = T0 + 13 * DAY;
    expect(relationsOf(life, end + 1).unions[0].ended?.how).toBe('divorced');
    expect(moodOf('cafe', life, end + DAY)?.mood).toBe('sided');
    expect(moodOf('cafe', life, end + 15 * DAY)).toBeNull();
    expect(moodOf('nora', life, end + 20 * DAY)?.mood).toBe('sided');
    expect(moodOf('nora', life, end + 31 * DAY)).toBeNull();
    expect(greetingSlot('cafe', life, end + DAY, true)).toBe('after');
    expect(greetingSlot('office', life, end + DAY, true)).toBeNull(); // Sarah is not Leo's friend
    expect(greetingSlot('office', life, end + DAY, false)).toBe('after'); // a neutral line
  });

  it('seeing two people at once: a story about the first, {other} the second, gone when one of them ends', () => {
    let life = withStep(emptyTownLife(), 'cafe', 'dating', T0);
    life = withStep(life, 'office', 'dating', T0 + 2 * DAY);
    const two = lifeStories(life, T0 + 3 * DAY).filter((s) => s.kind === 'two');
    expect(two).toEqual([expect.objectContaining({ who: 'cafe', other: 'office', at: T0 + 2 * DAY, until: Infinity, role: 'partner' })]);
    // the bench tells it once the newer courtship's own news has been overheard (the two happened at the same moment)
    const together = lifeStories(life, T0 + 3 * DAY).find((s) => s.kind === 'together' && s.who === 'office')!;
    expect(benchStory(life, T0 + 3 * DAY, new Set([gossipId(together)]))?.kind).toBe('two');
    life = withEvent(life, { kind: 'broke-up', who: 'office', at: T0 + 5 * DAY, o: 'you' });
    expect(lifeStories(life, T0 + 6 * DAY).find((s) => s.kind === 'two')?.until).toBe(T0 + 5 * DAY);
  });
});
