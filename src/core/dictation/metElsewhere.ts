// Sentences the learner already met OUTSIDE Chép chính tả (audit 2026-12-18, finding 6): decoded in Giải mã câu, or
// shown in a lesson they started. Such a sentence is not a "first listen" in dictation even if it was never dictated
// or shown in this session. Built from stores that already exist and sync (decoder-history, lessons-progress), so no
// new key. Pure: the caller reads the stores.
import type { LessonProgress } from '../lessons';

/** Letters and digits only, lower case, single spaces: "What do you wanna do?" and "what do you wanna do" match. */
export function metKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** The English sentences of a lesson's examples and compare blocks (what the learner saw decoded). */
export interface LessonLike {
  id: string;
  sections: readonly { blocks: readonly { type: string; [k: string]: unknown }[] }[];
}

function lessonTexts(l: LessonLike): string[] {
  const out: string[] = [];
  for (const s of l.sections) {
    for (const b of s.blocks) {
      if (b.type === 'examples' && Array.isArray(b.items)) {
        for (const it of b.items as { text?: unknown }[]) if (typeof it?.text === 'string') out.push(it.text);
      } else if (b.type === 'compare') {
        for (const k of ['clear', 'natural'] as const) if (typeof b[k] === 'string') out.push(b[k] as string);
      }
    }
  }
  return out;
}

/** Keys of everything met outside dictation: the recent decoder inputs and the sentences of every started lesson. */
export function metElsewhereKeys(history: readonly string[], lessons: readonly LessonLike[], progress: LessonProgress): Set<string> {
  const keys = new Set<string>();
  for (const h of history) if (typeof h === 'string') keys.add(metKey(h));
  for (const l of lessons) {
    const r = progress[l.id];
    if (!r || !(r.attempts > 0 || r.completedAt > 0)) continue;
    for (const t of lessonTexts(l)) keys.add(metKey(t));
  }
  keys.delete('');
  return keys;
}

export function metElsewhere(keys: ReadonlySet<string>, text: string): boolean {
  return keys.has(metKey(text));
}
