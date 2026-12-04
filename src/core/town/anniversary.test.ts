// The wedding anniversary (docs/marriage-plan.md §4) and what a school-age child asks about home (§5 "Con cái"): heard
// and noted like the birthday; a day the learner was away never counts; a remarriage counts from its own wedding; a
// child asks only what the book says is so, and an empty book asks nothing.
import { describe, expect, it } from 'vitest';
import { suitorsFor } from '../../data/romance';
import { ANNIVERSARY_PARTS } from '../../data/romance/anniversary';
import { KID_TOPIC_SCENES } from '../../data/romance/kidTopics';
import { emptyTownLife, relationsOf, withEvent, withKid, withProfile, withSeen, withStep, withTalked, type LifeEvent, type TownLife } from './life';
import { anniversaryDays, anniversaryNote, anniversaryNow, kidTopic, kidTopicId, warmthOf, type KidTopic } from './drama';
import { anniversaryDayScene, anniversaryForgotScene, anniversaryTellScene } from './anniversary';
import { romanceSteps } from './romance';
import { townDay } from './progress';
import { buildAudioInventory } from '../audioInventory';
import { romanceAudioText } from './romanceAudio';

const DAY = 86400000;
const T = new Date(2026, 10, 2, 9).getTime();
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };
const facts = { hearts: 10, bouquets: 0, rings: 0 };

/** Married to Emma on day 0 (T). */
const married = (who = 'cafe'): TownLife => withStep(withStep(withProfile(emptyTownLife(), ME, T - DAY), who, 'dating', T - DAY), who, 'married', T);
const at = (d: number) => T + d * DAY + 3600000;

describe('the anniversaries', () => {
  it('a week, a month, a hundred days, then every year', () => {
    const u = relationsOf(married(), at(800)).current!;
    expect(anniversaryDays(u, townDay(at(800))).map((m) => m.n)).toEqual([7, 30, 100, 365, 730]);
    expect(anniversaryDays(u, townDay(at(800)))[0].day).toBe(townDay(at(7)));
  });

  it('said two days before; noted right, the day itself; kept, warmer', () => {
    let life = married();
    expect(anniversaryNow(life, at(4)).tell).toBeNull();
    expect(anniversaryNow(life, at(5)).tell).toEqual({ n: 7, day: townDay(at(7)), offset: 2 });
    expect(romanceSteps(life, 'cafe', facts, at(5)).find((s) => s.kind === 'anniv-tell')).toMatchObject({ ready: true, anniv: { n: 7, offset: 2 } });
    // not heard on day 5: the day before says tomorrow
    expect(anniversaryNow(life, at(6)).tell?.offset).toBe(1);
    life = withEvent(life, { kind: 'noted', who: 'cafe', at: at(5), o: anniversaryNote(7, townDay(at(7))) });
    expect(anniversaryNow(life, at(6)).tell).toBeNull();
    expect(anniversaryNow(life, at(7)).today).toEqual({ n: 7, day: townDay(at(7)) });
    expect(romanceSteps(life, 'cafe', facts, at(7)).map((s) => s.kind)).toContain('anniversary');
    const before = warmthOf(life, relationsOf(life, at(7)).current!, at(7))!;
    life = withSeen(withEvent(life, { kind: 'anniversary', who: 'cafe', at: at(7), o: 'kept-7', ok: true }), townDay(at(7)));
    expect(anniversaryNow(life, at(7)).today).toBeNull();
    expect(anniversaryNow(life, at(8)).forgot).toBeNull();
    expect(warmthOf(life, relationsOf(life, at(7)).current!, at(7))!).toBeGreaterThan(before);
  });

  it('noted wrong: no scene on the day; here that day and not kept: brought up after, colder', () => {
    let life = married();
    life = withEvent(life, { kind: 'noted', who: 'cafe', at: at(5), o: anniversaryNote(7, townDay(at(6))) });
    expect(anniversaryNow(life, at(7)).today).toBeNull();
    const away = warmthOf(life, relationsOf(life, at(8)).current!, at(8))!;
    expect(anniversaryNow(life, at(8)).forgot).toBeNull(); // not here on the day: nothing
    life = withSeen(life, townDay(at(7)));
    expect(anniversaryNow(life, at(8)).forgot).toEqual({ n: 7, day: townDay(at(7)) });
    expect(romanceSteps(life, 'cafe', facts, at(8)).map((s) => s.kind)).toContain('anniv-forgot');
    expect(warmthOf(life, relationsOf(life, at(8)).current!, at(8))!).toBeLessThan(away);
    expect(anniversaryNow(life, at(11)).forgot).toBeNull(); // three days on, let go
    life = withEvent(life, { kind: 'anniversary', who: 'cafe', at: at(8), o: 'forgot-7', ok: true });
    expect(anniversaryNow(life, at(8)).forgot).toBeNull();
  });

  it('nothing while separated; a remarriage counts from its own wedding', () => {
    let life = withEvent(married(), { kind: 'separated', who: 'cafe', at: at(3) });
    expect(anniversaryNow(life, at(5)).tell).toBeNull();
    life = withEvent(life, { kind: 'filed', who: 'cafe', at: at(4), o: 'you' });
    life = withStep(withStep(life, 'cafe', 'dating', at(20)), 'cafe', 'married', at(21));
    expect(anniversaryNow(life, at(26)).tell).toMatchObject({ n: 7, day: townDay(at(28)) });
  });
});

/** A small random number generator (the same books every run). */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

describe('what a child asks', () => {
  it('nothing for a baby, a toddler or an empty book', () => {
    expect(kidTopic(emptyTownLife(), 'kid-1', at(40), null)).toBeNull();
    const k = withKid(married(), 'Bin', 'boy', at(1), relationsOf(married(), at(1)).current!.id)!;
    expect(kidTopic(k.life, k.id, at(10), { cold: 'missed', apology: null })).toBeNull(); // a toddler
    expect(kidTopic(k.life, k.id, at(30), { cold: null, apology: null })).toBeNull(); // school age, nothing so
    expect(kidTopic(k.life, k.id, at(30), { cold: 'missed', apology: null })).toBe('upset');
  });

  it('apart, back together, two homes; once in a few days', () => {
    const base = married();
    const k = withKid(base, 'Bin', 'boy', at(1), relationsOf(base, at(1)).current!.id)!;
    let life = withEvent(k.life, { kind: 'separated', who: 'cafe', at: at(30) });
    expect(kidTopic(life, k.id, at(31), null)).toBe('apart');
    life = withTalked(life, townDay(at(31)), kidTopicId(k.id, 'apart'));
    expect(kidTopic(life, k.id, at(32), null)).toBeNull();
    expect(kidTopic(life, k.id, at(35), null)).toBe('apart');
    const mended = withEvent(life, { kind: 'mediation', who: 'cafe', at: at(35), ok: true });
    expect(kidTopic(mended, k.id, at(36), null)).toBe('together');
    expect(kidTopic(mended, k.id, at(36 + 8), null)).toBeNull();
    // divorced: on a day at home with the learner, two homes
    const divorced = withEvent(life, { kind: 'filed', who: 'cafe', at: at(36), o: 'you' });
    const home = [0, 1, 2, 3, 4, 5, 6].map((i) => at(45 + i)).find((t) => new Date(t).getDay() === 0)!;
    expect(kidTopic(divorced, k.id, home, null)).toBe('two-homes');
    // remarried the same person: together
    const again = withStep(withStep(divorced, 'cafe', 'dating', at(60)), 'cafe', 'married', at(61));
    expect(kidTopic(again, k.id, at(62), null)).toBe('together');
  });

  it('in the panel: a separated parent still plays with the child, who asks', () => {
    const base = married();
    const k = withKid(base, 'Bin', 'girl', at(1), relationsOf(base, at(1)).current!.id)!;
    const life = withEvent(k.life, { kind: 'separated', who: 'cafe', at: at(30) });
    const kid = romanceSteps(life, 'cafe', facts, at(31)).find((s) => s.kind === 'kid');
    expect(kid).toMatchObject({ topic: 'apart', ready: true });
    expect(kid?.scene?.id).toBe('kid-topic-apart');
  });

  it('in 300 random books a topic is always true of the book', () => {
    const kinds = ['separated', 'mediation', 'filed', 'withdrawn', 'quarrel'] as const;
    for (let seed = 1; seed <= 300; seed++) {
      const r = rng(seed);
      const base = married();
      const k = withKid(base, 'Bin', r() < 0.5 ? 'boy' : 'girl', at(1), relationsOf(base, at(1)).current!.id)!;
      let life = k.life;
      let t = at(25);
      for (let i = 0; i < 12; i++) {
        t += Math.floor(r() * 3 * DAY);
        const kind = kinds[Math.floor(r() * kinds.length)];
        const e: LifeEvent = { kind, who: 'cafe', at: t, o: kind === 'filed' ? 'you' : undefined, ok: r() < 0.5 };
        life = withEvent(life, e);
        if (r() < 0.3) life = withStep(withStep(life, 'cafe', 'dating', t + 1000), 'cafe', 'married', t + 2000);
        const now = t + Math.floor(r() * DAY);
        const pending = r() < 0.5 ? { cold: 'missed' as const, apology: null } : null;
        const topic: KidTopic | null = kidTopic(life, k.id, now, pending);
        if (!topic) continue;
        const rel = relationsOf(life, now);
        const parent = rel.unions.find((u) => u.id === life.kids[k.id].union)!;
        if (topic === 'apart') expect(parent.stage).toBe('separated');
        if (topic === 'upset') expect(pending && parent.stage === 'married').toBeTruthy();
        if (topic === 'two-homes') expect(parent.ended?.how).toBe('divorced');
        if (topic === 'together') {
          const mended = parent.log.some((e) => (e.kind === 'withdrawn' || (e.kind === 'mediation' && e.ok)) && now - e.at < 7 * DAY);
          const remarried = parent.stage === 'over' && rel.current?.who === parent.who;
          expect(mended || remarried, `seed ${seed}`).toBe(true);
        }
      }
    }
  });
});

describe('the content', () => {
  it('every courtable partner has the anniversary lines; scenes build for each', () => {
    const ids = [...suitorsFor('male'), ...suitorsFor('female')].map((s) => s.placeId).sort();
    expect(ANNIVERSARY_PARTS.map((p) => p.who).sort()).toEqual(ids);
    for (const who of ids) {
      expect(anniversaryTellScene(who, 7, 1)).toBeTruthy();
      expect(anniversaryTellScene(who, 30, 2)).toBeTruthy();
      expect(anniversaryDayScene(who, 100)).toBeTruthy();
      expect(anniversaryForgotScene(who)).toBeTruthy();
    }
    // said on any of the days after (ANNIVERSARY_FORGOT_DAYS): never a word that is true only of one of them
    for (const p of ANNIVERSARY_PARTS) {
      expect(p.forgot.en, p.who).not.toMatch(/\b(yesterday|last night|today|tonight|this morning)\b/i);
      expect(p.forgot.vi, p.who).not.toMatch(/hôm qua|tối qua|hôm nay|sáng nay|tối nay/i);
    }
  });

  it(
    "the child's questions: every child line can be a clip, in both children's voices; the learner's are not clips",
    () => {
      const inv = buildAudioInventory();
      const refs = new Set(inv.clips.flatMap((x) => x.refs));
      for (const s of Object.values(KID_TOPIC_SCENES)) {
        const kidLines = [...s.lines.filter((l) => l.who === 'kid'), ...(s.choice?.options ?? []).flatMap((o) => o.reply)];
        expect(kidLines.length).toBe(3);
        for (const l of kidLines) {
          expect(romanceAudioText(l.en!), l.en).toBeTruthy();
          expect(l.en).not.toMatch(/\b(he|she|mum|mom|dad|mama|papa)\b/i);
        }
        for (const o of s.choice!.options) {
          expect(refs.has(`town:${o.id}`), o.id).toBe(false);
          expect(refs.has(`town:${o.id}#0`), o.id).toBe(true);
        }
        expect(refs.has(`town:${s.id}#1`)).toBe(true);
      }
    },
    20_000,
  );
});
