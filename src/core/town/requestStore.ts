// IO of "Cư dân giao việc" (./requests, docs/motivation.md §2).

import { deviceId } from '../history';
import { recordTypedCheck, type TypedCheck } from '../practice/outcome';
import { readReviewStore } from '../review/api';
import { parseCardId } from '../review/ids';
import { KEYS, loadJSON, saveJSON } from '../storage';
import { chatLineById } from './chatLines';
import { townDay } from './progress';
import { commitTown, loadTownProgress } from './store';
import { missedLine, openRequests, payRequest, requestsOf, type RequestPay, type TownRequest } from './requests';

/** The day's asked lines of this browser: by place, the card of the missed line, '' = the day's own line. */
interface Asked {
  day: string;
  cards: Record<string, string>;
  /** The places whose missed line was answered once: a later try of the day knows the words. */
  graded: string[];
}

function askedOn(day: string): Asked {
  const raw = loadJSON<Partial<Asked>>(KEYS.requestLines, {});
  if (raw.day !== day) return { day, cards: {}, graded: [] };
  const cards = raw.cards && typeof raw.cards === 'object' ? raw.cards : {};
  return { day, cards: { ...cards }, graded: Array.isArray(raw.graded) ? raw.graded : [] };
}

/**
 * What `placeId`'s resident asks for today: a line of theirs the learner missed before, else the day's own. Chosen when it
 * is first opened and kept for the day, so it is the same line after a wrong answer, a reload, or once it was heard right.
 */
export function requestNow(placeId: string | null | undefined, now: number = Date.now()): TownRequest | null {
  const day = townDay(now);
  const today = requestsOf(loadTownProgress(), day).find((r) => r.placeId === placeId);
  if (!today || !placeId) return null;
  try {
    const asked = askedOn(day);
    const kept = asked.cards[placeId];
    if (typeof kept === 'string') {
      const id = parseCardId(kept);
      const hit = id && chatLineById(id.ref);
      const card = readReviewStore(now).cards[kept]; // deleted or put away since: not asked again
      return hit && hit.placeId === placeId && card && !card.suspended ? { ...today, line: hit.line, missed: kept as TownRequest['missed'] } : today;
    }
    const missed = missedLine(placeId, readReviewStore(now).cards, now);
    saveJSON(KEYS.requestLines, { ...asked, cards: { ...asked.cards, [placeId]: missed?.card ?? '' } });
    return missed ? { ...today, line: missed.line, missed: missed.card } : today;
  } catch {
    return today;
  }
}

/** The first answer of the day to a missed line counts as practising it (as in "Câu trong game"): right, it waits longer. */
export function gradeRequest(r: TownRequest, check: TypedCheck, now: number = Date.now(), day: string = townDay(now)): void {
  const id = r.missed && parseCardId(r.missed);
  if (!id) return;
  const asked = askedOn(day);
  if (asked.graded.includes(r.placeId)) return;
  saveJSON(KEYS.requestLines, { ...asked, graded: [...asked.graded, r.placeId] });
  recordTypedCheck({ at: 'card', kind: 'talk', ref: id.ref, ctx: 'practice' }, check, now);
}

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
