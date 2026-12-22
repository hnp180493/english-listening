// The names of the reactions and how one is stored: all that the threads and the sync merge need (they load with the
// first page; the rules and the prompt's words are in ./reactions, loaded with the chat).

export const REACTIONS = ['heart', 'like', 'laugh', 'wow', 'sad', 'angry'] as const;
export type Reaction = (typeof REACTIONS)[number];

/**
 * A reaction on a message: by the learner on theirs, by them on the learner's (only the other side ever reacts, so a
 * message has one). `r: ''` = taken off, kept with its time so a merge never brings the old one back.
 */
export interface MsgReaction {
  r: Reaction | '';
  at: number;
}

export const isReaction = (v: unknown): v is Reaction => typeof v === 'string' && (REACTIONS as readonly string[]).includes(v);
