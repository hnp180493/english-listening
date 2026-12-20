import { describe, expect, it } from 'vitest';
import type { BenchmarkPool, BenchmarkQuestion, BenchmarkSentence } from '../data/benchmarkTypes';
import {
  buildCheckupResult,
  checkupVersionOf,
  compare,
  DRAW_QUESTIONS,
  DRAW_SENTENCES,
  drawCheckup,
  formFromItems,
  formOfResult,
  isRepeatForm,
  itemsLastHeard,
  sanitizeResult,
  wasAbandoned,
  type CheckupResult,
} from './benchmark';
import { formOfTest, newTest, pointsPerQuestion, resumeDraft } from '../features/checkup/checkupModel';

const sentence = (id: string, level: 1 | 2 | 3): BenchmarkSentence => ({ id, level, text: `Sentence ${id} is here now.`, vi: 'Câu.', focus: [] });
const question = (id: string): BenchmarkQuestion => ({ id, lines: [`Line of ${id}.`], question: 'Hỏi?', options: ['a', 'b', 'c'], answer: 0, why: 'Vì.', focus: [] });

const POOL: BenchmarkPool = {
  sentences: ([1, 2, 3] as const).flatMap((lv) => Array.from({ length: 20 }, (_, i) => sentence(`L${lv}-${i}`, lv))),
  questions: Array.from({ length: 30 }, (_, i) => question(`Q${i}`)),
};

/** A deterministic rand from a seed. */
function seeded(seed: number): () => number {
  let x = seed;
  return () => {
    x = (x * 1103515245 + 12345) % 2 ** 31;
    return x / 2 ** 31;
  };
}

function finish(form: ReturnType<typeof drawCheckup>, at: number): CheckupResult {
  return buildCheckupResult({ form, dictation: {}, comprehension: {}, voiceName: 'Gemini (nhiều giọng)', startedAt: at - 60_000, now: at, id: `k-${at}` });
}

describe('drawCheckup', () => {
  it('draws 6 / 8 / 6 sentences by level, easy first, and 8 passages, all different', () => {
    const f = drawCheckup(POOL, new Map(), seeded(1));
    expect(f.id).toBe('R');
    expect(f.sentences.map((s) => s.level)).toEqual([...Array(DRAW_SENTENCES[1]).fill(1), ...Array(DRAW_SENTENCES[2]).fill(2), ...Array(DRAW_SENTENCES[3]).fill(3)]);
    expect(f.questions).toHaveLength(DRAW_QUESTIONS);
    expect(new Set(f.sentences.map((s) => s.id)).size).toBe(20);
  });

  it('prefers items never heard, then the ones heard longest ago', () => {
    const first = drawCheckup(POOL, new Map(), seeded(2));
    const r1 = finish(first, 1_000);
    const second = drawCheckup(POOL, itemsLastHeard([r1]), seeded(3));
    const heard = new Set([...first.sentences, ...first.questions].map((x) => x.id));
    expect([...second.sentences, ...second.questions].some((x) => heard.has(x.id))).toBe(false);
    // a third and fourth draw still find unheard items until the pool runs out, then the oldest come back
    const r2 = finish(second, 2_000);
    const third = drawCheckup(POOL, itemsLastHeard([r1, r2]), seeded(4));
    const r3 = finish(third, 3_000);
    const fourth = drawCheckup(POOL, itemsLastHeard([r1, r2, r3]), seeded(5));
    // level 1 has 20 sentences: after three draws of 6, two are unheard and the other four are from the first test
    const l1 = fourth.sentences.filter((s) => s.level === 1).map((s) => s.id);
    const firstL1 = new Set(first.sentences.filter((s) => s.level === 1).map((s) => s.id));
    expect(l1.filter((id) => firstL1.has(id))).toHaveLength(4);
  });

  it('counts the items of a test the learner left as heard', () => {
    const left = drawCheckup(POOL, new Map(), seeded(6));
    const items = [...left.sentences, ...left.questions].map((x) => x.id);
    const next = drawCheckup(POOL, itemsLastHeard([], [{ form: 'R', at: 500, items }]), seeded(7));
    expect([...next.sentences, ...next.questions].some((x) => items.includes(x.id))).toBe(false);
    expect(wasAbandoned([{ form: 'R', at: 500, items }], 'R', 600, items)).toBe(true);
    expect(wasAbandoned([{ form: 'R', at: 500, items }], 'R', 600, [...next.sentences, ...next.questions].map((x) => x.id))).toBe(false);
  });
});

describe('a drawn test as a test state, a result and a comparison', () => {
  it('keeps its items in the draft and rebuilds the same form', () => {
    const f = drawCheckup(POOL, new Map(), seeded(8));
    const t = newTest(f, 1, null);
    expect(t.items?.s).toEqual(f.sentences.map((s) => s.id));
    expect(formOfTest(t, [], POOL)).toEqual(f);
    const resumed = resumeDraft({ ...t, part: 'dictation', index: 3, savedAt: 2 }, [], POOL);
    expect(resumed?.items).toEqual(t.items);
    expect(formOfTest(resumed!, [], POOL)).toEqual(f);
  });

  it('is saved as version 2 and rebuilt from its items', () => {
    const f = drawCheckup(POOL, new Map(), seeded(9));
    const r = finish(f, 5_000);
    expect(r.version).toBe(2);
    const back = sanitizeResult(JSON.parse(JSON.stringify(r)));
    expect(back && checkupVersionOf(back)).toBe(2);
    expect(formOfResult(back!, [], POOL)).toEqual(formFromItems(POOL, { s: f.sentences.map((s) => s.id), q: f.questions.map((q) => q.id) }));
    expect(r.comprehension.total).toBe(8);
    expect(pointsPerQuestion(8)).toBe(5);
    expect(pointsPerQuestion(4)).toBe(10);
  });

  it('says the way of measuring changed against an old form, and not that the voice changed', () => {
    const oldForm = { id: 'A' as const, sentences: POOL.sentences.slice(0, 10), questions: POOL.questions.slice(0, 4) };
    const old = buildCheckupResult({ form: oldForm, dictation: {}, comprehension: {}, voiceName: 'Gemini · Kore (có sẵn)', startedAt: 0, now: 1_000, id: 'k-old' });
    const drawn = finish(drawCheckup(POOL, new Map(), seeded(10)), 2_000);
    expect(checkupVersionOf(old)).toBe(1);
    const cmp = compare(old, old, drawn);
    expect(cmp.versionChanged).toBe(true);
    expect(cmp.voiceChanged).toBe(false);
    const drawn2 = finish(drawCheckup(POOL, itemsLastHeard([drawn]), seeded(11)), 3_000);
    const c2 = compare(old, drawn, drawn2);
    expect(c2.versionChanged).toBe(false);
    expect(c2.firstVersionDiffers).toBe(true);
  });

  it('is a repeat when a quarter of its items were heard in an earlier test', () => {
    const a = finish(drawCheckup(POOL, new Map(), seeded(12)), 1_000);
    const fresh = finish(drawCheckup(POOL, itemsLastHeard([a]), seeded(13)), 2_000);
    expect(isRepeatForm([a, fresh], fresh)).toBe(false);
    const again = { ...a, id: 'k-again', at: 3_000 };
    expect(isRepeatForm([a, again], again)).toBe(true);
  });
});
