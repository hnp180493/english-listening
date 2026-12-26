import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowRight, Lightbulb, RotateCcw, SkipForward } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { refocusAnswer } from '../../components/session/refocusAnswer';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { buildCloze, clozeBlanks, clozeDiff, gradeCloze, type ClozeOutcome } from '../../core/dictation/cloze';
import { spotsOf } from '../../core/dictation/goal';
import { makeHint } from '../../core/dictation/hint';
import { normalizeText, splitWords } from '../../core/dictation/normalize';
import type { Phenomenon, Sentence } from '../../core/types';
import { chunksOf, dictationAudio, safeDecode, targetTokens } from './decodeCache';
import type { CheckedInfo } from './Exercise';
import CheckedSentence from './CheckedSentence';
import { clickTooSoon } from './constants';
import FollowUps from './FollowUps';
import ListenKeys, { NoVoice } from './ListenControls';
import { isCoarsePointer, usePlayer } from './usePlayer';
import { useDictationKeys } from './useDictationKeys';
import { tl, tr } from '../../i18n';

const MAX_BLANK_CHARS = 80;

/** A checked sentence, as much of it as its screen needs (core/practice/keptAnswer). */
export interface CheckedCloze {
  answers: string[];
  outcome: ClozeOutcome;
  hinted: boolean;
}

export interface ClozeExerciseProps {
  sentence: Sentence;
  focus: Phenomenon | null;
  autoPlay: boolean;
  focusOnMount: boolean;
  onChecked: (info: CheckedInfo) => void;
  onNext: () => void;
  onRetry: () => void;
  onSkip: () => void;
  /** One muted line at the end of the work. */
  note?: ReactNode;
  /** The checked sentence the learner left for Nói nhại or Giải mã câu, shown again (read once, at mount). */
  kept?: CheckedCloze | null;
  /** They are leaving for one of them. */
  onLeave?: (ex: CheckedCloze) => void;
}

function blanksTitle(o: ClozeOutcome): string {
  if (o.score >= 1) return tr('Đúng hết!');
  return o.verdicts.every((v) => v === 'empty') ? tr('Đáp án') : tl`Sai ${o.total - o.correct} chỗ`;
}

/** "Điền từ": the sentence is visible except the words where connected speech happens. */
export default function ClozeExercise({
  sentence,
  focus,
  autoPlay,
  focusOnMount,
  onChecked,
  onNext,
  onRetry,
  onSkip,
  note,
  kept = null,
  onLeave,
}: ClozeExerciseProps) {
  const decoded = useMemo(() => safeDecode(sentence.text), [sentence.text]);
  const targetRaw = useMemo(() => targetTokens(decoded, sentence.text), [decoded, sentence.text]);
  const chunks = useMemo(() => chunksOf(decoded, targetRaw), [decoded, targetRaw]);
  const units = useMemo(() => buildCloze(decoded, { focus }), [decoded, focus]);
  const blanks = useMemo(() => clozeBlanks(units), [units]);
  const allFallback = blanks.length > 0 && blanks.every((b) => b.fallback);

  const [answers, setAnswers] = useState<string[]>(() => kept?.answers ?? blanks.map(() => ''));
  const [hintShown, setHintShown] = useState(() => !!kept?.hinted);
  const [nudge, setNudge] = useState(false);
  const [outcome, setOutcome] = useState<ClozeOutcome | null>(() => kept?.outcome ?? null);

  const rootRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const audio = useMemo(() => dictationAudio(sentence), [sentence]);
  const player = usePlayer(audio, chunks, { autoPlay });
  const { plays } = player;

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  /** The first blank still empty (all filled: the first). */
  const emptyBlank = () => inputsRef.current[Math.max(0, answers.findIndex((a) => !normalizeText(a)))];
  useEffect(() => {
    if (focusOnMount && !isCoarsePointer()) inputsRef.current[0]?.focus();
  }, [focusOnMount]);

  const checkedAtRef = useRef(kept ? 1 : 0);
  const check = (reveal = false) => {
    if (outcome || checkedAtRef.current) return;
    if (!reveal && answers.every((a) => !normalizeText(a))) {
      setNudge(true);
      inputsRef.current[0]?.focus();
      return;
    }
    checkedAtRef.current = Date.now();
    const g = gradeCloze(units, answers, decoded.annotations);
    setOutcome(g);
    setNudge(false);
    onChecked({ score: g.score, seen: g.seen, missed: g.missed, hinted: hintShown, revealed: reveal, spots: spotsOf(decoded.annotations, g.missedAnnotationIds) });
  };

  // the result takes the focus once checked (Exercise.tsx says why); Enter → next is useDictationKeys
  const checked = !!outcome;
  useEffect(() => {
    if (!checked) return;
    resultRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [checked]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>, k: number) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    if (outcome) return;
    e.preventDefault();
    if (e.repeat) return;
    // Enter moves to the next empty blank; on the last one (or Ctrl+Enter) it checks
    if (!e.ctrlKey && !e.metaKey) {
      for (let j = k + 1; j < blanks.length; j++) {
        if (!normalizeText(answers[j] ?? '')) {
          inputsRef.current[j]?.focus();
          return;
        }
      }
    }
    check();
  };

  useDictationKeys({ player, rootRef, checked, checkedAtRef, hint: hintShown ? undefined : () => setHintShown(true), onSkip, onNext });

  // one honey button at a time: "Nghe" until the learner has listened or typed, then "Kiểm tra"
  const typed = answers.some((a) => !!a.trim());
  const listenFirst = plays === 0 && !typed;

  if (blanks.length === 0) {
    return (
      <div className="dict-ex" ref={rootRef}>
        <SessionBody mid>
          <p className="muted">Không tạo được chỗ trống nào cho câu này. Sang câu khác nhé.</p>
        </SessionBody>
        <SessionDock>
          <button type="button" className="btn btn-primary btn-lg dock-main" onClick={onSkip}>
            Câu tiếp
            <Icon icon={ArrowRight} size={19} />
          </button>
        </SessionDock>
      </div>
    );
  }

  if (!outcome) {
    return (
      <div className="dict-ex" ref={rootRef}>
        <SessionBody>
          <NoVoice player={player} />
          <p className="sess-lab" id="dict-cz-label">
            {allFallback
              ? tl`Điền ${blanks.length} chỗ trống: những từ nhỏ bị đọc lướt`
              : tl`Điền ${blanks.length} chỗ trống: chỗ âm bị nối, nuốt hoặc biến đổi`}
          </p>
          <p className="dict-cz" lang="en" role="group" aria-labelledby="dict-cz-label">
            {units.map((u) => {
              if (u.kind === 'text') {
                return (
                  <span key={`t${u.index}`} className={'dict-cz-word' + (u.glued ? ' is-glued' : '')} lang="en">
                    {u.raw}
                  </span>
                );
              }
              const k = u.id;
              return (
                <span key={`b${u.id}`} className={'dict-cz-slot' + (u.glued ? ' is-glued' : '')}>
                  {u.lead && <span className="dict-cz-punct">{u.lead}</span>}
                  <input
                    ref={(el) => {
                      inputsRef.current[k] = el;
                    }}
                    className="dict-cz-input"
                    style={{ width: `${Math.min(20, Math.max(2.6, u.target.length * 0.9 + 0.6)).toFixed(1)}ch` }}
                    value={answers[k] ?? ''}
                    onChange={(e) => {
                      const v = e.target.value;
                      setAnswers((prev) => prev.map((x, j) => (j === k ? v : x)));
                      if (nudge) setNudge(false);
                    }}
                    onKeyDown={(e) => onKeyDown(e, k)}
                    maxLength={MAX_BLANK_CHARS}
                    placeholder={hintShown ? makeHint(splitWords(u.target)) : ''}
                    aria-label={tl`Chỗ trống ${k + 1}/${blanks.length}`}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    enterKeyHint={k === blanks.length - 1 ? 'done' : 'next'}
                  />
                  {u.trail && <span className="dict-cz-punct">{u.trail}</span>}
                </span>
              );
            })}
          </p>
          {nudge && (
            <p className="dict-nudge" role="status">
              Hãy điền ít nhất một chỗ trống.{' '}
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
                onClick={(e) => {
                  setHintShown(true);
                  refocusAnswer(emptyBlank());
                  // pressed by key: this button is about to go, on to the first blank still empty
                  if (e.detail === 0 && !isCoarsePointer()) emptyBlank()?.focus({ preventScroll: true });
                }}
              >
                <Icon icon={Lightbulb} size={18} />
                Gợi ý chữ cái đầu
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
          <ListenKeys player={player} go={listenFirst} box={emptyBlank} />
          <button type="button" className={'btn btn-lg dock-main ' + (typed ? 'btn-primary' : 'is-off')} onClick={() => check()} aria-keyshortcuts="Control+Enter">
            Kiểm tra
          </button>
        </SessionDock>
      </div>
    );
  }

  return (
    <div className="dict-ex" ref={rootRef}>
      <SessionBody>
        <div className="dict-result" ref={resultRef} tabIndex={-1}>
          <CheckedSentence
            decoded={decoded}
            units={clozeDiff(targetRaw, units, answers)}
            vi={sentence.vi}
            missedIds={outcome.missedAnnotationIds}
            seen={outcome.seen}
            hinted={hintShown}
            title={blanksTitle(outcome)}
            sub={[tl`đúng ${outcome.correct}/${outcome.total} chỗ trống`, hintShown ? tr('có dùng gợi ý') : ''].filter(Boolean).join(', ')}
            asked={outcome.verdicts.every((v) => v === 'empty')}
            onPlay={player.stop}
            praise={
              <>
                Thử chế độ <b>Cả câu</b> để thử thách hơn.
              </>
            }
          />
          <div className="sess-links is-grid">
            <button type="button" className="link-btn" onClick={onRetry}>
              <Icon icon={RotateCcw} size={18} />
              Làm lại
            </button>
            {outcome.score < 1 && <FollowUps sentence={sentence} onLeave={() => onLeave?.({ answers, outcome, hinted: hintShown })} />}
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
