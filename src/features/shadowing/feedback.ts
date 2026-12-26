// Compare what the speech recognizer heard with the target sentence.

import { alignBy, extraAnswerTokens } from '../../core/dictation/alignBy';
import { classify, type ClassifyResult } from '../../core/dictation/classify';
import { buildDiff, type DiffUnit } from '../../core/dictation/diff';
import { isTypo, splitWords } from '../../core/dictation/normalize';
import { writtenWords } from '../../components/bigSentenceParts';
import type { Annotation, DecodeResult, Phenomenon } from '../../core/types';

export interface ShadowFeedback {
  heard: string; // the transcript as recognised
  score: number; // 0..1
  percent: number;
  matched: number;
  total: number;
  units: DiffUnit[]; // the sentence with what was heard instead, for the marks over it
  extra: string[]; // words heard that are not in the sentence
  classified: ClassifyResult;
  missedAnnotations: Annotation[]; // connected-speech spots where words were missed, in sentence order
  otherMisses: string[]; // missed words that sit outside any connected-speech spot
  /** Set when the take held the sentence several times: each repeat's percentage, in order. */
  repeats?: number[];
}

const HAS_WORD = /[\p{L}\p{N}]/u;

const norm = (w: string | undefined) => (w ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

/**
 * Cut a transcript that holds the sentence several times in one take ("Did you eat yet? Did you eat yet?…") into
 * one word list per repeat: a new repeat starts where the target's first two words come back, once the current
 * one is long enough to be a whole sentence. One repeat (or none to cut at) returns the whole list.
 */
export function splitRepeats(targetRaw: string[], answerRaw: string[]): string[][] {
  const words = targetRaw.filter((w) => HAS_WORD.test(w));
  if (words.length < 2) return [answerRaw];
  const head0 = norm(words[0]);
  const head1 = norm(words[1]);
  const minLen = Math.max(2, Math.floor(words.length * 0.6));
  const out: string[][] = [];
  let cur: string[] = [];
  for (let i = 0; i < answerRaw.length; i++) {
    if (cur.length >= minLen && norm(answerRaw[i]) === head0 && norm(answerRaw[i + 1]) === head1) {
      out.push(cur);
      cur = [];
    }
    cur.push(answerRaw[i]);
  }
  if (cur.length > 0) out.push(cur);
  return out.length > 0 ? out : [answerRaw];
}

/** Score a recognised transcript against the decoded target sentence. */
export function evaluateShadow(result: DecodeResult, transcript: string): ShadowFeedback {
  const targetRaw = writtenWords(result);
  const answerRaw = splitWords(transcript);
  const parts = splitRepeats(targetRaw, answerRaw);
  if (parts.length <= 1) return evaluateOne(result, transcript, answerRaw);
  // Several repeats in one take: each is scored on its own; the main view shows the best one.
  const evals = parts.map((p) => evaluateOne(result, transcript, p));
  const best = evals.reduce((a, b) => (b.score > a.score ? b : a));
  const mean = evals.reduce((s, e) => s + e.score, 0) / evals.length;
  return { ...best, heard: transcript.trim(), score: mean, percent: Math.round(mean * 100), repeats: evals.map((e) => e.percent) };
}

function evaluateOne(result: DecodeResult, transcript: string, answerRaw: string[]): ShadowFeedback {
  const targetRaw = writtenWords(result);
  // the words are the recognizer's: one letter off is forgiven even when it makes another word (core/dictation/realWords)
  const al = alignBy(isTypo, targetRaw, answerRaw);
  const classified = classify(result, al.ops, answerRaw, targetRaw);

  // the recognizer spells for the learner: a near spelling that counts as right is no slip of theirs, so no mark
  const units = buildDiff(targetRaw, answerRaw, al.ops).map((u): DiffUnit => (u.kind === 'typo' ? { kind: 'ok', targetIndex: u.targetIndex, target: u.target } : u));

  const extraIdx = [...extraAnswerTokens(al.ops)].sort((a, b) => a - b);
  const extra = extraIdx.map((i) => answerRaw[i]).filter((w): w is string => !!w);

  const byId = new Map(result.annotations.map((a) => [a.id, a]));
  const missedAnnotations = classified.missedAnnotationIds
    .map((id) => byId.get(id))
    .filter((a): a is Annotation => !!a);
  const otherMisses = classified.errors.filter((e) => e.category === 'other').map((e) => e.targetWord);

  const score = transcript.trim() ? al.score : 0;
  return {
    heard: transcript.trim(),
    score,
    percent: Math.round(score * 100),
    matched: al.matched,
    total: al.total,
    units,
    extra,
    classified,
    missedAnnotations,
    otherMisses,
  };
}

export type Tone = 'ok' | 'warn' | 'bad';

/** Headline for a score. */
export function scoreVerdict(percent: number): { tone: Tone; title: string; detail: string } {
  if (percent >= 90)
    return { tone: 'ok', title: 'Rất tốt!', detail: 'Máy nhận ra gần như trọn câu. Thử nói ở tốc độ 1.0× và nối âm mượt hơn nữa.' };
  if (percent >= 70)
    return { tone: 'ok', title: 'Khá tốt', detail: 'Phần lớn câu đã rõ. Nghe lại những từ máy nghe sai, rồi nói lại một lần nữa.' };
  if (percent >= 40)
    return { tone: 'warn', title: 'Tạm được', detail: 'Một số cụm chưa rõ. Dùng “Luyện từng cụm” để tập từng đoạn ngắn trước.' };
  return {
    tone: 'bad',
    title: 'Chưa nghe rõ',
    detail: 'Máy chưa hiểu được nhiều. Nghe mẫu ở tốc độ chậm, nói chậm và rõ từng cụm, rồi tăng dần tốc độ.',
  };
}

/** Phenomena for stats: the ones present in the sentence, falling back to author-labelled focus. */
export function seenPhenomena(result: DecodeResult, focus: readonly Phenomenon[] = []): Phenomenon[] {
  const s = new Set<Phenomenon>(result.annotations.map((a) => a.type));
  if (s.size === 0) for (const p of focus) s.add(p);
  return [...s];
}
