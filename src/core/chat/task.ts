// A talk with a goal ("Tình huống", docs/chat.md §18): what the prompt of a face-to-face turn says about it, and what the
// same answer reports: the ids of the things the learner has got done. No request of its own. Pure.

import type { JsonObjectSchema } from '../ai';

/** One situation as the model hears it (data/city/situations.ts). */
export interface TalkTask {
  /** Their side: what is true at their counter. */
  brief: string;
  /** What gets in the way: known to them, not to the learner. */
  twist: string;
  steps: readonly { id: string; en: string }[];
  /** The ids done before this message. */
  done: readonly string[];
}

/** The section of the prompt. */
export function taskLines(t: TalkTask, you: string): string[] {
  return [
    '',
    `WHY ${you.toUpperCase()} IS HERE NOW (this talk has a purpose; you two still know each other exactly as above):`,
    `- ${t.brief}`,
    `- What ${you} does not know: ${t.twist} Let it come out when it naturally would, once, and let them find their way round it.`,
    '- Play your side as a real person at work does: answer what they ask, ask back what you truly need to know, one thing at a time. If something they say is unclear, ask, as anybody would.',
    `- Never do ${you}'s part for them: never say what they should ask or say next, never offer what they have not asked for just to help them along, never say what is still missing. Small talk is fine, short. It does not have to be over quickly.`,
    `- "done" in your JSON (never shown to them): the ids of the things below that ${you} has got done by now, in this whole talk with this last message, by THEIR OWN words in English. Their mistakes do not matter as long as a real person would have understood. It is not done when you said it and they only agreed ("yes", "ok"), nor when they only said they are going to.`,
    ...t.steps.map((s) => `  - "${s.id}": ${s.en}`),
    `- Done before this message: ${t.done.length ? t.done.map((id) => `"${id}"`).join(', ') : 'nothing'}. An empty list when nothing is done.`,
  ];
}

/** The key of the answer's JSON, as the schema wants it. */
export function doneSchema(steps: TalkTask['steps']): JsonObjectSchema['properties'][string] {
  return { type: 'array', items: { type: 'string', enum: steps.map((s) => s.id) } };
}

/** Every step done after this answer, in the task's order: what was done stays done, and an id nobody knows is nothing. */
export function doneAfter(t: TalkTask, raw: unknown): string[] {
  const named = new Set([...t.done, ...(Array.isArray(raw) ? raw : [])]);
  return t.steps.map((s) => s.id).filter((id) => named.has(id));
}
