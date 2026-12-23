// The kinds of items in words: "3 câu · 3 nhóm âm · 5 cụm từ", and the one line that names an item in the list of missed
// ones at the end of a session.

import { KIND_ORDER, KIND_SHORT, parseCardId, type CardId, type ReviewKind } from '../../core/review';
import { getLang, tl } from '../../i18n';
import type { Resolved } from './resolve';

/** English nouns of the kinds (one, many); Vietnamese uses KIND_SHORT. */
const KIND_NOUN_EN: Readonly<Record<ReviewKind, readonly [string, string]>> = {
  dict: ['sentence', 'sentences'],
  pair: ['sound group', 'sound groups'],
  chunk: ['phrase', 'phrases'],
  lesson: ['lesson', 'lessons'],
  media: ['video sentence', 'video sentences'],
  word: ['word', 'words'],
  talk: ['town line', 'town lines'],
  write: ['written sentence', 'written sentences'],
};

export function kindOf(id: CardId): ReviewKind | null {
  return parseCardId(id)?.kind ?? null;
}

/** "3 câu" / "3 sentences": a count of one kind. */
function kindCount(k: ReviewKind, n: number): string {
  if (getLang() === 'en') return `${n} ${KIND_NOUN_EN[k][n === 1 ? 0 : 1]}`;
  return `${n} ${KIND_SHORT[k].toLowerCase()}`;
}

/** "Câu 3/4" / "Sentences 3/4": the end screen's score of one kind. */
export function kindScore(k: ReviewKind, right: number, total: number): string {
  if (getLang() === 'en') {
    const noun = KIND_NOUN_EN[k][1];
    return `${noun.charAt(0).toUpperCase()}${noun.slice(1)} ${right}/${total}`;
  }
  return `${KIND_SHORT[k]} ${right}/${total}`;
}

/** "3 câu · 3 nhóm âm · 5 cụm từ" (kinds in KIND_ORDER, empty kinds left out). */
export function kindsLine(kinds: readonly (ReviewKind | null)[]): string {
  const counts = new Map<ReviewKind, number>();
  for (const k of kinds) if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
  return KIND_ORDER.filter((k) => counts.has(k))
    .map((k) => kindCount(k, counts.get(k)!))
    .join(' · ');
}

/** What a missed item is called on the end screen, and whether that is English being taught. */
export function itemText(r: Resolved): { text: string; en: boolean } {
  switch (r.kind) {
    case 'dict':
    case 'media':
    case 'talk':
      return { text: r.sentence.text, en: true };
    case 'chunk':
      return { text: r.chunk.written, en: true };
    case 'word':
      return { text: r.source.item.word, en: true };
    case 'write':
      return { text: r.note.fixed, en: true };
    case 'pair':
      return { text: tl`Nhóm “${r.set.title}”`, en: false };
    case 'lesson':
      return { text: tl`Bài ${r.lesson.order}: ${r.lesson.title}`, en: false };
  }
}
