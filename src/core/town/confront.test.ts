// Dating several people at once (docs/marriage-plan.md M5): allowed while only dating, up to three; the town talks, the
// ones dated have it out together, nobody is engaged while seeing somebody else, and nobody is ever engaged or married
// to two people at once, whatever the book holds (it merges books from several machines).
import { describe, expect, it } from 'vitest';
import { suitorOf, suitorsFor } from '../../data/romance';
import { CONFRONT_ANSWERS, CONFRONT_PARTS, CONFRONT_STEP_IN, confrontLines } from '../../data/romance/confront';
import { emptyTownLife, relationsOf, withEvent, withProfile, withStep, type CourtStep, type TownLife } from './life';
import { coldShoulderUntil, confrontNow, CONFRONT_AFTER_DAYS } from './drama';
import { confrontScene } from './confront';
import { romanceSteps } from './romance';
import { CAST_VOICES } from './voices';
import { dramaClipLines, dramaLineByRef } from './dramaAudio';

const T = new Date(2026, 10, 22, 10).getTime();
const DAY = 86400000;
const man = () => withProfile(emptyTownLife(), { gender: 'male', name: 'Phước', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, T);
const facts = (hearts: number, bouquets = 0, rings = 0) => ({ hearts, bouquets, rings });

describe('dating several at once', () => {
  it('somebody new while dating, up to three; nobody new once engaged', () => {
    let life: TownLife = withStep(man(), 'cafe', 'dating', T);
    expect(romanceSteps(life, 'park', facts(10, 1), T + DAY)[0]).toMatchObject({ kind: 'confess', ready: true });
    life = withStep(withStep(life, 'park', 'dating', T + DAY), 'office', 'dating', T + DAY + 1);
    expect(relationsOf(life, T + 2 * DAY).active.map((u) => u.who)).toEqual(['cafe', 'park', 'office']);
    expect(romanceSteps(life, 'clinic', facts(10, 1), T + 2 * DAY)[0]).toMatchObject({ kind: 'confess', ready: false, need: 'Đang hẹn hò 3 người cùng lúc rồi' });
  });

  it('two days on, the group has it out; then a few days apart; the proposal waits for the others to be left', () => {
    let life: TownLife = withStep(man(), 'cafe', 'dating', T);
    life = withStep(life, 'park', 'dating', T + DAY);
    expect(confrontNow(life, T + DAY + (CONFRONT_AFTER_DAYS - 1) * DAY)).toBeNull();
    const at = T + DAY + CONFRONT_AFTER_DAYS * DAY;
    expect(confrontNow(life, at)).toEqual(['cafe', 'park']);
    for (const who of ['cafe', 'park']) {
      const steps = romanceSteps(life, who, facts(10, 0, 1), at);
      expect(steps.map((s) => s.kind)).toEqual(['confront', 'break-up']);
      expect(steps[0].group).toEqual(['cafe', 'park']);
    }
    // heard right: three days apart
    life = withEvent(withEvent(life, { kind: 'confronted', who: 'cafe', at, ok: true }), { kind: 'confronted', who: 'park', at, ok: true });
    expect(confrontNow(life, at + 1000)).toBeNull();
    expect(coldShoulderUntil(life, 'cafe', at + 1000)).toBe(at + 3 * DAY);
    expect(romanceSteps(life, 'cafe', facts(10), at + DAY)[0]).toMatchObject({ kind: 'date', ready: false, need: 'Emma cần thêm 2 ngày để nghĩ' });
    expect(romanceSteps(life, 'cafe', facts(10), at + 3 * DAY)[0]).toMatchObject({ kind: 'date', ready: true });
    // every date with Emma: no ring while Lily is still being seen
    for (const [i, s] of (['date1', 'date2', 'date3'] as CourtStep[]).entries()) life = withStep(life, 'cafe', s, at + (3 + i) * DAY);
    const more = suitorOf('cafe')?.moreDates ?? [];
    more.forEach((d, i) => (life = withEvent(life, { kind: 'scene', who: 'cafe', at: at + (6 + i) * DAY, o: d.id })));
    const later = at + (7 + more.length) * DAY;
    expect(romanceSteps(life, 'cafe', facts(10, 0, 1), later)[0]).toMatchObject({ kind: 'proposal', ready: false, need: 'Chia tay những người kia trước đã' });
    life = withEvent(life, { kind: 'broke-up', who: 'park', at: later, o: 'you' });
    expect(romanceSteps(life, 'cafe', facts(10, 0, 1), later + 1000)[0]).toMatchObject({ kind: 'proposal', ready: true });
  });

  it('a group scene missed keeps them away a week', () => {
    let life: TownLife = withStep(withStep(man(), 'cafe', 'dating', T), 'park', 'dating', T + DAY);
    const at = T + 4 * DAY;
    life = withEvent(life, { kind: 'confronted', who: 'cafe', at, ok: false });
    expect(coldShoulderUntil(life, 'cafe', at)).toBe(at + 7 * DAY);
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

describe('never two at once', () => {
  it('in 400 random books (the order of events as merged), at most one union is engaged, married or separated', () => {
    const who = ['cafe', 'park', 'office', 'clinic', 'tess'];
    const kinds = ['dating', 'date1', 'engaged', 'married', 'broke-up', 'separated', 'filed', 'withdrawn'] as const;
    for (let seed = 1; seed <= 400; seed++) {
      const r = rng(seed);
      let life = man();
      let t = T;
      for (let i = 0; i < 40; i++) {
        t += Math.floor(r() * 2 * DAY);
        life = withEvent(life, { kind: kinds[Math.floor(r() * kinds.length)], who: who[Math.floor(r() * who.length)], at: t, o: 'you' });
        const rel = relationsOf(life, t + 1);
        const bound = rel.active.filter((u) => u.stage !== 'dating');
        expect(bound.length, `seed ${seed}`).toBeLessThanOrEqual(1);
        if (bound.length) expect(rel.active, `seed ${seed}: nobody else while engaged or married`).toHaveLength(1);
        expect(new Set(rel.active.map((u) => u.who)).size).toBe(rel.active.length);
      }
    }
  });
});

describe('the group scene', () => {
  it('everybody courtable has their eight lines; town residents speak in their voice', () => {
    const ids = [...suitorsFor('male'), ...suitorsFor('female')].map((s) => s.placeId);
    expect(CONFRONT_PARTS.map((p) => p.who).sort()).toEqual([...ids].sort());
    const clips = new Set(dramaClipLines().map((c) => c.id));
    for (const p of CONFRONT_PARTS) {
      for (const l of confrontLines(p)) {
        expect(dramaLineByRef(l.id)?.line.who).toBe(p.who);
        expect(clips.has(l.id), l.id).toBe(!!CAST_VOICES[p.who]);
      }
    }
  });

  it('is put together for two or three, the first hurt the key line and the question', () => {
    const s = confrontScene(['cafe', 'park', 'office'])!;
    expect(s.blocks[0]).toMatchObject({ kind: 'threads', tracks: [{ key: 'dr-cafe-group-2' }, { key: undefined }, { key: undefined }] });
    expect(s.blocks[1]).toMatchObject({ kind: 'question', about: 'dr-cafe-group-2', answer: 'cafe' });
    const two = confrontScene(['rico', 'square'])!;
    const q = two.blocks[1];
    expect(q.kind === 'question' && q.options.length).toBe(3);
    expect(confrontScene(['cafe'])).toBeNull();
  });

  it('the rivals go at each other: each throws one, the next answers; the learner hears what about, then steps in', () => {
    const s = confrontScene(['cafe', 'park', 'office'])!;
    expect(s.blocks[2]).toEqual({ kind: 'say', lines: ['dr-cafe-group-5', 'dr-park-group-6'] });
    const q = s.blocks[3];
    expect(q).toMatchObject({ kind: 'question', about: 'dr-cafe-group-5', answer: 'is', hit: 'fight' });
    expect(q.kind === 'question' && q.options.find((o) => o.id === 'is')?.vi).toBe(CONFRONT_PARTS[0].blames[0]);
    expect(s.blocks[4]).toMatchObject({ kind: 'intent', ask: ['dr-park-group-5', 'dr-office-group-6', 'dr-office-group-5', 'dr-cafe-group-6'] });
    // two: there and back
    expect(confrontScene(['cafe', 'park'])!.blocks[4]).toMatchObject({ kind: 'intent', ask: ['dr-park-group-5', 'dr-cafe-group-6'] });
    // mishearing the two at it changes nothing in the book; a poor answer does
    expect(s.lost).toEqual(['missed', 'who', 'excuse']);
    expect(new Set(s.lines.map((l) => l.id)).size).toBe(s.lines.length);
  });

  it('its lines keep the contract: short, plain, nobody named', () => {
    const names = /\b(Emma|Mia|Sarah|Kim|Lily|Zoe|Leo|Ben|Sam|Tom|Daniel|Rico|Jonah|Kit|Marcus|Tess|Claire|Priya|Amira)\b/;
    for (const l of [...CONFRONT_PARTS.flatMap(confrontLines), ...CONFRONT_STEP_IN.map((a) => a.line), ...CONFRONT_ANSWERS.map((a) => a.line)]) {
      expect(l.en, l.id).toMatch(/^[A-Za-z0-9 ,.?!'-]+[.?!]$/);
      expect(l.en.split(/\s+/).length, l.id).toBeLessThanOrEqual(16);
      expect(l.en, l.id).not.toMatch(names);
    }
    for (const p of CONFRONT_PARTS) {
      expect(new Set(p.blames).size, p.who).toBe(3);
      // the question must not give the name away
      for (const a of [p.about, ...p.blames]) expect(a, p.who).not.toMatch(names);
    }
  });
});
