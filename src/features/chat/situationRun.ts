// One go at a situation (docs/chat.md §18; the panel is ./TalkPanel): what is done by now, whether "Gợi ý" was opened, and
// the one moment it is all done, when it is written down and pays. It lives as long as the talk, not as long as the panel:
// an answer that comes after the panel was closed still counts.

import type { TalkTask } from '../../core/chat/task';
import type { Situation } from '../../data/city/situations';

export interface SituationRun {
  /** What the next message is sent with. */
  task: () => TalkTask;
  /** The next thing to get done (null: all done). */
  next: () => Situation['steps'][number] | null;
  /** "Gợi ý" was opened: remembered with the result. */
  hint: () => void;
  /** An answer said these are done. `xu`: what finishing paid, only the moment the last one was done (null otherwise). */
  take: (ids: readonly string[]) => { done: readonly string[]; xu: number | null };
}

/** `finish`: writes it down and says what it paid (core/chat/situationStore finishSituation). */
export function situationRun(s: Situation, finish: (id: string, steps: number, hint: boolean) => number): SituationRun {
  let done: readonly string[] = [];
  let hinted = false;
  const next = () => s.steps.find((x) => !done.includes(x.id)) ?? null;
  return {
    task: () => ({ brief: s.brief, twist: s.twist, steps: s.steps, done }),
    next,
    hint: () => {
      if (next()) hinted = true;
    },
    take: (ids) => {
      const open = !!next();
      done = s.steps.map((x) => x.id).filter((id) => done.includes(id) || ids.includes(id));
      return { done, xu: open && !next() ? finish(s.id, s.steps.length, hinted) : null };
    },
  };
}
