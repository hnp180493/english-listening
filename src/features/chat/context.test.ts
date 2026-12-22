// The chat persona tells only what the learner has reached: an episode heard to the end, a route scene played. Each
// fact appears at its point and goes once the story changed it (owner, 2026-12-06: "không lẽ mày nạp hết context mà
// người học còn chưa biết?").
import { describe, expect, it } from 'vitest';
import { emptyTownLife, withChoice, withEvent, withProfile, withStep, type TownLife } from '../../core/town/life';
import { emptyTownProgress, updateEpisode, type TownProgress } from '../../core/town/progress';
import { chatSystem } from '../../core/chat/prompt';
import { addFriendPoints, HEART_POINTS } from '../../core/town/friendship';
import { TOWN_PLACES } from '../../data/town';
import { suitorOf } from '../../data/romance';
import { badDateFlag, type RomanceScene } from '../../core/town/romanceTypes';
import { routeFlags } from '../../core/town/romanceBranch';
import { buildChatContext, reached, scenePlayed, sharedMoments, stageFacts } from './context';
import { PERSONAS } from './personas';

const T0 = new Date(2026, 11, 1, 10).getTime();
const DAY = 86_400_000;
const NOW = T0 + 400 * DAY;

/** Episodes heard to the end. */
function heardEpisodes(ids: readonly string[]): TownProgress {
  let p = emptyTownProgress();
  for (const id of ids) p = updateEpisode(p, id, (e) => ({ ...e, stage: 1, at: T0, okAt: T0 }));
  return p;
}

/** The book after Lily's route up to a point: the confession, dates 1–3 (court steps), then later scenes by id. */
function playedTo(scenes: readonly string[]): TownLife {
  let life = withStep(emptyTownLife(), 'park', 'dating', T0);
  let n = 1;
  for (const s of scenes) {
    const step = s === 'park-date-1' ? 'date1' : s === 'park-date-2' ? 'date2' : s === 'park-date-3' ? 'date3' : null;
    life = step ? withStep(life, 'park', step, T0 + n * DAY) : withEvent(life, { kind: 'scene', who: 'park', at: T0 + n * DAY, o: s });
    n++;
  }
  return life;
}

const LILY_ARC = ['park-1', 'park-2', 'park-3', 'park-4', 'park-5', 'park-6', 'park-7'];
const lily = (scenes: readonly string[], episodes: readonly string[] = LILY_ARC) => buildChatContext('park', heardEpisodes(episodes), playedTo(scenes), NOW)?.persona ?? '';
const persona = (who: string, episodes: readonly string[]) => buildChatContext(who, heardEpisodes(episodes), emptyTownLife(), NOW)?.persona ?? '';

describe('every resident: nothing from an episode not heard yet', () => {
  it('each stage of the twelve residents appears exactly when its episode is heard', () => {
    for (const p of TOWN_PLACES) {
      if (p.id === 'park') continue;
      const stages = PERSONAS[p.id]?.stages ?? [];
      expect(stages.length, p.id).toBeGreaterThan(0);
      for (const s of stages) {
        if (!s.from) continue;
        const others = stages.filter((x) => x !== s && x.from).map((x) => x.from as string);
        expect(persona(p.id, others.filter((id) => id !== s.from)), `${p.id} before ${s.from}`).not.toContain(s.text);
        expect(persona(p.id, [s.from]), `${p.id} after ${s.from}`).toContain(s.text);
      }
    }
  });

  it('a fresh acquaintance gets only the first meeting', () => {
    const p = persona('school', []);
    expect(p).toContain('evening English class');
    expect(p).not.toContain('novel');
    expect(persona('office', [])).not.toContain('team-leader');
    expect(persona('square', [])).not.toContain('Nora');
    expect(persona('phone', [])).not.toContain('Zoe');
    expect(persona('phone', ['cinema-6'])).toContain('seeing Zoe');
  });
});

describe("Lily's persona by route stage", () => {
  it('before her arc: nothing of the job, the lunch or Pip', () => {
    const p = lily([], []);
    expect(p).not.toContain('Loom');
    expect(p).not.toContain('owes');
    expect(p).not.toContain('Pip');
  });

  it('arc heard, before date 1: owes the lunch, says nothing of her parents', () => {
    const p = lily([]);
    expect(p).toContain('still owes the learner lunch');
    expect(p).toContain('Pip');
    expect(p).not.toContain('mom left');
    expect(p).not.toContain("can't swim");
  });

  it('date 1 played: the lunch is paid and a running joke; date 2: she cannot swim', () => {
    const p = lily(['park-date-1']);
    expect(p).not.toContain('still owes');
    expect(p).toContain('owe each other forever');
    expect(lily(['park-date-1', 'park-date-2'])).toContain("can't swim");
  });

  it('date 5 played: she has told about her mom; swimming lessons begin', () => {
    const before = lily(['park-date-1', 'park-date-2', 'park-date-3', 'park-date-4']);
    expect(before).not.toContain('mom left');
    const after = lily(['park-date-1', 'park-date-2', 'park-date-3', 'park-date-4', 'park-date-5']);
    expect(after).toContain('her mom left the summer Lily was seven');
    expect(after).toContain('teaching her to swim');
    expect(after).not.toContain("can't swim");
  });

  it('date 7 played: the letter in her desk; chapter 11: team lead; chapter 12: thrown away', () => {
    const dates = ['park-date-1', 'park-date-2', 'park-date-3', 'park-date-4', 'park-date-5', 'park-date-6', 'park-date-7'];
    expect(lily(dates.slice(0, 6))).not.toContain('letter quitting Loom');
    expect(lily(dates)).toContain('letter quitting Loom');
    const lead = lily([...dates, 'park-story-11']);
    expect(lead).toContain('leads a small team');
    expect(lead).toContain('letter quitting Loom');
    const thrown = lily([...dates, 'park-story-11', 'park-story-12']);
    expect(thrown).not.toContain('letter quitting Loom');
    expect(thrown).toContain('threw the old resignation letter away');
  });

  it("chapter 15: her mother's letter; chapter 18: she swims across the lake", () => {
    const dates = ['park-date-1', 'park-date-2', 'park-date-3', 'park-date-4', 'park-date-5'];
    expect(lily([...dates, 'park-story-14'])).not.toContain('Her mother wrote');
    expect(lily([...dates, 'park-story-15'])).toContain('Her mother wrote');
    expect(lily([...dates, 'park-story-17'])).toContain('teaching her to swim');
    const swum = lily([...dates, 'park-story-18']);
    expect(swum).toContain('swam all the way across the lake');
    expect(swum).not.toContain('teaching her to swim');
  });

  it("a court step counts as played (from the book), another person's scene does not; an episode counts once finished", () => {
    const life = withStep(withStep(emptyTownLife(), 'park', 'dating', T0), 'park', 'date1', T0 + DAY);
    expect(scenePlayed(life, 'park', 'park-date-1')).toBe(true);
    expect(scenePlayed(life, 'park', 'park-date-5')).toBe(false);
    const other = withEvent(emptyTownLife(), { kind: 'scene', who: 'cafe', at: T0, o: 'park-date-5' });
    expect(scenePlayed(other, 'park', 'park-date-5')).toBe(false);
    const begun = updateEpisode(emptyTownProgress(), 'park-3', (e) => ({ ...e, stage: 0 }));
    expect(reached(begun, emptyTownLife(), 'park', 'park-3')).toBe(false);
    expect(reached(heardEpisodes(['park-3']), emptyTownLife(), 'park', 'park-3')).toBe(true);
    expect(stageFacts(PERSONAS.park.stages, emptyTownProgress(), emptyTownLife(), 'park').every((t) => !t.includes('mom left'))).toBe(true);
  });
});

describe('a fact that depends on how a date went', () => {
  const flag = badDateFlag('cafe', 9);
  const stages = [
    { from: 'cafe-date-9', unless: flag, text: 'played it together' },
    { from: 'cafe-date-9', if: flag, text: 'played it alone' },
    { if: 'cafe-date-9-t1', text: 'picked the first' },
  ];
  const nine: RomanceScene = {
    id: 'cafe-date-9',
    title: 'Bến tàu',
    scene: 'Tối.',
    lines: [{ who: 'narr', vi: 'Trước.' }, { who: 'them', en: 'Hm.', vi: 'Hừm.' }, { who: 'narr', vi: 'Hai người cùng nghe.' }],
    choice: {
      after: 1,
      q: 'q',
      options: [
        { id: 'cafe-date-9-t1', en: 'Now.', vi: 'Giờ.', points: 20, reply: [] },
        { id: 'cafe-date-9-t2', en: 'Later.', vi: 'Để sau.', points: -10, reply: [], sets: [flag], rejoin: 'end' },
      ],
    },
  };
  const emma = suitorOf('cafe') as { moreDates?: readonly RomanceScene[] };
  const played = (pick: string) => {
    const life = withEvent(withStep(emptyTownLife(), 'cafe', 'dating', T0), { kind: 'scene', who: 'cafe', at: T0 + DAY, o: 'cafe-date-9' });
    return withChoice(life, 'cafe-date-9', pick, T0 + DAY).life;
  };
  it('told by the flag the route remembers, also to somebody else; what was written after an early end is not told', () => {
    const before = emma.moreDates!;
    emma.moreDates = before.map((d) => (d.id === nine.id ? nine : d));
    try {
      const facts = (pick: string, who = 'cafe') => stageFacts(stages, emptyTownProgress(), played(pick), who);
      expect(facts('cafe-date-9-t1')).toEqual(['played it together', 'picked the first']);
      expect(facts('cafe-date-9-t2')).toEqual(['played it alone']);
      expect(facts('cafe-date-9-t2', 'shop')).toEqual(['played it alone']);
      expect(stageFacts(stages, emptyTownProgress(), emptyTownLife(), 'cafe')).toEqual([]);
      expect(sharedMoments(played('cafe-date-9-t1'), 'cafe').join()).toContain('cùng nghe');
      expect(sharedMoments(played('cafe-date-9-t2'), 'cafe').join()).toContain('Trước.');
      expect(sharedMoments(played('cafe-date-9-t2'), 'cafe').join()).not.toContain('cùng nghe');
    } finally {
      emma.moreDates = before;
    }
  });
  it('every flag a brief names is one its route can set', () => {
    for (const [who, p] of Object.entries(PERSONAS))
      for (const s of p.stages ?? [])
        for (const f of [s.if, s.unless]) {
          if (!f) continue;
          const route = suitorOf(f.split('-')[0]) ?? suitorOf(who);
          expect(route && routeFlags(route).has(f), `${who}: ${f}`).toBe(true);
        }
  });
});

describe('Zoe and Max (owner 2026-12-16: Zoe texted "I never dated Max")', () => {
  const told = (who: string, steps: readonly ('dating' | 'date1' | 'date2')[]) => {
    let life = withProfile(emptyTownLife(), { gender: 'male', name: 'Karn', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, T0);
    steps.forEach((s, i) => (life = withStep(life, 'cinema', s, T0 + i * DAY)));
    return buildChatContext(who, emptyTownProgress(), life, T0 + 4 * DAY)!;
  };

  it('once the learner and Zoe are together, both know how it went, even when the Max episode was never heard', () => {
    expect(told('cinema', []).persona).not.toContain('Max');
    const zoe = told('cinema', ['dating']);
    expect(zoe.persona).toContain('going out with Max');
    expect(zoe.persona).not.toContain('is seeing Max');
    expect(told('phone', ['dating']).persona).toContain('left him for the learner');
    expect(told('phone', []).persona).not.toContain('Zoe');
  });

  it('a partner remembers the scenes the two lived through; a person never courted has none', () => {
    const m = told('cinema', ['dating', 'date1']).moments!;
    expect(m).toHaveLength(2);
    expect(m[0]).toContain('Hoa cúc ở sảnh rạp');
    expect(m[0]).toContain('Max đứng đó');
    expect(m.join()).not.toMatch(/\{(name|kid)\}/);
    expect(chatSystem(told('cinema', ['dating']))).toContain('What happened between you two so far');
    expect(told('cafe', ['dating']).moments).toEqual([]);
  });
});

describe('whenLine', () => {
  it('reads the part of the day from the town\'s game clock, the day of the week from the real one', async () => {
    const { whenLine } = await import('./context');
    const { GAME_HOUR_MS } = await import('../../core/town/clockMath');
    const sat = new Date(2026, 11, 12, 9).getTime();
    expect(whenLine(sat, 21 * GAME_HOUR_MS)).toBe('evening');
    expect(whenLine(sat, 8 * GAME_HOUR_MS)).toBe('morning');
    expect(whenLine(sat, 2 * GAME_HOUR_MS)).toBe('night');
  });
});

describe('the people around them (owner 2026-12-15: "AI nó không biết người trong thị trấn/thành phố")', () => {
  it('knows the town and Westbay by name, not themself, and the learner\'s other relationships', async () => {
    const { peopleAround } = await import('./context');
    const people = peopleAround('park');
    expect(people.some((p) => p.startsWith('Emma ('))).toBe(true);
    expect(people.some((p) => p.startsWith('Rico ('))).toBe(true);
    expect(people.some((p) => p.startsWith('Lily ('))).toBe(false);
    // kept short: one line of names, places and jobs
    expect(people.join(', ').length).toBeLessThan(2500);
    const life = withStep(withStep(emptyTownLife(), 'park', 'dating', T0), 'cafe', 'dating', T0 + DAY);
    const ctx = buildChatContext('park', emptyTownProgress(), life, NOW)!;
    expect(ctx.ties).toEqual(['dating Emma']);
    expect(ctx.people).toEqual(people);
  });
});

describe('how close the learner is to others (owner 2026-12-16: "còn mức độ thân thiết thì sao?")', () => {
  const lover = withStep(emptyTownLife(), 'park', 'dating', T0);
  const close = (id: string, hearts: number, p = emptyTownProgress()) => addFriendPoints(p, id, hearts * HEART_POINTS, 'd-test0001').progress;

  it('names friends by level, closest first; acquaintances and the person themself are left out', () => {
    const p = close('park', 8, close('square', 1, close('friend', 3, close('tess', 7, close('cafe', 7)))));
    const ctx = buildChatContext('park', p, lover, NOW)!;
    expect(ctx.ties).toEqual(['close friends with Emma, Tess', 'friends with Mia']);
  });

  it('a partner is not listed again as a friend; an ex may be both', () => {
    const two = withStep(lover, 'cafe', 'dating', T0 + DAY);
    expect(buildChatContext('park', close('cafe', 7), two, NOW)!.ties).toEqual(['dating Emma']);
  });

  it('says whom the jealousy was about, and the prompt leaves the feeling to the person', () => {
    const life = withEvent(lover, { kind: 'jealous', who: 'park', other: 'cafe', o: 'gift', at: NOW - 2 * DAY });
    const ctx = buildChatContext('park', close('cafe', 7), life, NOW)!;
    expect(ctx.recent.join()).toContain('you felt a little jealous 2 days ago: the learner gave Emma a gift');
    const s = chatSystem(ctx);
    expect(s).toContain('close friends with Emma');
    expect(s).toMatch(/trust, jealousy, worry or nothing at all/);
    expect(s).not.toContain('happy to hear from them');
  });
});

describe('led into the learner\'s house by the hand, unasked', () => {
  const after = (ok: boolean) => buildChatContext('park', emptyTownProgress(), withEvent(withStep(emptyTownLife(), 'park', 'dating', T0), { kind: 'quarrel', who: 'park', at: T0 + DAY, o: 'home', ok }), T0 + 2 * DAY);
  it('they remember what it was about and how it ended', () => {
    expect(JSON.stringify(after(false))).toContain('into their house yesterday without telling you');
    expect(JSON.stringify(after(false))).toContain('went home');
    expect(JSON.stringify(after(true))).toContain('you stayed');
  });
});
