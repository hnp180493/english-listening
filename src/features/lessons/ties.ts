// The hand-marked joins of an example (LessonExample.tied): 'Pic{k i}{!t u}p.' and 'pi-{k}i-{!d}up'. Reading them is
// all this file does; which letters join is only ever authored (src/data/lessons.ts), never worked out. Pure, tested.

import type { Phenomenon } from '../../core/types';
import type { LessonExample } from '../../data/lessonTypes';

/** none: a consonant moves over; "!": flap T; "~": a /w/ or /y/ slips in between two vowels. */
export type JoinKind = 'link' | 'flap' | 'glide';

export interface TiedPiece {
  text: string;
  /** Set on a joined piece; absent on the letters around it. */
  join?: JoinKind;
}

const KIND: Record<string, JoinKind> = { '!': 'flap', '~': 'glide' };

/** The sound change a join belongs to (its colour). */
export const JOIN_PHENOMENON: Record<JoinKind, Phenomenon> = { link: 'linking', glide: 'linking', flap: 'flap-t' };

/** Null when the braces are not balanced, nested or empty. */
export function parseTied(line: string): TiedPiece[] | null {
  const out: TiedPiece[] = [];
  let at = 0;
  for (const m of line.matchAll(/\{([!~]?)([^{}]+)\}/g)) {
    if (m.index > at) out.push({ text: line.slice(at, m.index) });
    out.push({ text: m[2], join: KIND[m[1]] ?? 'link' });
    at = m.index + m[0].length;
  }
  if (at < line.length) out.push({ text: line.slice(at) });
  return out.length === 0 || out.some((p) => /[{}]/.test(p.text)) ? null : out;
}

export const plainOf = (pieces: readonly TiedPiece[]): string => pieces.map((p) => p.text).join('');

/** Both lines of an example, or null when it has no marks (or bad ones: the decoder's groups are shown then). */
export function tiedLines(example: Pick<LessonExample, 'text' | 'tied'>): { text: TiedPiece[]; spoken: TiedPiece[] } | null {
  if (!example.tied) return null;
  const text = parseTied(example.tied.text);
  const spoken = parseTied(example.tied.spoken);
  return text && spoken && plainOf(text) === example.text ? { text, spoken } : null;
}
