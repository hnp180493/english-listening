// What a card of Ôn tập plays first, so the clips of the next cards are fetched while the learner is on this one
// (components/session/useWarmAhead). Each kind asks the function its own view plays from.

import { WARM_AHEAD } from '../../components/session/useWarmAhead';
import { lessonReviewItems } from '../../core/review';
import type { CardId } from '../../core/review';
import { wordIndex } from '../../core/review/words';
import type { CardState } from '../../core/srs';
import { isSecondVoiceTurn } from '../../core/studyVoice';
import type { WarmLine } from '../../core/tts';
import type { Lesson } from '../../data/lessons';
import { sentenceLine } from '../dictation/sentenceAudio';
import { cardLines } from '../drill/cardAudio';
import { isListeningItem } from '../lessons/logic';
import { quizLines } from '../lessons/quizPlayback';
import { questionLine } from '../pairs/roundAudio';
import { loadPairsProgress } from '../pairs/store';
import { hashSeed, pairReviewQuestions, talkVoice, type Resolved, type Resolver } from './resolve';
import { wordPlan } from './wordModel';

/** The questions of a lesson's card, as indexes into its quiz. */
export const lessonCardItems = (lesson: Lesson, state: CardState | undefined): number[] =>
  lessonReviewItems(
    lesson.id,
    lesson.quiz.map((q) => (isListeningItem(q) ? 'listen' : q.type)),
    state,
  );

/** The seed of a card's own questions or options: its place in the session and the session's seed. */
export const itemSeed = (id: CardId, pos: number, runSeed: number): number => hashSeed(`${id}:${pos}:${runSeed}`);

/** `seed` null = the session has not started: a sound pair's questions are not drawn yet, so nothing is known of it. */
export function itemLines(item: Resolved, state: CardState | undefined, seed: number | null): WarmLine[] {
  switch (item.kind) {
    case 'dict':
      return [sentenceLine(item.sentence, null, isSecondVoiceTurn(state?.reps ?? 0))];
    case 'media':
      return [sentenceLine(item.sentence)];
    case 'talk':
      return item.job ? [] : [sentenceLine(item.sentence, talkVoice(item))]; // a job's line has the browser's voice
    case 'pair': {
      const q = seed === null ? undefined : pairReviewQuestions(item.set, loadPairsProgress(), Date.now(), seed)[0];
      const of = q && item.set.items.find((i) => i.id === q.itemId);
      return of ? [questionLine(of, q, 0)] : [];
    }
    case 'lesson':
      return quizLines(
        lessonCardItems(item.lesson, state).slice(0, 1).map((i) => item.lesson.quiz[i]),
        item.lesson.course,
      );
    case 'chunk':
      return cardLines(item.chunk, state);
    case 'word': {
      const plan = wordPlan(item.source, state, wordIndex(), seed ?? 0);
      return plan.mode === 'listen' ? [{ text: plan.audio.text }] : [];
    }
    case 'write':
      return [];
  }
}

/** The first lines of the cards from position `from` of a queue. */
export function queueLines(
  queue: readonly CardId[],
  from: number,
  resolver: Pick<Resolver, 'resolve'>,
  stateOf: (id: CardId) => CardState | undefined,
  runSeed: number | null,
  count = WARM_AHEAD,
): WarmLine[] {
  return queue.slice(from, from + count).flatMap((id, k) => {
    const item = resolver.resolve(id);
    return item ? itemLines(item, stateOf(id), runSeed === null ? null : itemSeed(id, from + k, runSeed)) : [];
  });
}
