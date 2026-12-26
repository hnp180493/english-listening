// One sentence to write down: the answer lines and, once checked, the result; the keys and the next step in the dock.
// It returns a session's body and dock (components/session): the page wraps them in <SessionScreen>, the game's
// "Nhờ việc" in a <div className="sess-embed">.

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Lightbulb, RotateCcw, SkipForward } from 'lucide-react';
import { Icon } from '../../components/Icon';
import AnswerField from '../../components/session/AnswerField';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { align, type AlignResult } from '../../core/dictation/align';
import { classify, type ClassifyResult } from '../../core/dictation/classify';
import { buildDiff, type DiffUnit } from '../../core/dictation/diff';
import { spotsOf, type MissedSpot } from '../../core/dictation/goal';
import { heardWords } from '../../core/dictation/heardWords';
import { makeHint } from '../../core/dictation/hint';
import { rightOnFirstListen, type ListenKind, type ListenTally } from '../../core/dictation/listens';
import { normalizeText, splitWords } from '../../core/dictation/normalize';
import { speak, type SpeakVoice } from '../../core/tts';
import { annotationPlayback, snippetBrowserText } from '../../core/playback';
import { FEEL_REPLAY_MS, feelOn } from '../../core/feel';
import AiExplain from '../ai/AiExplain';
import { playSfx } from '../town/sfx';
import { inSentence, PHENOMENON_INFO } from '../../core/phenomena';
import type { Annotation, Phenomenon, Sentence } from '../../core/types';
import { chunksOf, dictationAudio, safeDecode, targetTokens } from './decodeCache';
import CheckedSentence from './CheckedSentence';
import { clickTooSoon } from './constants';
import FollowUps from './FollowUps';
import ListenKeys, { NoVoice } from './ListenControls';
import { useClipPlayer, type ClipSource } from './useClipPlayer';
import { isCoarsePointer, usePlayer } from './usePlayer';
import { useDictationKeys } from './useDictationKeys';
import { tl } from '../../i18n';

export interface CheckedInfo {
  score: number;
  seen: Phenomenon[];
  missed: Phenomenon[];
  hinted: boolean;
  total?: number; // AlignResult.total (target words)
  matched?: number; // AlignResult.matched (typo matches count as matched)
  extra?: number; // AlignResult.extra (extra words typed)
  revealed?: boolean; // "Chịu, xem đáp án"
  listens?: ListenTally; // plays before the check (whole-sentence dictation only; "Điền từ" leaves it out)
  words?: string[]; // the small words of the sentence, and those not heard (core/dictation/heardWords)
  lost?: string[];
  spots?: MissedSpot[]; // the places missed, for the end of the round (core/dictation/goal)
}

/** A checked sentence, as much of it as its screen needs (core/practice/keptAnswer). */
export interface CheckedExercise {
  answer: string;
  outcome: Outcome;
  heard: ListenTally | null;
  hinted: boolean;
}

interface Outcome {
  al: AlignResult;
  cls: ClassifyResult;
  units: DiffUnit[];
}

export interface ExerciseProps {
  sentence: Sentence;
  autoPlay: boolean;
  focusOnMount: boolean;
  onChecked: (info: CheckedInfo) => void;
  onNext: () => void;
  onRetry: () => void;
  onSkip: () => void;
  /** One muted line at the end of the work: when the sentence comes back, where it came from. */
  note?: ReactNode;
  /** The next step after the check ("Câu tiếp"). */
  nextLabel?: string;
  /** One muted line above the answer lines, before the check: why this item is here (Ôn tập). */
  lead?: ReactNode;
  /**
   * The learner already knew the words when this exercise started ("Làm lại câu này", an answer or hint shown
   * earlier, "Điền từ", their own sentence): one listen proves nothing, so no first-listen praise.
   */
  known?: boolean;
  /** Plays of this sentence before this mount that no check followed (read once, at mount). */
  heardBefore?: ListenTally;
  /** A play made before the check (replays of the shown answer are not reported). */
  onListen?: (kind: ListenKind) => void;
  /** "Gợi ý" was opened: the first letters are on screen. */
  onHint?: () => void;
  /** Who says the sentence (Ôn tập of a town episode line: its speaker, core/town/storyAudio); omitted = the app's voice. */
  voice?: SpeakVoice | null;
  /** The turn of the second voice (Ôn tập, a card that comes back: core/studyVoice); no effect without its clip. */
  secondVoice?: boolean;
  /** Never the paid AI voice (Ôn tập of a line of a Westbay job: the browser's voice, as in the city). */
  browserOnly?: boolean;
  /** A real person says it, in a video shown above the work (Ôn tập of a line of "Video thật"); null = the app's voice. */
  clip?: ClipSource | null;
  /** The checked sentence the learner left for Nói nhại or Giải mã câu, shown again (read once, at mount). */
  kept?: CheckedExercise | null;
  /** They are leaving for one of them. */
  onLeave?: (ex: CheckedExercise) => void;
  /** Inside a sheet that Esc closes (the town's "Nhờ việc"): Esc in the answer box is the sheet's. */
  escLeaves?: boolean;
}

export default function Exercise({
  sentence,
  autoPlay,
  focusOnMount,
  onChecked,
  onNext,
  onRetry,
  onSkip,
  note,
  lead,
  nextLabel = 'Câu tiếp',
  known = false,
  heardBefore,
  onListen,
  onHint,
  voice,
  secondVoice,
  browserOnly,
  clip = null,
  kept = null,
  onLeave,
  escLeaves,
}: ExerciseProps) {
  const decoded = useMemo(() => safeDecode(sentence.text), [sentence.text]);
  const targetRaw = useMemo(() => targetTokens(decoded, sentence.text), [decoded, sentence.text]);
  const chunks = useMemo(() => chunksOf(decoded, targetRaw), [decoded, targetRaw]);

  const [answer, setAnswer] = useState(() => kept?.answer ?? '');
  const [hintShown, setHintShown] = useState(() => !!kept?.hinted);
  const [nudge, setNudge] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(() => kept?.outcome ?? null);
  // plays made before the check (later replays of the shown answer are not part of the result)
  const [heard, setHeard] = useState<ListenTally | null>(() => kept?.heard ?? null);

  const rootRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  // Time of the check (0 = not checked). A ref, not just state: two checks in the same tick must not record two
  // attempts.
  const checkedAtRef = useRef(kept ? 1 : 0);
  const audio = useMemo(() => dictationAudio(sentence), [sentence]);
  const voicePlayer = usePlayer(audio, chunks, {
    // (a video that turns out not to play: the app's voice reads the line instead, unless it was answered meanwhile)
    autoPlay: autoPlay && !clip && !outcome,
    initial: heardBefore,
    voice,
    secondVoice,
    browserOnly,
    // only the plays before the check belong to the sentence's tally: the answer is on screen after it
    onListen: (kind) => {
      if (!checkedAtRef.current) onListen?.(kind);
    },
  });
  const player = useClipPlayer(voicePlayer, clip, autoPlay && !!clip);
  const { plays, listens } = player;
  const voicePlays = voicePlayer.plays;
  const clipAsked = clip?.asked ?? null;

  // "Âm thanh khi chấm bài" (core/feel, docs/motivation.md §4): the slow replay of the missed spot waits a moment
  // and is dropped when the learner plays something meanwhile (`voicePlays` counts every key; a video, from the press on) or leaves
  const feelTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(feelTimer.current), [voicePlays]);
  useEffect(() => {
    if (clipAsked) window.clearTimeout(feelTimer.current);
  }, [clipAsked]);
  const [feel, setFeel] = useState<'right' | 'wrong' | null>(null);
  const [slowSpot, setSlowSpot] = useState<Annotation | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (focusOnMount && !isCoarsePointer()) inputRef.current?.focus();
  }, [focusOnMount]);

  // ---------------------------------------------------------------- checking
  const check = (reveal = false) => {
    if (outcome || checkedAtRef.current) return;
    // punctuation-only / whitespace answers count as empty
    if (!normalizeText(answer) && !reveal) {
      setNudge(true);
      inputRef.current?.focus();
      return;
    }
    checkedAtRef.current = Date.now();
    const answerRaw = splitWords(answer);
    const al = align(targetRaw, answerRaw);
    const cls = classify(decoded, al.ops, answerRaw, targetRaw);
    const units = buildDiff(targetRaw, answerRaw, al.ops);
    const tally = listens();
    setOutcome({ al, cls, units });
    setHeard(tally);
    setNudge(false);
    // a short sound, and on a miss the first missed spot played again slowly in connected speech (core/feel)
    if (feelOn()) {
      const right = al.score >= 1;
      setFeel(right ? 'right' : 'wrong');
      const first = right && !known && rightOnFirstListen({ score: al.score, hinted: hintShown, listens: tally });
      playSfx(right ? (first ? 'first' : 'right') : 'wrong', true);
      const missed = !right && !reveal ? decoded.annotations.find((a) => a.id === cls.missedAnnotationIds[0]) : undefined;
      const speech = missed ? annotationPlayback(missed, decoded.segments) : null;
      if (missed && speech) {
        setSlowSpot(missed);
        window.clearTimeout(feelTimer.current);
        feelTimer.current = window.setTimeout(() => {
          player.stop(); // "Từng cụm" still going would say its next chunk over the replay
          void speak(speech, { mode: 'connected', slow: true, auto: true, browserText: snippetBrowserText(speech, missed.spoken), ...(voice ? { voice } : {}), ...(browserOnly ? { browserOnly } : {}) });
        }, FEEL_REPLAY_MS);
      }
    }
    onChecked({
      score: al.score,
      seen: cls.seenPhenomena,
      missed: cls.missedPhenomena,
      hinted: hintShown,
      total: al.total,
      matched: al.matched,
      extra: al.extra,
      revealed: reveal,
      listens: tally,
      spots: spotsOf(decoded.annotations, cls.missedAnnotationIds),
      ...heardWords(al, targetRaw, answerRaw, !hintShown && !reveal),
    });
  };

  // The answer lines and "Kiểm tra" are gone once checked: the result takes the focus (not a button, where a held
  // Enter would press it), so a screen reader starts there. Enter → next is useDictationKeys (window capture).
  const checked = !!outcome;
  useEffect(() => {
    if (!checked) return;
    resultRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [checked]);

  const showHint = () => {
    setHintShown(true);
    onHint?.();
  };
  useDictationKeys({ player, rootRef, checked, checkedAtRef, hint: hintShown ? undefined : showHint, onSkip, onNext });

  const hint = useMemo(() => makeHint(splitWords(sentence.text)), [sentence.text]);
  // one honey button at a time: "Nghe" until the learner has listened or typed, then "Kiểm tra"
  const typed = !!answer.trim();
  const listenFirst = plays === 0 && !typed;
  const firstListen = !!outcome && !known && rightOnFirstListen({ score: outcome.al.score, hinted: hintShown, listens: heard ?? undefined });

  if (!outcome) {
    return (
      <div className="dict-ex" ref={rootRef}>
        <SessionBody mid={!clip}>
          {clip?.stage}
          {lead && <div className="sess-lab">{lead}</div>}
          <NoVoice player={player} />
          <AnswerField
            id="dict-input"
            inputRef={inputRef}
            value={answer}
            onChange={(v) => {
              setAnswer(v);
              if (nudge) setNudge(false);
            }}
            onSubmit={() => check()}
            placeholder="Gõ lại những gì bạn nghe được"
            escLeaves={escLeaves}
          />
          {hintShown && (
            <p className="dict-hint" aria-live="polite">
              <span className="muted">Gợi ý:</span> <span className="respell">{hint}</span>
            </p>
          )}
          {nudge && (
            <p className="dict-nudge" role="status">
              Hãy gõ những gì bạn nghe được, dù chỉ vài từ.{' '}
              <button type="button" className="dict-link" onClick={() => check(true)}>
                Chịu, xem đáp án
              </button>
            </p>
          )}
          <div className="sess-links">
            {!hintShown && (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  showHint();
                  if (!isCoarsePointer()) inputRef.current?.focus({ preventScroll: true }); // this button is about to go, whoever pressed it
                }}
              >
                <Icon icon={Lightbulb} size={18} />
                Gợi ý
              </button>
            )}
            <button type="button" className="link-btn" onClick={onSkip}>
              <Icon icon={SkipForward} size={18} />
              Bỏ qua
            </button>
          </div>
          {note && <p className="meta dict-note">{note}</p>}
        </SessionBody>
        <SessionDock>
          <ListenKeys player={player} go={listenFirst} box={() => inputRef.current} />
          <button type="button" className={'btn btn-lg dock-main ' + (typed ? 'btn-primary' : 'is-off')} onClick={() => check()} aria-keyshortcuts="Enter">
            Kiểm tra
          </button>
        </SessionDock>
      </div>
    );
  }

  return (
    <div className="dict-ex" ref={rootRef}>
      <SessionBody>
        {clip?.stage}
        <div className={'dict-result' + (feel ? ` dict-feel-${feel}` : '')} ref={resultRef} tabIndex={-1}>
          <CheckedSentence
            decoded={decoded}
            units={outcome.units}
            vi={sentence.vi}
            missedIds={outcome.cls.missedAnnotationIds}
            seen={outcome.cls.seenPhenomena}
            hinted={hintShown}
            listens={heard}
            firstListen={firstListen}
            onPlay={() => {
              window.clearTimeout(feelTimer.current);
              player.stop();
            }}
            note={slowSpot && <p className="meta dict-line">{tl`Mình phát chậm lại chỗ bạn hụt: “${slowSpot.original.replace(/[.,!?;:]+$/, '')}”. Nghe kỹ chỗ ${inSentence(PHENOMENON_INFO[slowSpot.type].label)}.`}</p>}
          />
          <div className="sess-links is-grid">
            <button type="button" className="link-btn" onClick={onRetry}>
              <Icon icon={RotateCcw} size={18} />
              Làm lại
            </button>
            {outcome.al.score < 1 && <FollowUps sentence={sentence} onLeave={() => onLeave?.({ answer, outcome, heard, hinted: hintShown })} />}
            {outcome.cls.errors.length > 0 && <AiExplain text={sentence.text} typed={answer} units={outcome.units} annotations={decoded.annotations} />}
          </div>
          {note && <p className="meta dict-note">{note}</p>}
        </div>
      </SessionBody>
      <SessionDock>
        <ListenKeys player={player} checked />
        <button
          type="button"
          className="btn btn-primary btn-lg dock-main"
          onClick={(e) => {
            // eslint-disable-next-line react-hooks/refs
            if (!clickTooSoon(checkedAtRef.current, Date.now(), e.detail)) onNext();
          }}
        >
          {nextLabel}
          <Icon icon={ArrowRight} size={19} />
        </button>
      </SessionDock>
    </div>
  );
}
