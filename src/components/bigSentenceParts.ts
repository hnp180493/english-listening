// What the big sentence (BigSentence.tsx) prints, worked out from a decode result: the words as written, in order, each
// joined with what it turns into. Pure, tested (bigSentenceParts.test.ts).

import type { DecodeResult, SpokenSegment } from '../core/types';

export interface SentencePart {
  /** Tokens [from..to] of the sentence. */
  from: number;
  to: number;
  words: string[];
  /** The decoder segment it belongs to (what a tap says). */
  seg: number;
  /** How it is really said, shown under the words; null when nothing worth showing changes. */
  spoken: string | null;
  annotationIds: string[];
}

/** Letters only: "TV." and "TV" sound the same. */
const bare = (s: string) => s.replace(/[^\p{L}\p{N}'\s-]/gu, '').trim().toLowerCase();

function segmentsOf(r: DecodeResult): SpokenSegment[] {
  if (r.segments.length > 0) return r.segments;
  return r.tokens.map((t) => ({ from: t.index, to: t.index, written: t.raw, spoken: t.raw, annotationIds: [] }));
}

/** Does a space follow token `i` as written? None inside "well-known", which is two tokens. */
export function spaceAfter(r: DecodeResult, i: number): boolean {
  const end = r.tokens[i]?.end;
  return end === undefined || r.tokens[i + 1]?.start !== end;
}

/**
 * One part per word that stays as written, one per group that changes. In a group whose words still stand apart
 * ("last night" → "las night"), only the words that change keep a line under them.
 */
export function partsOf(r: DecodeResult): SentencePart[] {
  const raw = (i: number) => r.tokens[i]?.raw ?? '';
  const out: SentencePart[] = [];
  segmentsOf(r).forEach((s, seg) => {
    const plain = (i: number, ids: string[] = []) => out.push({ from: i, to: i, words: [raw(i)], seg, spoken: null, annotationIds: ids });
    if (s.annotationIds.length === 0 || bare(s.spoken) === bare(s.written)) {
      for (let i = s.from; i <= s.to; i++) plain(i, s.annotationIds);
      return;
    }
    let { from, to } = s;
    const said = s.spoken.trim().split(/\s+/);
    let a = 0;
    let b = said.length;
    if (said.length === to - from + 1) {
      while (from < to && bare(said[a]) === bare(raw(from))) {
        plain(from, s.annotationIds);
        from++;
        a++;
      }
      while (to > from && bare(said[b - 1]) === bare(raw(to))) {
        to--;
        b--;
      }
    }
    const words = [];
    for (let i = from; i <= to; i++) words.push(raw(i));
    out.push({ from, to, words, seg, spoken: said.slice(a, b).join(' '), annotationIds: s.annotationIds });
    for (let i = to + 1; i <= s.to; i++) plain(i, s.annotationIds);
  });
  return out;
}

/** What the learner typed at a word of the sentence. */
export type WordMark = { kind: 'wrong' | 'typo'; answer: string } | { kind: 'missing' };

/** Words longer than this are allowed to break over two lines (a phone holds about 18 letters of the big size). */
export const LONG_PART = 16;
