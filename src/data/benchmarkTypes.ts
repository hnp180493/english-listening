// Contract for the periodic listening check ("Kiểm tra định kỳ"). Content lives in
// src/data/benchmark.ts; scoring in src/core/benchmark.ts. See docs/progress-report.md.

import type { Level, Phenomenon } from '../core/types';

/**
 * The six fixed forms of the first checkup (A–F, 10 sentences + 4 passages, rotated). Since 2026-12-20 (owner: "có ít
 * bài và không đa dạng quá không?" → "làm hết đi") a test is DRAWN from the pool (every A–F item plus
 * src/data/benchmarkPool.ts): form 'R', 20 sentences + 8 passages, the items least recently heard first.
 */
export type BenchmarkFormId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'R';

/**
 * Who reads a checkup item (src/data/checkupVoices.ts): absent = 'us-f', the app's usual voice (Gemini Kore).
 * Since 2026-12-20 the new items are read by other voices too, and a passage can be a two-person talk.
 */
export type CheckupVoiceId = 'us-f' | 'us-m' | 'uk-m' | 'au-f';

/** What a passage's question asks for (the drawn test mixes them). Absent = 'detail'. */
export type QuestionKind = 'detail' | 'gist' | 'inference' | 'attitude' | 'purpose';

/** Part 1: hear one sentence (natural speed, max 2 plays), type it. Scored by word accuracy. */
export interface BenchmarkSentence {
  id: string; // unique across all forms, e.g. "bA-s01"
  text: string; // natural spoken-style English, 6–16 words
  vi: string; // Vietnamese translation, shown only on the result screen
  level: Level;
  focus: Phenomenon[]; // main connected-speech phenomena present (author-labelled, checked against the decoder)
  /** Optional connected TTS text (eye dialect, docs/courses.md); absent = decode(text).speakText. Not shown. */
  say?: string;
  /** Who reads it; absent = 'us-f'. */
  voice?: CheckupVoiceId;
}

/** Part 2: hear a short passage (2–4 sentences, max 2 plays), answer one gist/detail question. */
export interface BenchmarkQuestion {
  id: string; // unique across all forms, e.g. "bA-q1"
  lines: string[]; // spoken in order with a short pause between lines (one TTS voice, so a monologue or a message)
  question: string; // Vietnamese
  options: string[]; // Vietnamese, 3–4 options, one correct
  answer: number; // index into options
  why: string; // Vietnamese, 1–2 sentences: which words in the audio give the answer (shown after the test)
  focus: Phenomenon[]; // phenomena that make the key words hard to catch
  /** Optional connected TTS text per line (same length as `lines`); absent = decode(line).speakText. */
  say?: string[];
  /** Who reads each line (same length as `lines`; two voices = a conversation); absent = every line 'us-f'. */
  voices?: CheckupVoiceId[];
  kind?: QuestionKind;
}

export interface BenchmarkForm {
  id: BenchmarkFormId;
  sentences: BenchmarkSentence[]; // A–F: exactly 10; a drawn test ('R'): DRAW_SENTENCES
  questions: BenchmarkQuestion[]; // A–F: exactly 4; a drawn test: DRAW_QUESTIONS
}

/** Everything a test can be drawn from. */
export interface BenchmarkPool {
  sentences: readonly BenchmarkSentence[];
  questions: readonly BenchmarkQuestion[];
}
