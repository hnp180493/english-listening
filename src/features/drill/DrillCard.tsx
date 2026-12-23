// One phrase card: listen, type it (or pick it out of four), then grade yourself. It returns a session's body and dock
// (components/session) as siblings: the page around it renders the <SessionScreen>. Used by Cụm từ and by Ôn tập.

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Eye, Turtle } from 'lucide-react';
import BigSentence from '../../components/BigSentence';
import { Icon } from '../../components/Icon';
import PlayButton from '../../components/PlayButton';
import AnswerField from '../../components/session/AnswerField';
import ChoiceList from '../../components/session/ChoiceList';
import { refocusAnswer } from '../../components/session/refocusAnswer';
import SelfGrade from '../../components/session/SelfGrade';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import Verdict from '../../components/session/Verdict';
import { inOpenPopover } from '../../components/popoverFocus';
import { keepHeld, useShortcutAria, useShortcuts } from '../../components/useShortcuts';
import { WordByWord } from '../../components/WordByWord';
import { GRADES, newCard, previewIntervals, type CardState, type Grade } from '../../core/srs';
import { speakableFor } from '../../core/decoder';
import { PHENOMENON_INFO } from '../../core/phenomena';
import { CAREFUL_ARIA, CAREFUL_LABEL, CAREFUL_RATE, CAREFUL_TITLE, CONNECTED_SLOW_RATE, CONNECTED_SLOW_TITLE, CONNECTED_TITLE, naturalRate } from '../../core/playback';
import { isSecondVoiceTurn, secondVoiceFor } from '../../core/studyVoice';
import { speak, stopSpeaking } from '../../core/tts';
import type { Chunk, Phenomenon } from '../../core/types';
import { clickTooSoon, tooSoonAfterCheck } from '../dictation/constants';
import { enterBlocked, ownsEnter } from '../dictation/useDictationKeys';
import type { CardKind } from './choice';
import { GRADE_LABEL } from './labels';
import { citationText, isGuessCorrect, splitHighlight } from './match';
import { phraseResult, phraseSize, slipMarks } from './phrase';
import { asIs, tl, tr } from '../../i18n';

type Outcome = 'correct' | 'wrong' | 'skipped';

export interface DrillCardProps {
  chunk: Chunk;
  state?: CardState;
  /** "type" = nghe cụm → gõ; "choose" = nghe câu → chọn cụm trong 4 lựa chọn. */
  kind: CardKind;
  /** Options for a "choose" card (answer included). Ignored for "type". */
  options?: readonly Chunk[] | null;
  /** Card is not due: grading is practice only, the schedule does not change. */
  extra?: boolean;
  showIpa: boolean;
  autoPlay: boolean;
  onGrade: (g: Grade) => void;
  /** One muted line above the question: why the card is here (Ôn tập). Gone once it is answered. */
  lead?: ReactNode;
  /** One muted line under the question, gone once it is answered. */
  note?: ReactNode;
}

function isTypingTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  const tag = t.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
}

/**
 * Keys pressed inside an open popover, the app nav or any dialog (e.g. the mobile nav drawer) are not drill shortcuts.
 */
function inPopover(t: EventTarget | null): boolean {
  if (t instanceof Element && (inOpenPopover(t) || t.closest('nav, [role="dialog"]'))) return true;
  // A modal (e.g. the nav drawer) is open but focus has left it: the card is
  // behind the modal, so its shortcuts must not fire either.
  const modal = typeof document !== 'undefined' ? document.querySelector('[aria-modal="true"]') : null;
  return !!modal && !(t instanceof Node && modal.contains(t));
}

/** "T bật (giọng Mỹ)" → "T bật": three names share the verdict's line on a phone. */
const shortName = (p: Phenomenon) => tr(PHENOMENON_INFO[p]?.label ?? p).replace(/ \(.+\)$/, '');

const hasKeyboard = () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: fine)').matches;

export default function DrillCard({ chunk, state, kind, options, extra = false, showIpa, autoPlay, onGrade, lead, note }: DrillCardProps) {
  const choices = kind === 'choose' && options && options.length > 1 ? options : null;
  const choose = choices !== null;
  const [guess, setGuess] = useState('');
  const [nudge, setNudge] = useState(false);
  const [picked, setPicked] = useState<Chunk | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [revealedAt, setRevealedAt] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const askRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // One grade per card: blocks double clicks / repeated keys before the parent re-renders.
  const gradedRef = useRef(false);

  const revealed = outcome !== null;
  const suggested: Grade = outcome === 'correct' ? 'good' : 'again';
  // The example sentence as it is really said (connected: "I'm gonna call her tonight."), like the chunk's own
  // ttsText. In "choose" the learner must hear WHICH chunk is in the sentence: the written text read like a
  // newsreader ("going to" in full) would give it away and train the wrong ear.
  const exampleAudio = useMemo(() => (chunk.example ? speakableFor(chunk.example) : ''), [chunk.example]);
  // every other time the card comes back a man says it, where that clip is made (core/studyVoice)
  const again = isSecondVoiceTurn(state?.reps ?? 0);
  const phraseVoice = useMemo(() => secondVoiceFor('connected', chunk.ttsText, again), [chunk.ttsText, again]);
  const exampleVoice = useMemo(() => (exampleAudio ? secondVoiceFor('connected', exampleAudio, again) : undefined), [exampleAudio, again]);
  /** What "Nghe" says before the answer: the phrase, or the whole sentence for "choose". */
  const frontAudio = choose ? exampleAudio : chunk.ttsText;
  const nowAudio = revealed ? chunk.ttsText : frontAudio;
  const frontVoice = choose ? exampleVoice : phraseVoice;
  const nowVoice = revealed ? phraseVoice : frontVoice;

  // Play the prompt when a new card appears (only after the learner has interacted).
  useEffect(() => {
    if (autoPlay) void speak(frontAudio, { rate: naturalRate(), mode: 'connected', voice: frontVoice });
    return () => stopSpeaking();
  }, [autoPlay, frontAudio, frontVoice]);

  // The answer lines or the first choice take the focus where there is a real keyboard. Elsewhere the question does: a
  // field would open the phone's keyboard over the card before anything was heard.
  useEffect(() => {
    const el = !hasKeyboard() ? askRef.current : choose ? rootRef.current?.querySelector<HTMLElement>('.sess-choice') : inputRef.current;
    el?.focus({ preventScroll: true });
  }, [choose]);

  // After revealing: focus the suggested grade so Enter accepts it.
  useEffect(() => {
    if (!revealed) return;
    rootRef.current?.querySelector<HTMLElement>('.sess-grade-btn.btn-primary')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [revealed]);

  const submitGrade = useCallback(
    (g: Grade) => {
      if (gradedRef.current) return;
      gradedRef.current = true;
      onGrade(g);
    },
    [onGrade],
  );

  const reveal = useCallback((v: Outcome) => {
    setRevealedAt(Date.now());
    setOutcome(v);
  }, []);

  const choosePick = useCallback(
    (o: Chunk) => {
      setPicked(o);
      reveal(o.id === chunk.id ? 'correct' : 'wrong');
    },
    [chunk.id, reveal],
  );

  // The shared practice keys (they work while typing): replay = "Nghe", slow = the same, slower and still connected,
  // careful = "Rõ từng từ" after the answer, skip = "Không biết, xem đáp án", then the suggested grade (as Enter).
  useShortcuts(
    {
      replay: () => void speak(nowAudio, { rate: naturalRate(), mode: 'connected', voice: nowVoice }),
      slow: () => void speak(nowAudio, { rate: CONNECTED_SLOW_RATE, mode: 'connected', slow: true, voice: nowVoice }),
      careful: () => (revealed ? void speak(citationText(chunk.written), { rate: CAREFUL_RATE, mode: 'careful' }) : false),
      skip: () => {
        if (!revealed) reveal('skipped');
        else if (!tooSoonAfterCheck(revealedAt, Date.now())) submitGrade(suggested);
      },
    },
    { root: rootRef },
  );
  const aria = { replay: useShortcutAria('replay'), slow: useShortcutAria('slow'), careful: useShortcutAria('careful'), skip: useShortcutAria('skip') };

  // Keyboard: R nghe lại · C câu ví dụ · 1–4 chọn / chấm · Shift+Enter xem đáp án · Enter chấm theo gợi ý, wherever a
  // tap on "Nghe" left the focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (inPopover(e.target)) return;
      // A held-down key (Enter from submitting, a digit from choosing) must not also grade.
      if (e.repeat) {
        if (e.key === 'Enter' || (!isTypingTarget(e.target) && (e.key === ' ' || /^[1-4]$/.test(e.key)))) e.preventDefault();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!revealed && e.key === 'Enter' && e.shiftKey) {
        e.preventDefault();
        reveal('skipped');
        return;
      }
      if (revealed && e.key === 'Enter' && !enterBlocked(e) && !ownsEnter(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        if (!tooSoonAfterCheck(revealedAt, Date.now())) submitGrade(suggested);
        return;
      }
      if (isTypingTarget(e.target)) return;
      const key = e.key.toLowerCase();
      if (key === 'r') {
        e.preventDefault();
        void speak(nowAudio, { rate: naturalRate(), mode: 'connected', voice: nowVoice });
        return;
      }
      if (key === 'c' && exampleAudio) {
        e.preventDefault();
        void speak(exampleAudio, { rate: naturalRate(), mode: 'connected', voice: exampleVoice });
        return;
      }
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx < 0) return;
      // stopped here, as Enter: a grade shows the next card at once, and its own listener would take the same digit
      if (revealed) {
        e.preventDefault();
        e.stopPropagation();
        keepHeld(e); // (held on, it is not typed into the next card)
        submitGrade(GRADES[idx]);
      } else if (choices?.[idx]) {
        e.preventDefault();
        e.stopPropagation();
        choosePick(choices[idx]);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [revealed, revealedAt, suggested, submitGrade, reveal, choosePick, choices, nowAudio, exampleAudio, nowVoice, exampleVoice]);

  const previews = useMemo(
    () => (revealed && !extra ? previewIntervals(state ?? newCard(chunk.id, revealedAt), revealedAt) : null),
    [revealed, extra, state, chunk.id, revealedAt],
  );

  const highlight = useMemo(
    () => splitHighlight(chunk.example, [chunk.written, chunk.spoken, chunk.ttsText]),
    [chunk.example, chunk.written, chunk.spoken, chunk.ttsText],
  );
  const phrase = useMemo(() => phraseResult(chunk), [chunk]);

  const typed = guess.trim() !== '';
  const check = () => {
    if (revealed) return;
    if (!typed) {
      setNudge(true);
      inputRef.current?.focus();
      return;
    }
    reveal(isGuessCorrect(guess, chunk) ? 'correct' : 'wrong');
  };

  if (!revealed) {
    return (
      <div className="drill-ex" ref={rootRef} onClick={(e) => e.target instanceof Element && e.target.closest('.play-btn') && refocusAnswer()}>
        <SessionBody mid>
          {lead && <div className="sess-lab">{lead}</div>}
          <h2 className="sess-ask drill-ask" ref={askRef} tabIndex={-1}>
            {choose ? 'Nghe cả câu. Cụm nào dưới đây có trong câu?' : 'Nghe và đoán cụm từ tiếng Anh'}
          </h2>
          {choices ? (
            <ChoiceList choices={choices.map((o) => ({ id: o.id, text: o.written }))} picked={null} right={-1} onPick={(i) => choosePick(choices[i])} label="Chọn cụm từ bạn nghe thấy" />
          ) : (
            <AnswerField
              rows={1}
              inputRef={inputRef}
              value={guess}
              onChange={(v) => {
                setGuess(v);
                if (nudge) setNudge(false);
              }}
              onSubmit={check}
              placeholder="Bạn nghe được gì?"
            />
          )}
          {nudge && (
            <p className="drill-nudge" role="status">
              Hãy gõ những gì bạn nghe được, dù chỉ vài từ.
            </p>
          )}
          <div className="sess-links">
            <button type="button" className="link-btn" onClick={() => reveal('skipped')} aria-keyshortcuts={aria.skip}>
              <Icon icon={Eye} size={18} />
              Không biết, xem đáp án
            </button>
          </div>
          {note && <p className="meta drill-note">{note}</p>}
        </SessionBody>
        {choose ? (
          <SessionDock>
            <PlayButton text={exampleAudio} voice={exampleVoice} rate={naturalRate()} mode="connected" variant="key-go" label="Nghe câu" title={CONNECTED_TITLE} keyShortcuts={aria.replay} />
            {/* still connected: the careful version would read the answer out */}
            <PlayButton
              text={exampleAudio}
              voice={exampleVoice}
              rate={CONNECTED_SLOW_RATE}
              slow
              mode="connected"
              variant="key"
              icon={Turtle}
              label="Chậm"
              title={CONNECTED_SLOW_TITLE}
              keyShortcuts={aria.slow}
            />
          </SessionDock>
        ) : (
          <SessionDock>
            {/* one honey button at a time: "Nghe cụm" until the learner has typed, then "Kiểm tra" */}
            <PlayButton text={chunk.ttsText} voice={phraseVoice} rate={naturalRate()} mode="connected" variant={typed ? 'key' : 'key-go'} label="Nghe cụm" keyShortcuts={aria.replay} />
            {exampleAudio && <PlayButton text={exampleAudio} voice={exampleVoice} rate={naturalRate()} mode="connected" variant="key" label="Trong câu" ariaLabel="Nghe trong câu" keyShortcuts="C" />}
            <button type="button" className={'btn btn-lg dock-main ' + (typed ? 'btn-primary' : 'is-off')} onClick={check} aria-keyshortcuts="Enter">
              Kiểm tra
            </button>
          </SessionDock>
        )}
      </div>
    );
  }

  const answer = choose ? (picked?.written ?? '') : guess.trim();
  const slip = outcome === 'wrong' ? slipMarks(answer) : undefined;
  const phenomenon = PHENOMENON_INFO[chunk.phenomena[0]];
  // "Kiểm tra" was where a grade button is now: the second tap of a double tap would grade the card unread
  const guardGrade = (e: MouseEvent) => {
    if (e.target instanceof Element && e.target.closest('.sess-grade') && clickTooSoon(revealedAt, Date.now(), e.detail)) e.stopPropagation();
  };
  return (
    <div className="drill-ex" ref={rootRef} onClickCapture={guardGrade}>
      <SessionBody>
        <Verdict
          ok={outcome === 'correct'}
          title={outcome === 'correct' ? 'Chính xác!' : outcome === 'wrong' ? 'Chưa đúng' : 'Đáp án'}
          side={chunk.phenomena.map(shortName).join(', ')}
        />
        <BigSentence result={phrase} size={phraseSize(chunk.written)} marks={slip} markLabel={choose ? 'bạn chọn' : undefined} heard={outcome === 'correct' ? 'all' : undefined} />
        {showIpa && chunk.ipa && <p className="ipa drill-ipa">{chunk.ipa}</p>}
        {outcome === 'wrong' && !slip && <p className="meta drill-said">{tl`Bạn gõ: “${asIs(answer)}”`}</p>}
        {picked && outcome === 'wrong' && picked.spoken !== picked.written && <p className="meta drill-said">{tl`“${asIs(picked.written)}” thì đọc là “${asIs(picked.spoken)}”.`}</p>}
        {chunk.meaning && <p className="sess-gloss">{chunk.meaning}</p>}
        {chunk.example && (
          // the example's own ▶ beside it (owner, 2026-12-20: "mấy chỗ này không nghe được câu ví dụ à?", on a "Câu ví
          // dụ" button up in the row of keys that read as missing)
          <div className="drill-example">
            {exampleAudio && (
              <span className="drill-example-play">
                <PlayButton text={exampleAudio} voice={exampleVoice} rate={naturalRate()} mode="connected" variant="bare" ariaLabel="Nghe câu ví dụ" title={CONNECTED_TITLE} keyShortcuts="C" />
              </span>
            )}
            <div className="drill-example-text">
              <p className="drill-example-en" lang="en" style={{ '--c': phenomenon?.color } as CSSProperties}>
                {highlight ? (
                  <>
                    {highlight.before}
                    <u>{highlight.match}</u>
                    {highlight.after}
                  </>
                ) : (
                  chunk.example
                )}
              </p>
              {chunk.exampleVi && <p className="drill-example-vi">{chunk.exampleVi}</p>}
            </div>
          </div>
        )}
      </SessionBody>
      <SessionDock
        under={
          <SelfGrade
            question={
              extra ? (
                'Thẻ chưa đến hạn: chấm để luyện, lịch ôn giữ nguyên.'
              ) : (
                <>
                  Bạn nhớ cụm này thế nào? <span className="muted">Bấm là sang thẻ sau.</span>
                </>
              )
            }
            options={GRADES.map((g) => ({ label: GRADE_LABEL[g], when: previews ? previews[g] : 'giữ lịch' }))}
            suggested={GRADES.indexOf(suggested)}
            onGrade={(i) => submitGrade(GRADES[i])}
          />
        }
      >
        <span className="drill-key">
          <PlayButton text={chunk.ttsText} voice={phraseVoice} rate={naturalRate()} mode="connected" variant="key" label="Nghe" title={CONNECTED_TITLE} keyShortcuts={aria.replay} />
        </span>
        <span className="drill-key">
          <PlayButton
            text={citationText(chunk.written)}
            rate={CAREFUL_RATE}
            mode="careful"
            variant="key"
            icon={WordByWord}
            label={CAREFUL_LABEL}
            title={CAREFUL_TITLE}
            ariaLabel={CAREFUL_ARIA}
            keyShortcuts={aria.careful}
          />
        </span>
      </SessionDock>
    </div>
  );
}
