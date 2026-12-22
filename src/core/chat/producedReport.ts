// "Nói và viết" in Báo cáo tiến bộ (docs/progress-report.md §8): what the learner said and texted in a period, from the day
// counts (./produced), the old mistakes that came back (./returning) and the situations got through (./situations). Pure.
//
// Honesty (docs/progress-report.md §6): every judgement in here is the AI's and may be wrong; no share under MIN_JUDGED turns; a
// change against the period before is said only beyond what chance does between two samples of that size; no level, no
// promise; xu and hearts are not in it.

import { ddmm, fourWeekStart } from '../listening';
import { localDay } from '../stats';
import { tl, tr } from '../../i18n';
import { CATEGORY_LABEL } from './notes';
import { producedDays, SIDES, type ProducedDay, type ProducedStore, type Side } from './produced';
import { returnedBetween, type OldTally } from './returning';
import { situationsBetween, type SituationStore } from './situations';
import { MISTAKE_CATS, type MistakeCat, type WritingNotes } from './types';

/** Judged turns before a share is said at all, and on both sides of a comparison (as MIN_PRACTICE_SAMPLE). */
export const MIN_JUDGED = 20;
/** Judged turns before a week's point counts as more than "ít dữ liệu". */
export const MIN_WEEK_JUDGED = 10;
/** A change of the share: at least this many points, and two standard errors. */
const MIN_CHANGE = 10;
/** Turns with an error of a kind, on the side that has more of them, before anything is said about its direction. */
const MIN_KIND = 8;
/** A kind's change is said when chance alone makes one as large less often than this. Small, for eleven kinds are looked at together. */
const KIND_P = 0.005;
/** The share of what was said (not typed) moved by this much: another way of making English, so no fair comparison. */
const MIX_CHANGE = 0.25;
/** Old mistakes met again before "Nhận xét" speaks of them. */
const MIN_OLD = 5;
/** Turns this much longer or shorter than before are no fair comparison: a short line has less to get wrong. */
const LENGTH_CHANGE = 0.25;

export type Direction = 'up' | 'down' | 'same';
/** Why two periods cannot be held against each other: the lines much longer or shorter, or much more said / typed than before. */
export type Unfair = 'longer' | 'shorter' | 'spoken' | 'typed';

/** The turns of some days. */
export interface TurnSum {
  text: number;
  face: number;
  /** With a verdict (the review came), and those of them with no real error. */
  judged: number;
  clean: number;
  words: number;
  /** Turns with a real error of a kind. */
  cats: Partial<Record<MistakeCat, number>>;
  /** Per medium, for spelling: only what was typed can be misspelt. */
  typed: { judged: number; spelling: number };
}
export interface ProducedBucket {
  key: string;
  label: string;
  rangeLabel: string;
  isCurrent: boolean;
  text: number;
  face: number;
  judged: number;
  /** Null without a verdict that week. */
  pct: number | null;
}
export interface KindRow {
  cat: MistakeCat;
  n: number;
  /** Turns with it, per 100 judged ones, now and before; null when there is not enough to compare, or no fair comparison. */
  rates: { now: number; before: number } | null;
  change: Direction | null;
}
export interface ProducedReport {
  /** Nothing said, texted, met again or got through in the period: the section is not shown. */
  empty: boolean;
  turns: number;
  sum: TurnSum;
  /** Turns the AI found no real error in; null under MIN_JUDGED. */
  pct: number | null;
  /** The period before (null: "Tất cả", or too few turns on one side). */
  vs: { pct: number; judged: number; change: Direction; unfair: Unfair | null } | null;
  buckets: ProducedBucket[];
  /** The kinds of real errors, the most frequent first. */
  kinds: KindRow[];
  /** The first day counted, when the period reaches back to it or past it (what was sent before is not in the numbers); null otherwise. */
  since: string | null;
  old: OldTally;
  situations: { done: number; unaided: number };
}

export interface ProducedReportInput {
  produced: ProducedStore;
  notes: WritingNotes;
  situations: SituationStore;
  /** Local days, both included. */
  from: string;
  to: string;
  prev: { from: string; to: string } | null;
  buckets: readonly { key: string; end: string; label: string; rangeLabel: string; isCurrent: boolean }[];
}

function sumDays(days: ReadonlyMap<string, Pick<ProducedDay, Side>>, from: string, to: string): TurnSum {
  const out: TurnSum = { text: 0, face: 0, judged: 0, clean: 0, words: 0, cats: {}, typed: { judged: 0, spelling: 0 } };
  for (const [day, d] of days) {
    if (day < from || day > to) continue;
    out.text += d.text?.n ?? 0;
    out.face += d.face?.n ?? 0;
    out.typed.judged += d.text?.judged ?? 0;
    out.typed.spelling += d.text?.cats?.spelling ?? 0;
    for (const side of SIDES) {
      const s = d[side];
      if (!s) continue;
      out.judged += s.judged;
      out.clean += Math.max(0, s.judged - s.bad);
      out.words += s.words;
      for (const cat of MISTAKE_CATS) if (s.cats?.[cat]) out.cats[cat] = (out.cats[cat] ?? 0) + s.cats[cat];
    }
  }
  return out;
}

/** In whole percent; 100 only when every one was clean, 0 only when none was. */
export const shareOf = (clean: number, judged: number): number => (clean >= judged ? 100 : clean <= 0 ? 0 : Math.min(99, Math.max(1, Math.round((100 * clean) / judged))));
const share = (s: TurnSum): number => shareOf(s.clean, s.judged);
const turnsOf = (s: TurnSum): number => s.text + s.face;

/** Up or down only beyond MIN_CHANGE points and two standard errors of the difference. */
export function shareChange(a: { clean: number; judged: number }, b: { clean: number; judged: number }): Direction {
  const p = (a.clean + b.clean) / (a.judged + b.judged);
  const gap = Math.max(MIN_CHANGE, 200 * Math.sqrt(p * (1 - p) * (1 / a.judged + 1 / b.judged)));
  const d = (100 * a.clean) / a.judged - (100 * b.clean) / b.judged;
  return Math.abs(d) < gap ? 'same' : d > 0 ? 'up' : 'down';
}

/** P(X ≤ k) for X ~ Bin(n, p). */
function binomBelow(k: number, n: number, p: number): number {
  if (k < 0) return 0;
  let term = n * Math.log(1 - p);
  let sum = Math.exp(term);
  for (let i = 1; i <= k; i++) {
    term += Math.log((n - i + 1) / i) + Math.log(p / (1 - p));
    sum += Math.exp(term);
  }
  return Math.min(1, sum);
}

/**
 * How often chance alone splits these counts at least this unevenly (two sides): with one rate in both periods, the `n` of the
 * `n + m` that fall in this one are binomial with the share of the turns that were in it. Exact, so a count of zero is no proof.
 */
export function chanceOf(n: number, turns: number, m: number, before: number): number {
  const p = turns / (turns + before);
  const all = n + m;
  return Math.min(1, 2 * Math.min(binomBelow(n, all, p), binomBelow(m, all, 1 - p)));
}

function kindRow(cat: MistakeCat, now: TurnSum, before: TurnSum | null): KindRow {
  const n = now.cats[cat] ?? 0;
  const none: KindRow = { cat, n, rates: null, change: null };
  if (!before) return none;
  const [a, b] = [now, before].map((s) => (cat === 'spelling' ? { n: s.typed.spelling, judged: s.typed.judged } : { n: s.cats[cat] ?? 0, judged: s.judged }));
  if (a.judged < MIN_JUDGED || b.judged < MIN_JUDGED || Math.max(a.n, b.n) < MIN_KIND) return none;
  const [x, y] = [a.n / a.judged, b.n / b.judged];
  return { cat, n, rates: { now: Math.round(100 * x), before: Math.round(100 * y) }, change: chanceOf(a.n, a.judged, b.n, b.judged) >= KIND_P ? 'same' : x > y ? 'up' : 'down' };
}

/** Whether what was produced in two periods is alike enough to compare the errors in it (null: it is). */
function unfairness(a: TurnSum, b: TurnSum): Unfair | null {
  const spoken = (s: TurnSum) => s.face / Math.max(1, turnsOf(s));
  const mix = spoken(a) - spoken(b);
  if (Math.abs(mix) >= MIX_CHANGE) return mix > 0 ? 'spoken' : 'typed';
  const length = (s: TurnSum) => s.words / Math.max(1, turnsOf(s));
  const ratio = length(a) / Math.max(1, length(b)) - 1;
  return Math.abs(ratio) < LENGTH_CHANGE ? null : ratio > 0 ? 'longer' : 'shorter';
}

const startOf = (day: string): number => new Date(`${day}T00:00:00`).getTime();
function endOf(day: string): number {
  const d = new Date(`${day}T00:00:00`);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
}

export function buildProducedReport(i: ProducedReportInput): ProducedReport {
  const days = producedDays(i.produced);
  const sum = sumDays(days, i.from, i.to);
  const prev = i.prev && sumDays(days, i.prev.from, i.prev.to);
  const span = [startOf(i.from), endOf(i.to)] as const;
  const old = returnedBetween(i.notes, ...span);
  const situations = situationsBetween(i.situations, ...span);
  const comparable = !!prev && sum.judged >= MIN_JUDGED && prev.judged >= MIN_JUDGED;
  // (one word for the share and for every kind of error: what is no fair comparison is none anywhere)
  const unfair = comparable ? unfairness(sum, prev) : null;
  const first = firstProducedDay(i.produced);
  const news = (k: KindRow) => (k.change === 'up' || k.change === 'down' ? 1 : 0);
  return {
    empty: turnsOf(sum) === 0 && old.ok + old.seen + old.again === 0 && situations.done === 0,
    turns: turnsOf(sum),
    sum,
    pct: sum.judged >= MIN_JUDGED ? share(sum) : null,
    vs: comparable ? { pct: share(prev), judged: prev.judged, change: shareChange(sum, prev), unfair } : null,
    since: first && (!i.prev || first > i.from) ? first : null,
    buckets: i.buckets.map((b) => {
      const s = sumDays(days, b.key, b.end);
      return { key: b.key, label: b.label, rangeLabel: b.rangeLabel, isCurrent: b.isCurrent, text: s.text, face: s.face, judged: s.judged, pct: s.judged ? share(s) : null };
    }),
    // (a kind that is gone now and was there before is the good news: kept, and a change is named before a mere count)
    kinds: MISTAKE_CATS.map((c) => kindRow(c, sum, unfair ? null : prev))
      .filter((k) => k.n > 0 || k.change === 'down')
      .sort((a, b) => news(b) - news(a) || b.n - a.n || (a.cat < b.cat ? -1 : 1)),
    old,
    situations,
  };
}

/** The first day with a turn ("Tất cả" reaches back to it), null without one. */
export const firstProducedDay = (s: ProducedStore): string | null => [...producedDays(s).keys()].sort()[0] ?? null;

/** Whether the report's four weeks hold enough judged turns for the report to say a share (the link where a talk ends). */
export function enoughProduced(s: ProducedStore, now: number): boolean {
  const today = localDay(now);
  return sumDays(producedDays(s), fourWeekStart(today), today).judged >= MIN_JUDGED;
}

/** The comparison with the period before, in words (null: none to make). */
export function vsText(r: ProducedReport): string | null {
  if (!r.vs) return null;
  const { pct, judged, change, unfair } = r.vs;
  const s =
    change === 'up'
      ? tl`Kỳ trước là ${pct}% (${judged} lượt): kỳ này cao hơn.`
      : change === 'down'
        ? tl`Kỳ trước là ${pct}% (${judged} lượt): kỳ này thấp hơn.`
        : tl`Kỳ trước là ${pct}% (${judged} lượt): chưa khác rõ.`;
  return unfair ? `${s} ${tr(UNFAIR[unfair])}` : s;
}
const UNFAIR: Readonly<Record<Unfair, string>> = {
  longer: 'Nhưng câu kỳ này dài hơn hẳn, dễ có lỗi hơn, nên khó so.',
  shorter: 'Nhưng câu kỳ này ngắn hơn hẳn, ít chỗ để sai hơn, nên khó so.',
  spoken: 'Nhưng kỳ này bạn nói trực tiếp nhiều hơn hẳn, ít gõ hơn, nên khó so.',
  typed: 'Nhưng kỳ này bạn gõ nhiều hơn hẳn, ít nói trực tiếp hơn, nên khó so.',
};

/** The old mistakes met again, in words. */
export function oldText({ ok, seen, again }: OldTally): string {
  return seen
    ? tl`Lỗi cũ gặp lại: ${ok} lần dùng đúng, ${seen} lần chỉ có AI thấy là đúng, ${again} lần sai lại.`
    : tl`Lỗi cũ gặp lại: ${ok} lần dùng đúng, ${again} lần sai lại.`;
}

/** The one line of "Nhận xét" about speaking and writing (null: too little to say anything). */
export function producedInsight(r: ProducedReport, period: 'all' | string): string | null {
  if (r.pct === null) return null;
  // (never "from the start": what was sent before this record began is not in it)
  const start = r.since ?? (period === 'all' ? null : period);
  const when = start ? tl`Từ ${ddmm(start)} đến nay` : tr('Từ đầu đến nay');
  const out = [tl`${when} bạn nói và nhắn ${r.turns} lượt tiếng Anh; ${r.pct}% số lượt được chấm (${r.sum.clean}/${r.sum.judged}) không có lỗi nào AI thấy.`];
  const vs = vsText(r);
  if (vs) out.push(vs);
  // the clearest change of a kind
  const moved = r.kinds.filter((k) => k.rates && k.change !== 'same').sort((a, b) => Math.abs(b.rates!.now - b.rates!.before) - Math.abs(a.rates!.now - a.rates!.before))[0];
  if (moved?.rates) {
    const label = tr(CATEGORY_LABEL[moved.cat]);
    const { now, before } = moved.rates;
    out.push(moved.change === 'down' ? tl`Lỗi "${label}" có vẻ giảm: ${before} → ${now} lượt mắc trong mỗi 100 lượt.` : tl`Lỗi "${label}" có vẻ tăng: ${before} → ${now} lượt mắc trong mỗi 100 lượt.`);
  }
  const met = r.old.ok + r.old.seen + r.old.again;
  if (met >= MIN_OLD) out.push(oldText(r.old));
  out.push(tr('AI nhận định, có thể sai.'));
  return out.join(' ');
}
