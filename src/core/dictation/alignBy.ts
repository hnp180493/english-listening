// Word-level alignment between the target sentence and an answer. What a learner typed is aligned with `align` (./align);
// the checkup and what a speech recognizer wrote each have their own idea of a slip, and call `alignBy` with it.
// Both sides are canonicalised first (see normalize.ts) so contractions,
// reductions and number forms compare equal.

import { displayCanon, editDistance, splitWords, wordsEqual, type Canon } from './normalize';
import { canonicalPair } from './reconcile';

export type AlignKind = 'match' | 'sub' | 'del' | 'ins';

export interface AlignOp {
  kind: AlignKind; // 'del' = missing in answer, 'ins' = extra in answer
  targetIndex?: number; // ORIGINAL target token index (match/sub/del)
  canonIndex?: number; // index into target canonical tokens (match/sub/del)
  answerIndex?: number; // ORIGINAL answer token index (match/sub/ins)
  targetWord?: string; // canonical target token
  answerWord?: string; // canonical answer token
  typo?: boolean; // match only: near-miss spelling accepted as correct
  /** One of 2–3 answer words typed for ONE target word ("want to need" for "wanted", "to day" for "today"). */
  split?: boolean;
  /** The second of two target words typed as ONE answer word ("everyday" for "every day"). */
  joined?: boolean;
}

export interface AlignResult {
  ops: AlignOp[];
  score: number; // matched / (total + extra), 0..1 — extra words typed lower the score
  matched: number; // original target tokens fully matched
  total: number; // original target tokens that contain at least one word
  extra: number; // answer tokens that are (partly) extra and not already shown as a wrong word
  typos: number; // number of typo-matches
  target: Canon;
  answer: Canon;
}

export interface AlignOptions {
  /**
   * The rule before 2026-12-23: no word about readings that cost the same, one ending for another ("likes" for "liked")
   * a typo, two words typed as one wrong. The checkup keeps it (core/benchmark.ts).
   */
  plainTies?: boolean;
}

// Integer costs, in half words (UNIT): a typo match (1) is preferred over a substitution (2), an exact match (0) over a
// typo. Of two readings that cost the same, the one with more right words wins (each match takes 1 off, far less than a
// UNIT): "get my new message that" for "get my message last night" is an extra "new", a wrong "that" and a missing
// "night", never three wrong words with the right "message" struck out.
const UNIT = 4096;
const COST_SUB = 2 * UNIT;
const COST_GAP = 2 * UNIT;

// One target word typed as 2–3 words ("wanted", said "wan-nid", typed "want to need"; "today" typed "to day").
const SPLIT_MAX = 3;
const SPLIT_MIN_CLOSENESS = 0.5;
const SPLIT_MIN_TARGET = 4; // short words (at, in, to) are left alone: two typed words spell them too easily

/** Letters only, for comparing how a run of typed words spells out against one target word. */
const letters = (w: string) => displayCanon(w).toLowerCase().replace(/[^a-z]/g, '');

/**
 * Cost of reading answer words `pieces` as ONE target word, or null when they do not spell it out:
 * the same letters ("to day" for "today") cost a typo; letters close to it (more than half the letters right) cost a
 * wrong word and its extra words less one, so a split beats a wrong word with extra words beside it but never a right
 * word with extra words ("want" in "want to to" stays right, the to's extra).
 */
function splitCost(target: string, pieces: readonly string[], typo: number): number | null {
  const parts = pieces.map(letters);
  if (parts.some((x) => !x)) return null;
  const run = parts.join('');
  let best: number | null = null;
  for (const t of target.split('|').map(letters)) {
    if (t.length < SPLIT_MIN_TARGET || run[0] !== t[0]) continue;
    if (run === t) return typo;
    const close = 1 - editDistance(run, t) / Math.max(run.length, t.length);
    if (close > SPLIT_MIN_CLOSENESS) best = COST_SUB + 2 * UNIT * (pieces.length - 1) - UNIT;
  }
  return best;
}

const JOIN_MIN = 4; // "ano" for "a no" is left alone

/** Two target words typed as one, the very same letters ("everyday" for "every day"): a slip of the space bar. */
function isJoined(first: string, second: string, typed: string): boolean {
  return typed.length >= JOIN_MIN && !typed.includes('|') && first + second === typed;
}

function toTokens(x: string | readonly string[]): readonly string[] {
  return typeof x === 'string' ? splitWords(x) : x;
}

/** The answer word is a small misspelling of the target word: it counts as right. Never asked about two equal words. */
export type Slip = (target: string, answer: string) => boolean;

/**
 * Align target vs answer. Accepts whole strings or arrays of raw tokens
 * (use the decoder's token raws for the target so indices line up with annotations).
 */
export function alignBy(isSlip: Slip, target: string | readonly string[], answer: string | readonly string[], opts: AlignOptions = {}): AlignResult {
  const bonus = opts.plainTies ? 0 : 1;
  const COST_MATCH = -bonus;
  const COST_TYPO = UNIT - bonus;
  const COST_JOIN = UNIT - 2 * bonus; // two right words
  const { target: tc, answer: ac } = canonicalPair(toTokens(target), toTokens(answer));
  const T = tc.words;
  const A = ac.words;
  const m = T.length;
  const n = A.length;

  const pairCost = (i: number, j: number): number => {
    if (wordsEqual(T[i], A[j])) return COST_MATCH;
    if (isSlip(T[i], A[j])) return COST_TYPO;
    return COST_SUB;
  };
  const cost: number[][] = Array.from({ length: m }, () => new Array<number>(n).fill(NaN));
  const getCost = (i: number, j: number): number => {
    let c = cost[i][j];
    if (Number.isNaN(c)) {
      c = pairCost(i, j);
      cost[i][j] = c;
    }
    return c;
  };

  // split[i][j][k]: target word i-1 typed as the k answer words ending at j-1 (k = 2..SPLIT_MAX)
  const splitAt = (i: number, j: number, k: number): number | null => (j >= k ? splitCost(T[i - 1], A.slice(j - k, j), COST_TYPO) : null);
  const split: (number | null)[][][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => {
      const row: (number | null)[] = [null, null];
      for (let k = 2; k <= SPLIT_MAX; k++) row.push(i > 0 ? splitAt(i, j, k) : null);
      return row;
    }),
  );

  /** Target words i-2 and i-1 typed as the one answer word j-1. */
  const joinAt = (i: number, j: number): boolean => !opts.plainTies && i > 1 && j > 0 && isJoined(T[i - 2], T[i - 1], A[j - 1]);

  const D: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 1; i <= m; i++) D[i][0] = i * COST_GAP;
  for (let j = 1; j <= n; j++) D[0][j] = j * COST_GAP;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      let d = Math.min(D[i - 1][j - 1] + getCost(i - 1, j - 1), D[i - 1][j] + COST_GAP, D[i][j - 1] + COST_GAP);
      for (let k = 2; k <= SPLIT_MAX; k++) {
        const c = split[i][j][k];
        if (c !== null) d = Math.min(d, D[i - 1][j - k] + c);
      }
      if (joinAt(i, j)) d = Math.min(d, D[i - 2][j - 1] + COST_JOIN);
      D[i][j] = d;
    }
  }

  /** The k of a split move that explains D[i][j], 0 when none does. */
  const splitMove = (i: number, j: number): number => {
    for (let k = 2; k <= SPLIT_MAX; k++) {
      const c = split[i][j][k];
      if (c !== null && D[i][j] === D[i - 1][j - k] + c) return k;
    }
    return 0;
  };

  // Backtrace: prefer diagonal, then one word typed as several, then two typed as one, then deletion, then insertion.
  const ops: AlignOp[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + getCost(i - 1, j - 1)) {
      const c = getCost(i - 1, j - 1);
      ops.push({
        kind: c === COST_SUB ? 'sub' : 'match',
        targetIndex: tc.origin[i - 1],
        canonIndex: i - 1,
        answerIndex: ac.origin[j - 1],
        targetWord: T[i - 1],
        answerWord: A[j - 1],
        ...(c === COST_TYPO ? { typo: true } : {}),
      });
      i--;
      j--;
    } else if (i > 0 && j > 1 && splitMove(i, j) > 0) {
      const k = splitMove(i, j);
      const c = split[i][j][k]!;
      for (let x = j - 1; x >= j - k; x--) {
        ops.push({
          kind: c === COST_TYPO ? 'match' : 'sub',
          targetIndex: tc.origin[i - 1],
          canonIndex: i - 1,
          answerIndex: ac.origin[x],
          targetWord: T[i - 1],
          answerWord: A[x],
          split: true,
          ...(c === COST_TYPO ? { typo: true } : {}),
        });
      }
      i--;
      j -= k;
    } else if (joinAt(i, j) && D[i][j] === D[i - 2][j - 1] + COST_JOIN) {
      for (let x = i - 1; x >= i - 2; x--) {
        ops.push({
          kind: 'match',
          targetIndex: tc.origin[x],
          canonIndex: x,
          answerIndex: ac.origin[j - 1],
          targetWord: T[x],
          answerWord: A[j - 1],
          typo: true,
          ...(x === i - 1 ? { joined: true } : {}),
        });
      }
      i -= 2;
      j--;
    } else if (i > 0 && (j === 0 || D[i][j] === D[i - 1][j] + COST_GAP)) {
      ops.push({ kind: 'del', targetIndex: tc.origin[i - 1], canonIndex: i - 1, targetWord: T[i - 1] });
      i--;
    } else {
      ops.push({ kind: 'ins', answerIndex: ac.origin[j - 1], answerWord: A[j - 1] });
      j--;
    }
  }
  ops.reverse();

  // Score per ORIGINAL target token: matched only if every canonical piece matched.
  const ok = new Map<number, boolean>();
  for (const op of ops) {
    if (op.targetIndex === undefined) continue;
    const prev = ok.get(op.targetIndex) ?? true;
    ok.set(op.targetIndex, prev && op.kind === 'match');
  }
  const total = ok.size;
  let matched = 0;
  ok.forEach((v) => {
    if (v) matched++;
  });
  const typos = ops.filter((o) => o.typo).length;
  const extra = extraAnswerTokens(ops).size;
  const score = total === 0 ? (n === 0 ? 1 : 0) : matched / (total + extra);

  return { ops, score, matched, total, extra, typos, target: tc, answer: ac };
}

/**
 * Original answer-token indices that carry an inserted (extra) canonical word.
 * A token whose other pieces were already shown as a wrong/typo word for some
 * target token is not counted again ("go" vs "gonna" is ONE error, not two).
 */
export function extraAnswerTokens(ops: readonly AlignOp[]): Set<number> {
  const shown = new Set<number>();
  for (const op of ops) {
    if (op.answerIndex !== undefined && (op.kind === 'sub' || op.typo)) shown.add(op.answerIndex);
  }
  const out = new Set<number>();
  for (const op of ops) {
    if (op.kind === 'ins' && op.answerIndex !== undefined && !shown.has(op.answerIndex)) out.add(op.answerIndex);
  }
  return out;
}

