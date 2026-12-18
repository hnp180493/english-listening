// The state inspector's one pure function: what it says about a person is what the game's own rules say.
import { describe, expect, it } from 'vitest';
import { emptyMemory, withTurnMemory } from '../../core/chat/memory';
import { emptyThreads } from '../../core/chat/threads';
import { GAME_DAY_MS } from '../../core/town/clockMath';
import { eventId, emptyTownLife, withChoice, withEvent, withStep, type TownLife } from '../../core/town/life';
import { MAX, maxWrites, SCENE, ZOE } from '../../core/town/maxDrama';
import { emptyMoodNotes } from '../../core/town/moodNotes';
import { emptyTownProgress } from '../../core/town/progress';
import { clockFrom, stampsFrom } from './stateSource';
import { explainPerson, factsSection, gameTimeOf, stampClock, type StateInput } from './stateInspect';
import { inspectablePeople } from './statePeople';

const T0 = new Date(2026, 11, 1, 10).getTime();
const DAY = 86_400_000;
const NOW = T0 + 20 * DAY;

function input(life: TownLife, who: string, extra: Partial<StateInput> = {}): StateInput {
  return {
    who,
    now: NOW,
    source: 'real',
    life,
    progress: emptyTownProgress(),
    threads: emptyThreads(),
    notes: emptyMoodNotes(),
    memory: emptyMemory(),
    stamps: {},
    clock: clockFrom(null, null),
    lastSyncAt: null,
    ...extra,
  };
}

/** Zoe dating, Lily dating too, S8 played (a call-out, no hit) at `at`. */
function s8Book(at: number, top = 'cinema-max-8-a'): TownLife {
  let life = withStep(emptyTownLife(), ZOE, 'dating', T0);
  life = withStep(life, ZOE, 'date1', T0 + DAY);
  life = withStep(life, 'park', 'dating', T0 + 2 * DAY);
  life = withChoice(life, SCENE.s8, top, at).life;
  if (top === 'cinema-max-8-a') life = withChoice(life, `${SCENE.s8}:a`, 'cinema-max-8-a1', at).life;
  life = withEvent(life, { kind: 'scene', who: ZOE, at, o: SCENE.s8, other: 'park' });
  maxWrites(SCENE.s8, { [SCENE.s8]: top, [`${SCENE.s8}:a`]: 'cinema-max-8-a1' }, 'park').forEach((w, i) => {
    life = withEvent(life, { kind: w.kind, who: ZOE, at: at + 1 + i, o: w.o, ...(w.other ? { other: w.other } : {}) });
  });
  return life;
}

describe('explainPerson: the relationship', () => {
  it('a stranger: none, no history, no windows', () => {
    const v = explainPerson(input(emptyTownLife(), 'park'));
    expect(v.relation).toBe('none');
    expect(v.unions).toEqual([]);
    expect(v.history).toEqual([]);
    expect(v.windows).toEqual([]);
    expect(v.affection.hugRefused).toBe('');
  });

  it('dating, then the learner breaks up with a reason: ex, who ended it and why, and the chat says they are NOT together', () => {
    let life = withStep(emptyTownLife(), 'park', 'dating', T0);
    life = withEvent(life, { kind: 'broke-up', who: 'park', at: T0 + 3 * DAY, o: 'you', why: 'c', bond: 'high', leave: 'quiet' });
    const v = explainPerson(input(life, 'park'));
    expect(v.relation).toBe('ex');
    expect(v.unions).toHaveLength(1);
    expect(v.unions[0].ended).toContain('chia tay');
    expect(v.unions[0].why).toBe('có người khác');
    expect(v.history.some((r) => r.what === 'Đã chia tay' && r.detail.includes('có người khác'))).toBe(true);
    expect(v.chat.facts).toContain('NOT together any more');
    expect(v.chat.facts).not.toContain('are dating');
  });

  it('a break-up and a later reunion are two unions', () => {
    let life = withStep(emptyTownLife(), 'park', 'dating', T0);
    life = withEvent(life, { kind: 'broke-up', who: 'park', at: T0 + 3 * DAY, o: 'them' });
    life = withEvent(life, { kind: 'dating', who: 'park', at: T0 + 10 * DAY });
    const v = explainPerson(input(life, 'park'));
    expect(v.relation).toBe('dating');
    expect(v.unions.map((u) => u.stage)).toEqual(['over', 'dating']);
    expect(v.unions[0].ended).toContain('họ');
  });
});

describe('explainPerson: Max and Zoe after the public scene', () => {
  const at = T0 + 5 * DAY;
  it("Max's shop is shut for the days the drama says, counted on the stamped game clock", () => {
    const life = s8Book(at);
    const s8Event = Object.values(life.events).find((e) => e.o === SCENE.s8)!;
    const game = 10 * GAME_DAY_MS;
    // seen 2 game days ago: 7 - 2 = 5 left (a call-out without a hit is the 7-day closing)
    const stamps = { [eventId(s8Event.kind, s8Event.who, s8Event.at)]: game - 2 * GAME_DAY_MS };
    const v = explainPerson(input(life, MAX, { stamps, clock: { shift: null, heldTotal: NOW - game, dayBase: null, awayFrom: null, seen: null } }));
    const shop = v.windows.find((w) => w.id === 'shop')!;
    expect(shop.days).toBe(5);
    expect(v.guide.block).toEqual({ why: 'shop', days: 5 });
    // what the guide points at is never Max while the shop is shut
    expect(v.guide.points).not.toBe('Max');
  });

  it('an event never stamped counts as seen just now: the wait has not begun (full days left)', () => {
    const v = explainPerson(input(s8Book(at), MAX));
    expect(v.windows.find((w) => w.id === 'shop')?.days).toBe(7);
    expect(v.clock.unstamped).toBeGreaterThan(0);
  });

  it("Zoe's ultimatum shows the days left, and the chat's facts carry the same deadline", () => {
    const life = s8Book(at);
    const told = Object.values(life.events).find((e) => e.o === 'max-exposed-told');
    expect(told).toBeTruthy();
    const game = 10 * GAME_DAY_MS;
    const stamps = { [eventId(told!.kind, told!.who, told!.at)]: game - 1 * GAME_DAY_MS };
    const v = explainPerson(input(life, ZOE, { stamps, clock: { shift: null, heldTotal: NOW - game, dayBase: null, awayFrom: null, seen: null } }));
    expect(v.relation).toBe('dating');
    const w = v.windows.find((x) => x.id === 'ultimatum')!;
    expect(w.days).toBe(2);
    expect(v.chat.facts).toContain('(2 left)');
  });
});

describe('explainPerson: memory and clock', () => {
  it('lists the notes with their dates, the summary and the story', () => {
    const mem = withTurnMemory(emptyMemory(), 'park', [{ ref: '', kind: 'fact', text: 'has a sister Mai', weight: 2 }], 'We talked about Mai.', T0, () => 'n1', 'Lily and the learner met.');
    const v = explainPerson(input(emptyTownLife(), 'park', { memory: mem }));
    expect(v.chat.notes).toHaveLength(1);
    expect(v.chat.notes[0]).toMatchObject({ ref: '#1', kind: 'fact', at: T0 });
    expect(v.chat.summary?.text).toBe('We talked about Mai.');
    expect(v.chat.story?.text).toContain('met');
    expect(v.chat.facts).toContain('WHAT YOU SHARE:');
  });

  it('the game time: held time and a day base shift the shown day', () => {
    const c = clockFrom(null, { total: 1000, dayBase: 5 });
    const t = gameTimeOf(c, 6 * GAME_DAY_MS + 1000);
    expect(t.day).toBe(2);
    expect(t.hour).toBe('00:00');
    expect(clockFrom({ nonsense: true }, 'x')).toEqual({ shift: null, heldTotal: 0, dayBase: null, awayFrom: null, seen: null });
  });

  it('sync: only the real data has a last sync', () => {
    expect(explainPerson(input(emptyTownLife(), 'park', { lastSyncAt: 5 })).sync.lastSyncAt).toBe(5);
  });
});

describe('helpers', () => {
  it('stampClock: since is 0 for an unstamped event and never negative', () => {
    const e = { kind: 'scene', who: ZOE, at: 1, o: 'x' } as const;
    const c = stampClock({ [eventId('scene', ZOE, 1)]: 50 }, 80);
    expect(c.since(e)).toBe(30);
    expect(stampClock({}, 80).since(e)).toBe(0);
    expect(stampClock({ [eventId('scene', ZOE, 1)]: 200 }, 80).since(e)).toBe(0);
  });

  it('stampsFrom keeps numbers only; factsSection cuts the section', () => {
    expect(stampsFrom({ a: 1, b: 'x', c: NaN })).toEqual({ a: 1 });
    expect(factsSection('A\nWHAT YOU SHARE:\n- x\n\nHOW YOU TEXT:\n- y').trim()).toBe('WHAT YOU SHARE:\n- x');
    expect(factsSection('nothing')).toBe('');
  });

  it('every inspectable person has a name', () => {
    const list = inspectablePeople();
    expect(list.length).toBeGreaterThan(10);
    expect(list.every((p) => p.id && p.name)).toBe(true);
    expect(list.some((p) => p.id === ZOE)).toBe(true);
    expect(list.some((p) => p.id === MAX)).toBe(true);
  });
});
