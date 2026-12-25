// "Học xây phố" (docs/motivation.md §1): the right answers of the lessons and the practice pages pay xu to the town,
// so studying builds the town too. Pure: the IO is ./studyStore (read) and ./studySettle (pay).
//
// What pays: the right answers this browser recorded in its own bucket of the progress history (core/history,
// per day and module), in STUDY_MODULES only. The town's own answers are a game and pay through their own rules,
// so 'town' is not here, and neither are the pages where the learner speaks or reads (shadowing, decoder). One xu per
// right answer, at most STUDY_DAILY_XU a day.
//
// When: whenever the town opens (and on the way back from a lesson). Today is paid as it goes (`studyXu`, the xu
// already paid for today's answers, in today's daily row of this browser). An earlier day of the last
// STUDY_SETTLE_DAYS is paid once, for what it had not paid yet, and then marked settled (`studied`: 'd' + the day,
// in today's row), so a day closed on one browser and settled later is never paid twice. Days before STUDY_FROM (the
// day this came in) and before the last game reset never pay: the town does not pay back the past.
//
// Each browser pays only its own studying into its own xu bucket (core/town/progress addEarned): two browsers never
// pay the same answer.

import type { DayAgg } from '../history';
import type { ModuleId } from '../stats';
import { addEarned, daysBefore, updateDaily, type DailyCount, type TownProgress } from './progress';

/** The day this came in: earlier days never pay. */
export const STUDY_FROM = '2026-12-18';
/** The pages whose right answers pay: listening that was understood (typed, picked or matched). */
export const STUDY_MODULES: readonly ModuleId[] = ['dictation', 'pairs', 'drill', 'media', 'lesson'];
/** Xu a day of study pays at most. */
export const STUDY_DAILY_XU = 25;
/** How far back a day not paid yet is still settled. */
export const STUDY_SETTLE_DAYS = 7;

/** Right answers of one day in the modules that pay. */
export function studyRight(agg: DayAgg | undefined): number {
  let n = 0;
  for (const m of STUDY_MODULES) n += Math.max(0, Math.floor(agg?.mod?.[m]?.ok ?? 0));
  return n;
}

/** What a day can pay in all (the cap applied). */
export function studyWorth(agg: DayAgg | undefined): number {
  return Math.min(STUDY_DAILY_XU, studyRight(agg));
}

const own = (progress: TownProgress, day: string, device: string): DailyCount | undefined => {
  const bucket = Object.prototype.hasOwnProperty.call(progress.daily, day) ? progress.daily[day] : undefined;
  return bucket && Object.prototype.hasOwnProperty.call(bucket, device) ? bucket[device] : undefined;
};

const mark = (day: string): string => 'd' + day;

/** True when `day` was settled on this browser (by any later day's row kept). */
export function isSettled(progress: TownProgress, device: string, day: string): boolean {
  const m = mark(day);
  return Object.keys(progress.daily).some((d) => d > day && (own(progress, d, device)?.studied ?? []).includes(m));
}

export interface StudyPay {
  day: string;
  xu: number;
}

/**
 * What this browser's study owes the town on `today`: one entry per day that pays now (xu > 0) or closes now (an
 * earlier day, even with nothing left to pay). `days`: this browser's own history bucket. `from`: the first day that
 * may pay (STUDY_FROM, or later after a game reset).
 */
export function studyOwed(progress: TownProgress, device: string, days: Readonly<Record<string, DayAgg>>, today: string, from: string = STUDY_FROM): StudyPay[] {
  const out: StudyPay[] = [];
  const first = from > STUDY_FROM ? from : STUDY_FROM;
  for (let back = STUDY_SETTLE_DAYS; back >= 1; back--) {
    const day = daysBefore(today, back);
    if (day < first || isSettled(progress, device, day)) continue;
    const agg = Object.prototype.hasOwnProperty.call(days, day) ? days[day] : undefined;
    if (!agg) continue;
    const xu = Math.max(0, studyWorth(agg) - (own(progress, day, device)?.studyXu ?? 0));
    out.push({ day, xu });
  }
  if (today >= first) {
    const agg = Object.prototype.hasOwnProperty.call(days, today) ? days[today] : undefined;
    const xu = Math.max(0, studyWorth(agg) - (own(progress, today, device)?.studyXu ?? 0));
    if (xu > 0) out.push({ day: today, xu });
  }
  return out;
}

/** The town with `pays` paid: the xu into this browser's bucket, today's counter raised, earlier days marked settled. */
export function payStudy(progress: TownProgress, device: string, pays: readonly StudyPay[], today: string): TownProgress {
  if (pays.length === 0) return progress;
  const total = pays.reduce((n, p) => n + p.xu, 0);
  let next = addEarned(progress, device, total);
  const todayXu = pays.filter((p) => p.day === today).reduce((n, p) => n + p.xu, 0);
  const closed = pays.filter((p) => p.day < today).map((p) => mark(p.day));
  next = updateDaily(
    next,
    today,
    device,
    (d) => ({ ...d, studyXu: (d.studyXu ?? 0) + todayXu, studied: [...(d.studied ?? []), ...closed] }),
    false,
  );
  return next;
}

/** Xu paid today on this browser for today's study (what Home shows next to the goal). */
export function studyPaidToday(progress: TownProgress, device: string, today: string): number {
  return own(progress, today, device)?.studyXu ?? 0;
}

// ───────────────────────── the lanterns ─────────────────────────

/** Sky lanterns over the square: one for each day of study in the last LANTERN_DAYS days, at most LANTERNS_MAX. */
export const LANTERN_DAYS = 14;
export const LANTERNS_MAX = 12;

/**
 * Lanterns lit on `today`: the days of the last LANTERN_DAYS (today included) with a right answer in the pages that
 * pay, on any browser (`days`: core/history historyDays, all buckets summed).
 */
export function lanternCount(days: ReadonlyMap<string, DayAgg>, today: string): number {
  const from = daysBefore(today, LANTERN_DAYS - 1);
  let n = 0;
  for (const [day, agg] of days) if (day >= from && day <= today && studyRight(agg) > 0) n++;
  return Math.min(LANTERNS_MAX, n);
}
