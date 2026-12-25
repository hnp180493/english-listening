// A sentence whose phenomena (and level, when it has none of its own) are looked up only when something reads them.
// The decoder takes a fraction of a millisecond a sentence, but Ôn tập and Chép chính tả make a Sentence of EVERY line
// the learner keeps (own sentences, video lines: over a thousand) and then use a dozen: about a second of a phone's
// main thread before the first screen (2026-12-25).

import { estimateLevel, wordCount } from '../../core/dictation/custom';
import type { Phenomenon, Sentence } from '../../core/types';
import { annotationCount, detectedPhenomena } from './decodeCache';

/** Ordinary (enumerable) properties to every reader, a copy or a comparison included; each is worked out once. */
export function lazySentence(s: Omit<Sentence, 'level' | 'focus'> & { level?: Sentence['level'] }): Sentence {
  let level = s.level;
  let focus: Phenomenon[] | undefined;
  return {
    ...s,
    get level() {
      return (level ??= estimateLevel(wordCount(s.text), annotationCount(s.text)));
    },
    get focus() {
      return (focus ??= detectedPhenomena(s.text));
    },
  };
}
