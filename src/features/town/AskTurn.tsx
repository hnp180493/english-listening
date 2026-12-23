// A listening question inside a golden episode, line by line (docs/town.md §45): the learner HEARS the lines it is about,
// without their words, and answers by what they heard. A wrong answer plays those lines again and lets them answer
// once more; only the first answer is recorded and paid (as an ordinary line). Right: the words come next, line by line.

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Play, RotateCcw, Square, X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import type { LineOutcome } from '../../core/town/types';
import { recordEpisodeLine, type TownAnswerResult, type TownEpisodeTurn } from '../../core/town/store';
import { NEXT_GUARD_MS } from '../dictation/constants';
import { SoundBars } from './art';
import { enterGoesOn, ignoredKeyTarget, SPEAK_DELAY_MS } from './talkKeys';
import { verdictOf, type Verdict } from './shellModel';
import type { useStoryPass } from './useStoryPass';
import { tr } from '../../i18n';

export interface AskTurnProps {
  turn: TownEpisodeTurn;
  /** The indices (in the episode's turns) of the spoken lines the question is about. */
  covers: number[];
  pass: ReturnType<typeof useStoryPass>;
  last: boolean;
  lastLabel: string;
  record: typeof recordEpisodeLine;
  onAnswered: (result: TownAnswerResult, verdict: Verdict) => void;
  onNext: () => void;
}

export default function AskTurn({ turn, covers, pass, last, lastLabel, record, onAnswered, onNext }: AskTurnProps) {
  const ask = turn.ask!;
  const [heard, setHeard] = useState(false);
  const [wrongs, setWrongs] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const recorded = useRef(false);
  const doneAt = useRef(0);

  const listen = useCallback(
    async (auto: boolean) => {
      const end = await pass.playAll({ auto, only: covers });
      if (end.heard) setHeard(true);
    },
    [pass, covers],
  );
  const listenRef = useRef(listen);
  useEffect(() => {
    listenRef.current = listen;
  }, [listen]);
  // the lines it is about start by themselves (never a paid request: `auto`)
  useEffect(() => {
    const id = window.setTimeout(() => void listenRef.current(true), SPEAK_DELAY_MS);
    return () => window.clearTimeout(id);
  }, []);

  const choose = useCallback(
    (i: number) => {
      if (!heard || right || wrongs.includes(i) || i < 0 || i >= ask.options.length) return;
      const ok = i === ask.answer;
      if (!recorded.current) {
        recorded.current = true;
        const outcome: LineOutcome = ok ? 'first' : 'wrong';
        onAnswered(record(turn.line, outcome), verdictOf(outcome, true));
      }
      if (ok) {
        pass.stop();
        doneAt.current = Date.now();
        setRight(true);
      } else {
        setWrongs((w) => [...w, i]);
        void listenRef.current(false);
      }
    },
    [heard, right, wrongs, ask, record, turn.line, onAnswered, pass],
  );

  const goNext = useCallback(() => {
    if (!right || Date.now() - doneAt.current < NEXT_GUARD_MS) return;
    onNext();
  }, [right, onNext]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || ignoredKeyTarget(e.target)) return;
      if (/^[1-9]$/.test(e.key) && !right) {
        e.preventDefault();
        choose(Number(e.key) - 1);
      } else if (e.key === 'Enter' && right) {
        // (even on a listen button that kept the focus: talkKeys enterGoesOn)
        if (!enterGoesOn(e.target)) return;
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choose, right, goNext]);

  const playingNow = pass.playing;
  return (
    <div className="town-turn">
      <div className={'town-bubble' + (pass.sounding ? ' is-live' : '')}>
        <SoundBars on={pass.sounding} />
        <span className="town-bubble-text" aria-live="polite">
          {playingNow ? 'Đang nghe đoạn này…' : heard ? 'Chưa có chữ: chỉ nghe, rồi trả lời.' : 'Sắp nói…'}
        </span>
        <div className="town-bubble-actions">
          {playingNow ? (
            <button type="button" className="btn btn-sm btn-ghost" onClick={pass.stop}>
              <Icon icon={Square} size={13} fill="currentColor" strokeWidth={1.5} />
              Dừng
            </button>
          ) : (
            <button type="button" className="btn btn-sm btn-soft" onClick={() => void listen(false)} disabled={!pass.canSpeak}>
              <Icon icon={heard ? RotateCcw : Play} size={15} />
              <span className="town-btn-label">{heard ? 'Nghe lại đoạn này' : 'Nghe đoạn này'}</span>
            </button>
          )}
        </div>
      </div>
      <div className={'town-replies' + (right ? ' is-locked' : '')} role="group" aria-label={turn.line.vi}>
        <p className="town-ask">{turn.line.vi}</p>
        <div className="town-reply-list">
          {ask.options.map((vi, i) => {
            const isRight = right && i === ask.answer;
            const isWrong = wrongs.includes(i);
            return (
              <button key={i} type="button" className={'town-reply' + (isRight ? ' is-right' : isWrong ? ' is-wrong' : right ? ' is-idle' : '')} onClick={() => choose(i)} disabled={!heard || right || isWrong || playingNow} aria-keyshortcuts={String(i + 1)}>
                <span className="town-reply-key" aria-hidden="true">
                  {isRight ? <Icon icon={Check} size={14} strokeWidth={3} /> : isWrong ? <Icon icon={X} size={14} strokeWidth={3} /> : i + 1}
                </span>
                <span className="town-reply-text">{vi}</span>
                {isRight && <span className="sr-only"> (đáp án đúng)</span>}
                {isWrong && <span className="sr-only"> (bạn chọn, chưa đúng)</span>}
              </button>
            );
          })}
        </div>
      </div>
      {wrongs.length > 0 && !right && <p className="town-note">{tr('Chưa đúng. Nghe lại đoạn này rồi chọn lại nhé.')}</p>}
      {right && (
        <div className="town-talk-foot">
          <button type="button" className="btn btn-primary" onClick={goNext} aria-keyshortcuts="Enter">
            {last ? lastLabel : 'Xem từng câu'}
            <Icon icon={ArrowRight} size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
