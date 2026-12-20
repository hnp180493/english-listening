// The relationship and mood rules on GAME days (docs/town.md §48, owner 2026-12-19: "đổi hết nhóm 2"): each rule that
// waits for or counts days, with the story's clock of a learner always in the town (a game day every 14 min 20 s).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GAME_DAY_MS } from './clockMath';
import { anniversaryDays, coldShoulderDaysLeft, coldShoulderDaysToGo, coldShoulderUntil, confrontNow, heardBy, homeAngerOf, marriedNow, warmthOf, WARMTH } from './drama';
import { emptyTownLife, kidAge, daysOld, relationsOf, withEvent, withKid, withProfile, withSeen, withStep, type TownLife } from './life';
import { declineUntil, firstToday, withAffection } from './affection';
import { romanceSteps } from './romance';
import { declineLine } from '../../features/town/upset';
import { blockText } from '../../features/town/blockText';
import { applyChatFriendship, metToday, paidToday, setFriendDays, type FriendDayKind } from './friendship';
import { emptyTownProgress, type EpisodeProgress } from './progress';
import { isEpisodeDue } from './episodes';
import { CALM_MOOD, moodCauses, type PersonMood } from './mood';
import { emptyMoodNotes } from './moodNotes';
import { moodReason } from '../../features/town/moodText';
import { emptyStoryLedger, ledgerClock, setStoryClock, steadyLedger, storyDay, withGameDay } from './storyClock';

const G = GAME_DAY_MS;
/** A game midnight; game day n's time a part into it. */
const S0 = Math.floor(new Date(2026, 11, 1, 9).getTime() / G) * G;
const at = (n: number, part = 0.3) => S0 + (n + part) * G;
const sd = (n: number) => storyDay(at(n));
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };
const hasPack = (who: string) => who === 'cafe';

beforeEach(() => setStoryClock(ledgerClock(steadyLedger(S0 - G, S0 + 600 * G))));
afterEach(() => {
  setStoryClock(null);
  setFriendDays(null);
});

/** Courted on game days 0, 1, 2 … up to `step`. */
function upTo(step: 'dating' | 'married'): TownLife {
  let life = withProfile(emptyTownLife(), ME, at(0));
  for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) {
    life = withStep(life, 'cafe', s, at(i));
    if (s === step) break;
  }
  return life;
}
const current = (life: TownLife, now: number) => relationsOf(life, now).current!;

describe('the story clock', () => {
  it('moves on a day per game day, many on one real date', () => {
    expect(sd(1) > sd(0)).toBe(true);
    expect(new Date(at(0)).getDate()).toBe(new Date(at(40)).getDate());
    expect(sd(40) > sd(39)).toBe(true);
  });
});

describe('a quarrel at the house (owner 2026-12-19: "qua ngày mới rồi sao vẫn không nói được?")', () => {
  it('waits the rest of that game day, is cold the next', () => {
    const life = withEvent(upTo('dating'), { kind: 'quarrel', who: 'cafe', at: at(3), o: 'home', ok: false });
    expect(homeAngerOf(current(life, at(3, 0.6)), at(3, 0.6))).toBe('wait');
    expect(homeAngerOf(current(life, at(4, 0.01)), at(4, 0.01))).toBe('cold');
  });

  it('a sleep to the next morning ends the wait at once', () => {
    const life = withEvent(upTo('dating'), { kind: 'quarrel', who: 'cafe', at: at(3), o: 'home', ok: false });
    // the learner's machine: in the town up to day 3, then a sleep that crosses the game's midnight a minute later
    const before = steadyLedger(S0 - G, at(3));
    const slept = withGameDay(before, 'd-steady01', Math.floor(S0 / G) + 4, at(3) + 60_000);
    setStoryClock(ledgerClock(before));
    expect(homeAngerOf(current(life, at(3) + 120_000), at(3) + 120_000)).toBe('wait');
    setStoryClock(ledgerClock(slept));
    expect(homeAngerOf(current(life, at(3) + 120_000), at(3) + 120_000)).toBe('cold');
  });


  it('a quarrel from before the ledger was kept is over once it counts (owner 2026-12-19: Emma still "come back tomorrow" on day 5)', () => {
    const q = at(3);
    const life = withEvent(upTo('dating'), { kind: 'quarrel', who: 'cafe', at: q, o: 'home', ok: false });
    // the new build loads an hour later the same real day: its first game day is written then
    setStoryClock(ledgerClock(withGameDay(emptyStoryLedger(), 'd-fresh0001', Math.floor((q + 3_600_000) / G), q + 3_600_000)));
    expect(homeAngerOf(current(life, q + 3_700_000), q + 3_700_000)).toBe('cold');
  });
});

describe('married life on game days', () => {
  const wed = () => upTo('married'); // married on game day 5

  it('the honeymoon is seven game days', () => {
    expect(marriedNow(wed(), at(11), () => null, hasPack)!.honeymoon).toBe(true);
    expect(marriedNow(wed(), at(12), () => null, hasPack)!.honeymoon).toBe(false);
  });

  it('a quarrel not made up: the cold day is the next game day', () => {
    const life = withEvent(wed(), { kind: 'quarrel', who: 'cafe', at: at(14), o: 'missed', ok: false });
    expect(marriedNow(life, at(14, 0.8), () => null, hasPack)!.pending.cold).toBeNull();
    expect(marriedNow(life, at(15), () => null, hasPack)!.pending.cold).toBe('missed');
  });

  it("a meeting set for tomorrow falls on the next game day; missed while there, it is a quarrel; missed away, it lapses", () => {
    const life = withEvent(wed(), { kind: 'promise', who: 'cafe', at: at(14), o: 'hill', ok: true });
    expect(marriedNow(life, at(15), () => null, hasPack)!.pending.meet).toMatchObject({ due: sd(15) });
    expect(marriedNow(life, at(16), () => null, hasPack)!.pending.quarrel).toBeNull();
    const there = withSeen(life, sd(15), at(15));
    expect(marriedNow(there, at(16), () => null, hasPack)!.pending.quarrel).toBe('missed');
  });

  it('game days here without a word cost warmth, a run three times at most', () => {
    let life = wed();
    for (let n = 13; n <= 17; n++) life = withSeen(life, sd(n), at(n));
    expect(warmthOf(life, current(life, at(18)), at(18))).toBe(WARMTH.start + 3 * WARMTH.ignored);
  });

  it("the learner's own filing is final three game days on", () => {
    const life = withEvent(wed(), { kind: 'filed', who: 'cafe', at: at(14), o: 'you' });
    expect(relationsOf(life, at(17, 0.2)).unions[0].stage).not.toBe('over');
    expect(relationsOf(life, at(17, 0.4)).unions[0]).toMatchObject({ stage: 'over', ended: { how: 'divorced' } });
  });

  it('the week anniversary is seven game days after the wedding', () => {
    expect(anniversaryDays(current(wed(), at(12)), sd(12))[0]).toEqual({ n: 7, day: sd(12) });
  });

  it('a child grows by game days', () => {
    const born = at(20);
    const made = withKid(wed(), 'Bin', 'boy', born)!;
    expect(made.life.kids[made.id]).toBeTruthy();
    expect(daysOld(born, at(23))).toBe(3);
    expect(kidAge(born, at(26))).toBe('baby');
    expect(kidAge(born, at(27))).toBe('toddler');
  });
});

describe('dating several, the town talking, hugs', () => {
  it('the distance after the group scene counts game days', () => {
    const life = withEvent(upTo('dating'), { kind: 'confronted', who: 'cafe', at: at(3), ok: true });
    expect(coldShoulderDaysLeft(life, 'cafe', at(4))).toBe(2);
    expect(coldShoulderUntil(life, 'cafe', at(4))).toBeGreaterThan(at(4));
    expect(coldShoulderDaysLeft(life, 'cafe', at(6, 0.31))).toBe(0);
    expect(coldShoulderUntil(life, 'cafe', at(6, 0.31))).toBe(0);
  });

  it('the days to go count down as the HUD counts days (owner 2026-12-19: "giận ngày thứ 7 giờ là ngày 11 mà text vẫn hiển thị vậy")', () => {
    // missed: a week, from game day 7 to game day 14
    const life = withEvent(upTo('dating'), { kind: 'confronted', who: 'cafe', at: at(7), ok: false });
    const line = (t: number) => declineLine('distance', 'Lily', declineUntil(life, 'cafe', 'distance', t));
    expect(coldShoulderDaysToGo(life, 'cafe', at(7, 0.5))).toBe(7);
    expect(line(at(7, 0.5))).toBe('Lily cần thêm 7 ngày để nghĩ.');
    expect(line(at(8, 0.01))).toBe('Lily cần thêm 6 ngày để nghĩ.');
    expect(line(at(11, 0.16))).toBe('Lily cần thêm 3 ngày để nghĩ.');
    expect(line(at(13, 0.9))).toBe('Lily cần thêm 1 ngày để nghĩ.');
    // the last day: the rest of it, then it is over
    expect(line(at(14, 0.1))).toBe('Lily cần nghĩ nốt hôm nay.');
    expect(coldShoulderDaysToGo(life, 'cafe', at(14, 0.31))).toBeNull();
    expect(blockText({ why: 'distance', days: 3 }, 'Lily')).toBe('Lily cần thời gian nghĩ, chưa kể chuyện (còn 3 ngày)');
    expect(blockText({ why: 'distance', days: 0 }, 'Lily')).toBe('Lily cần thời gian nghĩ, chưa kể chuyện (hết hôm nay)');
  });

  it('no date while the distance lasts, its last day too', () => {
    const life = withEvent(upTo('dating'), { kind: 'confronted', who: 'cafe', at: at(7), ok: true });
    const date = (t: number) => romanceSteps(life, 'cafe', { hearts: 10, bouquets: 0, rings: 0 }, t).find((s) => s.kind === 'date');
    expect(date(at(9, 0.1))).toMatchObject({ ready: false, need: 'Emma cần thêm 1 ngày để nghĩ' });
    expect(date(at(10, 0.1))).toMatchObject({ ready: false, need: 'Emma cần nghĩ nốt hôm nay' });
    expect(date(at(10, 0.5))).toMatchObject({ ready: true, need: null });
  });

  it('two courtships have it out two game days after the newer began; family hear a game day on', () => {
    let life = upTo('dating');
    life = withStep(life, 'park', 'dating', at(1));
    expect(confrontNow(life, at(2, 0.2))).toBeNull();
    expect(confrontNow(life, at(3, 0.4))).toEqual(['cafe', 'park']);
    const e = { kind: 'quarrel' as const, who: 'square', at: at(3) };
    expect(heardBy(e, at(3, 0.9)).some((h) => h.how === 'family')).toBe(false);
    expect(heardBy(e, at(4, 0.31)).some((h) => h.how === 'family')).toBe(true);
  });

  it('a hug counts once a game day', () => {
    const life = withAffection(upTo('dating'), 'cafe', at(3));
    expect(firstToday(life, 'cafe', at(3, 0.9))).toBe(false);
    expect(firstToday(life, 'cafe', at(4))).toBe(true);
  });
});

describe("friendship's once a day", () => {
  it('a chat pays its +15 and +5 once a game day (the marks: the story day\'s)', () => {
    const marks = new Set<string>();
    setFriendDays({ has: (k: FriendDayKind, p, now) => marks.has(`${storyDay(now)}:${k}:${p}`), add: (k, p, now) => void marks.add(`${storyDay(now)}:${k}:${p}`) });
    const device = 'd-test0001';
    const chat = (now: number, progress = emptyTownProgress()) => {
      const first = !metToday(progress, 'cafe', now);
      const w = applyChatFriendship(progress, 'cafe', 4, first, now, device);
      for (const k of w.paid ?? []) marks.add(`${storyDay(now)}:${k}:cafe`);
      return w;
    };
    expect(chat(at(3)).paid).toEqual(['bond', 'met']);
    expect(paidToday(emptyTownProgress(), 'bond', 'cafe', at(3, 0.9))).toBe(true);
    expect(chat(at(3, 0.9))).toMatchObject({ points: 0, paid: [] });
    expect(chat(at(4)).paid).toEqual(['bond', 'met']);
  });
});

describe('moods', () => {
  it('"yesterday" is the game day before', () => {
    const m: PersonMood = { ...CALM_MOOD, mood: 'angry', strength: 2, why: 'missed', since: at(3) };
    expect(moodReason(m, at(4))).toContain('hôm qua');
    expect(moodReason(m, at(5))).not.toContain('hôm qua');
  });

  it('just together lasts three game days', () => {
    const life = upTo('dating');
    const input = (now: number) => ({ who: 'cafe', now, life, married: null, threads: { version: 1 as const, threads: {} }, notes: emptyMoodNotes(), hearts: 5, progress: emptyTownProgress() });
    expect(moodCauses(input(at(2))).some((c) => c.why === 'together')).toBe(true);
    expect(moodCauses(input(at(3, 0.31))).some((c) => c.why === 'together')).toBe(false);
  });
});

describe('left on the real date', () => {
  it("an episode's re-listen waits real days (it pays xu, and it is spaced repetition)", () => {
    const e: EpisodeProgress = { stage: 1, at: at(0), okAt: at(0), firstGist: 0, bestLines: 0 };
    expect(isEpisodeDue(e, at(60))).toBe(false);
    expect(isEpisodeDue(e, at(0) + 40 * 86_400_000)).toBe(true);
  });
});
