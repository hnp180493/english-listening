import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Lightbulb, SkipForward, TriangleAlert } from 'lucide-react';
import { Icon } from '../../components/Icon';
import SpokenSentence from '../../components/SpokenSentence';
import { align, type AlignResult } from '../../core/dictation/align';
import { classify, type ClassifyResult } from '../../core/dictation/classify';
import { buildDiff, type DiffUnit } from '../../core/dictation/diff';
import { makeHint } from '../../core/dictation/hint';
import { listensLabelVi, rightOnFirstListen, type ListenKind, type ListenTally } from '../../core/dictation/listens';
import { normalizeText, splitWords } from '../../core/dictation/normalize';
import { speak, type SpeakVoice } from '../../core/tts';
import { annotationPlayback, snippetBrowserText } from '../../core/playback';
import { FEEL_REPLAY_MS, feelOn } from '../../core/feel';
import { playSfx } from '../town/sfx';
import type { Phenomenon, Sentence } from '../../core/types';
import { chunksOf, dictationAudio, safeDecode, targetTokens } from './decodeCache';
import DiffView from './DiffView';
import FollowUps from './FollowUps';
import ListenControls, { CarefulListen } from './ListenControls';
import { ResultActions, Verdict, type Tone } from './ResultParts';
import { isCoarsePointer, usePlayer } from './usePlayer';
import { useDictationKeys } from './useDictationKeys';
import WhyWrong, { AnnotationCard, PhenomenonChips } from './WhyWrong';
import { tl } from '../../i18n';

const MAX_ANSWER_CHARS = 400;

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
  /** The card's top row (the session goal bar). */
  top?: ReactNode;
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
  /** Never the paid AI voice (Ôn tập of a line of a Westbay job: the browser's voice, as in the city). */
  browserOnly?: boolean;
}

export default function Exercise({
  sentence,
  autoPlay,
  focusOnMount,
  onChecked,
  onNext,
  onRetry,
  onSkip,
  top,
  known = false,
  heardBefore,
  onListen,
  onHint,
  voice,
  browserOnly,
}: ExerciseProps) {
  const decoded = useMemo(() => safeDecode(sentence.text), [sentence.text]);
  const targetRaw = useMemo(() => targetTokens(decoded, sentence.text), [decoded, sentence.text]);
  const chunks = useMemo(() => chunksOf(decoded, targetRaw), [decoded, targetRaw]);

  const [answer, setAnswer] = useState('');
  const [hintShown, setHintShown] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  // plays made before the check (later replays of the shown answer are not part of the result)
  const [heard, setHeard] = useState<ListenTally | null>(null);
  const [activeAnn, setActiveAnn] = useState<string | null>(null);

  const rootRef = useRef<HTMLElement>(null);
  // Time of the check (0 = not checked). A ref, not just state: two checks in the same tick must not record two
  // attempts.
  const checkedAtRef = useRef(0);
  const audio = useMemo(() => dictationAudio(sentence), [sentence]);
  const player = usePlayer(audio, chunks, {
    autoPlay,
    initial: heardBefore,
    voice,
    browserOnly,
    // only the plays before the check belong to the sentence's tally: the answer is on screen after it
    onListen: (kind) => {
      if (!checkedAtRef.current) onListen?.(kind);
    },
  });
  const { canSpeak, plays, listens, play, stop } = player;

  // "Âm thanh khi chấm bài" (core/feel, docs/motivation.md §4): the slow replay of the missed spot waits a moment
  const feelTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(feelTimer.current), []);
  const [feel, setFeel] = useState<'right' | 'wrong' | null>(null);
  const [slowSpot, setSlowSpot] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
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
    setActiveAnn(cls.missedAnnotationIds[0] ?? null);
    // a short sound, and on a miss the first missed spot played again slowly in connected speech (core/feel)
    if (feelOn()) {
      const right = al.score >= 1;
      setFeel(right ? 'right' : 'wrong');
      const first = right && !known && rightOnFirstListen({ score: al.score, hinted: hintShown, listens: tally });
      playSfx(right ? (first ? 'first' : 'right') : 'wrong', true);
      const missed = !right && !reveal ? decoded.annotations.find((a) => a.id === cls.missedAnnotationIds[0]) : undefined;
      const speech = missed ? annotationPlayback(missed, decoded.segments) : null;
      if (missed && speech) {
        setSlowSpot(missed.original);
        window.clearTimeout(feelTimer.current);
        feelTimer.current = window.setTimeout(() => {
          void speak(speech, { mode: 'connected', slow: true, auto: true, browserText: snippetBrowserText(speech, missed.spoken), ...(voice ? { voice } : {}), ...(browserOnly ? { browserOnly } : {}) });
        }, FEEL_REPLAY_MS);
      }
    }
    // the "Kiểm tra" button disappears: keep focus on the input so Enter → next sentence works
    if (!isCoarsePointer()) inputRef.current?.focus({ preventScroll: true });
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
    });
  };

  // Enter after the check is handled by useDictationKeys (window capture): focus may have left this box.
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    if (outcome) return;
    e.preventDefault();
    if (e.repeat) return; // a held Enter must not check AND advance in one go
    check();
  };

  const showHint = () => {
    setHintShown(true);
    onHint?.();
  };
  useDictationKeys({ player, rootRef, checked: !!outcome, checkedAtRef, hint: hintShown ? undefined : showHint, onSkip, onNext });

  const hint = useMemo(() => makeHint(targetRaw), [targetRaw]);
  const activeAnnotation = decoded.annotations.find((a) => a.id === activeAnn) ?? null;
  const scorePct = outcome ? Math.round(outcome.al.score * 100) : 0;
  const tone: Tone = !outcome ? 'ok' : outcome.al.score >= 1 ? 'ok' : outcome.al.score >= 0.6 ? 'warn' : 'bad';
  // one primary action at a time: "Nghe" until the learner has listened or typed, then "Kiểm tra"
  const listenFirst = plays === 0 && !answer.trim();
  const heardLabel = listensLabelVi(heard);
  const firstListen = !!outcome && !known && rightOnFirstListen({ score: outcome.al.score, hinted: hintShown, listens: heard ?? undefined });
  const verdict = !outcome
    ? ''
    : firstListen
      ? 'Nghe 1 lần là đúng!'
      : outcome.al.score >= 1
        ? 'Chính xác!'
        : outcome.al.score >= 0.8
          ? 'Gần đúng rồi'
          : outcome.al.score >= 0.5
            ? 'Nghe được một nửa'
            : 'Câu này khó, nghe lại từng cụm nhé';

  return (
    <article className="card dict-ex" ref={rootRef}>
      {top}

      <ListenControls player={player} emphasis={listenFirst && !outcome} />

      <div className="dict-answer">
        <label htmlFor="dict-input" className="field-label">
          Gõ lại những gì bạn nghe được
        </label>
        <div className="dict-answer-row">
          <input
            id="dict-input"
            ref={inputRef}
            className={'input dict-input' + (outcome ? ' is-checked' : '')}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (nudge) setNudge(false);
            }}
            onKeyDown={onKeyDown}
            readOnly={!!outcome}
            maxLength={MAX_ANSWER_CHARS}
            placeholder="Ví dụ: I'm gonna get it…"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint={outcome ? 'next' : 'done'}
            lang="en"
          />
          {!outcome && (
            <button
              type="button"
              className={'btn btn-lg dict-check' + (listenFirst ? '' : ' btn-primary')}
              onClick={() => check()}
              aria-keyshortcuts="Enter"
            >
              Kiểm tra
            </button>
          )}
        </div>
        {hintShown && !outcome && (
          <div className="callout dict-hint" aria-live="polite">
            <Icon icon={Lightbulb} size={16} />
            <div>
              <span className="muted">Gợi ý:</span> <span className="respell dict-hint-text">{hint}</span>
            </div>
          </div>
        )}
        {nudge && (
          <div className="callout callout-warn dict-nudge">
            <Icon icon={TriangleAlert} size={16} />
            <div>
              Hãy gõ những gì bạn nghe được, dù chỉ vài từ.{' '}
              <button type="button" className="dict-link" onClick={() => check(true)}>
                Chịu, xem đáp án
              </button>
            </div>
          </div>
        )}
        {!outcome && (
          <div className="dict-tools">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={showHint}
              disabled={hintShown}
            >
              <Icon icon={Lightbulb} size={15} />
              Gợi ý
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onSkip}>
              <Icon icon={SkipForward} size={15} />
              Bỏ qua
            </button>
          </div>
        )}
      </div>

      {outcome && (
        <div className={'dict-result' + (feel ? ` dict-feel-${feel}` : '')} aria-live="polite">
          <Verdict
            tone={tone}
            pct={scorePct}
            title={verdict}
            sub={
              <>
                {tl`Đúng ${outcome.al.matched}/${outcome.al.total} từ`}
                {outcome.al.extra > 0 ? tl` · thừa ${outcome.al.extra} từ` : ''}
                {hintShown ? ' · có dùng gợi ý' : ''}
                {heardLabel && !firstListen ? ` · ${heardLabel}` : ''}
              </>
            }
          />

          {slowSpot && <p className="dict-feel-note">{tl`Mình phát chậm lại chỗ bạn hụt: “${slowSpot}”. Nghe kỹ chỗ nối âm nhé.`}</p>}

          <DiffView units={outcome.units} vi={sentence.vi} />

          <WhyWrong
            cls={outcome.cls}
            annotations={decoded.annotations}
            segments={decoded.segments}
            activeId={activeAnn}
            onPlayStart={stop}
            ai={{ text: sentence.text, typed: answer, units: outcome.units }}
          />

          {outcome.al.score < 1 && <FollowUps sentence={sentence} />}

          {decoded.tokens.length > 0 && (
            <section className="dict-spoken">
              <div className="dict-spoken-head">
                <h3 className="dict-h3">Câu này được nói như thế nào</h3>
                <span className="dict-small">Bấm chỗ tô màu để xem giải thích</span>
              </div>
              <div className="panel dict-spoken-box">
                <SpokenSentence
                  result={decoded}
                  compact
                  activeAnnotationId={activeAnn}
                  onAnnotationClick={setActiveAnn}
                  onAnnotationClose={() => setActiveAnn(null)}
                />
              </div>
              <CarefulListen player={player} />
              {/* a missed spot already has its card under "Vì sao bạn nghe sai?": don't repeat it here */}
              {activeAnnotation && !outcome.cls.missedAnnotationIds.includes(activeAnnotation.id) && (
                <AnnotationCard a={activeAnnotation} active onPlayStart={stop} segments={decoded.segments} />
              )}
              {!activeAnnotation && outcome.cls.seenPhenomena.length > 0 && (
                <PhenomenonChips list={outcome.cls.seenPhenomena} />
              )}
            </section>
          )}

          <ResultActions canSpeak={canSpeak} onReplay={() => void play('normal', false)} onRetry={onRetry} onNext={onNext} />
        </div>
      )}
    </article>
  );
}
