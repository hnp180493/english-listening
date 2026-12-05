import { describe, expect, it } from 'vitest';
import {
  cleanName,
  courtStage,
  datesDone,
  emptyTownLife,
  kidAge,
  mergeTownLife,
  parseTownLife,
  partnerOf,
  TALKED_DAYS,
  withChoice,
  withKid,
  withProfile,
  withStep,
  withTalked,
  relationsOf,
  withEvent,
  withSeen,
  eventId,
  FILING_DAYS,
  SEPARATION_DAYS,
  SEEN_DAYS,
  filingShownDays,
  type TownLife,
} from './life';
import { marriedNow } from './drama';

const T = new Date(2026, 10, 22, 10).getTime();
const DAY = 86400000;
/** The local day of a time, as the game records seen days. */
const dayOf = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
/** Local midnight of a time's day. */
const dayStart = (ts: number) => {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };

describe('town-life: the character, courtship, children (docs/town.md §15)', () => {
  it('keeps a clean character and drops a broken one', () => {
    const life = withProfile(emptyTownLife(), ME, T);
    expect(life.profile).toEqual({ ...ME, at: T });
    expect(parseTownLife(JSON.parse(JSON.stringify(life))).profile).toEqual({ ...ME, at: T });
    expect(parseTownLife({ profile: { ...ME, gender: 'x', at: T } }).profile).toBeNull();
    expect(parseTownLife({ profile: { ...ME, skin: 'red', at: T } }).profile).toBeNull();
    expect(cleanName('  Bé   <b>Na</b> {x}  ')).toBe('Bé bNa/b x');
    expect(cleanName('a'.repeat(30))).toHaveLength(16);
    expect(parseTownLife('junk')).toEqual(emptyTownLife());
  });

  it('the partner is the one courted first; the stage follows the steps', () => {
    let life = withProfile(emptyTownLife(), ME, T);
    expect(courtStage(life)).toBe('single');
    life = withStep(life, 'cafe', 'dating', T);
    expect(partnerOf(life)).toBe('cafe');
    expect(courtStage(life)).toBe('dating');
    life = withStep(withStep(life, 'cafe', 'date1', T + DAY), 'cafe', 'date2', T + 2 * DAY);
    expect(datesDone(life.court.cafe)).toBe(2);
    // a step that happened stays at its first time
    expect(withStep(life, 'cafe', 'date1', T + 9 * DAY).court.cafe.date1).toBe(T + DAY);
    life = withStep(withStep(life, 'cafe', 'engaged', T + 4 * DAY), 'cafe', 'married', T + 5 * DAY);
    expect(courtStage(life)).toBe('married');
    // another machine courted somebody else later: the first one stays the partner
    const other = withStep(emptyTownLife(), 'park', 'dating', T + DAY);
    expect(partnerOf(mergeTownLife(life, other))).toBe('cafe');
  });

  it('children grow by days; at most four (remarriage can bring more)', () => {
    let life = emptyTownLife();
    const a = withKid(life, 'Bin', 'boy', T)!;
    expect(a.id).toBe(`kid-${T}`);
    life = a.life;
    expect(kidAge(T, T + 6 * DAY)).toBe('baby');
    expect(kidAge(T, T + 7 * DAY)).toBe('toddler');
    expect(kidAge(T, T + 21 * DAY)).toBe('child');
    life = withKid(withKid(withKid(life, 'Na', 'girl', T + 20 * DAY)!.life, 'Su', 'girl', T + 40 * DAY)!.life, 'Mi', 'girl', T + 60 * DAY)!.life;
    expect(withKid(life, 'Lu', 'girl', T + 80 * DAY)).toBeNull();
    expect(withKid(emptyTownLife(), '   ', 'girl', T)).toBeNull();
  });

  it('a choice counts once; a day\'s talks are kept for the last days only', () => {
    const c = withChoice(emptyTownLife(), 'cafe-date-2', 'cafe-date-2-a', T);
    expect(c.first).toBe(true);
    expect(withChoice(c.life, 'cafe-date-2', 'cafe-date-2-b', T + 1).first).toBe(false);
    let life = emptyTownLife();
    for (let i = 0; i < TALKED_DAYS + 5; i++) life = withTalked(life, `2026-${String(1 + Math.floor(i / 28)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`, 'spouse');
    expect(Object.keys(life.talked)).toHaveLength(TALKED_DAYS);
  });
});

describe('town-life merge', () => {
  const a: TownLife = parseTownLife({
    profile: { ...ME, at: T },
    court: { cafe: { dating: T, date1: T + DAY } },
    kids: { [`kid-${T}`]: { name: 'Bin', gender: 'boy', born: T, at: T } },
    choices: { 'cafe-date-1': { o: 'cafe-date-1-a', at: T + 5 } },
    talked: { '2026-11-22': ['spouse'] },
  });
  const b: TownLife = parseTownLife({
    profile: { ...ME, name: 'Phuoc', at: T + 10 },
    court: { cafe: { dating: T + 3, date2: T + 2 * DAY } },
    kids: { [`kid-${T}`]: { name: 'Bin Bin', gender: 'boy', born: T, at: T + 1 } },
    choices: { 'cafe-date-1': { o: 'cafe-date-1-b', at: T + 2 } },
    talked: { '2026-11-22': [`kid-${T}`] },
  });

  it('newer character, first step times, newer child name, first choice, union of talks', () => {
    const m = mergeTownLife(a, b);
    expect(m.profile?.name).toBe('Phuoc');
    expect(m.court.cafe).toEqual({ dating: T, date1: T + DAY, date2: T + 2 * DAY });
    expect(m.kids[`kid-${T}`].name).toBe('Bin Bin');
    expect(m.choices['cafe-date-1'].o).toBe('cafe-date-1-b');
    expect(m.talked['2026-11-22']).toEqual([`kid-${T}`, 'spouse']);
  });

  it('is idempotent, commutative and associative', () => {
    const c = parseTownLife({ court: { park: { dating: T - 5 } }, talked: { '2026-11-21': ['spouse'] } });
    const j = (x: TownLife) => JSON.stringify(x);
    expect(j(mergeTownLife(a, a))).toBe(j(mergeTownLife(a, emptyTownLife())));
    expect(j(mergeTownLife(a, b))).toBe(j(mergeTownLife(b, a)));
    expect(j(mergeTownLife(mergeTownLife(a, b), c))).toBe(j(mergeTownLife(a, mergeTownLife(b, c))));
    // the earlier courtship anywhere is the partner
    expect(partnerOf(mergeTownLife(a, c))).toBe('park');
  });
});

describe('town-life version 2: the book of married life (docs/marriage-plan.md §10)', () => {
  const married = (who = 'cafe', at = T) => {
    let life = withProfile(emptyTownLife(), ME, at);
    for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) life = withStep(life, who, s, at + i * DAY);
    return life;
  };

  it('a version 1 value keeps its partner, stage and children, read as events with the same ids', () => {
    const v1 = { version: 1, profile: { ...ME, at: T }, court: { cafe: { dating: T, date1: T + DAY, date2: T + 2 * DAY, date3: T + 3 * DAY, engaged: T + 4 * DAY, married: T + 5 * DAY } }, kids: { [`kid-${T + 9 * DAY}`]: { name: 'Bin', gender: 'boy', born: T + 9 * DAY, at: T + 9 * DAY } }, choices: {}, talked: {} };
    const life = parseTownLife(v1);
    expect(partnerOf(life, T + 20 * DAY)).toBe('cafe');
    expect(courtStage(life, T + 20 * DAY)).toBe('married');
    expect(life.events[eventId('married', 'cafe', T + 5 * DAY)]).toEqual({ kind: 'married', who: 'cafe', at: T + 5 * DAY });
    expect(Object.keys(life.kids)).toHaveLength(1);
    // reading it again changes nothing
    expect(JSON.stringify(parseTownLife(JSON.parse(JSON.stringify(life))))).toBe(JSON.stringify(life));
  });

  it('a filing becomes a divorce after its days; the ex can be courted again later (BUG-02 fixed)', () => {
    let life = married();
    const filed = T + 20 * DAY;
    life = withEvent(life, { kind: 'filed', who: 'cafe', at: filed, o: 'you' });
    expect(courtStage(life, filed + DAY)).toBe('married');
    expect(relationsOf(life, filed + DAY).current?.filed?.by).toBe('you');
    const after = filed + FILING_DAYS * DAY;
    expect(partnerOf(life, after)).toBeNull();
    const rel = relationsOf(life, after);
    expect(rel.unions[0].ended).toEqual({ at: after, how: 'divorced', by: 'you', gentle: false });
    // somebody else, then the ex again: each a union of its own
    life = withStep(life, 'park', 'dating', after + 8 * DAY);
    expect(partnerOf(life, after + 9 * DAY)).toBe('park');
    life = withEvent(life, { kind: 'broke-up', who: 'park', at: after + 10 * DAY, o: 'you' });
    life = withStep(life, 'cafe', 'dating', after + 20 * DAY);
    const again = relationsOf(life, after + 21 * DAY);
    expect(again.current?.who).toBe('cafe');
    expect(again.unions.map((u) => u.who)).toEqual(['cafe', 'park', 'cafe']);
    // the court keeps the FIRST times for older builds; the book has the second courtship
    expect(life.court.cafe.dating).toBe(T);
  });

  it('a withdrawn filing keeps the marriage; an unmended separation is filed by them after its days', () => {
    let life = married();
    life = withEvent(life, { kind: 'filed', who: 'cafe', at: T + 20 * DAY, o: 'you' });
    life = withEvent(life, { kind: 'withdrawn', who: 'cafe', at: T + 21 * DAY });
    expect(courtStage(life, T + 40 * DAY)).toBe('married');
    life = withEvent(life, { kind: 'separated', who: 'cafe', at: T + 30 * DAY });
    expect(courtStage(life, T + 31 * DAY)).toBe('separated');
    // the days run only when the learner opens the game: every day seen here
    for (let d = 31; d <= 30 + SEPARATION_DAYS + FILING_DAYS; d++) life = withSeen(life, dayOf(T + d * DAY));
    const filedAt = dayStart(T + (30 + SEPARATION_DAYS) * DAY);
    expect(relationsOf(life, filedAt + 1).current?.filed).toEqual({ at: filedAt, by: 'them' });
    expect(partnerOf(life, dayStart(T + (30 + SEPARATION_DAYS + FILING_DAYS) * DAY))).toBeNull();
    // a mediation that mends it, on another copy, keeps them together
    const mended = withEvent(withEvent(married(), { kind: 'separated', who: 'cafe', at: T + 30 * DAY }), { kind: 'mediation', who: 'cafe', at: T + 32 * DAY, ok: true });
    expect(courtStage(mended, T + 60 * DAY)).toBe('married');
  });

  it('a separation runs only on days the game was opened: away for weeks, nothing is filed (owner, 2026-12-05)', () => {
    let life = married();
    life = withEvent(life, { kind: 'separated', who: 'cafe', at: T + 30 * DAY });
    // away 30 days: still separated, nothing filed
    expect(courtStage(life, T + 60 * DAY)).toBe('separated');
    expect(relationsOf(life, T + 60 * DAY).current?.filed).toBeUndefined();
    // back: six seen days, still not filed; the seventh files
    for (const d of [61, 63, 64, 70, 71, 72]) life = withSeen(life, dayOf(T + d * DAY));
    expect(relationsOf(life, T + 75 * DAY).current?.filed).toBeUndefined();
    life = withSeen(life, dayOf(T + 80 * DAY));
    const filed = relationsOf(life, T + 80 * DAY).current?.filed;
    expect(filed).toEqual({ at: dayStart(T + 80 * DAY), by: 'them' });
    // the filing's three days are seen days too: away again, still married on paper
    expect(courtStage(life, T + 120 * DAY)).toBe('separated');
    for (const d of [121, 122]) life = withSeen(life, dayOf(T + d * DAY));
    expect(courtStage(life, T + 125 * DAY)).toBe('separated');
    life = withSeen(life, dayOf(T + 126 * DAY));
    expect(partnerOf(life, T + 126 * DAY)).toBeNull();
    expect(relationsOf(life, T + 126 * DAY).unions[0].ended?.at).toBe(dayStart(T + 126 * DAY));
    // the learner's own filing still waits clock days
    const own = withEvent(married(), { kind: 'filed', who: 'cafe', at: T + 20 * DAY, o: 'you' });
    expect(partnerOf(own, T + 20 * DAY + FILING_DAYS * DAY)).toBeNull();
  });

  describe('two machines on different days during a separation, synced late: no divorce neither had warned of', () => {
    const sep = withEvent(married(), { kind: 'separated', who: 'cafe', at: T + 30 * DAY });
    const play = (life: TownLife, days: number[]) => days.reduce((l, d) => withSeen(l, dayOf(T + d * DAY)), life);
    const range = (from: number, to: number, step = 2) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

    it('neither copy had filed: the merged filing waits for days it is shown', () => {
      const a = play(sep, range(31, 41)); // A: 31, 33 … 41 (six days)
      const b = play(sep, range(32, 42)); // B: 32, 34 … 42 (six days)
      for (const one of [a, b]) expect(relationsOf(one, T + 43 * DAY).current?.filed).toBeUndefined();
      const ab = mergeTownLife(a, b);
      expect(JSON.stringify(ab)).toBe(JSON.stringify(mergeTownLife(b, a)));
      // merged, the seventh seen day (37) filed; the three days that followed were on no screen with the filing
      expect(relationsOf(ab, T + 43 * DAY).current).toMatchObject({ stage: 'separated', filed: { at: dayStart(T + 37 * DAY), by: 'them' } });
      expect(marriedNow(ab, T + 43 * DAY)?.pending.filing?.day).toBe(1);
      // opened on 43, 44, 45: shown pending each day (day 1, 2, 3), final only on the next day opened
      let life = ab;
      for (const [i, d] of [43, 44, 45].entries()) {
        life = play(life, [d]);
        expect(courtStage(life, T + d * DAY + 1000), `day ${d}`).toBe('separated');
        expect(marriedNow(life, T + d * DAY + 1000)?.pending.filing?.day).toBe(i + 1);
      }
      expect(courtStage(play(life, [50]), T + 50 * DAY)).toBe('single');
      expect(relationsOf(play(life, [50]), T + 50 * DAY).unions[0].ended?.at).toBe(dayStart(T + 50 * DAY));
    });

    it('each copy had filed and shown it: the merged divorce comes only after days it was shown', () => {
      const a = play(sep, range(31, 47)); // A filed on 43, shown 43, 45, 47
      const b = play(sep, range(32, 48)); // B filed on 44, shown 44, 46, 48
      for (const one of [a, b]) expect(courtStage(one, T + 49 * DAY)).toBe('separated');
      const ab = mergeTownLife(a, b);
      const ba = mergeTownLife(b, a);
      const end = relationsOf(ab, T + 49 * DAY).unions[0].ended;
      expect(end).toEqual(relationsOf(ba, T + 49 * DAY).unions[0].ended);
      // seen days alone would have made it final on 40, a day no copy showed the filing; now on 46, after 43, 44, 45
      expect(end?.at).toBe(dayStart(T + 46 * DAY));
      const shown = filingShownDays(ab, 'cafe', { at: dayStart(T + 37 * DAY), by: 'them' }).filter((d) => dayStart(new Date(`${d}T12:00`).getTime()) < end!.at);
      expect(shown).toEqual([43, 44, 45].map((d) => dayOf(T + d * DAY)));
      for (const d of shown) expect(filingShownDays(a, 'cafe', { at: 0, by: 'them' }).includes(d) || filingShownDays(b, 'cafe', { at: 0, by: 'them' }).includes(d)).toBe(true);
    });

    it('on one machine nothing changes: final on the third seen day after the filing', () => {
      const one = play(sep, range(31, 41, 1));
      expect(relationsOf(one, T + 41 * DAY).unions[0].ended?.at).toBe(dayStart(T + 40 * DAY));
    });
  });

  it('seen days are kept long, so a divorce counted from them never comes undone', () => {
    let life = married();
    life = withEvent(life, { kind: 'separated', who: 'cafe', at: T + 30 * DAY });
    for (let d = 31; d <= 30 + 200; d++) life = withSeen(life, dayOf(T + d * DAY));
    expect(life.seen.length).toBeGreaterThan(TALKED_DAYS);
    const reread = parseTownLife(JSON.parse(JSON.stringify(life)));
    expect(partnerOf(reread, T + 240 * DAY)).toBeNull();
    expect(relationsOf(reread, T + 240 * DAY).unions[0].ended?.at).toBe(relationsOf(life, T + 240 * DAY).unions[0].ended?.at);
  });

  it('two machines: a divorce on one, a day of talk on the other: one answer everywhere', () => {
    const base = married();
    const a = withEvent(base, { kind: 'filed', who: 'cafe', at: T + 20 * DAY, o: 'you' });
    const b = withEvent(withTalked(withSeen(base, '2026-12-14'), '2026-12-14', 'spouse'), { kind: 'quarrel', who: 'cafe', at: T + 22 * DAY, o: 'missed', ok: true });
    const ab = mergeTownLife(a, b);
    expect(JSON.stringify(ab)).toBe(JSON.stringify(mergeTownLife(b, a)));
    expect(partnerOf(ab, T + 30 * DAY)).toBeNull();
    // a quarrel after the filing is kept in the book; the divorce still goes through
    expect(relationsOf(ab, T + 30 * DAY).unions[0].ended?.how).toBe('divorced');
  });

  it('a forged event id is dropped; seen days are a capped union', () => {
    expect(parseTownLife({ events: { 'filed-cafe-1': { kind: 'filed', who: 'cafe', at: 2 } } }).events).toEqual({});
    let life = emptyTownLife();
    // kept far past TALKED_DAYS (a separation counts them), capped at SEEN_DAYS
    for (let i = 0; i < SEEN_DAYS + 3; i++) life = withSeen(life, dayOf(T + i * DAY));
    expect(life.seen).toHaveLength(SEEN_DAYS);
    expect(life.seen[0]).toBe(dayOf(T + 3 * DAY));
  });
});
