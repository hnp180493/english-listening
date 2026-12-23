// What one part of a lesson offers, before anything is drawn: the lines that can be chosen (the dock's listen keys play
// the chosen one), the reasons behind a line, and which block goes in which column on a desktop. Pure, tested.

import { decode } from '../../core/decoder';
import {
  CAREFUL_RATE,
  carefulPlan,
  compareCarefulPlan,
  connectedPlan,
  connectedText,
  segmentPlayback,
  segmentTapPlayback,
  snippetBrowserText,
  writtenText,
  youglishPhrase,
  type SpeechMode,
} from '../../core/playback';
import type { Annotation, DecodeResult } from '../../core/types';
import type { LessonBlock, LessonExample, LessonSection, WordItem } from '../../data/lessonTypes';
import { partsOf } from '../../components/bigSentenceParts';
import { tr } from '../../i18n';
import { contextSentence } from './logic';
import { WORD_SLOW_RATE } from './quizPlayback';

/** One playback: what speak() gets. */
export interface Plan {
  text: string;
  mode?: SpeechMode;
  rate?: number;
  /** Never faster than 0.8 × the learner's rate (SpeakOptions.slow). */
  slow?: boolean;
}

/** One group of a line that is not said as it is written. */
export interface Reason {
  original: string;
  spoken: string;
  anns: Annotation[];
  /** The group said alone (never the paid AI voice); null where it would sound unlike the line. */
  say: { text: string; browserText?: string } | null;
}

/** A line of the part that can be chosen. */
export interface Target {
  id: string;
  /** "Đang chọn: …" */
  label: string;
  fast: Plan;
  slow?: Plan;
  careful?: Plan;
  /** What to look up on YouGlish. */
  real?: string;
  reasons: Reason[];
}

export const exampleId = (block: number, item: number): string => `b${block}-${item}`;

/** Words of a text, lowercase, doubled letters single (geda = gedda), for comparing two spellings of one sentence. */
const wordsOf = (s: string) => (s.toLowerCase().match(/[a-z']+/g) ?? []).join(' ').replace(/([a-z])\1/g, '$1');

/**
 * May a group of the example be said on its own? A group speaks the decoder's form of the WRITTEN text. When the
 * authored `say` reads differently ("I luvver." vs the generated "I love her."), a group said alone would contradict
 * the main "Nghe": it stays silent. (core/audioInventory.ts exampleSegmentsPlayable is the same rule for the clips.)
 */
export function groupsSayable(example: LessonExample, result: DecodeResult): boolean {
  return (
    !example.say?.trim() ||
    wordsOf(connectedText(example.text, result, example.say)) === wordsOf(result.segments.map((g) => g.speak ?? g.written).join(' '))
  );
}

export function reasonsOf(result: DecodeResult, sayable: boolean): Reason[] {
  const byId = new Map(result.annotations.map((a) => [a.id, a]));
  return partsOf(result).flatMap((p): Reason[] => {
    const anns = p.annotationIds.map((id) => byId.get(id)).filter((a): a is Annotation => !!a);
    if (p.spoken === null || anns.length === 0) return [];
    const seg = result.segments[p.seg];
    const text = sayable && seg ? (segmentPlayback(seg) ?? segmentTapPlayback(result.segments, p.seg)) : null;
    return [{ original: p.words.join(' '), spoken: p.spoken, anns, say: text === null ? null : { text, browserText: snippetBrowserText(text, seg.spoken) } }];
  });
}

const bare = (s: string) => s.trim().replace(/[.!,;:]+$/, '');

export function exampleTarget(id: string, example: LessonExample, connected: boolean): Target {
  const careful = carefulPlan(example.text, CAREFUL_RATE);
  if (!connected) return { id, label: bare(example.text), fast: { text: writtenText(example.text, example.say) }, careful, reasons: [] };
  const result = decode(example.text);
  return {
    id,
    label: bare(example.text),
    fast: connectedPlan(example.text, result, example.say),
    careful,
    real: youglishPhrase(example.text, result),
    reasons: reasonsOf(result, groupsSayable(example, result)),
  };
}

/** The natural side of a compare block; its careful key says the clear side. */
export function compareTarget(id: string, block: Extract<LessonBlock, { type: 'compare' }>, connected: boolean): Target {
  const result = decode(block.natural);
  return {
    id,
    label: bare(block.natural),
    fast: connected ? connectedPlan(block.natural, result, block.ttsText ?? block.say) : { text: writtenText(block.natural, block.say) },
    careful: compareCarefulPlan(block.clear),
    real: connected ? youglishPhrase(block.natural, result) : undefined,
    reasons: [],
  };
}

/** A row of a word table. Heteronyms & co. play a sentence, not the word. */
export function wordTarget(id: string, item: WordItem): Target {
  const text = contextSentence(item.word, item.say) ?? item.word;
  return { id, label: item.word, fast: { text }, slow: { text, rate: WORD_SLOW_RATE, slow: true }, reasons: [] };
}

/** Everything in the part that can be chosen, in reading order; `hero` is the phrase shown big. */
export function targetsOf(section: LessonSection, connected: boolean): { list: Target[]; hero: string | null } {
  const list: Target[] = [];
  let hero: string | null = null;
  section.blocks.forEach((b, bi) => {
    if (b.type === 'examples') {
      b.items.forEach((ex, i) => {
        list.push(exampleTarget(exampleId(bi, i), ex, connected));
        if (ex.hero && hero === null) hero = exampleId(bi, i);
      });
    } else if (b.type === 'compare') list.push(compareTarget(exampleId(bi, 0), b, connected));
    else if (b.type === 'words') b.items.forEach((it, i) => list.push(wordTarget(exampleId(bi, i), it)));
  });
  return { list, hero };
}

/** Letters and ə only: "do-wə-bau-dit" holds "əbau-dit". */
const sounds = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/**
 * The note of an example, or null when it only repeats the spoken line above it ("meet you → mee-chu" under "nice tə
 * mee-chu"): the same thing would be on the screen a third time.
 */
export function extraNote(note: string | undefined, spoken: string): string | null {
  if (!note?.trim()) return null;
  const line = sounds(spoken);
  const repeats = note.split(' · ').every((part) => line.includes(sounds(part.split('→').pop() ?? '')));
  return repeats ? null : note;
}

// ---------------------------------------------------------------- columns

export interface Columns {
  /** Indices of section.blocks. */
  left: number[];
  right: number[];
}

const LISTS: ReadonlySet<LessonBlock['type']> = new Set(['examples', 'words', 'compare', 'real']);

/** Letters of a prose block, as shown (the English of a lesson is shorter or longer than its Vietnamese). */
const weight = (b: LessonBlock): number => {
  switch (b.type) {
    case 'text':
    case 'tip':
      return tr(b.md).length + 60;
    case 'rule':
      return tr(b.body).length + 120;
    case 'story':
      return tr(b.md).length + 160;
    default:
      return 0;
  }
};

/**
 * On a desktop: what is read on the left, what is heard on the right. Null = one column across: a part that is only
 * lists (a word table keeps its row long), or one short text. A part that is only text is cut in two halves.
 */
export function columnsOf(section: LessonSection, hasHero: boolean): Columns | null {
  const all = section.blocks.map((_, i) => i);
  const lists = all.filter((i) => LISTS.has(section.blocks[i].type));
  const prose = all.filter((i) => !LISTS.has(section.blocks[i].type));
  if (lists.length > 0) return prose.length > 0 || hasHero ? { left: prose, right: lists } : null;
  if (prose.length < 2) return null;
  const total = prose.reduce((n, i) => n + weight(section.blocks[i]), 0);
  let left = 0;
  let cut = 0;
  while (cut < prose.length - 1 && left + weight(section.blocks[prose[cut]]) / 2 < total / 2) left += weight(section.blocks[prose[cut++]]);
  return { left: prose.slice(0, Math.max(1, cut)), right: prose.slice(Math.max(1, cut)) };
}
