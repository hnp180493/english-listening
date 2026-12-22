// "Nói và viết" in Báo cáo tiến bộ (docs/progress-report.md §8): what the learner said and texted in a period, from the day
// counts (./produced), the old mistakes that came back (./returning) and the situations got through (./situations). Pure.
//
// Honesty (docs/progress-report.md §6): every judgement in here is the AI's and may be wrong; no share under MIN_JUDGED turns; a
// change against the period before is said only beyond what chance does between two samples of that size; no level, no
// promise; xu and hearts are not in it.

import { addDays, ddmm } from '../listening';
import { localDay } from '../stats';
import { tl, tr } from '../../i18n';
import { CATEGORY_LABEL } from './notes';
import { producedDays, type ProducedDay, type ProducedStore } from './produced';
import { returnedBetween } from './returning';
import { situationsBetween, type SituationStore } from './situations';
import { MISTAKE_CATS, type MistakeCat, type WritingNotes } from './types';

/** Judged turns before a share is said at all, and on both sides of a comparison (as MIN_PRACTICE_SAMPLE). */
export const MIN_JUDGED = 20;
/** Judged turns before a week's point counts as more than "ít dữ liệu". */
export const MIN_WEEK_JUDGED = 10;
/** A change of the share: at least this many points, and two standard errors. */
const MIN_CHANGE = 10;
/** Errors of a kind over both periods before anything is said about their direction. */
const MIN_KIND = 8;
/** Eleven kinds are looked at together, so each needs more than two standard errors. */
const KIND_Z = 2.5;
/** Old mistakes met again before "Nhận xét" speaks of them. */
const MIN_OLD = 5;
/** Turns this much longer or shorter than before are no fair comparison: a short line has less to get wrong. */
const LENGTH_CHANGE = 0.25;

export type Direction = 'up' | 'down' | 'same';

/** The turns of some days. */
export interface TurnSum {
  text: number;
  face: number;
  /** With a verdict (the review came), and those of them with no real error. */
  judged: number;
  clean: number;
  words: number;
  cats: Partial<Record<MistakeCat, number>>;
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
  /** Per 100 judged turns now and before; null when there is not enough to compare. */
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
  vs: { pct: number; judged: number; change: Direction; length: Direction } | null;
  buckets: ProducedBucket[];
  /** The kinds of real errors, the most frequent first. */
  kinds: KindRow[];
  old: { ok: number; again: number };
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

function sumDays(days: ReadonlyMap<string, ProducedDay>, from: string, to: string): TurnSum {
  const out: TurnSum = { text: 0, face: 0, judged: 0, clean: 0, words: 0, cats: {} };
  for (const [day, d] of days) {
    if (day < from || day > to) continue;
    out.text += d.text?.n ?? 0;
    out.face += d.face?.n ?? 0;
    for (const s of [d.text, d.face]) {
      if (!s) continue;
      out.judged += s.judged;
      out.clean += Math.max(0, s.judged - s.bad);
      out.words += s.words;
    }
    for (const cat of MISTAKE_CATS) if (d.cats?.[cat]) out.cats[cat] = (out.cats[cat] ?? 0) + d.cats[cat];
  }
  return out;
}

const share = (s: TurnSum): number => Math.round((100 * s.clean) / s.judged);
const turnsOf = (s: TurnSum): number => s.text + s.face;

/** Up or down only beyond MIN_CHANGE points and two standard errors of the difference. */
export function shareChange(a: { clean: number; judged: number }, b: { clean: number; judged: number }): Direction {
  const p = (a.clean + b.clean) / (a.judged + b.judged);
  const gap = Math.max(MIN_CHANGE, 200 * Math.sqrt(p * (1 - p) * (1 / a.judged + 1 / b.judged)));
  const d = (100 * a.clean) / a.judged - (100 * b.clean) / b.judged;
  return Math.abs(d) < gap ? 'same' : d > 0 ? 'up' : 'down';
}

function kindRow(cat: MistakeCat, now: TurnSum, before: TurnSum | null): KindRow {
  const n = now.cats[cat] ?? 0;
  const m = before?.cats[cat] ?? 0;
  if (!before || now.judged < MIN_JUDGED || before.judged < MIN_JUDGED || n + m < MIN_KIND) return { cat, n, rates: null, change: null };
  const a = n / now.judged;
  const b = m / before.judged;
  const z = (a - b) / Math.sqrt(n / now.judged ** 2 + m / before.judged ** 2);
  return { cat, n, rates: { now: Math.round(100 * a), before: Math.round(100 * b) }, change: Math.abs(z) < KIND_Z ? 'same' : z > 0 ? 'up' : 'down' };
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
  const length = (s: TurnSum) => s.words / Math.max(1, turnsOf(s));
  const ratio = comparable ? length(sum) / Math.max(1, length(prev)) - 1 : 0;
  return {
    empty: turnsOf(sum) === 0 && old.ok + old.again === 0 && situations.done === 0,
    turns: turnsOf(sum),
    sum,
    pct: sum.judged >= MIN_JUDGED ? share(sum) : null,
    vs: comparable ? { pct: share(prev), judged: prev.judged, change: shareChange(sum, prev), length: Math.abs(ratio) < LENGTH_CHANGE ? 'same' : ratio > 0 ? 'up' : 'down' } : null,
    buckets: i.buckets.map((b) => {
      const s = sumDays(days, b.key, b.end);
      return { key: b.key, label: b.label, rangeLabel: b.rangeLabel, isCurrent: b.isCurrent, text: s.text, face: s.face, judged: s.judged, pct: s.judged ? share(s) : null };
    }),
    // (a kind that is gone now and was there before is the good news: kept)
    kinds: MISTAKE_CATS.map((c) => kindRow(c, sum, prev))
      .filter((k) => k.n > 0 || k.change === 'down')
      .sort((a, b) => b.n - a.n || (a.cat < b.cat ? -1 : 1)),
    old,
    situations,
  };
}

/** The first day with a turn ("Tất cả" reaches back to it), null without one. */
export const firstProducedDay = (s: ProducedStore): string | null => [...producedDays(s).keys()].sort()[0] ?? null;

/** Whether the last four weeks hold enough judged turns for the report to say a share (the link where a talk ends). */
export function enoughProduced(s: ProducedStore, now: number): boolean {
  const today = localDay(now);
  return sumDays(producedDays(s), addDays(today, -27), today).judged >= MIN_JUDGED;
}

/** The comparison with the period before, in words (null: none to make). */
export function vsText(r: ProducedReport): string | null {
  if (!r.vs) return null;
  const { pct, judged, change, length } = r.vs;
  const s =
    change === 'up'
      ? tl`Kỳ trước là ${pct}% (${judged} lượt): kỳ này cao hơn.`
      : change === 'down'
        ? tl`Kỳ trước là ${pct}% (${judged} lượt): kỳ này thấp hơn.`
        : tl`Kỳ trước là ${pct}% (${judged} lượt): chưa khác rõ.`;
  if (length === 'same') return s;
  return `${s} ${tr(length === 'up' ? 'Nhưng câu kỳ này dài hơn hẳn, dễ có lỗi hơn, nên khó so.' : 'Nhưng câu kỳ này ngắn hơn hẳn, ít chỗ để sai hơn, nên khó so.')}`;
}

/** The one line of "Nhận xét" about speaking and writing (null: too little to say anything). */
export function producedInsight(r: ProducedReport, period: 'all' | string): string | null {
  if (r.pct === null) return null;
  const when = period === 'all' ? tr('Từ đầu đến nay') : tl`Từ ${ddmm(period)} đến nay`;
  const out = [tl`${when} bạn nói và nhắn ${r.turns} lượt tiếng Anh; ${r.pct}% số lượt được chấm không có lỗi nào AI thấy.`];
  const vs = vsText(r);
  if (vs) out.push(vs);
  // the clearest change of a kind: only when the turns are about as long as before
  const moved = r.vs?.length === 'same' ? r.kinds.filter((k) => k.rates && k.change !== 'same').sort((a, b) => Math.abs(b.rates!.now - b.rates!.before) - Math.abs(a.rates!.now - a.rates!.before))[0] : undefined;
  if (moved?.rates) {
    const label = tr(CATEGORY_LABEL[moved.cat]);
    const { now, before } = moved.rates;
    out.push(moved.change === 'down' ? tl`Lỗi "${label}" có vẻ giảm: ${before} → ${now} lỗi mỗi 100 lượt.` : tl`Lỗi "${label}" có vẻ tăng: ${before} → ${now} lỗi mỗi 100 lượt.`);
  }
  const met = r.old.ok + r.old.again;
  if (met >= MIN_OLD) out.push(tl`Lỗi cũ gặp lại ${met} lần: ${r.old.ok} lần dùng đúng, ${r.old.again} lần sai lại.`);
  out.push(tr('AI nhận định, có thể sai.'));
  return out.join(' ');
}
