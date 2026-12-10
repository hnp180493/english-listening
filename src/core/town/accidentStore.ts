// The tumble and the hospital visit, read from and written to the learner's progress (./accident.ts the rules;
// docs/town.md §28 "A tumble and the hospital"). No new stored key: the day's `heard` set says a tumble happened
// (`hurt-<variant>`) and that the hospital saw them (HEALED_ID); the fee is paid like a fine (town-progress `fines`),
// the xu for the advice heard right like any other (`earned`).

import { HEALED_ID, hurtId, owedVisit, tumbles, variantFor, visitBill } from './accident';
import { balance } from './economy';
import { addEarned, addFine, townDay, updateDaily } from './progress';
import { commitTown, loadTownProgress, townDevice } from './store';
import { scenesHeard } from './worldStore';
import type { TownProgress } from './progress';

/** Today's notes, every device. */
const todayOf = (progress: TownProgress, now: number): string[] => scenesHeard(progress, townDay(now));

/** The visit owed today (a variant id), or null. */
export function visitOwed(progress: TownProgress = loadTownProgress(), now: number = Date.now()): string | null {
  return owedVisit(todayOf(progress, now));
}

/**
 * A hard crash (./accident.ts hardCrash): a tumble or not. Written at once (the day's note), so a reload still owes
 * the visit. Returns the variant of `variants`, or null (not this time). Never throws.
 */
export function crashNow(variants: readonly string[], o: { busy: boolean; roll: number }, now: number = Date.now()): string | null {
  try {
    const progress = loadTownProgress();
    if (!tumbles({ hard: true, today: todayOf(progress, now), busy: o.busy, roll: o.roll })) return null;
    const day = townDay(now);
    const variant = variantFor(day, variants);
    commitTown(updateDaily(progress, day, townDevice(), (d) => ({ ...d, heard: [...(d.heard ?? []), hurtId(variant)] }), false), now);
    return variant;
  } catch {
    return null;
  }
}

/** The visit heard: the day's note, the xu for the advice heard right, the fee (never more than the balance). */
export function finishVisit(right: number, now: number = Date.now()): { fee: number; xu: number } {
  const progress = loadTownProgress();
  const bill = visitBill(balance(progress), right);
  if (!owedVisit(todayOf(progress, now))) return { fee: 0, xu: 0 };
  const device = townDevice();
  let next = updateDaily(progress, townDay(now), device, (d) => ({ ...d, heard: [...(d.heard ?? []), HEALED_ID] }), false);
  next = addFine(next, device, bill.fee);
  next = addEarned(next, device, bill.xu);
  commitTown(next, now);
  return bill;
}
