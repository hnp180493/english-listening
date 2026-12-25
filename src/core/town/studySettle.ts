// The paying half of "Học xây phố" (./study, docs/motivation.md §1): pays this browser's study into the town. Only the
// town calls it. Apart from ./studyStore, which Home reads: a payment needs ./store, and with it all of the town's stories.

import { deviceId, loadHistory } from '../history';
import { gameResetAtNow } from './gameReset';
import { townDay } from './progress';
import { commitTown, loadTownProgress } from './store';
import { payStudy, STUDY_FROM, studyOwed } from './study';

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
