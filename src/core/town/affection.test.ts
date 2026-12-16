import { describe, expect, it } from 'vitest';
import { townDay } from './progress';
import { emptyTownLife, withEvent, withKid, withProfile, withSeen, withStep, relationsOf, type TownLife } from './life';
import { actsFor, affectionTarget, declineOf, declineUntil, firstToday, withAffection, type AffectionWho } from './affection';
import { affectionTalkId, marriedNow, warmthOf, WARMTH } from './drama';

const DAY = 86400000;
const T = new Date(2026, 10, 2, 9).getTime();
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };
const hasPack = (who: string) => who === 'cafe';

function upTo(step: 'dating' | 'engaged' | 'married', at = T): TownLife {
  let life = withProfile(emptyTownLife(), ME, at);
  const steps = ['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const;
  for (const [i, s] of steps.entries()) {
    life = withStep(life, 'cafe', s, at + i * DAY);
    if (s === step) break;
  }
  return life;
}
const wed = T + 5 * DAY;
const dayAt = (n: number, hour = 10) => wed + n * DAY + (hour - 9) * 3600000;

describe('who has a wheel', () => {
  it('the one dated, engaged or married to, and a child at home; nobody else, not an ex', () => {
    const dating = upTo('dating');
    expect(affectionTarget(dating, 'cafe', T + DAY)).toEqual({ kind: 'partner', who: 'cafe', stage: 'dating', filed: false });
    expect(affectionTarget(dating, 'shop', T + DAY)).toBeNull();
    const ended = withEvent(dating, { kind: 'broke-up', who: 'cafe', at: T + 2 * DAY, o: 'you' });
    expect(affectionTarget(ended, 'cafe', T + 3 * DAY)).toBeNull();
    const m = upTo('married');
    const kid = withKid(m, 'Bin', 'boy', dayAt(1))!;
    expect(affectionTarget(kid.life, kid.id, dayAt(2))).toEqual({ kind: 'kid', id: kid.id, age: 'baby' });
    expect(affectionTarget(kid.life, kid.id, dayAt(10))).toMatchObject({ age: 'toddler' });
  });
});

describe('which acts the wheel offers', () => {
  const partner = (stage: 'dating' | 'engaged' | 'married'): AffectionWho => ({ kind: 'partner', who: 'cafe', stage, filed: false });
  it('a kiss once engaged, the lift once married', () => {
    expect(actsFor(partner('dating'))).toEqual(['hug', 'cheek', 'hands', 'lean', 'five']);
    expect(actsFor(partner('engaged'))).toEqual(['hug', 'cheek', 'kiss', 'hands', 'lean', 'five']);
    expect(actsFor(partner('married'))).toEqual(['hug', 'cheek', 'kiss', 'hands', 'lean', 'lift', 'five']);
  });
  it('a child carried while small, tossed only as a toddler', () => {
    expect(actsFor({ kind: 'kid', id: 'k', age: 'baby' })).toEqual(['hug', 'carry', 'pat', 'five']);
    expect(actsFor({ kind: 'kid', id: 'k', age: 'toddler' })).toEqual(['hug', 'carry', 'pat', 'five', 'toss']);
    expect(actsFor({ kind: 'kid', id: 'k', age: 'child' })).toEqual(['hug', 'pat', 'five']);
  });
});

describe('when the partner steps back', () => {
  const at = dayAt(12);
  it('a happy marriage: never', () => {
    const life = upTo('married');
    const m = marriedNow(life, at, () => null, hasPack);
    const t = affectionTarget(life, 'cafe', at)!;
    for (const act of actsFor(t)) expect(declineOf(life, t, act, at, m)).toBeNull();
  });
  it('a quarrel not made up: everything but a high five', () => {
    let life = upTo('married');
    life = withEvent(life, { kind: 'quarrel', who: 'cafe', at: dayAt(10), o: 'neglect', ok: false });
    const m = marriedNow(life, at, () => null, hasPack);
    expect(m?.pending.cold).toBe('neglect');
    const t = affectionTarget(life, 'cafe', at)!;
    expect(declineOf(life, t, 'hug', at, m)).toBe('cold');
    expect(declineOf(life, t, 'kiss', at, m)).toBe('cold');
    expect(declineOf(life, t, 'five', at, m)).toBeNull();
  });
  it('living apart: nothing at all', () => {
    let life = upTo('married');
    life = withEvent(life, { kind: 'separated', who: 'cafe', at: dayAt(10) });
    const t = affectionTarget(life, 'cafe', at)!;
    expect(t).toMatchObject({ stage: 'separated' });
    expect(declineOf(life, t, 'five', at, marriedNow(life, at, () => null, hasPack))).toBe('apart');
  });
  it('a child never steps back', () => {
    const life = upTo('married');
    expect(declineOf(life, { kind: 'kid', id: 'k', age: 'toddler' }, 'hug', at, null)).toBeNull();
  });
});

describe('the first act of a day', () => {
  it('is noted once a day', () => {
    const life = upTo('married');
    expect(firstToday(life, 'cafe', dayAt(9))).toBe(true);
    const after = withAffection(life, 'cafe', dayAt(9));
    expect(firstToday(after, 'cafe', dayAt(9, 18))).toBe(false);
    expect(firstToday(after, 'cafe', dayAt(10))).toBe(true);
    expect(withAffection(after, 'cafe', dayAt(9, 18))).toBe(after);
  });
  it('makes a day here not a day ignored, and adds a little warmth', () => {
    // five days here after the honeymoon: three of them count as ignored without a hug
    let life = upTo('married');
    for (let n = 8; n <= 12; n++) life = withSeen(life, townDay(dayAt(n)));
    const u = () => relationsOf(life, dayAt(13)).current!;
    expect(warmthOf(life, u(), dayAt(13))).toBe(WARMTH.start + 3 * WARMTH.ignored);
    // a hug every one of those days: none ignored, each a little warmer
    for (let n = 8; n <= 12; n++) life = withAffection(life, 'cafe', dayAt(n));
    expect(warmthOf(life, u(), dayAt(13))).toBe(WARMTH.start + 5 * WARMTH.affection);
    expect(life.talked[townDay(dayAt(8))]).toContain(affectionTalkId('cafe'));
    // and no quarrel about neglect is pending
    expect(marriedNow(life, dayAt(13), () => null, hasPack)?.pending.quarrel).toBeNull();
  });
});

describe('how long the partner steps back', () => {
  it('a fight at the house: from tomorrow a talk away; the group scene: the days left', () => {
    const at = T + DAY;
    const fought = withEvent(upTo('dating'), { kind: 'quarrel', who: 'cafe', at, o: 'home', ok: false });
    const w: AffectionWho = { kind: 'partner', who: 'cafe', stage: 'dating', filed: false };
    expect(declineOf(fought, w, 'hug', at + 1000, null)).toBe('cold');
    expect(declineUntil(fought, 'cafe', 'cold', at + 1000)).toBe('tomorrow');
    expect(declineUntil(fought, 'cafe', 'cold', at + DAY)).toBe('talk');
    const asked = withEvent(upTo('dating'), { kind: 'confronted', who: 'cafe', at, ok: true });
    expect(declineOf(asked, w, 'hug', at + DAY, null)).toBe('distance');
    expect(declineUntil(asked, 'cafe', 'distance', at + DAY)).toBe(2);
  });
});
