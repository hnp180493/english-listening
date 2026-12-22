// What was heard in Westbay, told to the town (docs/town.md §53): it counts for the day's three tasks (./daily
// noteWestbay) and for the title (./westbayXp). Each place that ends a listen up there calls this once.

import { noteWestbay, type TaskPayout, type WestbayHeard } from './daily';
import { townLevel } from './economy';
import { commitTown, loadTownProgress, townDevice } from './store';
import { westbayXp } from './westbayXp';

export interface WestbayGain {
  /** Daily tasks just reached (their xu are in the balance already). */
  tasksPaid: readonly TaskPayout[];
  /** The title just reached, else null. */
  newTitle: string | null;
}

export const NO_GAIN: WestbayGain = { tasksPaid: [], newTitle: null };

/** The title now, as an index: read BEFORE a scene or a job is written down, for `titleSince`. */
export const titleIndex = (): number => townLevel(loadTownProgress(), westbayXp()).index;

/** The title reached since `before`, else null. */
export function titleSince(before: number): string | null {
  const level = townLevel(loadTownProgress(), westbayXp());
  return level.index > before ? level.title : null;
}

/** Count `heard` for today's tasks and save it. Never throws. */
export function countWestbay(heard: WestbayHeard, now: number = Date.now()): readonly TaskPayout[] {
  try {
    const before = loadTownProgress();
    const noted = noteWestbay(before, heard, now, townDevice());
    if (noted.progress !== before) commitTown(noted.progress, now);
    return noted.tasksPaid;
  } catch {
    return [];
  }
}

export const tasksXu = (tasks: readonly TaskPayout[]): number => tasks.reduce((n, t) => n + t.reward, 0);
