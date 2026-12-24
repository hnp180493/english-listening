// What is fetched ahead must be the very clip the next question plays: same text, mode and voice.
// @ts-expect-error node is only there while the tests run
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { audioKey } from '../../core/audioKey';
import { _resetAudioManifestForTests, hasShippedClip, loadAudioManifest, peekAudioManifest } from '../../core/audioManifest';
import { SECOND_VOICE } from '../../core/studyVoice';
import type { WarmLine } from '../../core/tts';
import { LESSONS } from '../../data/lessons';
import { PAIR_SETS } from '../../data/pairs';
import { SENTENCES } from '../../data/sentences';
import { dictationAudio } from '../../features/dictation/decodeCache';
import { sentenceLine } from '../../features/dictation/sentenceAudio';
import { cardKind } from '../../features/drill/choice';
import { cardLines, exampleLine, phraseLine } from '../../features/drill/cardAudio';
import { quizLines, quizPlayback } from '../../features/lessons/quizPlayback';
import { startRound, submitAnswer, type Question } from '../../features/pairs/game';
import { questionLine, roundAhead } from '../../features/pairs/roundAudio';
import { itemLines, queueLines } from '../../features/review/itemAudio';
import { ALL_CHUNKS, type Resolved } from '../../features/review/resolve';
import { newCard } from '../../core/srs';
import { WARM_AHEAD } from './useWarmAhead';

const shippedJson = JSON.parse(readFileSync('public/audio/manifest.json', 'utf8')) as { clips: Record<string, unknown> };
/** The optional second voice of one sentence, as if it were made. */
const secondClip = audioKey('connected', dictationAudio(SENTENCES[1]).connected, SECOND_VOICE);

beforeEach(async () => {
  _resetAudioManifestForTests(async () => ({ clips: { ...shippedJson.clips, [secondClip]: { f: 'second.mp3', d: 900 } } }));
  await loadAudioManifest();
});
afterEach(() => _resetAudioManifestForTests());

const shipped = (l: WarmLine) => hasShippedClip(peekAudioManifest()!, audioKey(l.mode ?? 'plain', l.text, l.voice));
const set = PAIR_SETS[0];
const itemOf = (id: string) => set.items.find((i) => i.id === id);
const questions: Question[] = set.items.slice(0, 6).map((i) => ({ key: `${i.id}#0`, setId: set.id, itemId: i.id, answer: 1, requeue: false }));

describe('fetched ahead: a round of sound pairs', () => {
  it('the next questions in order, then the options of the one on screen', () => {
    const round = startRound(questions);
    const lines = roundAhead(round, itemOf);
    expect(lines.slice(0, WARM_AHEAD)).toEqual([1, 2, 3].map((i) => questionLine(set.items[i], questions[i], i)));
    expect(lines.slice(WARM_AHEAD).map((l) => l.text)).toEqual(set.items[0].options.filter((_, i) => i !== 1));
    expect(lines.every(shipped)).toBe(true);
  });

  it('follows a wrong answer put back in the queue, and ends with the round', () => {
    const missed = submitAnswer(startRound(questions), 0);
    expect(missed.queue.length).toBe(questions.length + 1);
    const at = missed.queue.findIndex((q, i) => i > 0 && q.itemId === questions[0].itemId);
    const lines = roundAhead({ ...missed, index: at - 1 }, itemOf);
    expect(lines[0]).toEqual(questionLine(set.items[0], missed.queue[at], at));
    expect(roundAhead({ ...missed, index: missed.queue.length }, itemOf)).toEqual([]);
  });
});

describe('fetched ahead: the other questions', () => {
  it('a phrase card opens with its sentence when it is a "choose" card', () => {
    const chunk = ALL_CHUNKS.find((c) => [2, 3, 4, 5].some((reps) => cardKind(c, { ...newCard(c.id, 0), reps }) === 'choose'))!;
    const reps = [2, 3, 4, 5].find((n) => cardKind(chunk, { ...newCard(chunk.id, 0), reps: n }) === 'choose')!;
    const state = { ...newCard(chunk.id, 0), reps };
    expect(cardLines(chunk, state)).toEqual([exampleLine(chunk, state), phraseLine(chunk, state)]);
    expect(cardLines(chunk, undefined)).toEqual([phraseLine(chunk, undefined)]);
    expect([...cardLines(chunk, state), ...cardLines(chunk, undefined)].every(shipped)).toBe(true);
  });

  it('an exercise of a lesson, skipping those with nothing to hear', () => {
    const lesson = LESSONS.find((l) => l.quiz.some((q) => quizPlayback(q, l.course)) && l.quiz.some((q) => !quizPlayback(q, l.course)))!;
    const lines = quizLines(lesson.quiz, lesson.course);
    expect(lines.length).toBe(lesson.quiz.filter((q) => quizPlayback(q, lesson.course)).length);
    expect(lines.every(shipped)).toBe(true);
  });

  it('the cards after this one in Ôn tập', () => {
    const [a, b] = SENTENCES;
    const items: Record<string, Resolved> = {
      a: { kind: 'dict', id: 'dict:a' as never, ref: a.id, sentence: a, custom: false },
      b: { kind: 'dict', id: 'dict:b' as never, ref: b.id, sentence: b, custom: false },
      p: { kind: 'pair', id: 'pair:p' as never, ref: set.id, set },
    };
    const resolver = { resolve: (id: string) => items[id] ?? null };
    const queue = ['a', 'gone', 'b', 'p'] as never[];
    const again = { ...newCard('b', 0), reps: 1 };
    const lines = queueLines(queue, 1, resolver, (id) => (id === ('b' as never) ? again : undefined), 7);
    // the second meeting of a sentence is the second voice's turn
    expect(lines[0]).toEqual(sentenceLine(b, null, true));
    expect(lines[0].voice).toEqual(SECOND_VOICE);
    expect(lines.length).toBe(2);
    expect(set.items.some((i) => i.options.includes(lines[1].text))).toBe(true);
    expect(lines.every(shipped)).toBe(true);
    // before "Bắt đầu" a sound pair's questions are not drawn yet
    expect(itemLines(items.p, undefined, null)).toEqual([]);
  });
});
