// IO of "Học xây phố" (./study, docs/motivation.md §1): the call that pays this browser's study into the town, and
// what Home shows. Nothing of its own is stored: the counters are in town-progress (./progress `studyXu`, `studied`),
// the right answers in the progress history (core/history, this browser's bucket).

import { deviceId, historyDays, loadHistory } from '../history';
import { gameResetAtNow } from './gameReset';
import { townDay } from './progress';
import { commitTown, loadTownProgress } from './store';
import { lanternCount, payStudy, STUDY_FROM, studyOwed, studyPaidToday, studyWorth } from './study';

/** Pays what this browser's study still owes the town. Returns the xu paid (0: nothing owed). Never throws. */
export function settleStudy(now: number = Date.now()): number {
  try {
    const device = deviceId();
    const today = townDay(now);
    const reset = gameResetAtNow();
    const from = reset > 0 && townDay(reset) > STUDY_FROM ? townDay(reset) : STUDY_FROM;
    const own = loadHistory(now).devices[device] ?? {};
    const before = loadTownProgress();
    const pays = studyOwed(before, device, own, today, from);
    if (pays.length === 0) return 0;
    commitTown(payStudy(before, device, pays, today), now);
    return pays.reduce((n, p) => n + p.xu, 0);
  } catch {
    return 0;
  }
}

export interface StudyToday {
  /** Xu today's study can still bring (paid when the town opens). */
  waiting: number;
  /** Xu today's study has already paid. */
  paid: number;
  /** Lanterns over the square. */
  lanterns: number;
}

/** Today's study and the town, for Home's line. */
export function studyToday(now: number = Date.now()): StudyToday {
  try {
    const device = deviceId();
    const today = townDay(now);
    const history = loadHistory(now);
    const paid = studyPaidToday(loadTownProgress(), device, today);
    const worth = today >= STUDY_FROM ? studyWorth(history.devices[device]?.[today]) : 0;
    return { waiting: Math.max(0, worth - paid), paid, lanterns: lanternCount(historyDays(history), today) };
  } catch {
    return { waiting: 0, paid: 0, lanterns: 0 };
  }
}
