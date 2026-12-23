// The tumble and the hospital visit, read from and written to the learner's progress (./accident.ts the rules;
// docs/town.md §28 "A tumble and the hospital"). No new stored key: the day's `heard` set says a tumble happened
// (`hurt-<variant>`, a later one `hurt-<n>-<variant>`) and that the hospital saw them (`hospital-seen`, `hospital-seen-<n>`); the fee is paid like a fine (town-progress `fines`),
// the xu for the advice heard right like any other (`earned`).

import { healedId, hurtId, owedVisit, tumbleCounts, tumbles, variantFor, visitBill } from './accident';
import { balance } from './economy';
import { addEarned, addFine, daysBefore, townDay, updateDaily } from './progress';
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
    const today = todayOf(progress, now);
    if (!tumbles({ hard: true, today, busy: o.busy, roll: o.roll })) return null;
    const nth = tumbleCounts(today).hurt + 1;
    const day = townDay(now);
    const variant = variantFor(day, variants, nth);
    commitTown(updateDaily(progress, day, townDevice(), (d) => ({ ...d, heard: [...(d.heard ?? []), hurtId(variant, nth)] }), false), now);
    return variant;
  } catch {
    return null;
  }
}

/**
 * The visit heard: the day's note, the xu for the advice heard right, the fee (never more than the balance). `begun`:
 * when it was opened. One that ran past midnight counts for the day it was opened on, where its tumble was noted.
 */
export function finishVisit(right: number, ended: number = Date.now(), begun: number = ended): { fee: number; xu: number } {
  const progress = loadTownProgress();
  const now = townDay(begun) === daysBefore(townDay(ended), 1) && visitOwed(progress, begun) ? begun : ended;
  const bill = visitBill(balance(progress), right);
  const today = todayOf(progress, now);
  if (!owedVisit(today)) return { fee: 0, xu: 0 };
  const device = townDevice();
  let next = updateDaily(progress, townDay(now), device, (d) => ({ ...d, heard: [...(d.heard ?? []), healedId(tumbleCounts(today).healed + 1)] }), false);
  next = addFine(next, device, bill.fee);
  next = addEarned(next, device, bill.xu);
  commitTown(next, ended);
  return bill;
}

/**
 * Admin only (core/admin.ts, the sandbox): healed at once, no visit, no fee, no xu (owner, 2026-12-12: "chế độ admin
 * thì cho button chữa trị ngay lập tức không cần đi viện"). False when no visit is owed.
 */
export function healNow(now: number = Date.now()): boolean {
  const progress = loadTownProgress();
  const today = todayOf(progress, now);
  if (!owedVisit(today)) return false;
  commitTown(updateDaily(progress, townDay(now), townDevice(), (d) => ({ ...d, heard: [...(d.heard ?? []), healedId(tumbleCounts(today).healed + 1)] }), false), now);
  return true;
}
