// Which little words the learner does not hear ("him", "of", "'ll"), told from what they typed (docs/progress-report.md §9).
//
// Only a fixed list of small, weak words is followed: they come back in many sentences, so missing one says something about
// the ear. A long word is met in one or two sentences, and missing it says the learner did not know that word.
//
// What a checked answer says about them goes into the attempt itself (core/stats Attempt.words / lost / told): no storage
// of its own, so the merge, the cap, "Xóa lịch sử" and the backups are those of the attempts. Attempts made before
// 2026-12-26 say nothing about words.
//
// Pure. No content is read here (the pages that load it are not the only ones that ask).

import { cleanAttempts } from '../goals';
import { TYPED_MODULES } from '../history';
import { addDays } from '../listening';
import { localDay } from '../stats';
import type { AlignResult } from './align';
import { canonicalize, normalizeToken, splitWords, type Canon } from './normalize';

/** The endings of a contraction are followed as themselves: "I'll" heard as "I" misses "'ll", never "will". */
const ENDINGS = ["'ll", "'d", "'ve", "'re", "'m", "'s", "n't"] as const;

/** Each is in at least five sentences of Chép chính tả (tested): a word named is a word that can be practised. */
const WORDS = (
  'a the some to of for at in on from with as about up out off and but if that ' +
  'you he she it we me him her us your his ' +
  'have is are was be been do did can could would should not just'
).split(' ');

export const TRACKED_WORDS: readonly string[] = [...WORDS, ...ENDINGS];
const TRACKED = new Set(TRACKED_WORDS);

export const isTrackedWord = (v: unknown): v is string => typeof v === 'string' && TRACKED.has(v);

/** Said the same: one written for the other is spelling, the ear was right. */
const SAME_SOUND = [
  ['to', 'too', 'two'],
  ['for', 'four'],
  ['their', 'there', "they're"],
  ['your', "you're"],
  ['its', "it's"],
  ['a', 'uh'],
  ['in', 'inn'],
  ['but', 'butt'],
  ['some', 'sum'],
  ['would', 'wood'],
  ['be', 'bee'],
  ['been', 'bean', 'bin'],
  ['not', 'knot'],
  ["who's", 'whose'],
];
const bare = (w: string): string => w.replaceAll("'", '');
/** … and an apostrophe left out is spelling too: "were" for "we're", "id" for "I'd". */
const soundsLike = (a: string, b: string): boolean => bare(a) === bare(b) || SAME_SOUND.some((g) => g.includes(a) && g.includes(b));

/**
 * Real words one letter away from a followed one. The check takes one letter as a slip of the finger (align's `typo`), and
 * so it stays in the score; for the ear "you" for "your", "gave" for "have" is another word heard.
 */
const OTHER_WORDS = new Set(
  (
    'you our four hour tour pour than what hat chat gave hate cave save wave must dust seen same come home could would cloud ' +
    'world wound wish will abort'
  ).split(' '),
);

const plain = (raw: string): string => normalizeToken(raw).join(' ');

/** What piece `k` of a written word is followed as, null = not followed. "didn't" → [did, n't], "won't" → [–, n't]. */
function nameOf(raw: string, pieces: readonly string[], k: number): string | null {
  const written = plain(raw);
  if (pieces.length === 1) return isTrackedWord(written) ? written : null;
  if (!written.includes("'")) return null; // "gonna", "7am"
  if (k === pieces.length - 1) {
    if (pieces[k] === 'not') return "n't";
    return ENDINGS.find((e) => written.endsWith(e)) ?? null;
  }
  return isTrackedWord(pieces[k]) && written.startsWith(pieces[k]) ? pieces[k] : null;
}

/** The followed word of each canonical piece of a sentence (align's `canonIndex`), null where there is none. */
function namesOf(targetRaw: readonly string[], { words, origin }: Canon): (string | null)[] {
  return words.map((_, i) => {
    const first = origin.indexOf(origin[i]);
    const pieces = words.filter((__, j) => origin[j] === origin[i]);
    return nameOf(targetRaw[origin[i]], pieces, i - first);
  });
}

const uniq = <T,>(xs: readonly T[]): T[] => [...new Set(xs)];

/** The followed words of a sentence. */
export function trackedWordsIn(text: string | readonly string[]): string[] {
  const raw = typeof text === 'string' ? splitWords(text) : text;
  return uniq(namesOf(raw, canonicalize(raw)).filter((x) => x !== null));
}

/** Less of the sentence written than this: the words left out were not listened for, so nothing is said about them. */
export const MIN_WRITTEN = 0.5;

export interface HeardWords {
  /** Followed words of the sentence. */
  words: string[];
  /** Those not heard. Absent = this answer proves nothing (a hint, "Chịu", half the sentence left empty). */
  lost?: string[];
}

/**
 * What a checked answer says about the followed words. `ops`: core/dictation/align, on the same `targetRaw`.
 * `proof`: the learner wrote it from the ear alone (no hint, no "Chịu, xem đáp án").
 */
export function heardWords(
  al: Pick<AlignResult, 'ops' | 'matched' | 'total' | 'target'>,
  targetRaw: readonly string[],
  answerRaw: readonly string[],
  proof: boolean,
): HeardWords {
  const names = namesOf(targetRaw, al.target);
  const words = uniq(names.filter((x) => x !== null));
  if (!proof || al.total === 0 || al.matched / al.total < MIN_WRITTEN) return { words };
  const lost = new Set<string>();
  for (const o of al.ops) {
    const other = o.kind === 'match' && !!o.typo && OTHER_WORDS.has(o.answerWord ?? '');
    if (o.canonIndex === undefined || (o.kind !== 'sub' && o.kind !== 'del' && !other)) continue;
    const name = names[o.canonIndex];
    if (!name) continue;
    // what was typed for the whole written word ("their" for "they're")
    const typed = al.ops.find((x) => x.targetIndex === o.targetIndex && x.answerIndex !== undefined)?.answerIndex;
    if (typed !== undefined && soundsLike(plain(targetRaw[o.targetIndex!]), plain(answerRaw[typed] ?? ''))) continue;
    lost.add(name);
  }
  return { words, lost: words.filter((w) => lost.has(w)) };
}

// ───────────────────────── the words missed lately ─────────────────────────

/** Local days looked at, today included (as core/realListen RECENT_DAYS). */
export const WORD_DAYS = 28;
/** A word is named only when it was missed in this many different sentences… */
export const MIN_LOST = 3;
/** … and in this share of those it was in. */
export const MIN_LOST_RATE = 0.3;

export interface WeakWord {
  word: string;
  /** Different sentences it was in, and those where it was missed. */
  sentences: number;
  lost: number;
}

/**
 * The small words missed lately, the most telling first; [] = nothing sure enough to say. A sentence counts once, as it
 * went the last time. Not counted, and an earlier answer stays: "Điền từ" and "Chịu" (`light`), an answer that proves
 * nothing (no `lost`), and the word a round was opened for (`told`), as the learner knew it was there.
 */
export function weakWords(attempts: unknown, now: number): WeakWord[] {
  const today = localDay(now);
  const from = addDays(today, 1 - WORD_DAYS);
  const last = new Map<string, { at: number; word: string; lost: boolean }>(); // per sentence and word
  for (const a of cleanAttempts(attempts)) {
    if (a.light || !a.itemId || !a.words || !a.lost || !TYPED_MODULES.includes(a.module)) continue;
    const day = localDay(a.at);
    if (day < from || day > today) continue;
    for (const word of a.words) {
      if (word === a.told) continue;
      const key = `${a.module}|${a.itemId}|${word}`;
      const prev = last.get(key);
      if (!prev || prev.at <= a.at) last.set(key, { at: a.at, word, lost: a.lost.includes(word) });
    }
  }
  const rows = new Map<string, WeakWord>();
  for (const { word, lost } of last.values()) {
    const r = rows.get(word) ?? { word, sentences: 0, lost: 0 };
    r.sentences += 1;
    if (lost) r.lost += 1;
    rows.set(word, r);
  }
  // 3 of 3 says less than 9 of 12: a few heard ones are added to each before comparing
  const weight = (r: WeakWord) => r.lost / (r.sentences + 3);
  return [...rows.values()]
    .filter((r) => r.lost >= MIN_LOST && r.lost / r.sentences >= MIN_LOST_RATE)
    .sort((a, b) => weight(b) - weight(a) || b.lost - a.lost || TRACKED_WORDS.indexOf(a.word) - TRACKED_WORDS.indexOf(b.word));
}
