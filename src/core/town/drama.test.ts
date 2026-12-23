import { afterEach, describe, expect, it } from 'vitest';
import { townDay } from './progress';
import { ledgerClock, setStoryClock, steadyLedger } from './storyClock';
import { GAME_DAY_MS } from './clockMath';
import { emptyTownLife, withEvent, withKid, withProfile, withSeen, withStep, withTalked, relationsOf, type TownLife } from './life';
import {
  COOL_BELOW,
  courtAgainAt,
  courtAgainIn,
  custodyToday,
  EX_CAP,
  exesOf,
  heardBy,
  heartCap,
  marriedNow,
  meetDue,
  PROMISE_EVERY,
  reconciledWith,
  weekdayOf,
  type MeetWhenOf,
  TRUST,
  trustOf,
  warmthOf,
  WARMTH,
} from './drama';

const DAY = 86400000;
const T = new Date(2026, 10, 2, 9).getTime();
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };
const hasPack = (who: string) => who === 'cafe';
const birthday = () => null;

function married(at = T): TownLife {
  let life = withProfile(emptyTownLife(), ME, at);
  for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) life = withStep(life, 'cafe', s, at + i * DAY);
  return life;
}
const wed = T + 5 * DAY;
const dayAt = (n: number, hour = 10) => wed + n * DAY + (hour - 9) * 3600000;

describe('warmth: neglect counts only the days the learner came (docs/marriage-plan.md §3.3)', () => {
  it('a day away costs nothing; a day here without a word costs, a run at most three times', () => {
    let life = married();
    const u = () => relationsOf(life, dayAt(13)).current!;
    // ten days away entirely: warmth stays where it began
    expect(warmthOf(life, u(), dayAt(13))).toBe(WARMTH.start);
    // five days here (after the honeymoon), no talk: three of them count
    for (let n = 8; n <= 12; n++) life = withSeen(life, townDay(dayAt(n)));
    expect(warmthOf(life, u(), dayAt(13))).toBe(WARMTH.start + 3 * WARMTH.ignored);
    // the honeymoon's days never count against
    let honey = married();
    for (let n = 1; n <= 5; n++) honey = withSeen(honey, townDay(dayAt(n)));
    expect(warmthOf(honey, relationsOf(honey, dayAt(6)).current!, dayAt(6))).toBe(WARMTH.start);
  });
});

describe('sixty days of married life', () => {
  /** A learner who comes every day; `talks` decides the days they talk; `heard` whether a meeting is noted right. */
  function live(days: number, talks: (n: number) => boolean, heard: (n: number) => boolean, come: (n: number) => boolean = () => true) {
    let life = married();
    let separations = 0;
    let quarrels = 0;
    const warmths: number[] = [];
    for (let n = 1; n <= days; n++) {
      const now = dayAt(n);
      const today = townDay(now);
      if (!come(n)) continue;
      life = withSeen(life, today);
      const m = marriedNow(life, now, birthday, hasPack);
      if (!m) break;
      const p = m.pending;
      const at = (k: number) => now + k * 60000;
      if (p.separation) separations += 1;
      if (p.cold) life = withEvent(life, { kind: 'cold', who: 'cafe', at: at(1), o: p.cold, ok: true });
      else if (p.apology) life = withEvent(life, { kind: 'apology', who: 'cafe', at: at(1), o: p.apology, ok: heard(n) });
      else if (p.quarrel) {
        quarrels += 1;
        if (p.quarrel === 'missed') life = withEvent(life, { kind: 'missed', who: 'cafe', at: at(1) });
        life = withEvent(life, { kind: 'quarrel', who: 'cafe', at: at(2), o: p.quarrel, ok: heard(n) });
      } else if (p.meet) life = withEvent(life, { kind: p.meet.ok ? 'kept' : 'missed', who: 'cafe', at: at(1) });
      if (talks(n)) {
        if (p.promiseToday) life = withEvent(life, { kind: 'promise', who: 'cafe', at: at(3), o: 'pier', ok: heard(n) });
        if (p.meet && !p.meet.ok) life = withEvent(life, { kind: 'quarrel', who: 'cafe', at: at(4), o: 'missed', ok: heard(n) });
        life = withTalked(life, today, 'spouse');
      }
      const after = marriedNow(life, now + DAY / 2, birthday, hasPack);
      warmths.push(after?.warmth ?? -1);
    }
    return { life, separations, quarrels, warmths, end: marriedNow(life, dayAt(days) + DAY / 2, birthday, hasPack) };
  }

  it('a learner who comes, talks and hears right is never asked to separate, and stays warm', () => {
    const r = live(60, () => true, () => true);
    expect(r.separations).toBe(0);
    expect(r.end?.union.stage).toBe('married');
    expect(Math.min(...r.warmths.slice(10))).toBeGreaterThan(COOL_BELOW);
    expect(r.end!.trust!).toBeGreaterThanOrEqual(TRUST.start);
  });

  it('a learner who comes but ignores them grows cold and quarrels over it, yet a month away costs nothing', () => {
    const r = live(60, (n) => n % 4 === 0, () => false);
    expect(r.quarrels).toBeGreaterThan(0);
    expect(Math.min(...r.warmths.slice(10))).toBeLessThan(COOL_BELOW + 20);
    // away from day 10 to day 40: the same warmth on coming back as on leaving (no day of absence counted)
    const away = live(41, () => true, () => true, (n) => n < 10 || n > 40);
    const back = marriedNow(away.life, dayAt(41) + DAY / 2, birthday, hasPack)!;
    expect(back.warmth).toBeGreaterThan(COOL_BELOW);
  });

  it('meetings misheard and quarrels never made up lead to a separation being asked', () => {
    const r = live(60, () => true, () => false);
    expect(r.separations).toBeGreaterThan(0);
  });
});

describe('after a divorce: exes, caps, courting again, children', () => {
  const divorced = () => {
    let life = married();
    life = withKid(life, 'Bin', 'boy', dayAt(10), relationsOf(life, dayAt(10)).current!.id)!.life;
    life = withEvent(life, { kind: 'filed', who: 'cafe', at: dayAt(20), o: 'you' });
    return life;
  };

  it('caps the ex\'s hearts for a while, by how it ended; then lifts it', () => {
    const life = divorced();
    const end = dayAt(23);
    expect(heartCap(life, 'cafe', end + DAY)).toBe(EX_CAP.divorcedByYou);
    expect(heartCap(life, 'cafe', end + 31 * DAY)).toBeNull();
    const kind = withEvent(life, { kind: 'parted', who: 'cafe', at: dayAt(21) });
    expect(heartCap(kind, 'cafe', end + DAY)).toBe(EX_CAP.gentle);
    expect(exesOf(kind, end + DAY)[0].how).toBe('kind');
  });

  describe('on game days (the story clock)', () => {
    afterEach(() => setStoryClock(null));
    it('a break-up caps the ex for a week of GAME days; courting again too', () => {
      let life = withStep(withProfile(emptyTownLife(), ME, dayAt(0)), 'cafe', 'dating', dayAt(1));
      const end = dayAt(2);
      setStoryClock(ledgerClock(steadyLedger(end - GAME_DAY_MS, end + 20 * GAME_DAY_MS)));
      life = withEvent(life, { kind: 'broke-up', who: 'cafe', at: end, o: 'them', gd: 200 });
      // within the same real hours: 6.5 game days on still capped, 7 on free (the machine's own `gd` is not read)
      expect(heartCap(life, 'cafe', end + 6.5 * GAME_DAY_MS)).toBe(EX_CAP.brokeUp);
      expect(heartCap(life, 'cafe', end + 7.01 * GAME_DAY_MS)).toBeNull();
      expect(courtAgainIn(life, end + 3 * GAME_DAY_MS)).toBe(4);
      expect(courtAgainIn(life, end + 7.01 * GAME_DAY_MS)).toBe(0);
    });
  });

  it('waits a week before courting anybody; the way back to the ex opens with a talk heard right', () => {
    const life = divorced();
    const end = dayAt(23);
    expect(courtAgainAt(life, end + DAY)).toBe(end + 7 * DAY);
    expect(reconciledWith(life, 'cafe', end + DAY)).toBe(false);
    const talked = withEvent(life, { kind: 'reconcile', who: 'cafe', at: end + 40 * DAY, ok: true });
    expect(reconciledWith(talked, 'cafe', end + 41 * DAY)).toBe(true);
    // remarried: trust starts lower for the earlier divorce
    let again = withStep(talked, 'cafe', 'dating', end + 41 * DAY);
    for (const [i, s] of (['date1', 'engaged', 'married'] as const).entries()) again = withStep(again, 'cafe', s, end + (42 + i) * DAY);
    const rel = relationsOf(again, end + 50 * DAY);
    expect(trustOf(rel, rel.current!, end + 50 * DAY)).toBe(TRUST.start - TRUST.remarry);
  });

  it('a child of the ended marriage is home on the learner\'s weekdays, with the ex on the others', () => {
    const life = divorced();
    const id = Object.keys(life.kids)[0];
    const end = dayAt(23);
    const days = Array.from({ length: 7 }, (_, i) => custodyToday(life, id, end + (i + 1) * DAY));
    expect(days.filter((d) => d === 'home')).toHaveLength(4);
    expect(days.filter((d) => d === 'with-ex')).toHaveLength(3);
    // married to them again: home every day
    expect(custodyToday(married(), id, dayAt(30))).toBe('home');
  });

  it('who has heard: the partner and the third person at once, family and the town a day later', () => {
    const e = { kind: 'jealous' as const, who: 'square', other: 'park', at: T, o: 'gift' };
    expect(heardBy(e, T + 1000).map((h) => h.who)).toEqual(['square', 'park']);
    expect(heardBy(e, T + DAY).map((h) => h.who)).toEqual(['square', 'park', 'nora', 'theo', 'town']);
  });
});

describe('a meeting set in the day’s talk: when it falls, kept, missed, or lapsed', () => {
  // wed = Sat 7 Nov 2026, so dayAt(10) is Tuesday 17 Nov and dayAt(14) Saturday 21 Nov
  const day = (n: number) => townDay(dayAt(n));
  /** Married, the day's talk on day n set a meeting at the pier (noted right or not). */
  function promised(n: number, ok = true): TownLife {
    let life = withTalked(withSeen(married(), day(n)), day(n), 'spouse');
    life = withEvent(life, { kind: 'promise', who: 'cafe', at: dayAt(n), o: 'pier', ok });
    return life;
  }
  const pend = (life: TownLife, n: number, when?: MeetWhenOf) => marriedNow(life, dayAt(n), birthday, hasPack, when)!.pending;

  it('the due day seen and kept: the meeting on its day, nothing after (unchanged)', () => {
    let life = withSeen(promised(10), day(11));
    expect(pend(life, 11).meet).toEqual({ noted: 'pier', ok: true, due: day(11), set: dayAt(10) });
    life = withEvent(life, { kind: 'kept', who: 'cafe', at: dayAt(11) + 1000 });
    expect(pend(withSeen(life, day(12)), 12)).toMatchObject({ meet: null, quarrel: null });
  });

  it('the due day seen and missed: the quarrel the day after (unchanged)', () => {
    const life = withSeen(withSeen(promised(10), day(11)), day(12));
    expect(pend(life, 12).quarrel).toBe('missed');
    expect(pend(life, 20).quarrel).toBe('missed');
  });

  it('the due day never seen: the meeting lapses quietly, and a new one can be set again', () => {
    const life = promised(10);
    expect(pend(life, 12)).toMatchObject({ meet: null, quarrel: null, promiseToday: false });
    // PROMISE_EVERY days after the last one, the day's talk sets another (it was stuck for ever before)
    expect(PROMISE_EVERY).toBe(4);
    expect(pend(life, 14)).toMatchObject({ meet: null, quarrel: null, promiseToday: true });
    expect(pend(life, 30).promiseToday).toBe(true);
    // the next one is set and runs as usual: due the day after
    const next = withEvent(withTalked(withSeen(life, day(14)), day(14), 'spouse'), { kind: 'promise', who: 'cafe', at: dayAt(14), o: 'pier', ok: true });
    expect(pend(withSeen(next, day(15)), 15).meet).toEqual({ noted: 'pier', ok: true, due: day(15), set: dayAt(14) });
  });

  it('a weekday named: the next such day after the one heard; tonight is the same day', () => {
    expect(weekdayOf(day(10))).toBe(2);
    expect(meetDue(day(10), 6)).toBe(day(14));
    expect(meetDue(day(14), 6)).toBe(day(21));
    expect(meetDue(day(10), 3)).toBe(day(11));
    expect(meetDue(day(10), 2)).toBe(day(17));
    expect(meetDue(day(10), 'tomorrow')).toBe(day(11));
    expect(meetDue(day(10), 'tonight')).toBe(day(10));
  });

  it('heard on Tuesday "Saturday…": no meeting and no quarrel on Wednesday; the meeting on Saturday', () => {
    const sat: MeetWhenOf = () => 6;
    let life = promised(10);
    // (Wednesday and Friday here without a word, Thursday away: never three days ignored in a row)
    for (const n of [11, 12, 13]) {
      if (n !== 12) life = withSeen(life, day(n));
      expect(pend(life, n, sat)).toMatchObject({ meet: null, quarrel: null, promiseToday: false });
    }
    const onSat = withSeen(life, day(14));
    expect(pend(onSat, 14, sat).meet).toEqual({ noted: 'pier', ok: true, due: day(14), set: dayAt(10) });
    // Saturday seen, not gone: the quarrel on Sunday; Saturday not seen: it lapses
    expect(pend(withSeen(onSat, day(15)), 15, sat).quarrel).toBe('missed');
    expect(pend(withSeen(life, day(15)), 15, sat)).toMatchObject({ meet: null, quarrel: null });
  });

  it('"tonight": the meeting is today', () => {
    expect(pend(promised(10), 10, () => 'tonight').meet).toEqual({ noted: 'pier', ok: true, due: day(10), set: dayAt(10) });
  });
});

describe('what never brings a quarrel', () => {
  const quarrel = (life: TownLife, at: number) => marriedNow(life, at, birthday, hasPack)!.pending.quarrel;
  const gift = (life: TownLife, at: number) => withEvent(life, { kind: 'jealous', who: 'cafe', other: 'friend', o: 'gift', at });

  it('a present given to somebody else while dating, engaged or in the honeymoon; one given after it does', () => {
    expect(quarrel(gift(married(), T + DAY + 1000), dayAt(8))).toBeNull();
    expect(quarrel(gift(married(), T + 4 * DAY + 1000), dayAt(8))).toBeNull();
    expect(quarrel(gift(married(), dayAt(3)), dayAt(8))).toBeNull();
    expect(quarrel(gift(married(), dayAt(8)), dayAt(8) + 1000)).toBe('gift');
  });

  it('days of the honeymoon without a word; three days after it do', () => {
    let life = married();
    for (const n of [4, 5, 6]) life = withSeen(life, townDay(dayAt(n)));
    expect(quarrel(life, dayAt(7))).toBeNull();
    for (const n of [7, 8]) life = withSeen(life, townDay(dayAt(n)));
    expect(quarrel(life, dayAt(9))).toBeNull();
    life = withSeen(life, townDay(dayAt(9)));
    expect(quarrel(life, dayAt(10))).toBe('neglect');
  });

  it('days lived apart or under a filing, once together again; three days after it do', () => {
    for (const how of ['apart', 'filed'] as const) {
      let life = withTalked(married(), townDay(dayAt(20)), 'spouse');
      life = withEvent(life, how === 'apart' ? { kind: 'separated', who: 'cafe', at: dayAt(20) } : { kind: 'filed', who: 'cafe', o: 'you', at: dayAt(20) });
      for (const n of [21, 22, 23]) life = withSeen(life, townDay(dayAt(n)));
      const back = how === 'apart' ? dayAt(24) : dayAt(22, 20);
      life = withEvent(life, how === 'apart' ? { kind: 'mediation', who: 'cafe', at: back, ok: true } : { kind: 'withdrawn', who: 'cafe', at: back });
      expect(relationsOf(life, dayAt(24, 12)).current?.stage).toBe('married');
      expect(quarrel(life, dayAt(24, 12)), how).toBeNull();
      for (const n of [24, 25, 26, 27]) life = withSeen(life, townDay(dayAt(n)));
      expect(quarrel(life, dayAt(28)), how).toBe('neglect');
    }
  });
});
