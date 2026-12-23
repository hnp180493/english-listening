// Max's drama on Zoe's route (docs/drafts/max-drama-draft.md, docs/town.md §43): the thaw, what is due when (S1, S8, the ten
// o'clock promise, the three days), the shop, the order with the group scene, every way through every scene.
import { describe, expect, it } from 'vitest';
import { GAME_DAY_MS, GAME_HOUR_MS } from './clockMath';
import { confrontNow } from './drama';
import { emptyTownLife, eventId, withChoice, withEvent, withProfile, withStep, type LifeEvent, type TownLife } from './life';
import {
  a2Pending,
  CODE,
  d3Pending,
  date3IsCold,
  exposedOther,
  maxAgainWait,
  maxFlags,
  maxHoldsGroup,
  maxShopNow,
  maxThaw,
  maxTick,
  maxWrites,
  nextTen,
  otherOf,
  realClock,
  s1Due,
  s8Due,
  s8For,
  s8Facts,
  SCENE,
  tenIsTomorrow,
  maxGreeting,
  maxGreetingLines,
  maxOthers,
  maxSceneOf,
  type MaxClock,
  bruiseStrength,
} from './maxDrama';
import { scenePaths } from './romanceBranch';
import { DATE_3_COLD } from '../../data/romance/cinema';
import { MAX_AGAIN_2, MAX_BRUISE, MAX_COLD, MAX_DEADLINE } from '../../data/romance/maxDrama';
import { romanceSteps } from './romance';

const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };
/** 09:00 on the game's clock: the clock is a function of the real time (./clockMath), a game day is GAME_DAY_MS. */
const T = Math.ceil(1_800_000_000_000 / GAME_DAY_MS) * GAME_DAY_MS + 9 * GAME_HOUR_MS;
const FACTS = { hearts: 99, bouquets: 9, rings: 9 };


function base(opts: { dates?: 0 | 1 | 2 | 3; s1?: string; s1sub?: string; date2?: string } = {}): TownLife {
  let l = withProfile(emptyTownLife(), ME, T);
  l = withStep(l, 'cinema', 'dating', T);
  const n = opts.dates ?? 3;
  (['date1', 'date2', 'date3'] as const).slice(0, n).forEach((s, i) => (l = withStep(l, 'cinema', s, T + (i + 1) * 1000)));
  if (opts.s1) {
    l = withChoice(l, SCENE.s1, opts.s1, T).life;
    if (opts.s1sub) l = withChoice(l, `${SCENE.s1}:b`, opts.s1sub, T).life;
    l = withEvent(l, { kind: 'scene', who: 'cinema', at: T + 500, o: SCENE.s1 });
  }
  if (opts.date2) l = withChoice(l, 'cinema-date-2', opts.date2, T).life;
  return l;
}
const dateOther = (l: TownLife, who: string, when: number) => withStep(l, who, 'dating', when);
const ev = (l: TownLife, e: Omit<LifeEvent, 'who'> & { who?: string }) => withEvent(l, { who: 'cinema', ...e } as LifeEvent);
const seen = (l: TownLife, o: string, when: number, other?: string) => ev(l, { kind: 'scene', at: when, o, ...(other ? { other } : {}) });
const clockAt = (game: number, atDoor = false): MaxClock => realClock(game, atDoor);

describe('the thaw', () => {
  const warm = (s1: string, sub: string | undefined, d2: string) => maxThaw(base({ s1, s1sub: sub, date2: d2 }));
  it('is mid before the street scene and for someone who skipped it', () => {
    expect(maxThaw(base({ dates: 1 }))).toBe('mid');
    expect(date3IsCold(base({ dates: 2 }))).toBe(false);
  });
  it('adds the street scene (3 / 2 / 1 / 0) to the bridge (+2 / +1 / -1)', () => {
    expect(warm('cinema-max-1-a', undefined, 'cinema-date-2-a')).toBe('warm');
    expect(warm('cinema-max-1-a', undefined, 'cinema-date-2-c')).toBe('mid');
    expect(warm('cinema-max-1-b', 'cinema-max-1-b1', 'cinema-date-2-b')).toBe('mid');
    expect(warm('cinema-max-1-b', 'cinema-max-1-b2', 'cinema-date-2-a')).toBe('mid');
    expect(warm('cinema-max-1-b', 'cinema-max-1-b2', 'cinema-date-2-c')).toBe('cold');
    expect(warm('cinema-max-1-c', undefined, 'cinema-date-2-b')).toBe('cold');
    expect(warm('cinema-max-1-c', undefined, 'cinema-date-2-a')).toBe('mid');
  });
  it('plays the cold third date only when cold, and flags the thaw', () => {
    const cold = base({ dates: 2, s1: 'cinema-max-1-c', date2: 'cinema-date-2-c' });
    expect(date3IsCold(cold)).toBe(true);
    const step = romanceSteps(cold, 'cinema', FACTS, T + 10 * GAME_DAY_MS).find((s) => s.kind === 'date');
    expect(step?.scene?.id).toBe(DATE_3_COLD.id);
    expect(maxFlags(cold).has('max-cold')).toBe(true);
    const warmLife = base({ dates: 2, s1: 'cinema-max-1-a', date2: 'cinema-date-2-a' });
    expect(romanceSteps(warmLife, 'cinema', FACTS, T + 10 * GAME_DAY_MS).find((s) => s.kind === 'date')?.scene?.id).toBe('cinema-date-3');
  });
});

describe('S1 and S8: when they come', () => {
  it('S1 comes after date 1 and never after date 3 or the public scene', () => {
    expect(s1Due(base({ dates: 1 }), T + 1)).toBe(true);
    expect(s1Due(base({ dates: 0 }), T + 1)).toBe(false);
    expect(s1Due(base({ dates: 3 }), T + 1)).toBe(false);
    expect(s1Due(base({ dates: 2, s1: 'cinema-max-1-a' }), T + 1)).toBe(false);
  });
  it('S8 is due one game day after the second courtship began, once; the group waits for it', () => {
    const l = dateOther(base({ dates: 1, s1: 'cinema-max-1-a' }), 'cafe', T + 3000);
    expect(s8Due(l, T + 3000 + GAME_DAY_MS - 10, realClock(T + 3000 + GAME_DAY_MS - 10))).toBeNull();
    const now = T + 3000 + GAME_DAY_MS + 10;
    expect(s8Due(l, now, realClock(now))).toEqual({ v2: false, other: 'cafe' });
    expect(maxHoldsGroup(l, now)).toBe(true);
    expect(confrontNow(l, T + 3000 + 30 * GAME_DAY_MS)).toBeNull();
  });
  it('the group has been through it: S8-V2, and S8 never writes `confronted`', () => {
    let l = dateOther(base({ dates: 1, s1: 'cinema-max-1-a' }), 'cafe', T + 3000);
    l = ev(l, { kind: 'confronted', at: T + 4000 });
    const now = T + 3000 + GAME_DAY_MS + 10;
    expect(s8Due(l, now, realClock(now))?.v2).toBe(true);
    for (const w of maxWrites(SCENE.s8, { [SCENE.s8]: 'cinema-max-8-b' }, 'cafe')) expect(w.o).not.toBe('confronted');
  });
  it('nobody engaged gets no S8, nobody else dated either', () => {
    expect(s8Due(base({ dates: 1 }), T + 5 * GAME_DAY_MS, realClock(T + 5 * GAME_DAY_MS))).toBeNull();
    const eng = withStep(dateOther(base({ dates: 1 }), 'cafe', T + 3000), 'cafe', 'engaged', T + 3500);
    expect(s8Due(eng, T + 5 * GAME_DAY_MS, realClock(T + 5 * GAME_DAY_MS))).toBeNull();
  });
  it('after S8 the group waits one more game day, then speaks', () => {
    let l = dateOther(base({ dates: 1, s1: 'cinema-max-1-a' }), 'cafe', T + 3000);
    const s8At = T + 3000 + 2 * GAME_DAY_MS;
    l = withChoice(l, SCENE.s8, 'cinema-max-8-a', s8At).life;
    l = withChoice(l, `${SCENE.s8}:a`, 'cinema-max-8-a1', s8At).life;
    l = seen(l, SCENE.s8, s8At, 'cafe');
    expect(s8Facts(l)?.way).toBe('a1');
    expect(maxHoldsGroup(l, s8At + GAME_DAY_MS - 10)).toBe(true);
    expect(maxHoldsGroup(l, s8At + GAME_DAY_MS + 10)).toBe(false);
  });
});

describe('the bruise', () => {
  it('is strongest on the first day and fades to nothing at BRUISE_DAYS', () => {
    let l = dateOther(base({ dates: 1, s1: 'cinema-max-1-a' }), 'cafe', T + 3000);
    const at = T + 3000 + 2 * GAME_DAY_MS;
    l = withChoice(l, SCENE.s8, 'cinema-max-8-b', at).life;
    l = seen(l, SCENE.s8, at, 'cafe');
    expect(bruiseStrength(l, realClock(at))).toBeCloseTo(1, 1);
    const mid = bruiseStrength(l, realClock(at + 1.75 * GAME_DAY_MS));
    expect(mid).toBeGreaterThan(0.3);
    expect(mid).toBeLessThan(0.7);
    expect(bruiseStrength(l, realClock(at + 3.6 * GAME_DAY_MS))).toBe(0);
  });
  it('is none for a way nobody was hit', () => {
    let l = dateOther(base({ dates: 1, s1: 'cinema-max-1-a' }), 'cafe', T + 3000);
    const at = T + 3000 + 2 * GAME_DAY_MS;
    l = withChoice(l, SCENE.s8, 'cinema-max-8-a', at).life;
    l = withChoice(l, `${SCENE.s8}:a`, 'cinema-max-8-a1', at).life;
    l = seen(l, SCENE.s8, at, 'cafe');
    expect(bruiseStrength(l, realClock(at))).toBe(0);
  });
});

describe('the ten o\'clock promise', () => {
  const tenAt = (day: number) => T + day * GAME_DAY_MS + 13 * GAME_HOUR_MS; // 22:00
  it('knows when ten is tonight and when it is tomorrow night', () => {
    expect(tenIsTomorrow(T)).toBe(false); // 09:00
    expect(tenIsTomorrow(T + 11 * GAME_HOUR_MS)).toBe(false); // 20:00 exactly
    expect(tenIsTomorrow(T + 11 * GAME_HOUR_MS + 60_000)).toBe(true);
    expect(nextTen(T, 0)).toBe(tenAt(0));
  });
  const promised = (code: string, when: number) => seen(dateOther(base({ dates: 3, s1: 'cinema-max-1-a' }), 'cafe', T + 3000), code, when, 'cafe');
  it('opens the door scene only at the door, in the hour around ten; before it nothing, after it the lobby', () => {
    const l = promised(CODE.a2, T + 3500);
    const due = tenAt(0);
    expect(maxTick(l, due - 2 * GAME_HOUR_MS, clockAt(due - 2 * GAME_HOUR_MS, true))).toBeNull();
    expect(maxTick(l, due, clockAt(due, false))).toBeNull();
    expect(maxTick(l, due, clockAt(due, true))?.scene).toBe('door');
    expect(maxTick(l, due + GAME_HOUR_MS + 1000, clockAt(due + GAME_HOUR_MS + 1000, true))?.scene).toBe('lobby');
  });
  it('a promise for tomorrow night falls due the next evening, not tonight', () => {
    const when = T + 12 * GAME_HOUR_MS; // 21:00
    const l = promised(CODE.a2n, when);
    expect(a2Pending(l, clockAt(when))?.due).toBe(tenAt(1));
    expect(maxTick(l, tenAt(0), clockAt(tenAt(0), true))).toBeNull();
  });
  it('is settled quietly when the other one is not dated any more', () => {
    const l = seen(base({ dates: 3 }), CODE.a2, T + 3500, 'cafe');
    expect(maxTick(l, tenAt(0), clockAt(tenAt(0), true))?.silent?.[0]?.o).toBe(CODE.a2Met);
  });
  it('time away does not count: a wait runs from when this machine first saw the event', () => {
    const l = promised(CODE.a2, T + 3500);
    // the machine saw it at game time T+10h; the book says T+3500 (real): the wait is the game clock's, not the book's
    const slow: MaxClock = { game: tenAt(0) + 5 * GAME_HOUR_MS, since: () => 0, seenAt: () => T + 10 * GAME_HOUR_MS, atDoor: true };
    expect(a2Pending(l, slow)?.due).toBe(tenAt(0));
    expect(maxTick(l, T + 9 * GAME_DAY_MS, slow)?.scene).toBe('lobby'); // clock past the window: the lobby, however much real time passed
  });
});

describe('Zoe told: three days', () => {
  it('holds her dates, then writes to the learner, or settles quietly', () => {
    const l0 = dateOther(base({ dates: 3, s1: 'cinema-max-1-a' }), 'cafe', T + 3000);
    const told = seen(l0, CODE.told, T + 4000, 'cafe');
    expect(d3Pending(told)).not.toBeNull();
    const steps = romanceSteps(told, 'cinema', FACTS, T + 5000).filter((s) => s.kind === 'date');
    expect(steps.every((s) => !s.ready)).toBe(true);
    const clock: MaxClock = { game: T, since: () => 3 * GAME_DAY_MS, seenAt: () => T, atDoor: false };
    expect(maxTick(told, T + 5000, clock)?.scene).toBe('msg3');
    const ended = withEvent(told, { kind: 'broke-up', who: 'cafe', at: T + 4500, o: 'you' });
    expect(maxTick(ended, T + 5000, clock)?.silent?.[0]?.o).toBe(CODE.d3Kept);
  });

  it('the three days count down by the game days (owner 2026-12-19: a wait that always says the same number)', () => {
    const told = seen(dateOther(base({ dates: 3, s1: 'cinema-max-1-a' }), 'cafe', T + 3000), CODE.told, T + 4000, 'cafe');
    const need = (game: number) => romanceSteps(told, 'cinema', { ...FACTS, maxClock: clockAt(game) }, game).find((s) => s.kind === 'date')?.need;
    expect(need(T + 5000)).toBe('Zoe cần thời gian: bạn còn 3 ngày để chấm dứt với người kia');
    expect(need(T + GAME_DAY_MS)).toBe('Zoe cần thời gian: bạn còn 2 ngày để chấm dứt với người kia');
    expect(need(T + 2 * GAME_DAY_MS + 5000)).toBe('Zoe cần thời gian: bạn còn 1 ngày để chấm dứt với người kia');
    expect(need(T + 3 * GAME_DAY_MS - 5000)).toBe('Zoe cần thời gian: hôm nay là hạn chót để bạn chấm dứt với người kia');
  });
});

describe('the shop', () => {
  const closedSet = (s1: string, sub?: string) => {
    const r = maxShopNow(base({ dates: 1, s1, s1sub: sub }), T + 2000, realClock(T + 2000));
    return r.kind === 'closed' ? r.set : r.kind;
  };
  it('is shut after S1 in the way the street scene went', () => {
    expect(closedSet('cinema-max-1-a')).toBe('a');
    expect(closedSet('cinema-max-1-b', 'cinema-max-1-b1')).toBe('b');
    expect(closedSet('cinema-max-1-c')).toBe('c');
  });
  it('serves again after date 2 (A), date 3 (B), date 3 and a week (C), once', () => {
    expect(maxShopNow(base({ dates: 2, s1: 'cinema-max-1-a' }), T + 9000, realClock(T + 9000))).toEqual({ kind: 'play', scene: 's5' });
    expect(maxShopNow(base({ dates: 2, s1: 'cinema-max-1-b', s1sub: 'cinema-max-1-b1' }), T + 9000, realClock(T + 9000)).kind).toBe('closed');
    expect(maxShopNow(base({ dates: 3, s1: 'cinema-max-1-b', s1sub: 'cinema-max-1-b1' }), T + 9000, realClock(T + 9000))).toEqual({ kind: 'play', scene: 's5' });
    expect(maxShopNow(base({ dates: 3, s1: 'cinema-max-1-c' }), T + 9000, realClock(T + 9000)).kind).toBe('closed');
    expect(maxShopNow(base({ dates: 3, s1: 'cinema-max-1-c' }), T + 8 * GAME_DAY_MS, realClock(T + 8 * GAME_DAY_MS))).toEqual({ kind: 'play', scene: 's5' });
    const heard = seen(base({ dates: 3, s1: 'cinema-max-1-a' }), SCENE.s5, T + 9000);
    expect(maxShopNow(heard, T + 10000, realClock(T + 10000)).kind).toBe('open');
  });
  it('gives the catch-up (S6) to someone past date 3 with no street scene, once', () => {
    expect(maxShopNow(base({ dates: 3 }), T + 5000, realClock(T + 5000))).toEqual({ kind: 'play', scene: 's6' });
    expect(maxShopNow(seen(base({ dates: 3 }), SCENE.s6, T + 6000), T + 7000, realClock(T + 7000)).kind).toBe('open');
  });
  it('after the public scene stays shut 14 game days after a punch, 7 when nobody was hit; a punch has S5b too', () => {
    const make = (top: string, sub?: string) => {
      let l = dateOther(base({ dates: 3, s1: 'cinema-max-1-a' }), 'cafe', T + 3000);
      l = seen(l, SCENE.s5, T + 3100);
      l = withChoice(l, SCENE.s8, top, T + 4000).life;
      if (sub) l = withChoice(l, `${SCENE.s8}:${top.endsWith('c') ? 'c' : 'a'}`, sub, T + 4000).life;
      return seen(l, SCENE.s8, T + 4000, 'cafe');
    };
    const hit = make('cinema-max-8-b');
    expect(maxShopNow(hit, T + 4000 + 13 * GAME_DAY_MS, realClock(T + 4000 + 13 * GAME_DAY_MS)).kind).toBe('closed');
    const after = T + 4000 + 15 * GAME_DAY_MS;
    expect(maxShopNow(hit, after, realClock(after))).toEqual({ kind: 'play', scene: 's5b' });
    const soft = make('cinema-max-8-a', 'cinema-max-8-a1');
    expect(maxShopNow(soft, T + 4000 + 8 * GAME_DAY_MS, realClock(T + 4000 + 8 * GAME_DAY_MS)).kind).toBe('open');
  });
});

describe('what the end of a scene writes', () => {
  const o = (w: ReturnType<typeof maxWrites>) => w.map((x) => `${x.kind}:${x.o}${x.other ? '@' + x.other : ''}`);
  it('S8 A1 tells her, A2 promises ten, B and C-bite lose her, C-tell tells her', () => {
    expect(o(maxWrites(SCENE.s8, { [SCENE.s8]: 'cinema-max-8-a', [`${SCENE.s8}:a`]: 'cinema-max-8-a1' }, 'cafe'))).toEqual([`scene:${CODE.told}@cafe`]);
    expect(o(maxWrites(SCENE.s8, { [SCENE.s8]: 'cinema-max-8-a', [`${SCENE.s8}:a`]: 'cinema-max-8-a2' }, 'cafe'))).toEqual([`scene:${CODE.a2}@cafe`]);
    expect(o(maxWrites(SCENE.s8, { [SCENE.s8]: 'cinema-max-8-a', [`${SCENE.s8}:a`]: 'cinema-max-8-a2n' }, 'cafe'))).toEqual([`scene:${CODE.a2n}@cafe`]);
    expect(o(maxWrites(SCENE.s8, { [SCENE.s8]: 'cinema-max-8-b' }, 'cafe'))).toEqual(['broke-up:them', `scene:${CODE.left}@cafe`]);
    expect(o(maxWrites(SCENE.s8, { [SCENE.s8]: 'cinema-max-8-c', [`${SCENE.s8}:c`]: 'cinema-max-8-ct' }, 'cafe'))).toEqual([`scene:${CODE.told}@cafe`]);
    expect(o(maxWrites(SCENE.s8, { [SCENE.s8]: 'cinema-max-8-c', [`${SCENE.s8}:c`]: 'cinema-max-8-cb' }, 'cafe'))).toEqual(['broke-up:them', `scene:${CODE.left}@cafe`]);
  });
  it('V2, door, lobby, message', () => {
    expect(o(maxWrites(SCENE.s8v2, { [SCENE.s8v2]: 'cinema-max-8v2-a' }, null))).toEqual([`scene:${CODE.told}`]);
    expect(o(maxWrites(SCENE.s8v2, { [SCENE.s8v2]: 'cinema-max-8v2-c' }, null))).toEqual(['broke-up:them', `scene:${CODE.left}`]);
    expect(o(maxWrites(SCENE.door, {}, 'cafe'))).toEqual([`scene:${CODE.a2Met}@cafe`, `scene:${CODE.told}@cafe`]);
    expect(o(maxWrites(SCENE.lobby, {}, 'cafe'))[0]).toBe(`scene:${CODE.a2Missed}@cafe`);
    expect(o(maxWrites(SCENE.msg3, {}, 'cafe'))[0]).toBe(`scene:${CODE.d3Broke}@cafe`);
    expect(maxWrites(SCENE.s1, {}, null)).toEqual([]);
  });
  it('she can be courted again only a week after she left, with nobody else dated, and the scene is heard once', () => {
    let l = withEvent(base({ dates: 1 }), { kind: 'broke-up', who: 'cinema', at: T + 4000, o: 'them' });
    l = seen(l, CODE.left, T + 4001, 'cafe');
    const clock = (g: number): MaxClock => ({ game: g, since: (e) => g - e.at, seenAt: (e) => e.at });
    expect(maxAgainWait(l, T + 5000, clock(T + 5000))).toBe('Zoe cần thêm 7 ngày nữa');
    expect(maxAgainWait(l, T + 6 * GAME_DAY_MS, clock(T + 6 * GAME_DAY_MS))).toBe('Zoe cần thêm 1 ngày nữa');
    expect(maxAgainWait(l, T + 7 * GAME_DAY_MS, clock(T + 7 * GAME_DAY_MS))).toBe('Zoe cần nốt hôm nay nữa');
    expect(maxAgainWait(l, T + 8 * GAME_DAY_MS, clock(T + 8 * GAME_DAY_MS))).toBeNull();
    expect(maxAgainWait(dateOther(l, 'cafe', T + 6000), T + 8 * GAME_DAY_MS, clock(T + 8 * GAME_DAY_MS))).not.toBeNull();
    expect(exposedOther(l)).toBe('cafe');
    const again = romanceSteps(l, 'cinema', { ...FACTS, maxClock: clock(T + 8 * GAME_DAY_MS) }, T + 8 * GAME_DAY_MS);
    // (an ex with a pack: the way back is the talk heard right; before the week it is a shut door)
    expect(again.find((s) => s.kind === 'reconcile')?.ready).toBe(true);
    const soon = romanceSteps(l, 'cinema', { ...FACTS, maxClock: clock(T + 5000) }, T + 5000);
    expect(soon.find((s) => s.kind === 'confess')?.ready).toBe(false);
  });
});

describe("Zoe's way back after the public scene (cinema-again-2)", () => {
  const D = 86400000;
  /** She left in the street over Emma, Emma let go, Zoe asked out again thirty days later. */
  const back = () => {
    let l = dateOther(base({ dates: 1 }), 'cafe', T + 3000);
    l = seen(l, SCENE.s8, T + 5 * D, 'cafe');
    l = ev(l, { kind: 'broke-up', at: T + 5 * D + 1, o: 'them' });
    l = seen(l, CODE.left, T + 5 * D + 2, 'cafe');
    l = ev(l, { kind: 'broke-up', who: 'cafe', at: T + 6 * D, o: 'you' });
    return dateOther(l, 'cinema', T + 30 * D);
  };
  const dateOf = (l: TownLife, now: number) => romanceSteps(l, 'cinema', FACTS, now).find((s) => s.kind === 'date');

  it('a date that says {other} knows who that was', () => {
    const step = dateOf(back(), T + 31 * D);
    expect(step?.scene?.id).toBe('cinema-again-2');
    expect(JSON.stringify(step?.scene)).toContain('{other}');
    expect(step?.other).toBe('cafe');
  });

  it('is heard once: a later second courtship, after an ordinary break-up, does not play it again', () => {
    let l = seen(back(), 'cinema-again-2', T + 31 * D);
    l = withStep(l, 'cinema', 'date1', T + 31 * D);
    l = ev(l, { kind: 'broke-up', at: T + 40 * D, o: 'you' });
    l = dateOther(l, 'cinema', T + 70 * D);
    const step = dateOf(l, T + 71 * D);
    expect(step?.ready).toBe(true);
    expect(step?.scene?.id).toBe('cinema-date-1');
  });
});

describe('every way through every scene reaches an end', () => {
  const flagsOf = (...f: string[]) => ({ flags: new Set(f) });
  it('S8 for each hour, each other (town, Westbay) and V2', () => {
    for (const late of [false, true]) {
      for (const other of ['cafe', 'friend', 'office', 'clinic', 'park', ...maxOthers().filter((x) => x.length > 0)]) {
        const scene = s8For(late, other);
        const paths = scenePaths(scene, flagsOf());
        expect(paths.length, `${late} ${other}`).toBeGreaterThanOrEqual(5);
        for (const p of paths) expect(p.path.ended || p.path.items.length > 0).toBe(true);
        // exactly one of the two "face to face" answers
        const ids = paths.flatMap((p) => Object.values(p.picks as Record<string, string>));
        expect(ids.includes(late ? 'cinema-max-8-a2' : 'cinema-max-8-a2n')).toBe(false);
      }
    }
    expect(scenePaths(s8For(false, null, true), flagsOf()).length).toBeGreaterThanOrEqual(2);
  });
  it('the others', () => {
    for (const k of ['s1', 's5', 's5b', 's6', 's7', 'door', 'lobby', 'msg3'] as const) expect(scenePaths(maxSceneOf(k), flagsOf()).length, k).toBeGreaterThanOrEqual(1);
    expect(scenePaths(MAX_AGAIN_2, flagsOf()).length).toBeGreaterThanOrEqual(3);
  });
  it('a town person who stands in the crowd, a Westbay one rings', () => {
    const town = JSON.stringify(s8For(false, 'cafe'));
    expect(town).toContain('cafe');
    const city = maxOthers().find((x) => !['cafe', 'friend', 'office', 'clinic', 'park'].includes(x));
    if (city) expect(JSON.stringify(s8For(false, city))).toContain('rung'.slice(0, 0) + 'Điện thoại trong túi bạn rung lên');
  });
});

describe('what is said around', () => {
  const l = dateOther(base({ dates: 1, s1: 'cinema-max-1-c' }), 'cafe', T + 3000);
  it('the cold days: each of the four says one thing, Zoe only while she is dated', () => {
    const plays = () => 0;
    expect(maxGreeting('cafe', l, T + 2000, realClock(T + 2000), plays)?.text).toBeTruthy();
    expect(maxGreeting('cinema', l, T + 2000, realClock(T + 2000), plays)).not.toBeNull();
    expect(maxGreeting('square', l, T + 2000, realClock(T + 2000), plays)).toBeNull();
  });
  it('every clip line is a clean sentence with no called name and no leftover braces', () => {
    for (const g of maxGreetingLines()) {
      expect(g.text).not.toMatch(/[{}]/);
      expect(g.text.length).toBeGreaterThan(1);
    }
    expect(MAX_BRUISE.length).toBeGreaterThan(0);
    expect(MAX_DEADLINE.length).toBeGreaterThan(0);
    expect(Object.keys(MAX_COLD).sort()).toEqual(['a', 'b', 'c']);
  });
  it('{other} is the oldest of the others dated', () => {
    expect(otherOf(dateOther(dateOther(base({ dates: 1 }), 'cafe', T + 3000), 'friend', T + 4000), T + 5000)).toBe('cafe');
    expect(eventId('scene', 'cinema', 1)).toBe('scene-cinema-1');
  });
});
