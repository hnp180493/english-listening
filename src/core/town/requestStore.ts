// IO of "Cư dân giao việc" (./requests, docs/motivation.md §2).

import { deviceId } from '../history';
import { commitTown, loadTownProgress } from './store';
import { openRequests, payRequest, type RequestPay, type TownRequest } from './requests';

export function openRequestsNow(now: number = Date.now()): TownRequest[] {
  try {
    return openRequests(loadTownProgress(), now);
  } catch {
    return [];
  }
}

/** Pays the request of `placeId` given for `day` (payRequest) when the answer is right and it is still open; returns what was paid. */
export function settleRequest(placeId: string, answer: { score: number; revealed?: boolean }, now: number = Date.now(), day?: string): Pick<RequestPay, 'xu' | 'friend'> {
  try {
    const before = loadTownProgress();
    const pay = payRequest(before, placeId, answer, deviceId(), now, day);
    if (pay.xu > 0) commitTown(pay.progress, now);
    return { xu: pay.xu, friend: pay.friend };
  } catch {
    return { xu: 0, friend: 0 };
  }
}
