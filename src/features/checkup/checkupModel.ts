// Pure model of the "Kiểm tra định kỳ" page: the step machine of a test (intro → sentences → passages; a drawn test
// has 20 + 8, the old forms A–F 10 + 4),
// the play-count limit (MAX_PLAYS per item, no slow play), draft resume, and the result-screen helpers.
// Scoring, storage and comparison live in src/core/benchmark.ts; this file only arranges them for the UI.

import {
  compare,
  DRAWN_FORM,
  formFromItems,
  formatDeltaVi,
  MAX_PLAYS,
  type CheckupComparison,
  type CheckupDraft,
  type CheckupResult,
} from '../../core/benchmark';
import type { DiffUnit } from '../../core/dictation/diff';
import { PHENOMENON_INFO } from '../../core/phenomena';
import { MIN_TREND_CHECKUPS, SCORE_CLEAR_FEW, SCORE_NOISE } from '../../core/progressReport';
import { PHENOMENA, type Annotation, type Phenomenon } from '../../core/types';
import type { BenchmarkForm, BenchmarkFormId, BenchmarkPool, BenchmarkQuestion, BenchmarkSentence } from '../../data/benchmarkTypes';
import { getLang, tl, tr } from '../../i18n';

/** A test in progress: exactly what is stored as the device-local draft (minus savedAt). */
export type TestState = Omit<CheckupDraft, 'savedAt'>;

export const MAX_TYPED = 500;
/** Pause between the lines of a passage (ms). */
export const LINE_PAUSE_MS = 650;

/** A fresh test on the intro screen. `startedAt` is reset when the learner presses "Bắt đầu". */
export function newTest(form: BenchmarkFormId | BenchmarkForm, now: number, voiceName: string | null): TestState {
  const id = typeof form === 'string' ? form : form.id;
  const items = typeof form === 'string' || id !== DRAWN_FORM ? undefined : { s: form.sentences.map((x) => x.id), q: form.questions.map((x) => x.id) };
  return { form: id, startedAt: now, part: 'intro', index: 0, voiceName, dictation: {}, comprehension: {}, ...(items ? { items } : {}) };
}

/** The form a test (or a draft) is taken on: A–F by id, a drawn one rebuilt from its items. */
export function formOfTest(s: Pick<TestState, 'form' | 'items'>, forms: readonly BenchmarkForm[], pool: BenchmarkPool): BenchmarkForm | null {
  if (s.form !== DRAWN_FORM) return forms.find((f) => f.id === s.form) ?? null;
  if (!s.items) return null;
  const f = formFromItems(pool, s.items);
  return f.sentences.length && f.questions.length ? f : null;
}

/** "Đề A" for a fixed form, "Đề rút ngẫu nhiên" for a drawn test. */
export function formName(id: BenchmarkFormId): string {
  return id === DRAWN_FORM ? tr('Đề rút ngẫu nhiên') : tl`Đề ${id}`;
}

/** About how long a test takes (minutes): measured ~6 min for 10 sentences + 4 passages (owner, 2026-12-20). */
export function minutesOf(form: Pick<BenchmarkForm, 'sentences' | 'questions'>): number {
  return Math.max(5, Math.round(form.sentences.length * 0.35 + form.questions.length * 0.65));
}

/** Points one passage question is worth in a test with `total` of them (40 of the 100 points are comprehension). */
export function pointsPerQuestion(total: number): number {
  return total > 0 ? Math.round(40 / total) : 0;
}

/** Intro → first sentence. The duration is counted from here. */
export function beginTest(s: TestState, now: number): TestState {
  if (s.part !== 'intro') return s;
  return { ...s, part: 'dictation', index: 0, startedAt: now };
}

/** "Tạm dừng": the time from here to continueTest is not part of the test. */
export function pauseTest(s: TestState, now: number): TestState {
  return { ...s, pausedAt: now };
}

/**
 * Back in the test: the time away is counted out of its duration. `leftAt` = when a test that was not paused was left
 * (the page was closed: the last save of its draft). Returns `s` itself when it was never left.
 */
export function continueTest(s: TestState, now: number, leftAt?: number): TestState {
  const { pausedAt, ...rest } = s;
  const from = pausedAt ?? leftAt;
  if (from === undefined) return s;
  return { ...rest, pausedMs: (s.pausedMs ?? 0) + Math.max(0, now - from) };
}

export type CurrentItem =
  | { kind: 'sentence'; sentence: BenchmarkSentence; index: number; count: number }
  | { kind: 'question'; question: BenchmarkQuestion; index: number; count: number };

/** The item on screen, or null on the intro (or when the index is out of range). */
export function currentItem(s: TestState, form: BenchmarkForm): CurrentItem | null {
  if (s.part === 'dictation') {
    const sentence = form.sentences[s.index];
    return sentence ? { kind: 'sentence', sentence, index: s.index, count: form.sentences.length } : null;
  }
  if (s.part === 'comprehension') {
    const question = form.questions[s.index];
    return question ? { kind: 'question', question, index: s.index, count: form.questions.length } : null;
  }
  return null;
}

const itemId = (item: CurrentItem) => (item.kind === 'sentence' ? item.sentence.id : item.question.id);

/** Plays already used on the current item. */
export function playsUsed(s: TestState, form: BenchmarkForm): number {
  const item = currentItem(s, form);
  if (!item) return 0;
  const id = itemId(item);
  const n = item.kind === 'sentence' ? s.dictation[id]?.plays : s.comprehension[id]?.plays;
  return Math.min(MAX_PLAYS, Math.max(0, n ?? 0));
}

export function playsLeft(s: TestState, form: BenchmarkForm): number {
  return currentItem(s, form) ? MAX_PLAYS - playsUsed(s, form) : 0;
}

/**
 * Count one play of the current item (call it BEFORE speaking, and save the draft, so a reload never gives a
 * free play). The voice is recorded separately, once it actually speaks (noteVoice).
 * null when the item has no plays left or there is no item.
 */
export function recordPlay(s: TestState, form: BenchmarkForm): TestState | null {
  const item = currentItem(s, form);
  if (!item || playsLeft(s, form) <= 0) return null;
  const id = itemId(item);
  if (item.kind === 'sentence') {
    const prev = s.dictation[id] ?? { typed: '', plays: 0 };
    return { ...s, dictation: { ...s.dictation, [id]: { ...prev, plays: prev.plays + 1 } } };
  }
  const prev = s.comprehension[id] ?? { chosen: null, plays: 0 };
  return { ...s, comprehension: { ...s.comprehension, [id]: { ...prev, plays: prev.plays + 1 } } };
}

/** Joins the voices of one test ("Gemini · Kore + Microsoft Ava"): a mixed test never matches a single-voice one. */
export const VOICE_JOIN = ' + ';

/**
 * Record a voice that actually spoke during the test (e.g. the browser voice after the AI voice failed).
 * Every distinct voice heard is kept, in order, so the result says honestly what the learner listened to.
 * Returns `s` itself when nothing changes.
 */
export function noteVoice(s: TestState, label: string | null | undefined): TestState {
  const name = typeof label === 'string' ? label.trim() : '';
  if (!name) return s;
  const heard = s.voiceName ? s.voiceName.split(VOICE_JOIN) : [];
  if (heard.includes(name)) return s;
  return { ...s, voiceName: [...heard, name].join(VOICE_JOIN) };
}

/** The learner's typing on the current sentence (ignored elsewhere). */
export function setTyped(s: TestState, form: BenchmarkForm, typed: string): TestState {
  const item = currentItem(s, form);
  if (!item || item.kind !== 'sentence') return s;
  const id = item.sentence.id;
  const prev = s.dictation[id] ?? { typed: '', plays: 0 };
  const next = typed.slice(0, MAX_TYPED);
  if (prev.typed === next) return s;
  return { ...s, dictation: { ...s.dictation, [id]: { ...prev, typed: next } } };
}

/** Pick an option of the current question (ignored elsewhere or for an invalid index). */
export function choose(s: TestState, form: BenchmarkForm, option: number): TestState {
  const item = currentItem(s, form);
  if (!item || item.kind !== 'question') return s;
  if (!Number.isInteger(option) || option < 0 || option >= item.question.options.length) return s;
  const id = item.question.id;
  const prev = s.comprehension[id] ?? { chosen: null, plays: 0 };
  return { ...s, comprehension: { ...s.comprehension, [id]: { ...prev, chosen: option } } };
}

export function typedOf(s: TestState, form: BenchmarkForm): string {
  const item = currentItem(s, form);
  return item && item.kind === 'sentence' ? (s.dictation[item.sentence.id]?.typed ?? '') : '';
}

export function chosenOf(s: TestState, form: BenchmarkForm): number | null {
  const item = currentItem(s, form);
  return item && item.kind === 'question' ? (s.comprehension[item.question.id]?.chosen ?? null) : null;
}

/**
 * Why "next" should not go on yet: 'not-played' (listen first), 'empty' (nothing typed / no option chosen:
 * the page asks once, a second press skips the item). null = fine.
 */
export type Blocker = 'not-played' | 'empty' | null;

export function blocker(s: TestState, form: BenchmarkForm): Blocker {
  const item = currentItem(s, form);
  if (!item) return null;
  if (playsUsed(s, form) === 0) return 'not-played';
  if (item.kind === 'sentence') return typedOf(s, form).trim() ? null : 'empty';
  return chosenOf(s, form) === null ? 'empty' : null;
}

/** Move to the next item. `done` = the last passage was answered: build and save the result. */
export function advance(s: TestState, form: BenchmarkForm): { state: TestState; done: boolean } {
  if (s.part === 'dictation') {
    if (s.index + 1 < form.sentences.length) return { state: { ...s, index: s.index + 1 }, done: false };
    if (form.questions.length) return { state: { ...s, part: 'comprehension', index: 0 }, done: false };
    return { state: s, done: true };
  }
  if (s.part === 'comprehension') {
    if (s.index + 1 < form.questions.length) return { state: { ...s, index: s.index + 1 }, done: false };
    return { state: s, done: true };
  }
  return { state: s, done: false };
}

/** "Câu 3/10" / "Đoạn 2/4". */
export function stepLabel(s: TestState, form: BenchmarkForm): string {
  const item = currentItem(s, form);
  if (!item) return '';
  return `${tr(item.kind === 'sentence' ? 'Câu' : 'Đoạn')} ${item.index + 1}/${item.count}`;
}

/** Label of the "next" button for the current item. */
export function nextLabel(s: TestState, form: BenchmarkForm): string {
  const item = currentItem(s, form);
  if (!item) return 'Bắt đầu';
  if (item.kind === 'sentence') {
    if (item.index + 1 < item.count) return 'Câu tiếp';
    return form.questions.length ? 'Sang phần 2' : 'Nộp bài';
  }
  return item.index + 1 < item.count ? 'Đoạn tiếp' : 'Nộp bài';
}

/** Items finished before the current one, over the whole test. */
export function itemsDone(s: TestState, form: BenchmarkForm): number {
  if (s.part === 'intro') return 0;
  const before = s.part === 'dictation' ? s.index : form.sentences.length + s.index;
  return Math.min(before, form.sentences.length + form.questions.length);
}

export function partLabel(s: Pick<TestState, 'part'>): string {
  return s.part === 'comprehension' ? 'Phần 2 · Nghe hiểu' : 'Phần 1 · Chép chính tả';
}

/** Accessible name of the listen key: "Nghe", then "Nghe (còn 1 lần)", then "Hết lượt nghe". */
export function playLabel(used: number, playing: boolean): string {
  if (playing) return 'Đang phát…';
  const left = MAX_PLAYS - Math.min(MAX_PLAYS, Math.max(0, used));
  if (used <= 0) return 'Nghe';
  return left > 0 ? tl`Nghe (còn ${left} lần)` : 'Hết lượt nghe';
}

/** The line over the keys: how many plays the rules still allow for this item. */
export function playsNote(used: number): string {
  const left = MAX_PLAYS - Math.min(MAX_PLAYS, Math.max(0, used));
  if (used <= 0) return tl`Nghe tối đa ${MAX_PLAYS} lần, tốc độ tự nhiên`;
  return left > 0 ? tl`Còn nghe được ${left} lần` : 'Hết lượt nghe';
}

/**
 * A stored draft → a test to resume, or null when it cannot be resumed: unknown form, still on the intro
 * (nothing done yet). Answers to ids outside the form are dropped; the index and play counts are clamped.
 */
export function resumeDraft(draft: CheckupDraft | null, forms: readonly BenchmarkForm[], pool: BenchmarkPool = { sentences: [], questions: [] }): TestState | null {
  if (!draft || draft.part === 'intro') return null;
  const form = formOfTest(draft, forms, pool);
  if (!form) return null;
  const sIds = new Set(form.sentences.map((x) => x.id));
  const qIds = new Set(form.questions.map((x) => x.id));
  const dictation: TestState['dictation'] = {};
  for (const [id, a] of Object.entries(draft.dictation ?? {})) {
    if (sIds.has(id) && a) dictation[id] = { typed: String(a.typed ?? '').slice(0, MAX_TYPED), plays: Math.min(MAX_PLAYS, Math.max(0, a.plays | 0)) };
  }
  const comprehension: TestState['comprehension'] = {};
  for (const [id, a] of Object.entries(draft.comprehension ?? {})) {
    if (!qIds.has(id) || !a) continue;
    const q = form.questions.find((x) => x.id === id);
    const chosen = typeof a.chosen === 'number' && q && a.chosen >= 0 && a.chosen < q.options.length ? a.chosen : null;
    comprehension[id] = { chosen, plays: Math.min(MAX_PLAYS, Math.max(0, a.plays | 0)) };
  }
  let part = draft.part;
  const max = part === 'dictation' ? form.sentences.length : form.questions.length;
  let index = Math.max(0, Math.floor(draft.index || 0));
  if (index >= max) {
    if (part === 'dictation' && form.questions.length) {
      part = 'comprehension';
      index = 0;
    } else index = Math.max(0, max - 1);
  }
  return {
    form: form.id,
    startedAt: draft.startedAt,
    part,
    index,
    voiceName: draft.voiceName,
    dictation,
    comprehension,
    ...(form.id === DRAWN_FORM ? { items: { s: form.sentences.map((x) => x.id), q: form.questions.map((x) => x.id) } } : {}),
    ...(draft.pausedMs ? { pausedMs: draft.pausedMs } : {}),
    ...(draft.pausedAt ? { pausedAt: draft.pausedAt } : {}),
  };
}

// ───────────────────────── option order ─────────────────────────

/** FNV-1a hash of a string (seed of the option shuffle). */
function hash32(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * The order the options of a passage question are shown in for this attempt: a shuffle seeded by the test's
 * start time and the question id, so it is stable across a reload (the draft keeps startedAt) but differs from
 * one test to the next. The position of the right answer cannot be learnt from a previous test. Indices are
 * original option indices: what is stored (`chosen`) is always the original index.
 */
export function optionOrder(s: Pick<TestState, 'startedAt'>, q: Pick<BenchmarkQuestion, 'id' | 'options'>): number[] {
  const order = q.options.map((_, i) => i);
  let x = hash32(`${s.startedAt}|${q.id}`) || 1;
  const rand = () => {
    // xorshift32
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// ───────────────────────── result screen ─────────────────────────

/** Comparison of one stored result with the first and the previous one (results taken up to it). */
export function comparisonFor(results: readonly CheckupResult[], id: string): { cmp: CheckupComparison; first: CheckupResult; prev: CheckupResult | null; count: number } | null {
  const sorted = [...results].sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
  const k = sorted.findIndex((r) => r.id === id);
  if (k < 0) return null;
  const upTo = sorted.slice(0, k + 1);
  const first = upTo[0];
  const prev = k > 0 ? upTo[k - 1] : null;
  return { cmp: compare(first, prev, upTo[k]), first, prev, count: upTo.length };
}

export interface DeltaInfo {
  text: string; // "+12 điểm", "−3 điểm", "không đổi"
  tone: 'up' | 'down' | 'flat';
  small: boolean; // within SCORE_NOISE: could be the form, not the learner
}

export function deltaInfo(n: number, unit = 'điểm'): DeltaInfo {
  const v = Number.isFinite(n) ? Math.round(n) : 0;
  return { text: formatDeltaVi(v, unit), tone: v > 0 ? 'up' : v < 0 ? 'down' : 'flat', small: Math.abs(v) <= SCORE_NOISE };
}

/**
 * One or two honest sentences about the change. Baseline → says it is the reference point. Small changes are
 * called "gần như không đổi"; with only 2 tests the wording stays tentative.
 */
export function comparisonSummary(info: { cmp: CheckupComparison; first: CheckupResult; prev: CheckupResult | null; count: number }): string {
  const { cmp, first, count } = info;
  if (cmp.isBaseline || !cmp.vsFirst) {
    return 'Đây là lần kiểm tra đầu tiên: điểm này là mốc để so sánh. Làm lại sau khoảng 2 tuần để thấy mình tiến bộ bao nhiêu.';
  }
  const d = cmp.vsFirst.score;
  const from = first.score;
  const to = cmp.latest.score;
  let s: string;
  // one test against one test, however many were taken (the smaller gap from 4 tests on is for two means)
  const gap = SCORE_CLEAR_FEW;
  if (Math.abs(d) <= gap)
    s =
      count < MIN_TREND_CHECKUPS
        ? tl`Mới có ${count} lần đo (${from} → ${to}), chưa đủ để nói điểm tăng hay giảm: hai lần đo của cùng một người có thể lệch cỡ ${SCORE_NOISE} điểm chỉ do đề hoặc may rủi.`
        : tl`Điểm chưa thay đổi rõ so với lần đầu (${from} → ${to}): mỗi câu nghe hiểu là ${pointsPerQuestion(cmp.latest.comprehension.total)} điểm, nên chênh từ ${gap} điểm trở xuống có thể chỉ do đề hoặc may rủi.`;
  else if (d > 0) s = tl`Điểm tăng từ ${from} lên ${to} so với lần đầu.`;
  else s = tl`Điểm thấp hơn lần đầu (${from} → ${to}). Một lần thấp chưa nói lên nhiều: đề khác, lúc mệt cũng làm điểm dao động.`;
  // The previous test, when it points the other way (the table below has the numbers).
  const p = cmp.vsPrev;
  if (p && info.prev && info.prev.id !== first.id && Math.abs(p.score) > gap && Math.sign(p.score) !== Math.sign(d)) {
    s += p.score > 0 ? tl` So với lần trước thì cao hơn ${p.score} điểm.` : tl` So với lần trước thì thấp hơn ${-p.score} điểm.`;
  }
  if (count < MIN_TREND_CHECKUPS && Math.abs(d) > gap) s += tl` Mới có ${count} lần, cần khoảng ${MIN_TREND_CHECKUPS} lần mới chắc được xu hướng.`;
  // only the first test had another voice (against the previous one the page has its own caveat)
  if (cmp.firstVoiceDiffers) s += tr(' Giọng đọc đã đổi giữa các lần, nên so sánh có thể lệch.');
  // once only: the first test used the older standard reading, the previous one already the connected one
  if (cmp.firstAudioModeDiffers) s += tr(' Lần đầu dùng giọng đọc chuẩn (rõ từng từ, dễ hơn), nên so với lần đầu chỉ để tham khảo.');
  // once only: the first test was a fixed short form, the previous one already drawn
  if (cmp.firstVersionDiffers) s += tr(' Lần đầu là bài ngắn kiểu cũ (một giọng, 10 câu + 4 đoạn), nên so với lần đầu chỉ để tham khảo.');
  return s;
}

/** The sound changes behind the mistakes of one sentence, in sentence order (what `CheckedSentence` explains). */
export function missedIdsOf(annotations: readonly Annotation[], units: readonly DiffUnit[]): string[] {
  const bad = units.flatMap((u) => (u.kind === 'wrong' || u.kind === 'missing' ? [u.targetIndex] : []));
  return [...annotations]
    .sort((a, b) => a.from - b.from || a.to - b.to)
    .filter((a) => bad.some((i) => a.from <= i && i <= a.to))
    .map((a) => a.id);
}

export interface PhenomenonRow {
  p: Phenomenon;
  label: string;
  seen: number; // sentences with this phenomenon
  missed: number; // of those, sentences where a word of it was heard wrong
  missPct: number;
  firstMissPct: number | null; // the first checkup's miss rate (null on the baseline / not seen then)
}

/** Phenomena seen in the dictation part, most missed first. */
export function phenomenonRows(result: CheckupResult, cmp: CheckupComparison | null): PhenomenonRow[] {
  const change = new Map((cmp?.phenomena ?? []).map((c) => [c.phenomenon, c]));
  const rows: PhenomenonRow[] = [];
  for (const p of PHENOMENA) {
    const v = result.byPhenomenon[p];
    if (!v || v.seen <= 0) continue;
    rows.push({
      p,
      label: PHENOMENON_INFO[p].label,
      seen: v.seen,
      missed: v.missed,
      missPct: Math.round((v.missed / v.seen) * 100),
      firstMissPct: cmp && !cmp.isBaseline ? (change.get(p)?.firstMissPct ?? null) : null,
    });
  }
  return rows.sort((a, b) => b.missPct - a.missPct || b.missed - a.missed || PHENOMENA.indexOf(a.p) - PHENOMENA.indexOf(b.p));
}

/** The phenomenon to practise next: the highest miss rate, preferring ones seen in 2+ sentences. null = none missed. */
export function weakestPhenomenon(result: CheckupResult): Phenomenon | null {
  const rows = phenomenonRows(result, null).filter((r) => r.missed > 0);
  if (!rows.length) return null;
  return (rows.find((r) => r.seen >= 2) ?? rows[0]).p;
}

/** "9 phút 40 giây" / "45 giây". */
export function durationVi(sec: number): string {
  const s = Math.max(0, Math.round(Number.isFinite(sec) ? sec : 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m === 0) return tl`${r} giây`;
  if (m >= 60) return tl`${Math.floor(m / 60)} giờ ${m % 60} phút`;
  return r ? tl`${m} phút ${r} giây` : tl`${m} phút`;
}

const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "06/11/2026" ("Nov 6, 2026" in English). */
export function dateVi(ms: number): string {
  const d = new Date(ms);
  if (getLang() === 'en') return `${MONTH_EN[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** "06/11" ("Nov 6" in English): the column heads of the comparison table. */
export function dayMonthVi(ms: number): string {
  if (getLang() === 'en') {
    const d = new Date(ms);
    return `${MONTH_EN[d.getMonth()]} ${d.getDate()}`;
  }
  return dateVi(ms).slice(0, 5);
}
