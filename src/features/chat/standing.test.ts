// The chat takes where Zoe and the learner stand from the one book (core/town/life), says it plainly with its history, and
// never lets notes from before a break-up revive the couple (2026-12-18: "Zoe: We never broke up, we just went on a date tonight").
import { describe, expect, it } from 'vitest';
import { emptyTownLife, mergeTownLife, relationsOf, withEvent, withStep, type TownLife } from '../../core/town/life';
import { emptyTownProgress } from '../../core/town/progress';
import { maxWrites, SCENE, ZOE } from '../../core/town/maxDrama';
import { chatSystem } from '../../core/chat/prompt';
import { memoryForPrompt } from '../../core/chat/send';
import type { PersonMemory } from '../../core/chat/memory';
import { buildChatContext, standingOf } from './context';

const T0 = new Date(2026, 11, 1, 10).getTime();
const DAY = 86_400_000;
const NOW = T0 + 20 * DAY;

/** Zoe dating since T0 with the three dates, Lily dating too, S8 played at T0 + 5 days. */
function datingBoth(): TownLife {
  let life = withStep(emptyTownLife(), ZOE, 'dating', T0);
  life = withStep(life, ZOE, 'date1', T0 + DAY);
  life = withStep(life, ZOE, 'date2', T0 + 2 * DAY);
  life = withStep(life, ZOE, 'date3', T0 + 3 * DAY);
  life = withStep(life, 'park', 'dating', T0 + 4 * DAY);
  return withEvent(life, { kind: 'scene', who: ZOE, at: T0 + 5 * DAY, o: SCENE.s8, other: 'park' });
}

/** What finishMaxScene writes after the scene's own event, for these picks. */
function afterScene(life: TownLife, scene: string, picks: Record<string, string>, at: number): TownLife {
  maxWrites(scene, picks, 'park').forEach((w, i) => {
    life = withEvent(life, { kind: w.kind, who: ZOE, at: at + 1 + i, o: w.o, ...(w.other ? { other: w.other } : {}) });
  });
  return life;
}

const PUNCH = { [SCENE.s8]: 'cinema-max-8-b' };
const CALL = { [SCENE.s8]: 'cinema-max-8-a', [`${SCENE.s8}:a`]: 'cinema-max-8-a1' };

describe('the ones dated at once had it out with the learner', () => {
  const at = NOW - 1000;
  const group = (ok: boolean) => {
    let life = withStep(withStep(withStep(emptyTownLife(), 'cafe', 'dating', T0), 'park', 'dating', T0 + DAY), 'school', 'dating', T0 + 2 * DAY);
    for (const who of ['cafe', 'park', 'school']) life = withEvent(life, { kind: 'confronted', who, at, ok });
    return life;
  };

  it('each of them knows it was said to the learner’s face, with whom, and that it is no secret (owner 2026-12-22, Lily)', () => {
    const c = buildChatContext('park', emptyTownProgress(), group(true), NOW)!;
    const s = chatSystem(c);
    expect(c.feeling?.because).toContain('to their face');
    expect(s).toMatch(/stopped the learner in the street together/);
    expect(s).toMatch(/dating you and (Emma and \w+|\w+ and Emma) at the same time/);
    expect(s).toContain('You never came to see the roses with me.');
    expect(s).toContain('Never say you will tell them later');
    expect(s).toContain('gave an honest answer');
    // (her quiet temper's line said she needs a while to say what it was: she has said it)
    expect(s).not.toContain('it takes you a while to say what it was');
    expect(s).toContain('You have already said to their face what is wrong');
    expect(chatSystem(buildChatContext('park', emptyTownProgress(), group(false), NOW)!)).toContain('made excuses');
  });

  it('nobody else, and nobody before it, hears of it', () => {
    expect(buildChatContext('shop', emptyTownProgress(), group(true), NOW)!.confronted).toBeUndefined();
    expect(buildChatContext('park', emptyTownProgress(), withStep(emptyTownLife(), 'park', 'dating', T0), NOW)!.confronted).toBeUndefined();
  });
});

describe('S8 and the book agree', () => {
  it('a way where Zoe leaves ends the courtship in the book: the chat reads "ex"', () => {
    const life = afterScene(datingBoth(), SCENE.s8, PUNCH, T0 + 5 * DAY);
    expect(relationsOf(life, NOW).unions.find((u) => u.who === ZOE)?.stage).toBe('over');
    const c = buildChatContext(ZOE, emptyTownProgress(), life, NOW)!;
    expect(c.relation).toBe('ex');
    expect(c.standing).toContain('NOT together any more');
    expect(c.standing).toContain('Max told you in the street');
    expect(c.standing).toContain('Lily');
  });

  it('a way where she gives three days keeps her dating, and says so with the deadline', () => {
    const life = afterScene(datingBoth(), SCENE.s8, CALL, T0 + 5 * DAY);
    const c = buildChatContext(ZOE, emptyTownProgress(), life, NOW)!;
    expect(c.relation).toBe('dating');
    expect(c.standing).toContain('3 game days');
    expect(c.standing).toContain('hurt and wary');
  });

  it('the break-up reaches a machine that still has the old dating book, and a newer unrelated change cannot undo it', () => {
    const base = datingBoth();
    const a = afterScene(base, SCENE.s8, PUNCH, T0 + 5 * DAY);
    // the phone: never saw the break-up, wrote something newer of its own
    let b = withStep(base, 'park', 'date1', T0 + 9 * DAY);
    b = withEvent(b, { kind: 'date1', who: ZOE, at: T0 + 12 * DAY }); // a date it played with Zoe while it thought they were together
    const ab = mergeTownLife(a, b);
    expect(mergeTownLife(b, a)).toEqual(ab);
    expect(mergeTownLife(ab, a)).toEqual(ab);
    const zoe = relationsOf(ab, NOW).unions.filter((u) => u.who === ZOE);
    expect(zoe).toHaveLength(1);
    expect(zoe[0].stage).toBe('over');
    expect(buildChatContext(ZOE, emptyTownProgress(), ab, NOW)!.relation).toBe('ex');
  });
});

describe('standingOf', () => {
  it('counts the break-up in game days and names the reunion', () => {
    const gone = afterScene(datingBoth(), SCENE.s8, PUNCH, T0 + 5 * DAY);
    expect(standingOf(gone, ZOE, NOW, () => 3).standing).toContain('broke up 3 game days ago');
    expect(standingOf(gone, ZOE, NOW, () => 0).standing).toContain('broke up today');
    const back = withEvent(gone, { kind: 'dating', who: ZOE, at: T0 + 10 * DAY });
    const r = standingOf(back, ZOE, NOW, () => 2);
    expect(r.standing).toContain('got back together');
    expect(r.since?.at).toBe(T0 + 10 * DAY);
  });

  it('a first courtship: says they are together and the earlier no is history; nothing for somebody never dated', () => {
    const s = standingOf(withStep(emptyTownLife(), 'park', 'dating', T0), 'park', NOW, () => 0);
    expect(s.standing).toContain('are together, dating');
    expect(s.standing).toContain('Never deny that you are together');
    expect(s.since).toEqual({ at: T0, label: 'you started dating' });
    expect(standingOf(emptyTownLife(), 'park', NOW, () => 0)).toEqual({});
  });

  it('a divorce, or a courtship ended by an engagement to somebody else, has its age though the book has no event for it', () => {
    let life = withStep(withStep(withStep(emptyTownLife(), 'park', 'dating', T0), 'park', 'engaged', T0 + DAY), 'park', 'married', T0 + 2 * DAY);
    life = withEvent(life, { kind: 'filed', who: 'park', at: T0 + 5 * DAY, o: 'you' });
    const now = T0 + 40 * DAY;
    expect(relationsOf(life, now).unions[0].ended?.how).toBe('divorced');
    const s = standingOf(life, 'park', now, () => 0);
    expect(s.standing).toMatch(/you divorced \d+ game days ago/);
    expect(s.standing).not.toMatch(/broke up|today/);
    expect(s.since?.label).toBe('you divorced');
    const again = standingOf(withStep(life, 'park', 'dating', T0 + 30 * DAY), 'park', now, () => 0);
    expect(again.standing).toMatch(/divorced \d+ game days ago and later got back together; you date again now/);

    const two = withStep(withStep(datingBoth(), 'park', 'engaged', T0 + 6 * DAY), 'park', 'married', T0 + 7 * DAY);
    expect(standingOf(two, ZOE, T0 + 26 * DAY, () => 0).standing).toContain('you broke up 20 game days ago');
  });

  it('a divorce is one in every line about it, theirs and the others’; a break-up stays a break-up', () => {
    const base = withStep(withStep(emptyTownLife(), 'cafe', 'dating', T0), 'cafe', 'engaged', T0 + DAY);
    const filed = withEvent(withStep(base, 'cafe', 'married', T0 + 2 * DAY), { kind: 'filed', who: 'cafe', at: T0 + 5 * DAY, o: 'you' });
    const at = relationsOf(filed, T0 + 40 * DAY).unions[0].ended!.at + 1000;
    const ties = (life: TownLife, now: number) => buildChatContext('park', emptyTownProgress(), life, now)!.ties;
    expect(ties(filed, at)).toEqual(['divorced from Emma']);
    const hers = chatSystem(buildChatContext('cafe', emptyTownProgress(), filed, at)!);
    expect(hers).toContain('you divorced today');
    expect(hers).toContain('because the learner ended it with you');
    expect(hers).not.toMatch(/broke up|used to date/);

    const left = withEvent(base, { kind: 'broke-up', who: 'cafe', at: T0 + 2 * DAY, o: 'you' });
    expect(ties(left, T0 + 3 * DAY)).toEqual(['used to date Emma']);
  });

  it('after a reunion it says what they are now, not that they only date', () => {
    let life = withStep(emptyTownLife(), 'park', 'dating', T0);
    life = withEvent(life, { kind: 'broke-up', who: 'park', at: T0 + DAY, o: 'you' });
    life = withStep(life, 'park', 'dating', T0 + 3 * DAY);
    const at = (l: TownLife) => standingOf(l, 'park', NOW, () => 2).standing;
    expect(at(life)).toContain('you date again now');
    life = withStep(life, 'park', 'engaged', T0 + 4 * DAY);
    expect(at(life)).toContain('got back together; you are engaged now');
    life = withStep(life, 'park', 'married', T0 + 5 * DAY);
    expect(at(life)).toContain('got back together; you are married now');
    life = withEvent(life, { kind: 'separated', who: 'park', at: NOW - 1000 });
    expect(at(life)).toContain('got back together; you are married but living apart for now');
  });

  it('is in the prompt', () => {
    const life = afterScene(datingBoth(), SCENE.s8, PUNCH, T0 + 5 * DAY);
    expect(chatSystem(buildChatContext(ZOE, emptyTownProgress(), life, NOW)!)).toContain('NOT together any more');
  });
});

describe('memoryForPrompt: nothing from before the break-up revives the couple', () => {
  const mem: PersonMemory = {
    cleared: 0,
    story: null,
    summary: { text: 'They went on a date tonight which she enjoyed.', at: T0 + 2 * DAY },
    notes: [
      { id: 'n-aaa', kind: 'thread', text: 'date tonight', weight: 2, at: T0 + 2 * DAY, up: T0 + 2 * DAY },
      { id: 'n-bbb', kind: 'feeling', text: 'happy together', weight: 2, at: T0 + 2 * DAY, up: T0 + 2 * DAY },
      { id: 'n-ccc', kind: 'fact', text: 'works at a bank', weight: 2, at: T0 + 2 * DAY, up: T0 + 2 * DAY },
      { id: 'n-ddd', kind: 'feeling', text: 'sad about the break-up', weight: 3, at: T0 + 7 * DAY, up: T0 + 7 * DAY },
    ],
  };
  const since = { at: T0 + 5 * DAY, label: 'you broke up' };

  it('drops the old summary, feelings and threads, and dates the old facts', () => {
    const m = memoryForPrompt(mem, since, NOW);
    expect(m.summary).toBe('');
    const texts = m.notes.map((n) => n.text);
    expect(texts.some((t) => t.includes('date tonight'))).toBe(false);
    expect(texts.some((t) => t.includes('happy together'))).toBe(false);
    expect(texts.find((t) => t.includes('works at a bank'))).toContain('BEFORE you broke up');
    expect(texts).toContain('sad about the break-up');
  });

  it('keeps each ref of the whole list, so an answer can still update a note', () => {
    const all = memoryForPrompt(mem, undefined, NOW).notes;
    const cut = memoryForPrompt(mem, since, NOW).notes;
    for (const n of cut) expect(all.find((x) => x.ref === n.ref)?.text.startsWith(n.text.split(' [')[0])).toBe(true);
  });

  it('with no change in the relationship it shows everything as before', () => {
    const m = memoryForPrompt(mem, undefined, NOW);
    expect(m.notes).toHaveLength(4);
    expect(m.summary).toContain('date tonight');
  });
});
