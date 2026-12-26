// One line of a real recording to write down: a session's body and dock (components/session), siblings, as in Chép chính
// tả (features/dictation/Exercise.tsx). The keys play the line of the video itself, never the app's voice.

import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ArrowRight, Eye, Lightbulb, Mic, RotateCcw, ScanText, Turtle } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PlayButton from '../../components/PlayButton';
import AnswerField from '../../components/session/AnswerField';
import { refocusAnswer } from '../../components/session/refocusAnswer';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { useShortcutAria, useShortcuts } from '../../components/useShortcuts';
import { align, type AlignResult } from '../../core/dictation/align';
import { classify, type ClassifyResult } from '../../core/dictation/classify';
import { buildDiff, type DiffUnit } from '../../core/dictation/diff';
import { heardWords } from '../../core/dictation/heardWords';
import { makeHint } from '../../core/dictation/hint';
import { rightOnFirstListen, type ListenTally } from '../../core/dictation/listens';
import { normalizeText, splitWords } from '../../core/dictation/normalize';
import { backParam } from '../../core/back';
import { hrefFor, type Route } from '../../core/nav';
import { leavesPage } from '../../core/practice/keptAnswer';
import { CONNECTED_SLOW_TITLE } from '../../core/playback';
import type { DecodeResult } from '../../core/types';
import CheckedSentence from '../dictation/CheckedSentence';
import { clickTooSoon, tooSoonAfterCheck } from '../dictation/constants';
import { targetTokens } from '../dictation/decodeCache';
import '../dictation/dictation.css';
import { enterBlocked, ownsEnter } from '../dictation/useDictationKeys';
import { DONE_SCORE, LONG_LINE } from './library';
import type { LinePlayer } from './useLinePlayer';
import { tl } from '../../i18n';

export interface CheckOutcome {
  score: number;
  seen: ClassifyResult['seenPhenomena'];
  missed: ClassifyResult['missedPhenomena'];
  /** This check follows "Làm lại" on the same sentence: not a new attempt for the stats. */
  retry: boolean;
  /** The first-letter hint was shown during this attempt. */
  hinted: boolean;
  total: number; // AlignResult.total (target words)
  matched: number; // AlignResult.matched (typo matches count as matched)
  extra: number; // AlignResult.extra (extra words typed)
  revealed: boolean; // "Chịu, xem đáp án"
  listens: ListenTally; // plays of this line before the check, during this visit of the player
  words: string[]; // the small words of the line, and those not heard (core/dictation/heardWords)
  lost?: string[];
  /** The learner met the line for the first time (lineListens.ts lineIsFresh): the check can count as a first listen. */
  fresh: boolean;
}

interface Props {
  text: string;
  /** The recording's own address: Nói nhại and Giải mã câu lead back to it. */
  here: Route;
  decoded: DecodeResult;
  bestScore?: number;
  player: LinePlayer;
  onChecked: (o: CheckOutcome) => void;
  onRetry: () => void;
  onNext: () => void;
  /** The speed and repeat button, at the end of the quiet actions. */
  options: ReactNode;
  /** What went wrong with the video, above the work. */
  notice?: ReactNode;
  /** One muted line at the end: when the line comes back, what could not be saved. */
  note?: ReactNode;
  /** The checked answer the learner left for one of those two pages, shown again (read once, at mount). */
  kept?: CheckedLine | null;
  /** They are leaving for one of them. */
  onLeave?: (line: CheckedLine) => void;
  /** Nothing stands beside the work (a recording without a picture): it starts lower on a desktop. */
  mid?: boolean;
}

interface Result {
  al: AlignResult;
  cls: ClassifyResult;
  units: DiffUnit[];
  hinted: boolean;
  listens: ListenTally;
  once: boolean; // a first meeting, fully right after one play at 1×
}

/** A checked line, as much of it as its screen needs. */
export interface CheckedLine {
  answer: string;
  result: Result;
  retried: boolean;
}

export default function DictationPanel({ text, here, decoded, bestScore, player, onChecked, onRetry, onNext, options, notice, note, kept = null, onLeave, mid }: Props) {
  const [answer, setAnswer] = useState(() => kept?.answer ?? '');
  const [result, setResult] = useState<Result | null>(() => kept?.result ?? null);
  const [hint, setHint] = useState(false);
  const [nudge, setNudge] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // the decoder's own tokens: its annotations and the marks of the big sentence count words this way
  const targetRaw = useMemo(() => targetTokens(decoded, text), [decoded, text]);
  // Time of the check (0 = not checked). A ref, not just state: two checks in the same tick must not record twice.
  const checkedAtRef = useRef(kept ? 1 : 0);
  // same semantics as the main dictation: a retry is not a new attempt, a hinted answer is not "correct"
  const retriedRef = useRef(kept?.retried ?? false);

  const focusInput = () => {
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    if (!coarse) inputRef.current?.focus({ preventScroll: true });
  };
  useEffect(focusInput, []);

  const check = (reveal: boolean) => {
    if (result || checkedAtRef.current) return;
    if (!reveal && !normalizeText(answer)) {
      setNudge(true);
      inputRef.current?.focus();
      return;
    }
    checkedAtRef.current = Date.now();
    const answerRaw = splitWords(answer);
    const al = align(targetRaw, answerRaw);
    const cls = classify(decoded, al.ops, answerRaw, targetRaw);
    const units = buildDiff(targetRaw, answerRaw, al.ops);
    const { listens, fresh } = player.listenInfo();
    const once = fresh && !retriedRef.current && rightOnFirstListen({ score: al.score, hinted: hint, revealed: reveal, listens });
    setResult({ al, cls, units, hinted: hint, listens, once });
    setNudge(false);
    onChecked({
      score: al.score,
      seen: cls.seenPhenomena,
      missed: cls.missedPhenomena,
      retry: retriedRef.current,
      hinted: hint,
      total: al.total,
      matched: al.matched,
      extra: al.extra,
      revealed: reveal,
      listens,
      fresh,
      ...heardWords(al, targetRaw, answerRaw, !hint && !reveal),
    });
  };

  const leave = (e: MouseEvent) => {
    if (result && leavesPage(e)) onLeave?.({ answer, result, retried: retriedRef.current });
  };

  const retry = () => {
    checkedAtRef.current = 0;
    retriedRef.current = true;
    setResult(null);
    onRetry();
    requestAnimationFrame(() => inputRef.current?.focus());
    player.play();
  };

  // The answer lines and "Kiểm tra" are gone once checked: the result takes the focus (not a button, where a held Enter
  // would press it), so a screen reader starts there and the plain keys (Space, R, arrows) work.
  const checked = !!result;
  useEffect(() => {
    if (!checked) return;
    resultRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [checked]);

  // The shared practice keys (they work while typing). priority 1: while this panel is open its keys win over the
  // player's (same replay, but "skip" here is "xem đáp án" before the check and "Câu tiếp" after it).
  useShortcuts(
    {
      replay: () => (player.ready ? player.play() : false),
      slow: () => (player.ready ? player.play(true) : false),
      hint: () => (result || hint ? false : setHint(true)),
      skip: () => {
        if (!result) return check(true);
        if (tooSoonAfterCheck(checkedAtRef.current, Date.now())) return;
        onNext();
      },
    },
    { root: rootRef, priority: 1 },
  );
  const aria = { replay: useShortcutAria('replay'), slow: useShortcutAria('slow'), hint: useShortcutAria('hint') };

  // After the check, Enter anywhere on the page is "Câu tiếp" (as in Chép chính tả: a tap on a word of the sentence
  // takes the focus away from the result).
  const nextRef = useRef(onNext);
  useEffect(() => {
    nextRef.current = onNext;
  });
  useEffect(() => {
    if (!checked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || enterBlocked(e) || ownsEnter(e.target) || tooSoonAfterCheck(checkedAtRef.current, Date.now())) return;
      e.preventDefault();
      e.stopPropagation();
      nextRef.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [checked]);

  const typed = !!answer.trim();
  // one honey button at a time: "Nghe" until the line was heard or something is typed, then "Kiểm tra"
  const listenFirst = !result && !player.heard && !typed;
  const keys = (
    <>
      <PlayButton
        text=""
        variant={listenFirst ? 'key-go' : 'key'}
        label="Nghe"
        title="Nghe câu này trong video"
        disabled={!player.ready}
        playing={player.playing && !player.slow}
        onToggle={() => {
          player.toggle();
          refocusAnswer(inputRef.current);
        }}
        keyShortcuts={aria.replay}
      />
      <PlayButton
        text=""
        variant="key"
        icon={Turtle}
        label="Chậm"
        title={CONNECTED_SLOW_TITLE}
        disabled={!player.ready}
        playing={player.slow}
        onToggle={() => {
          player.toggle(true);
          refocusAnswer(inputRef.current);
        }}
        keyShortcuts={aria.slow}
      />
    </>
  );

  if (!result) {
    return (
      <div className="media-ex" ref={rootRef}>
        <SessionBody className="media-body" mid={mid}>
          {notice}
          <AnswerField
            id="media-dict-input"
            inputRef={inputRef}
            value={answer}
            onChange={(v) => {
              setAnswer(v);
              if (nudge) setNudge(false);
            }}
            onSubmit={() => check(false)}
            placeholder="Gõ lại những gì bạn nghe được"
          />
          {hint && (
            <p className="dict-hint" aria-live="polite">
              <span className="muted">Gợi ý:</span> <span className="respell">{makeHint(splitWords(text))}</span>
            </p>
          )}
          {nudge && (
            <p className="dict-nudge" role="status">
              Hãy gõ những gì bạn nghe được, dù chỉ vài từ.
            </p>
          )}
          <div className="sess-links">
            {!hint && (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setHint(true);
                  focusInput(); // this button is about to go, whoever pressed it
                }}
                aria-keyshortcuts={aria.hint}
              >
                <Icon icon={Lightbulb} size={18} />
                Gợi ý
              </button>
            )}
            <button type="button" className="link-btn" onClick={() => check(true)}>
              <Icon icon={Eye} size={18} />
              Chịu, xem đáp án
            </button>
            {options}
          </div>
          {bestScore !== undefined && <p className="meta dict-note">{tl`Lần cao nhất của câu này: ${Math.round(bestScore * 100)}%`}</p>}
          {note}
        </SessionBody>
        <SessionDock>
          {keys}
          <button type="button" className={'btn btn-lg dock-main ' + (typed ? 'btn-primary' : 'is-off')} onClick={() => check(false)} aria-keyshortcuts="Enter">
            Kiểm tra
          </button>
        </SessionDock>
      </div>
    );
  }

  return (
    <div className={'media-ex' + (text.length > LONG_LINE ? ' is-long' : '')} ref={rootRef}>
      <SessionBody className="media-body">
        {notice}
        <div className="dict-result" ref={resultRef} tabIndex={-1}>
          <CheckedSentence
            decoded={decoded}
            units={result.units}
            missedIds={result.cls.missedAnnotationIds}
            seen={result.cls.seenPhenomena}
            hinted={result.hinted}
            listens={result.listens}
            firstListen={result.once}
            onPlay={player.stop}
            note={result.al.score < 1 && result.al.score >= DONE_SCORE && <p className="meta dict-line">Gần đúng rồi, tính là đã xong</p>}
          />
          <div className="sess-links is-grid">
            <button type="button" className="link-btn" onClick={retry}>
              <Icon icon={RotateCcw} size={18} />
              Làm lại
            </button>
            <a className="link-btn" href={hrefFor('shadowing', { text, back: backParam('shadowing', here) })} onClick={leave}>
              <Icon icon={Mic} size={18} />
              Nói nhại câu này
            </a>
            <a className="link-btn" href={hrefFor('decoder', { text, back: backParam('decoder', here) })} onClick={leave}>
              <Icon icon={ScanText} size={18} />
              Giải mã câu này
            </a>
            {options}
          </div>
          {note}
        </div>
      </SessionBody>
      <SessionDock>
        {keys}
        <button
          type="button"
          className="btn btn-primary btn-lg dock-main"
          onClick={(e) => {
            // eslint-disable-next-line react-hooks/refs
            if (!clickTooSoon(checkedAtRef.current, Date.now(), e.detail)) onNext();
          }}
        >
          Câu tiếp
          <Icon icon={ArrowRight} size={19} />
        </button>
      </SessionDock>
    </div>
  );
}
