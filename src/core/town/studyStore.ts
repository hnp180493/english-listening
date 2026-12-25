// What Home shows of "Học xây phố" (./study, docs/motivation.md §1); the call that pays is ./studySettle. Nothing of its
// own is stored: the counters are in town-progress (./progress `studyXu`, `studied`), the right answers in the progress
// history (core/history, this browser's bucket). Home loads this file: never import ./store here (./progressRead).

import { deviceId, historyDays, loadHistory } from '../history';
import { townDay } from './progress';
import { loadTownProgress } from './progressRead';
import { lanternCount, STUDY_FROM, studyPaidToday, studyWorth } from './study';

export interface StudyToday {
  /** Xu today's study can still bring (paid when the town opens). */
  waiting: number;
  /** Xu today's study has already paid. */
  paid: number;
}

/** Today's study and the town, for Home's line. */
export function studyToday(now: number = Date.now()): StudyToday {
  try {
    const device = deviceId();
    const today = townDay(now);
    const paid = studyPaidToday(loadTownProgress(), device, today);
    const worth = today >= STUDY_FROM ? studyWorth(loadHistory(now).devices[device]?.[today]) : 0;
    return { waiting: Math.max(0, worth - paid), paid };
  } catch {
    return { waiting: 0, paid: 0 };
  }
}

/** Lanterns over the square, for the town alone: it joins the days of every device, slow with a long history. */
export function studyLanterns(now: number = Date.now()): number {
  try {
    return lanternCount(historyDays(loadHistory(now)), townDay(now));
  } catch {
    return 0;
  }
}
