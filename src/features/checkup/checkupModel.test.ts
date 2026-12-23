import { describe, expect, it } from 'vitest';
import { buildCheckupResult, MAX_PLAYS, type CheckupDraft, type CheckupResult } from '../../core/benchmark';
import { decode } from '../../core/decoder';
import type { DiffUnit } from '../../core/dictation/diff';
import { BENCHMARK_FORMS } from '../../data/benchmark';
import type { BenchmarkForm } from '../../data/benchmarkTypes';
import {
  advance,
  beginTest,
  blocker,
  choose,
  chosenOf,
  comparisonFor,
  comparisonSummary,
  continueTest,
  currentItem,
  dateVi,
  deltaInfo,
  durationVi,
  itemsDone,
  missedIdsOf,
  newTest,
  noteVoice,
  nextLabel,
  pauseTest,
  phenomenonRows,
  playLabel,
  playsLeft,
  playsUsed,
  playsNote,
  recordPlay,
  resumeDraft,
  setTyped,
  stepLabel,
  typedOf,
  weakestPhenomenon,
  type TestState,
} from './checkupModel';

const FORM: BenchmarkForm = BENCHMARK_FORMS[0];
const T0 = new Date(2026, 10, 6, 9, 0).getTime();

/** Play once, type the sentence (or pick the answer) and go next, for every item. */
function runAll(s0: TestState, form: BenchmarkForm, wrong = new Set<number>()) {
  let s = s0;
  let done = false;
  let step = 0;
  while (!done && step < 100) {
    const item = currentItem(s, form)!;
    s = recordPlay(s, form)!;
    if (item.kind === 'sentence') s = setTyped(s, form, wrong.has(step) ? 'something else' : item.sentence.text);
    else s = choose(s, form, wrong.has(step) ? (item.question.answer + 1) % item.question.options.length : item.question.answer);
    ({ state: s, done } = advance(s, form));
    step++;
  }
  return { s, steps: step, done };
}

describe('step machine', () => {
  it('goes intro → 10 sentences → 4 passages → done', () => {
    let s = newTest(FORM.id, T0, 'Ava');
    expect(s.part).toBe('intro');
    expect(currentItem(s, FORM)).toBeNull();
    expect(nextLabel(s, FORM)).toBe('Bắt đầu');
    s = beginTest(s, T0 + 5000);
    expect(s.startedAt).toBe(T0 + 5000);
    expect(stepLabel(s, FORM)).toBe('Câu 1/10');
    expect(itemsDone(s, FORM)).toBe(0);
    const { s: end, steps, done } = runAll(s, FORM);
    expect(done).toBe(true);
    expect(steps).toBe(FORM.sentences.length + FORM.questions.length);
    expect(end.part).toBe('comprehension');
    expect(stepLabel(end, FORM)).toBe('Đoạn 4/4');
  });

  it('labels the next button per position', () => {
    let s = beginTest(newTest(FORM.id, T0, null), T0);
    expect(nextLabel(s, FORM)).toBe('Câu tiếp');
    s = { ...s, index: 9 };
    expect(nextLabel(s, FORM)).toBe('Sang phần 2');
    s = advance(s, FORM).state;
    expect(s.part).toBe('comprehension');
    expect(s.index).toBe(0);
    expect(stepLabel(s, FORM)).toBe('Đoạn 1/4');
    expect(nextLabel(s, FORM)).toBe('Đoạn tiếp');
    expect(itemsDone(s, FORM)).toBe(10);
    s = { ...s, index: 3 };
    expect(nextLabel(s, FORM)).toBe('Nộp bài');
  });

  it('blocks "next" until the item was played, then asks once for an empty answer', () => {
    let s = beginTest(newTest(FORM.id, T0, null), T0);
    expect(blocker(s, FORM)).toBe('not-played');
    s = recordPlay(s, FORM)!;
    expect(blocker(s, FORM)).toBe('empty');
    s = setTyped(s, FORM, '   ');
    expect(blocker(s, FORM)).toBe('empty');
    s = setTyped(s, FORM, 'I will grab');
    expect(blocker(s, FORM)).toBeNull();
    expect(typedOf(s, FORM)).toBe('I will grab');

    s = { ...s, part: 'comprehension', index: 0 };
    expect(blocker(s, FORM)).toBe('not-played');
    s = recordPlay(s, FORM)!;
    expect(blocker(s, FORM)).toBe('empty');
    s = choose(s, FORM, 2);
    expect(chosenOf(s, FORM)).toBe(2);
    expect(blocker(s, FORM)).toBeNull();
  });

  it('ignores typing on a passage, choosing on a sentence and invalid options', () => {
    let s = beginTest(newTest(FORM.id, T0, null), T0);
    expect(choose(s, FORM, 1)).toBe(s);
    s = { ...s, part: 'comprehension', index: 0 };
    expect(setTyped(s, FORM, 'x')).toBe(s);
    expect(choose(s, FORM, -1)).toBe(s);
    expect(choose(s, FORM, 99)).toBe(s);
    expect(choose(s, FORM, 1.5)).toBe(s);
  });

  it('caps typed answers at 500 characters', () => {
    const s = setTyped(beginTest(newTest(FORM.id, T0, null), T0), FORM, 'a'.repeat(900));
    expect(typedOf(s, FORM)).toHaveLength(500);
  });
});

describe('play-count limit', () => {
  it(`allows exactly ${MAX_PLAYS} plays per item`, () => {
    let s = beginTest(newTest(FORM.id, T0, null), T0);
    expect(playsLeft(s, FORM)).toBe(2);
    expect(playLabel(playsUsed(s, FORM), false)).toBe('Nghe');
    expect(playsNote(playsUsed(s, FORM))).toBe('Nghe tối đa 2 lần, tốc độ tự nhiên');
    s = recordPlay(s, FORM)!;
    expect(playsLeft(s, FORM)).toBe(1);
    expect(playLabel(playsUsed(s, FORM), false)).toBe('Nghe (còn 1 lần)');
    expect(playsNote(playsUsed(s, FORM))).toBe('Còn nghe được 1 lần');
    s = recordPlay(s, FORM)!;
    expect(playsLeft(s, FORM)).toBe(0);
    expect(playLabel(playsUsed(s, FORM), false)).toBe('Hết lượt nghe');
    expect(playsNote(playsUsed(s, FORM))).toBe('Hết lượt nghe');
    expect(recordPlay(s, FORM)).toBeNull();
    expect(playLabel(1, true)).toBe('Đang phát…');
  });

  it('counts plays per item, separately for sentences and passages', () => {
    let s = beginTest(newTest(FORM.id, T0, null), T0);
    s = recordPlay(recordPlay(s, FORM)!, FORM)!;
    s = advance(s, FORM).state;
    expect(playsLeft(s, FORM)).toBe(2);
    s = { ...s, part: 'comprehension', index: 0 };
    s = recordPlay(s, FORM)!;
    expect(s.comprehension[FORM.questions[0].id].plays).toBe(1);
    expect(s.dictation[FORM.sentences[0].id].plays).toBe(2);
  });

  it('records only the voices that actually spoke, each once, in order', () => {
    let s = beginTest(newTest(FORM.id, T0, null), T0);
    s = recordPlay(s, FORM)!;
    expect(s.voiceName).toBeNull(); // counting a play records no voice
    s = noteVoice(s, 'Gemini · Kore');
    expect(s.voiceName).toBe('Gemini · Kore');
    expect(noteVoice(s, 'Gemini · Kore')).toBe(s); // unchanged: same object, no draft save
    s = noteVoice(s, 'Microsoft Ava'); // the AI voice fell back to the browser voice
    expect(s.voiceName).toBe('Gemini · Kore + Microsoft Ava');
    expect(noteVoice(s, 'Gemini · Kore')).toBe(s);
    expect(noteVoice(s, null)).toBe(s);
    expect(noteVoice(s, '  ')).toBe(s);
  });

  it('has no play on the intro', () => {
    const s = newTest(FORM.id, T0, null);
    expect(playsLeft(s, FORM)).toBe(0);
    expect(recordPlay(s, FORM)).toBeNull();
  });
});

describe('draft resume', () => {
  const draftOf = (s: TestState): CheckupDraft => ({ ...s, savedAt: T0 + 60_000 });

  it('resumes at the same item with the same answers and plays (a reload gives no free play)', () => {
    let s = beginTest(newTest(FORM.id, T0, 'Ava'), T0);
    s = recordPlay(setTyped(recordPlay(s, FORM)!, FORM, 'hello'), FORM)!;
    s = advance(s, FORM).state;
    s = recordPlay(s, FORM)!;
    const back = resumeDraft(draftOf(s), BENCHMARK_FORMS)!;
    expect(back).toEqual(s);
    expect(playsLeft(back, FORM)).toBe(1);
    expect(back.dictation[FORM.sentences[0].id]).toEqual({ typed: 'hello', plays: 2 });
  });

  it('does not resume a draft still on the intro, or of an unknown form', () => {
    expect(resumeDraft(draftOf(newTest(FORM.id, T0, null)), BENCHMARK_FORMS)).toBeNull();
    expect(resumeDraft(null, BENCHMARK_FORMS)).toBeNull();
    const s = beginTest(newTest(FORM.id, T0, null), T0);
    expect(resumeDraft(draftOf(s), [])).toBeNull();
  });

  it('drops foreign ids, clamps plays and invalid choices, and fixes an out-of-range index', () => {
    const s = beginTest(newTest(FORM.id, T0, null), T0);
    const q0 = FORM.questions[0];
    const raw: CheckupDraft = {
      ...draftOf(s),
      index: 42,
      dictation: { [FORM.sentences[0].id]: { typed: 'x', plays: 9 }, 'zz-s01': { typed: 'y', plays: 1 } },
      comprehension: { [q0.id]: { chosen: 17, plays: 1 } },
    };
    const back = resumeDraft(raw, BENCHMARK_FORMS)!;
    expect(back.part).toBe('comprehension');
    expect(back.index).toBe(0);
    expect(back.dictation).toEqual({ [FORM.sentences[0].id]: { typed: 'x', plays: MAX_PLAYS } });
    expect(back.comprehension[q0.id]).toEqual({ chosen: null, plays: 1 });
    const last = resumeDraft({ ...raw, part: 'comprehension', index: 99 }, BENCHMARK_FORMS)!;
    expect(last.index).toBe(FORM.questions.length - 1);
  });
});

describe('time away', () => {
  const MIN = 60_000;
  const secondsOf = (s: TestState, now: number) =>
    buildCheckupResult({ form: FORM, dictation: {}, comprehension: {}, voiceName: null, startedAt: s.startedAt, pausedMs: s.pausedMs, now }).durationSec;

  it('a paused test counts only the time it was on screen, over several pauses', () => {
    let s = beginTest(newTest(FORM.id, T0, 'Ava'), T0);
    s = pauseTest(s, T0 + 5 * MIN);
    s = continueTest(s, T0 + 300 * MIN);
    expect(s.startedAt).toBe(T0); // it seeds the option order
    expect('pausedAt' in s).toBe(false);
    s = continueTest(pauseTest(s, T0 + 305 * MIN), T0 + 400 * MIN);
    expect(secondsOf(s, T0 + 407 * MIN)).toBe(17 * 60);
  });

  it('a test left by closing the page was left at its last saved change', () => {
    const s = beginTest(newTest(FORM.id, T0, 'Ava'), T0);
    const draft: CheckupDraft = { ...s, savedAt: T0 + 5 * MIN };
    expect(secondsOf(continueTest(resumeDraft(draft, BENCHMARK_FORMS)!, T0 + 65 * MIN, draft.savedAt), T0 + 70 * MIN)).toBe(10 * 60);
    // paused first, then closed: the pause is the earlier of the two
    const paused: CheckupDraft = { ...pauseTest(s, T0 + 3 * MIN), savedAt: T0 + 4 * MIN };
    expect(secondsOf(continueTest(resumeDraft(paused, BENCHMARK_FORMS)!, T0 + 65 * MIN, paused.savedAt), T0 + 70 * MIN)).toBe(8 * 60);
  });

  it('a test never paused is left as it is', () => {
    const s = beginTest(newTest(FORM.id, T0, 'Ava'), T0);
    expect(continueTest(s, T0 + MIN)).toBe(s);
    expect(secondsOf(s, T0 + 9 * MIN)).toBe(9 * 60);
  });
});

describe('result helpers', () => {
  const finish = (form: BenchmarkForm, at: number, wrong: number[], voice: string | null = 'Ava'): CheckupResult => {
    const s = beginTest(newTest(form.id, at - 600_000, voice), at - 600_000);
    const { s: end } = runAll(s, form, new Set(wrong));
    return buildCheckupResult({ form, dictation: end.dictation, comprehension: end.comprehension, voiceName: end.voiceName, startedAt: end.startedAt, now: at, id: 'k-' + at });
  };

  it('scores a full run: all right = 100, wrong items lower both parts', () => {
    const perfect = finish(FORM, T0, []);
    expect(perfect.score).toBe(100);
    expect(perfect.dictation.items).toHaveLength(10);
    expect(perfect.comprehension.correct).toBe(4);
    expect(weakestPhenomenon(perfect)).toBeNull();
    const some = finish(FORM, T0, [0, 3, 7, 11]);
    expect(some.comprehension.correct).toBe(3);
    expect(some.dictation.pct).toBeLessThan(100);
    expect(some.score).toBeLessThan(100);
    const rows = phenomenonRows(some, null);
    expect(rows.length).toBeGreaterThan(0);
    for (let i = 1; i < rows.length; i++) expect(rows[i - 1].missPct).toBeGreaterThanOrEqual(rows[i].missPct);
    expect(weakestPhenomenon(some)).toBe(rows.find((r) => r.missed > 0 && r.seen >= 2)?.p ?? rows[0].p);
  });

  it('compares with the first and the previous test, and says baseline for the first one', () => {
    const DAY = 86_400_000;
    const a = finish(BENCHMARK_FORMS[0], T0, [0, 1, 2, 3, 4, 10, 11]);
    const b = finish(BENCHMARK_FORMS[1], T0 + 14 * DAY, [0, 1, 10]);
    const c = finish(BENCHMARK_FORMS[2], T0 + 28 * DAY, [0], 'Google US English');
    const list = [c, a, b];
    const first = comparisonFor(list, a.id)!;
    expect(first.cmp.isBaseline).toBe(true);
    expect(comparisonSummary(first)).toMatch(/mốc/);
    const second = comparisonFor(list, b.id)!;
    expect(second.prev?.id).toBe(a.id);
    expect(second.count).toBe(2);
    const third = comparisonFor(list, c.id)!;
    expect(third.first.id).toBe(a.id);
    expect(third.prev?.id).toBe(b.id);
    expect(third.cmp.voiceChanged).toBe(true);
    expect(third.cmp.vsFirst!.score).toBe(c.score - a.score);
    expect(comparisonSummary(third)).toContain(`${a.score}`);
    expect(phenomenonRows(c, third.cmp).some((r) => r.firstMissPct !== null)).toBe(true);
    expect(comparisonFor(list, 'nope')).toBeNull();
  });

  it('hedges small changes and short histories', () => {
    expect(deltaInfo(2)).toEqual({ text: '+2 điểm', tone: 'up', small: true });
    expect(deltaInfo(-12)).toEqual({ text: '−12 điểm', tone: 'down', small: true }); // noise of a difference is ~15
    expect(deltaInfo(-20).small).toBe(false);
    expect(deltaInfo(0).text).toBe('không đổi');
    expect(deltaInfo(Number.NaN).tone).toBe('flat');
    const mk = (id: string, at: number, score: number): CheckupResult => ({ ...finish(FORM, at, []), id, score });
    const a = mk('a', T0, 50);
    const b = mk('b', T0 + 1, 52);
    expect(comparisonSummary(comparisonFor([a, b], 'b')!)).toMatch(/chưa đủ để nói điểm tăng hay giảm/);
    // one comprehension answer (10 points) is still noise
    expect(comparisonSummary(comparisonFor([a, mk('b2', T0 + 1, 60)], 'b2')!)).toMatch(/chưa đủ để nói điểm tăng hay giảm/);
    const up30 = comparisonSummary(comparisonFor([a, mk('b3', T0 + 1, 80)], 'b3')!); // +30 beyond the noise of 2 tests
    expect(up30).toMatch(/Điểm tăng từ 50 lên 80/);
    const c = mk('c', T0 + 1, 64);
    expect(comparisonSummary(comparisonFor([a, c], 'c')!)).toMatch(/Mới có 2 lần/);
    expect(comparisonSummary(comparisonFor([a, c], 'c')!)).not.toMatch(/bản ngữ/);
  });

  it('one test against the first one is no rise up to 25 points, from the 4th test on too', () => {
    const list = [45, 62, 50, 68].map((score, k): CheckupResult => ({ ...finish(FORM, T0 + k, []), id: 'k' + k, score }));
    expect(comparisonSummary(comparisonFor(list, 'k3')!)).toMatch(/^Điểm chưa thay đổi rõ so với lần đầu \(45 → 68\): .*chênh từ 25 điểm trở xuống/);
  });

  it('a voice that only the first test had is a note on the comparison with the first one', () => {
    const list = ['David', 'Ava', 'Ava'].map((voice, k): CheckupResult => ({ ...finish(FORM, T0 + k, [], voice), id: 'k' + k }));
    const third = comparisonFor(list, 'k2')!;
    expect(third.cmp).toMatchObject({ voiceChanged: false, firstVoiceDiffers: true });
    expect(comparisonSummary(third)).toMatch(/Giọng đọc đã đổi giữa các lần/);
    expect(comparisonSummary(comparisonFor(list, 'k1')!)).not.toMatch(/Giọng đọc/); // the result screen has its own caveat then
  });

  it('formats durations and dates in Vietnamese', () => {
    expect(durationVi(45)).toBe('45 giây');
    expect(durationVi(580)).toBe('9 phút 40 giây');
    expect(durationVi(600)).toBe('10 phút');
    expect(durationVi(3700)).toBe('1 giờ 1 phút');
    expect(durationVi(Number.NaN)).toBe('0 giây');
    expect(dateVi(T0)).toBe('06/11/2026');
  });
});

describe('missedIdsOf', () => {
  it('names the sound changes over the words heard wrong or missed, in sentence order', () => {
    const r = decode('Turn it off, please.');
    expect(r.annotations.length).toBeGreaterThan(1);
    const units: DiffUnit[] = [
      { kind: 'ok', targetIndex: 0, target: 'Turn' },
      { kind: 'missing', targetIndex: 1, target: 'it' },
      { kind: 'ok', targetIndex: 2, target: 'off,' },
      { kind: 'extra', answer: 'now' },
      { kind: 'ok', targetIndex: 3, target: 'please.' },
    ];
    const ids = missedIdsOf([...r.annotations].reverse(), units);
    const over = r.annotations.filter((a) => a.from <= 1 && 1 <= a.to);
    expect(new Set(ids)).toEqual(new Set(over.map((a) => a.id)));
    const from = ids.map((id) => r.annotations.find((a) => a.id === id)!.from);
    expect(from).toEqual([...from].sort((a, b) => a - b));
    expect(missedIdsOf(r.annotations, units.filter((u) => u.kind === 'ok'))).toEqual([]);
  });
});

describe('option order', () => {
  it('shuffles per attempt, stays stable for the same test, and keeps every option', async () => {
    const { optionOrder } = await import('./checkupModel');
    const q = { id: 'bA-q1', options: ['a', 'b', 'c', 'd'] };
    const o1 = optionOrder({ startedAt: 1 }, q);
    expect([...o1].sort()).toEqual([0, 1, 2, 3]);
    expect(optionOrder({ startedAt: 1 }, q)).toEqual(o1);
    const seen = new Set<string>();
    for (let t = 0; t < 40; t++) seen.add(optionOrder({ startedAt: 1000 + t * 7919 }, q).join(''));
    expect(seen.size).toBeGreaterThan(8);
    // the right answer lands on every position across attempts
    const pos = new Set<number>();
    for (let t = 0; t < 40; t++) pos.add(optionOrder({ startedAt: 1000 + t * 7919 }, q).indexOf(1));
    expect(pos.size).toBe(4);
  });
});
