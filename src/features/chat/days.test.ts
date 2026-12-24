// The day of the people of Nhắn tin and what they think of each other (docs/chat.md §21; owner 2026-12-24: "càng giống đời thật càng tốt"):
// everybody has people, the day is the same for whoever asks, both sides of a thing agree, and nothing is told that the learner has not reached.
import { describe, expect, it } from 'vitest';
import { dailyLines, dailyOf, happeningsOn, peopleOf, ROUND, weekdayOfIndex } from '../../core/chat/daily';
import type { Feeling } from '../../core/chat/moodPrompt';
import { chatSystem, type ChatContext } from '../../core/chat/prompt';
import { contextWithMemory, talkOf } from '../../core/chat/send';
import { cityPerson } from '../../core/town/cityPeople';
import { weekdayOf } from '../../core/town/drama';
import { emptyTownLife } from '../../core/town/life';
import { emptyTownProgress } from '../../core/town/progress';
import { indexLabel, storyDay, storyIndex } from '../../core/town/storyClock';
import { townPlace } from '../../data/town';
import { CANON_TIES } from '../../data/townFriends';
import { BONDS } from './bonds';
import { buildChatContext, chatName, dailyNow, namedIn } from './context';
import { HAPPENINGS, OWN } from './days';
import { PERSONAS } from './personas';
import { STYLES } from './styles';

const people = Object.keys(STYLES);
const NOW = new Date(2026, 11, 24, 10).getTime();
const DAY = 86_400_000;
const day0 = storyIndex(NOW);
const data = { bonds: BONDS, own: OWN, happenings: HAPPENINGS };
/** A learner who knows everybody and has reached everything / nothing. */
const all = { name: chatName, known: () => true, open: () => true };
const stranger = { name: chatName, known: (t: string, p: readonly string[]) => !p.length && !namedIn(t).length, open: () => false };
const exists = (id: string) => !!townPlace(id) || !!cityPerson(id);
const everyone = [...new Set([...people, ...BONDS.flatMap((b) => b.between)])];
/** All of Westbay met, nothing else of its story reached. */
const metAll = Object.fromEntries(everyone.map((id) => [`ct-${id}-1`, 1]));
const progress = { ...emptyTownProgress(), friends: {} };
const factsOf = (d: ReturnType<typeof dailyNow>) => JSON.stringify(d);

describe('who they are to each other', () => {
  it('everybody has three to five people, all of whom exist, each with an opinion of their own', () => {
    for (const who of people) {
      const mine = BONDS.filter((b) => b.between.includes(who));
      expect(mine.length, who).toBeGreaterThanOrEqual(3);
      expect(mine.length, who).toBeLessThanOrEqual(5);
    }
    for (const b of BONDS) {
      expect(b.between.every(exists), b.between.join('-')).toBe(true);
      // both sides of one bond are told, whenever both can be written to or talked with
      expect(Object.keys(b.sees).sort(), b.between.join('-')).toEqual(b.between.filter((id) => people.includes(id)).sort());
    }
    const views = BONDS.flatMap((b) => Object.values(b.sees));
    expect(new Set(views).size).toBe(views.length);
    expect(new Set(BONDS.map((b) => [...b.between].sort().join('-'))).size).toBe(BONDS.length);
  });

  it('the fact names both, and is one and the same for the two', () => {
    for (const b of BONDS) {
      expect(namedIn(b.fact).sort(), b.fact).toEqual([...b.between].sort());
      const [x, y] = b.between.map((who) => dailyOf(who, day0, data, all)?.bonds.find((o) => o.name === chatName(b.between.find((id) => id !== who)!))?.text);
      if (x && y) expect([x.startsWith(b.fact), y.startsWith(b.fact)]).toEqual([true, true]);
    }
  });

  it('Zoe and Max are left to the story, and so are the secrets', () => {
    expect(BONDS.some((b) => b.between.includes('cinema') && b.between.includes('phone'))).toBe(false);
    expect(HAPPENINGS.some((h) => h.with.cinema && h.with.phone)).toBe(false);
    expect(CANON_TIES.some((t) => t.kind === 'ex')).toBe(true);
    const words = JSON.stringify([BONDS, HAPPENINGS, OWN]);
    // Kim's patient, Pete's scarf, the letters in the shoebox, Ben's love, Bo's singing, Daniel's booth, Jonah's song, Tess's savings, Hal at sea
    for (const secret of [/heart trouble|pills|patient's secret/i, /blue scarf/i, /shoebox/i, /in love/i, /never (?:once )?sung/i, /booth three/i, /unfinished song/i, /saving up|hot chocolate from/i, /seasick/i, /resign/i, /novel he|his novel/i, /never (?:once )?(?:seen|taken)/i]) expect(words).not.toMatch(secret);
  });
});

describe('a day', () => {
  it('everybody has at least seven own lines with nothing to reach, none twice, none naming anybody', () => {
    expect(Object.keys(OWN).sort()).toEqual([...people].sort());
    for (const who of people) {
      expect(OWN[who].filter((x) => typeof x === 'string').length, who).toBeGreaterThanOrEqual(7);
      for (const x of OWN[who]) expect(namedIn(typeof x === 'string' ? x : x.text), JSON.stringify(x)).toEqual([]);
    }
    const texts = Object.values(OWN).flat().map((x) => (typeof x === 'string' ? x : x.text));
    expect(new Set(texts).size).toBe(texts.length);
  });

  it('the same day is the same day, another is another, and no week repeats', () => {
    for (const who of people) {
      for (const rules of [all, stranger]) {
        expect(dailyOf(who, day0, data, rules)).toEqual(dailyOf(who, day0, data, rules));
        const week = Array.from({ length: 7 }, (_, k) => dailyOf(who, day0 + k, data, rules)!);
        const told = week.flatMap((d) => d.today);
        expect(new Set(told).size, who).toBe(told.length);
        week.slice(1).forEach((d, k) => expect(d.yesterday).toEqual(week[k].today));
        for (const d of week) expect(d.today.length).toBeLessThanOrEqual(2);
      }
    }
  });

  it('follows the story calendar: its weekday, and nothing of the machine', () => {
    for (let k = 0; k < 14; k++) expect(weekdayOfIndex(day0 + k)).toBe(weekdayOf(indexLabel(day0 + k)));
    expect(storyDay(NOW)).toBe(indexLabel(day0));
    const heard = metAll;
    expect(dailyNow('hal', progress, emptyTownLife(), NOW, heard)).toEqual(dailyNow('hal', progress, emptyTownLife(), NOW + 60_000, heard));
    expect(factsOf(dailyNow('hal', progress, emptyTownLife(), NOW, heard))).not.toBe(factsOf(dailyNow('hal', progress, emptyTownLife(), NOW + DAY, heard)));
  });
});

describe('what happens to several people', () => {
  it('names only the ones it happened to, all of them, and ids are unique', () => {
    expect(new Set(HAPPENINGS.map((h) => h.id)).size).toBe(HAPPENINGS.length);
    for (const h of HAPPENINGS) {
      expect(peopleOf(h).every((p) => people.includes(p)), h.id).toBe(true);
      const named = namedIn(`${h.what} ${Object.values(h.with).join(' ')}`);
      expect(named.filter((n) => !h.with[n]), h.id).toEqual([]);
      if (peopleOf(h).length > 1) expect(peopleOf(h).filter((p) => !namedIn(h.what).includes(p)), h.id).toEqual([]);
    }
  });

  it('is told by everybody in it on the same day, with the same facts, and nobody is in two at once', () => {
    for (let k = 0; k < 400; k++) {
      const on = happeningsOn(HAPPENINGS, day0 + k);
      const who = on.flatMap(peopleOf);
      expect(new Set(who).size, `day ${k}: ${on.map((h) => h.id).join()}`).toBe(who.length);
      for (const h of on) for (const p of peopleOf(h)) expect(dailyOf(p, day0 + k, data, all)!.today[0], h.id).toBe(`${h.what} ${h.with[p]}`);
    }
  });

  it('each of them comes round, and everybody is in one within any two weeks', () => {
    const seen = new Set<string>();
    for (let k = 0; k < 7 * ROUND * 6; k++) for (const h of happeningsOn(HAPPENINGS, day0 + k)) seen.add(h.id);
    expect(HAPPENINGS.map((h) => h.id).filter((id) => !seen.has(id))).toEqual([]);
    for (const who of people) {
      for (let s = 0; s < 60; s += 7) expect(Array.from({ length: 14 }, (_, k) => happeningsOn(HAPPENINGS, day0 + s + k)).flat().some((h) => h.with[who]), who).toBe(true);
    }
  });

  it('weekly ones keep to their weekday, seasonal ones to their months', () => {
    for (let k = 0; k < 400; k++) {
      const label = indexLabel(day0 + k);
      for (const h of happeningsOn(HAPPENINGS, day0 + k)) {
        if (h.weekday !== undefined) expect(weekdayOf(label)).toBe(h.weekday);
        if (h.months) expect(h.months).toContain(Number(label.slice(5, 7)));
      }
    }
  });
});

describe('only what the learner has reached', () => {
  it('nobody the learner has not met is named, by anybody, on any day', () => {
    for (const who of people) {
      for (let k = 0; k < 14; k++) {
        const d = dailyNow(who, progress, emptyTownLife(), NOW + k * DAY, {})!;
        expect(namedIn(JSON.stringify([d.today, d.yesterday, d.bonds])).filter((n) => n !== who), who).toEqual([]);
        expect(d.today.length, who).toBeGreaterThan(0);
      }
    }
  });

  it('once two of Westbay are met they talk of each other, and of nobody else', () => {
    const heard = { 'ct-gianna-1': 1, 'ct-amira-1': 1 };
    expect(dailyNow('gianna', progress, emptyTownLife(), NOW, heard)!.bonds.map((b) => b.name)).toEqual(['Amira']);
    expect(dailyNow('amira', progress, emptyTownLife(), NOW, heard)!.bonds.map((b) => b.name)).toEqual(['Gianna']);
  });

  it('what waits for a scene waits for it', () => {
    expect(factsOf(dailyNow('bo', progress, emptyTownLife(), NOW, metAll))).not.toMatch(/Jonah/);
    expect(factsOf(dailyNow('bo', progress, emptyTownLife(), NOW, { ...metAll, 'ct-bo-2': 1 }))).toMatch(/Jonah/);
    const gated = [...BONDS, ...HAPPENINGS, ...Object.values(OWN).flat().filter((x) => typeof x !== 'string')];
    for (const g of gated) for (const id of [g.from, 'until' in g ? g.until : undefined]) if (id) expect(id, JSON.stringify(g)).toMatch(/^(?:c[tvs]-[a-z]+|[a-z]+(?:-date)?)-\d+$/);
  });

  it('Lily: her brief as it was, and her work, her dog and her flowers only once they are known', () => {
    expect(PERSONAS.park.persona).toContain('a young woman who often sits on the park bench');
    const d = Array.from({ length: 30 }, (_, k) => factsOf(dailyNow('park', progress, emptyTownLife(), NOW + k * DAY, metAll))).join();
    expect(d).not.toMatch(/Pip|sunflower|Loom|Vivian/);
  });
});

describe('the prompt', () => {
  const full = (who: string, over: Partial<ChatContext> = {}): ChatContext => ({
    ...buildChatContext(who, progress, emptyTownLife(), NOW)!,
    player: { name: 'Nam', gender: 'male' },
    daily: dailyOf(who, day0, data, all)!,
    ...over,
  });

  it('holds the day and two people, after the general rules and before their voice', () => {
    for (const who of people) {
      const s = chatSystem(full(who));
      const at = ['Romance stays warm', 'YOUR DAY AND THE PEOPLE IN IT', 'YOUR OWN VOICE (this', 'HOW TO ANSWER'].map((x) => s.indexOf(x));
      expect([...at].sort((a, b) => a - b), who).toEqual(at);
      expect(at[0]).toBeGreaterThan(0);
      const d = dailyOf(who, day0, data, all)!;
      for (const t of d.today) expect(s).toContain(t);
      expect(d.bonds.filter((b) => s.includes(b.text)).length, who).toBe(2);
    }
  });

  it('somebody the talk names is told of too, and only then', () => {
    const quiet = chatSystem(full('station', { daily: { ...dailyOf('station', day0, data, all)!, onMind: 0 } }));
    expect(quiet).not.toContain('He blames the bus');
    expect(chatSystem(full('station', { talk: talkOf([], 'what do you think of hal?'), daily: { ...dailyOf('station', day0, data, all)!, onMind: 0 } }))).toContain('He blames the bus');
    expect(chatSystem(full('station', { talk: 'I shall go', daily: { ...dailyOf('station', day0, data, all)!, onMind: 0 } }))).not.toContain('He blames the bus');
  });

  it('a first text may start from it; face to face it is short', () => {
    const first = chatSystem(full('rico'), { since: 'two days ago', recent: [] });
    expect(first).toContain('One of these can be why you write today');
    expect(first).not.toContain('If Nam asks about your day');
    expect(chatSystem(full('hal', { medium: 'face', place: 'at your stall' }))).toContain('one short sentence of it is plenty');
  });

  it('sets the bounds, and asks to remember what was told', () => {
    const s = chatSystem(full('gianna'));
    for (const t of ['Not in every reply', 'Never cruel', 'No big news about anybody', 'no secret, no hint', 'never tell it differently', 'you told them the box was sardines again']) expect(s).toContain(t);
    expect(chatSystem(full('gianna', { daily: undefined }))).not.toContain('sardines');
    expect(dailyLines(undefined, 'Nam')).toEqual([]);
  });

  it('nobody who is cross, and nobody in an errand, tells of their day', () => {
    const cross: Feeling = { mood: 'angry', strength: 3, because: 'x', temper: 'fiery', mend: true };
    expect(contextWithMemory(full('hal'), NOW).daily).toBeDefined();
    expect(contextWithMemory(full('hal', { feeling: cross }), NOW).daily).toBeUndefined();
    expect(contextWithMemory(full('hal', { task: { brief: 'x' } as unknown as ChatContext['task'] }), NOW).daily).toBeUndefined();
  });

  it('stays lean: under 2,900 letters more (about 700 tokens)', () => {
    for (const who of people) expect(chatSystem(full(who)).length - chatSystem(full(who, { daily: undefined })).length, who).toBeLessThan(2900);
  });
});
