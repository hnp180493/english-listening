// The message on its way to each person, kept outside the chat that shows it (./ChatThread): a chat left before the answer
// came shows it again when it is opened, still on its way or failed with "Thử lại". Only for this page: a reload forgets
// it (nothing is stored before the answer has come, core/chat/send).

export interface PendingTurns<T> {
  of(who: string): T | null;
  set(who: string, next: T | null | ((cur: T | null) => T | null)): void;
  /** A chat that shows it; the returned function says it is left. */
  watch(who: string, fn: () => void): () => void;
}

/** `done`: the answer is stored and only being typed out, which is nothing to a chat nobody looks at: dropped then. */
export function pendingTurns<T extends { done?: unknown }>(): PendingTurns<T> {
  const turns = new Map<string, T>();
  const watching = new Map<string, Set<() => void>>();
  const of = (who: string) => turns.get(who) ?? null;
  const drop = (who: string) => {
    if (!watching.get(who)?.size && of(who)?.done) turns.delete(who);
  };
  return {
    of,
    set: (who, next) => {
      const cur = of(who);
      const to = typeof next === 'function' ? next(cur) : next;
      if (to === cur) return;
      if (to) turns.set(who, to);
      else turns.delete(who);
      drop(who);
      for (const fn of [...(watching.get(who) ?? [])]) fn();
    },
    watch: (who, fn) => {
      const fns = watching.get(who) ?? new Set();
      watching.set(who, fns.add(fn));
      return () => {
        fns.delete(fn);
        drop(who);
      };
    },
  };
}
