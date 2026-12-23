// One question of a round: a sentence is read, the learner picks which of the two or three it was, then hears each of
// them to compare. It returns a session's body and dock (components/session) as siblings: the page around it renders the
// <SessionScreen>. Used by Phân biệt âm and by Ôn tập.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, TriangleAlert, Turtle } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PlayButton from '../../components/PlayButton';
import ChoiceList from '../../components/session/ChoiceList';
import { focusedByClick } from '../../components/session/focusedByClick';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import Verdict from '../../components/session/Verdict';
import { inOpenPopover } from '../../components/popoverFocus';
import { useShortcutAria, useShortcuts } from '../../components/useShortcuts';
import { useSettings } from '../../core/settings';
import { SECOND_VOICE, secondVoiceFor } from '../../core/studyVoice';
import { speak, stopSpeaking, ttsSupported } from '../../core/tts';
import type { PairItem } from '../../data/pairs';
import CompareRows from './CompareRows';
import CueText from './CueText';
import { roundKeyAction, type AnswerRecord, type Question, type RoundState } from './game';

export interface RoundViewProps {
  round: RoundState;
  question: Question;
  item: PairItem;
  answer: AnswerRecord | null;
  onChoose: (choice: number) => void;
  onNext: () => void;
  /** One muted line above the question ("Bạn hay nhầm nhóm này"). */
  lead?: ReactNode;
}

type PlayKey = 'main' | 'slow' | `opt-${number}`;

const SLOW_FACTOR = 0.7;

function hasUserActivation(): boolean {
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  return ua ? ua.hasBeenActive : true;
}

function isTypingTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName);
}

/** Focus is inside the nav drawer, an open popover or a dialog: the round is not what the user is looking at. */
function inOverlay(t: EventTarget | null): boolean {
  return t instanceof Element && (inOpenPopover(t) || !!t.closest('nav, [role="dialog"]'));
}

/** The focused control answers Enter / Space itself. */
function ownsKey(t: EventTarget | null, key: string, answered: boolean): boolean {
  if (!(t instanceof HTMLElement)) return false;
  // after the answer, Enter means "câu tiếp" from a listen key too: a click on "Nghe" leaves the focus there. So does
  // Space, unless Tab put the focus on that key
  if (answered && (key === 'Enter' || focusedByClick(t))) return !!t.closest('a, summary, .sess-top, .dock-main');
  return t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'SUMMARY';
}

export default function RoundView({ round, question, item, answer, onChoose, onNext, lead }: RoundViewProps) {
  const { rate } = useSettings();
  const slowRate = rate * SLOW_FACTOR; // speak() has the floor of each voice: one here made "Chậm" as fast as "Nghe" at 0.5
  const [playing, setPlaying] = useState<PlayKey | null>(null);
  const token = useRef(0);
  const nextRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tts = ttsSupported();
  const played = item.options[question.answer] ?? item.options[0];
  // every other question in a man's voice, when all its sentences have that clip (they are compared with each other)
  const voice = useMemo(() => (item.options.every((o) => secondVoiceFor('plain', o, round.index % 2 === 1)) ? SECOND_VOICE : undefined), [item.options, round.index]);

  const play = useCallback(async (text: string, r: number, key: PlayKey) => {
    const my = ++token.current;
    setPlaying(key);
    await speak(text, { rate: r, voice });
    if (token.current === my) setPlaying(null);
  }, [voice]);

  const toggle = useCallback(
    (text: string, r: number, key: PlayKey) => {
      if (playing === key) {
        token.current++;
        stopSpeaking();
        setPlaying(null);
        return;
      }
      void play(text, r, key);
    },
    [play, playing],
  );

  // The component is keyed by question, so this runs once per question.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  // Auto-play each new question once the page has had a user gesture.
  useEffect(() => {
    if (!tts || !hasUserActivation()) return;
    const id = window.setTimeout(() => void play(played, rate, 'main'), 250);
    return () => window.clearTimeout(id);
  }, [play, played, rate, tts]);

  // Stop audio when leaving the question.
  useEffect(
    () => () => {
      token.current++;
      stopSpeaking();
    },
    [],
  );

  // Move focus to "next" after answering so Enter/Space continue.
  useEffect(() => {
    if (!answer) return;
    nextRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [answer]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const action = roundKeyAction(e.key, {
        answered: !!answer,
        optionCount: item.options.length,
        onControl: ownsKey(e.target, e.key, !!answer),
        ignore: e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target) || inOverlay(e.target),
        repeat: e.repeat,
      });
      if (!action) return;
      e.preventDefault();
      switch (action.type) {
        case 'choose':
          onChoose(action.index);
          break;
        case 'compare':
          toggle(item.options[action.index], rate, `opt-${action.index}`);
          break;
        case 'replay':
          // from the start: the learner missed something (only the button stops it)
          if (tts) void play(played, rate, 'main');
          break;
        case 'slow':
          if (tts) void play(played, slowRate, 'slow');
          break;
        case 'next':
          onNext();
          break;
        case 'block':
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer, item.options, onChoose, onNext, play, played, rate, slowRate, toggle, tts]);

  // the shared practice keys (they also work with the cursor elsewhere): the same as R / S / Enter
  useShortcuts({
    replay: () => (tts ? void play(played, rate, 'main') : false),
    slow: () => (tts ? void play(played, slowRate, 'slow') : false),
    skip: () => (answer ? onNext() : false),
  });
  const replayAria = useShortcutAria('replay');
  const slowAria = useShortcutAria('slow');

  const isLast = round.index >= round.queue.length - 1;
  return (
    <div className="pairs-ex">
      <SessionBody mid={!answer}>
        {!answer ? (
          <>
            {(question.requeue || lead) && <div className="sess-lab">{question.requeue ? 'Nghe lại câu đã sai' : lead}</div>}
            <h2 className="sess-ask pairs-ask" ref={headingRef} tabIndex={-1}>
              Bạn nghe thấy câu nào?
            </h2>
            {!tts && (
              <div className="callout callout-warn" role="alert">
                <Icon icon={TriangleAlert} size={18} />
                <div>Trình duyệt này không hỗ trợ đọc giọng nói, nên không thể phát câu. Hãy dùng Chrome, Edge hoặc Safari bản mới.</div>
              </div>
            )}
            <ChoiceList choices={item.options.map((text, i) => ({ id: String(i), text }))} picked={null} right={question.answer} onPick={onChoose} label="Các lựa chọn" />
          </>
        ) : (
          <>
            <Verdict ok={answer.correct} title={!answer.correct ? 'Chưa đúng' : question.requeue ? 'Lần này bạn đã nghe ra!' : 'Chính xác!'} />
            <CompareRows
              options={item.options}
              right={answer.answer}
              picked={answer.choice}
              keys
              playing={(i) => playing === `opt-${i}`}
              onToggle={(i) => toggle(item.options[i], rate, `opt-${i}`)}
            />
            <p className="sess-gloss pairs-cue">
              <CueText text={item.cue} />
            </p>
          </>
        )}
      </SessionBody>
      <SessionDock>
        {tts && (
          <>
            <PlayButton
              text={played}
              variant={answer ? 'key' : 'key-go'}
              label="Nghe"
              playing={playing === 'main'}
              onToggle={() => toggle(played, rate, 'main')}
              keyShortcuts={['R', replayAria].filter(Boolean).join(' ')}
            />
            <PlayButton
              text={played}
              variant="key"
              icon={Turtle}
              label="Chậm"
              title="Nghe chậm"
              playing={playing === 'slow'}
              onToggle={() => toggle(played, slowRate, 'slow')}
              keyShortcuts={['S', slowAria].filter(Boolean).join(' ')}
            />
          </>
        )}
        {answer && (
          <button ref={nextRef} type="button" className="btn btn-primary btn-lg dock-main" onClick={onNext} aria-keyshortcuts="Enter">
            {isLast ? 'Xem kết quả' : 'Câu tiếp'}
            <Icon icon={ArrowRight} size={19} />
          </button>
        )}
      </SessionDock>
    </div>
  );
}
