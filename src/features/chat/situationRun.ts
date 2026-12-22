// One go at a situation (docs/chat.md §18; the panel is ./TalkPanel): what is done by now, whether "Gợi ý" was opened, and
// the one moment it is all done, when it is written down and pays. It lives as long as the talk, not as long as the panel:
// an answer that comes after the panel was closed still counts.

import type { TalkTask } from '../../core/chat/task';
import type { Situation } from '../../data/city/situations';

export interface SituationRun {
  /** What the next message is sent with. Called as it goes: an opening shown later is no help to it. */
  task: () => TalkTask;
  /** What the person just said: a thing may wait for a word of theirs (`told`), however long ago it was. */
  heard: (words: string) => void;
  /** The next thing to get done (null: all done). */
  next: () => Situation['steps'][number] | null;
  /** "Gợi ý" was opened for the next thing: it counts once a message sent after it does that thing. */
  hint: () => void;
  /** The review of a message said it did these (`sent`: that message's task). `xu`: what finishing paid, only the moment the last one was done (null otherwise). */
  take: (ids: readonly string[], sent?: TalkTask) => { done: readonly string[]; xu: number | null };
}

/** `finish`: writes it down and says what it paid (core/chat/situationStore finishSituation). */
export function situationRun(s: Situation, finish: (id: string, steps: number, hint: boolean) => number): SituationRun {
  let done: readonly string[] = [];
  const told = new Set<string>();
  const shown = new Set<string>();
  /** The openings that had been shown when a message went (two may be on their way: the reviews come later). */
  const before = new WeakMap<TalkTask, ReadonlySet<string>>();
  let hinted = false;
  const next = () => s.steps.find((x) => !done.includes(x.id)) ?? null;
  return {
    task: () => {
      const t: TalkTask = { brief: s.brief, twist: s.twist, steps: s.steps, done, told: [...told] };
      before.set(t, new Set(shown));
      return t;
    },
    heard: (words) => {
      for (const x of s.steps) if (x.told && words.toLowerCase().includes(x.told)) told.add(x.told);
    },
    next,
    hint: () => {
      const x = next();
      if (x) shown.add(x.id);
    },
    take: (ids, sent) => {
      const open = !!next();
      const helped = sent && before.get(sent);
      if (ids.some((id) => !done.includes(id) && helped?.has(id))) hinted = true;
      done = s.steps.map((x) => x.id).filter((id) => done.includes(id) || ids.includes(id));
      return { done, xu: open && !next() ? finish(s.id, s.steps.length, hinted) : null };
    },
  };
}
