// The one turn in flight of a talk face to face (docs/chat.md §16; the panel is ./TalkPanel). One press, one answer, and once
// it is kept the review of what was said (core/chat/review), which nobody waits for: the next line may go meanwhile.
// Closing before a word of the answer has come gives it up and nothing is kept; once the answer has begun it is paid for, so
// the turn finishes with nobody looking and leaves what it would have left: the memory, the note, the mood (a situation:
// the note and the ticks).

import type { Reviewed } from '../../core/chat/review';
import { sendChatMessage, type SentTurn } from '../../core/chat/send';
import type { ChatContext } from '../../core/chat/prompt';
import type { TurnStore } from '../../core/chat/turns';
import type { PersonMood } from '../../core/town/mood';
import { mendable } from '../../core/town/moodEffects';
import { noteSorry, noteTalk } from '../../core/town/moodStore';

export interface TalkHears {
  /** Their words, whole, before the rest of the answer has come. */
  said: (words: string) => void;
  done: (r: SentTurn) => void;
  failed: (e: unknown) => void;
  /** The review of a line has come (a request of its own, core/chat/review), or failed: after `done`, or after the talk was closed. `me`: the line's id. */
  reviewed: (r: Reviewed, me: string) => void;
}

export interface TalkAsks {
  busy: () => boolean;
  /** False (and no request) while one is in flight. */
  ask: (ctx: ChatContext, text: string, feeling: PersonMood, hears: TalkHears) => boolean;
  /** The talk is closed: nothing is told to the panel any more, but `reviewed`. */
  letGo: () => void;
}

export function talkAsks(turns: TurnStore): TalkAsks {
  let now: { ctl: AbortController; begun: boolean } | null = null;
  return {
    busy: () => !!now,
    ask: (ctx, text, feeling, hears) => {
      if (now) return false;
      const me = { ctl: new AbortController(), begun: false };
      now = me;
      sendChatMessage(ctx, text, {
        signal: me.ctl.signal,
        turns,
        ...(mendable(feeling) && !ctx.task ? { upset: feeling } : {}),
        onReply: () => {
          me.begun = true;
        },
        onSaid: (words) => {
          if (now === me) hears.said(words);
        },
      }).then(
        (r) => {
          // (an errand is acted out, core/chat/task: how it went is nothing between the two)
          if (!ctx.task) {
            noteTalk(ctx.who, r.them?.mood ?? 'neutral', r.at);
            if (r.mend === 'ok' || r.mend === 'soft') noteSorry(ctx.who, r.mend, r.at + 1);
          }
          if (now === me) {
            now = null;
            hears.done(r);
          }
          void r.reviewed.then((x) => hears.reviewed(x, r.me.id));
        },
        (e: unknown) => {
          if (now !== me) return;
          now = null;
          hears.failed(e);
        },
      );
      return true;
    },
    letGo: () => {
      if (now && !now.begun) now.ctl.abort();
      now = null;
    },
  };
}
