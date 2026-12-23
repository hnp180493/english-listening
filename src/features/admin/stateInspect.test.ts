// The state inspector's one pure function: what it says about a person is what the game's own rules say.
import { afterEach, describe, expect, it } from 'vitest';
import { emptyMemory, withTurnMemory } from '../../core/chat/memory';
import { emptyThreads } from '../../core/chat/threads';
import { KEYS } from '../../core/storage';
import { GAME_DAY_MS } from '../../core/town/clockMath';
import { gameDay, gameNow, resetHoldForTests, setShiftForTests, sleepShift, type Shift } from '../../core/town/gameClock';
import { eventId, emptyTownLife, withChoice, withEvent, withStep, type TownLife } from '../../core/town/life';
import { MAX, maxWrites, SCENE, ZOE } from '../../core/town/maxDrama';
import { emptyMoodNotes } from '../../core/town/moodNotes';
import { emptyTownProgress } from '../../core/town/progress';
import { emptyStoryLedger, ledgerClock, setStoryClock, steadyLedger, storyClock, withGameDay } from '../../core/town/storyClock';
import ui from '../../i18n/en/ui';
import { addDictionary, resetDictionary, setActiveLang } from '../../i18n/lang';
import { clockFrom, PREFIXES, readState, stampsFrom, type Source } from './stateSource';
import { explainPerson, factsSection, gameTimeOf, stampClock, type StateInput } from './stateInspect';
import { inspectablePeople } from './statePeople';

const T0 = new Date(2026, 11, 1, 10).getTime();
const DAY = 86_400_000;
const NOW = T0 + 20 * DAY;
const HOUR = 3_600_000;

/** A browser whose storage holds this data under one source's prefix. */
function store(source: Source, data: Record<string, unknown>): void {
  const m = new Map(Object.entries(data).map(([k, v]) => [PREFIXES[source] + k, JSON.stringify(v)]));
  (globalThis as { window?: unknown }).window = { localStorage: { getItem: (k: string) => m.get(k) ?? null } };
}

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
  setStoryClock(null);
  setShiftForTests(null);
  resetHoldForTests();
  resetDictionary();
  setActiveLang('vi');
});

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
    expect(clockFrom({ nonsense: true }, 'x')).toEqual({ shift: null, heldTotal: 0, dayBase: null, awayFrom: null, seen: null, at: null, town: false });
  });

  it('the clock is the one the game shows on opening: the time the app was shut is not game time', () => {
    const base = Math.floor(T0 / GAME_DAY_MS);
    const slept: Shift = { ...sleepShift(T0, 'evening', null), held: 1000 };
    const holds = {
      closed: { awayFrom: T0 + 60_000, seen: null, at: T0 + 60_000, town: false },
      'left on another page, no close': { awayFrom: null, seen: null, at: T0 + 60_000, town: false },
      'died in the town': { awayFrom: null, seen: T0 + 60_000, at: T0 + 60_000, town: true },
      'saved before `at` was kept': { awayFrom: null, seen: T0 + 60_000 },
    };
    for (const [name, h] of Object.entries(holds)) {
      for (const shift of [null, slept]) {
        const hold = { total: 1000, dayBase: base, since: null, frac: 0, ...h };
        store('real', { [KEYS.gameHold]: hold, ...(shift ? { [KEYS.gameClock]: shift } : {}) });
        resetHoldForTests();
        setShiftForTests(shift);
        for (const real of [T0 + 61_000, T0 + 10 * HOUR]) {
          const day = gameDay(real);
          const t = gameTimeOf(readState('park', 'real', real).clock, real);
          expect({ name, day: t.day, game: t.game }).toEqual({ name, day, game: gameNow(real) });
        }
        expect(gameTimeOf(clockFrom(shift, hold), T0 + 10 * HOUR).day, name).toBe(1);
      }
    }
  });

  it('a page beating in the town: its clock runs, nothing more is held', () => {
    const c = clockFrom(null, { total: 1000, dayBase: 0, awayFrom: null, seen: T0, at: T0, town: true });
    expect(gameTimeOf(c, T0 + 15_000)).toMatchObject({ game: T0 + 14_000, held: 1000 });
  });

  it("Zoe's three days stand still while the app is shut, and the held time shown counts the shut hours", () => {
    const life = s8Book(T0 + 5 * DAY);
    const told = Object.values(life.events).find((e) => e.o === 'max-exposed-told')!;
    const shut = NOW - 10 * HOUR;
    const stamps = { [eventId(told.kind, told.who, told.at)]: shut - GAME_DAY_MS };
    const v = explainPerson(input(life, ZOE, { stamps, clock: clockFrom(null, { total: 0, awayFrom: shut, at: shut, town: false }) }));
    expect(v.windows.find((w) => w.id === 'ultimatum')?.days).toBe(2);
    expect(v.clock.heldTotal).toBe(10 * HOUR);
  });

  it('the chat says the part of the day of the data asked for, not of the clock that runs', () => {
    const at = (h: number) => clockFrom(null, { total: 0, dayBase: 0, awayFrom: Math.floor(T0 / GAME_DAY_MS) * GAME_DAY_MS + (h / 24) * GAME_DAY_MS });
    const parts = { 9: 'morning', 18: 'evening' };
    for (const [h, part] of Object.entries(parts)) {
      const v = explainPerson(input(emptyTownLife(), 'park', { clock: at(Number(h)) }));
      expect(v.clock.hour).toBe(`${h.padStart(2, '0')}:00`);
      expect(v.chat.facts).toContain(`It is ${part} for both of you`);
    }
  });

  it('sync: only the real data has a last sync', () => {
    expect(explainPerson(input(emptyTownLife(), 'park', { lastSyncAt: 5 })).sync.lastSyncAt).toBe(5);
  });
});

describe('explainPerson: what the game says of the same data', () => {
  it("counts the story's days by the data asked for, not by the app that runs, and puts the running clock back", () => {
    const now = T0 + 31 * HOUR;
    const life = withStep(emptyTownLife(), 'park', 'dating', T0);
    const theirs = steadyLedger(T0, T0 + 30 * HOUR);
    store('sandbox', { [KEYS.townLife]: life, [KEYS.storyDays]: theirs });
    setStoryClock(ledgerClock(theirs));
    const game = explainPerson(input(life, 'park', { now })).mood.mood;
    expect(game.mood).toBe('calm');
    // the running app's own days have only just begun
    const running = ledgerClock(withGameDay(emptyStoryLedger(), 'd-running1', 5, now - HOUR));
    setStoryClock(running);
    const asked = readState('park', 'sandbox', now);
    expect(explainPerson(asked).mood.mood).toEqual(game);
    expect(storyClock()).toBe(running);
    // even when the data cannot be explained
    expect(() => explainPerson({ ...asked, life: null as unknown as TownLife })).toThrow();
    expect(storyClock()).toBe(running);
  });

  it('the data of the app that runs keeps the clock in use (it counts a day not written yet)', () => {
    store('real', { [KEYS.storyDays]: steadyLedger(T0, T0 + HOUR) });
    expect(readState('park', 'real', NOW).story).toBeNull();
    expect(readState('park', 'sandbox', NOW).story).toEqual(emptyStoryLedger());
  });

  it('a hug refused over angry texts is shown refused', () => {
    const life = withStep(emptyTownLife(), 'park', 'dating', T0);
    const now = T0 + 2 * HOUR;
    const msgs = [2, 1].map((k) => ({ id: `msg-${k}`, at: now - k * 60_000, from: 'them', text: 'x', mood: 'angry' }));
    store('real', { [KEYS.townLife]: life, [KEYS.chatThreads]: { version: 1, threads: { park: { cleared: 0, msgs } } } });
    const v = explainPerson(readState('park', 'real', now));
    expect(v.mood.mood.decline).toBe('texts');
    expect(v.affection.hugRefused).toBe('giận vì tin nhắn');
  });

  it('how a break-up ended is in English when the interface is', () => {
    let life = withStep(emptyTownLife(), 'park', 'dating', T0);
    life = withEvent(life, { kind: 'broke-up', who: 'park', at: T0 + 3 * DAY, o: 'you', why: 'c', bond: 'high', leave: 'quiet' });
    expect(explainPerson(input(life, 'park')).unions[0].ended).toBe('bạn chia tay (lặng lẽ)');
    addDictionary(ui);
    setActiveLang('en');
    const v = explainPerson(input(life, 'park'));
    expect(v.unions[0].ended).toBe('you broke up (left quietly)');
    expect(v.history.find((r) => r.what === 'Đã chia tay')?.detail).toBe('you ended it · reason: someone else · left quietly');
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
