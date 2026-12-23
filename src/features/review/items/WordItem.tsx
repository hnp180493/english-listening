// Ôn tập item: a word taught in a 'words' table (courses irregular, loanwords; spelling rows with review: true).
// Two modes (features/review/wordModel.ts): 'listen' (hear it, pick the written word: auto-graded) and 'read' (read
// it aloud, flip, self-grade with the four buttons as Cụm từ). The mode is picked once per mount.
// A grade goes straight to the next card, as on a phrase card: the answer was already on screen.

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Eye, Turtle } from 'lucide-react';
import '../../../components/BigSentence.css';
import { Icon } from '../../../components/Icon';
import PlayButton from '../../../components/PlayButton';
import ChoiceList from '../../../components/session/ChoiceList';
import SelfGrade from '../../../components/session/SelfGrade';
import { SessionBody, SessionDock } from '../../../components/session/SessionScreen';
import Verdict from '../../../components/session/Verdict';
import { useShortcutAria, useShortcuts } from '../../../components/useShortcuts';
import { gradeWordChoice, recordReview } from '../../../core/review';
import { wordIndex, type WordSource } from '../../../core/review/words';
import { useSettings } from '../../../core/settings';
import { GRADES, type CardState, type Grade } from '../../../core/srs';
import { recordAttempt } from '../../../core/stats';
import { speak, stopSpeaking, ttsSupported } from '../../../core/tts';
import { asIs, tl, tr } from '../../../i18n';
import { tooSoonAfterCheck } from '../../dictation/constants';
import { parseMark, parseMd, type MdSpan } from '../../lessons/logic';
import { gradeOptions } from '../grades';
import type { Resolved } from '../resolve';
import { markWordIn, wordAudio, wordPlan, type WordPlan } from '../wordModel';
import { NextButton } from './ItemResult';
import { gradeKey, ignoreKey } from './keys';
import type { ItemBaseProps } from './types';
import { useEnter } from './useEnter';

export interface WordItemProps extends ItemBaseProps {
  item: Extract<Resolved, { kind: 'word' }>;
  /** Session seed (rotates the listening options between sessions). */
  seed: number;
}

/** "Chậm": `slow` keeps it under the learner's own speed (core/playback slowRate). */
const SLOW = { rate: 0.7, slow: true } as const;
/** "Được": nothing was typed or picked, so the card has no reason to suggest another grade. */
const SUGGESTED: Grade = 'good';

/** Stats: no ModuleId fits a word, 'lesson' keeps the day active (streak); the itemId is no lesson id. */
function record(id: string, correct: boolean) {
  try {
    recordAttempt(
      {
        module: 'lesson',
        itemId: id,
        correct,
        seen: [],
        missed: [],
      },
      { inReview: true },
    );
  } catch {
    // stats are best effort
  }
}

export default function WordItem({ item, state, graded, onGraded, onNext, seed, lead, back }: WordItemProps) {
  // Picked once per mount: the card state changes when this item is graded, the mode and options must not.
  const [plan] = useState<WordPlan>(() => {
    const p = wordPlan(item.source, state, wordIndex(), seed);
    return p.mode === 'listen' && !ttsSupported()
      ? {
          ...p,
          mode: 'read',
          task: 'word',
          options: [],
          sounds: [],
          answer: -1,
        }
      : p;
  });
  const doneRef = useRef(false);

  const grade = (g: Grade, correct: boolean) => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (graded) return; // a second pass at this position is practice only
    const res = recordReview(item.id, g, { ctx: 'review', enrol: true });
    record(item.id, correct);
    onGraded({ grade: g, correct, current: res.current });
  };

  return plan.mode === 'listen' ? (
    <ListenView source={item.source} plan={plan} lead={lead} back={back} onAnswer={(ok) => grade(gradeWordChoice(ok, state), ok)} onNext={onNext} />
  ) : (
    <ReadView
      source={item.source}
      state={state}
      lead={lead}
      context={plan.ambiguity.heteronym && plan.audio.context ? plan.audio.text : null}
      onGrade={(g) => {
        grade(g, g !== 'again');
        onNext();
      }}
    />
  );
}

/** The dock's listen keys: the word (or its sentence) as it is, and slower. */
function WordKeys({ audio, go }: { audio: { text: string; context: boolean }; go: boolean }) {
  const replayAria = useShortcutAria('replay');
  const slowAria = useShortcutAria('slow');
  return (
    <>
      <PlayButton text={audio.text} variant={go ? 'key-go' : 'key'} label={audio.context ? 'Nghe câu' : 'Nghe'} keyShortcuts={['R', replayAria].filter(Boolean).join(' ')} />
      <PlayButton text={audio.text} {...SLOW} variant="key" icon={Turtle} label="Chậm" title="Nghe chậm" keyShortcuts={slowAria} />
    </>
  );
}

// ───────────────────────── listen: hear → pick the written word ─────────────────────────

interface ListenViewProps {
  source: WordSource;
  plan: WordPlan;
  lead?: ReactNode;
  back?: string;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
}

function ListenView({ source, plan, lead, back, onAnswer, onNext }: ListenViewProps) {
  const [picked, setPicked] = useState<number | null>(null); // -1 = "xem đáp án"
  const [answeredAt, setAnsweredAt] = useState(0);
  const askRef = useRef<HTMLHeadingElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const { text, context } = plan.audio;
  const answered = picked !== null;

  useEffect(() => {
    void speak(text);
    return () => stopSpeaking();
  }, [text]);

  useEffect(() => {
    if (!answered) return askRef.current?.focus({ preventScroll: true });
    answerRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [answered]);

  const pick = useCallback(
    (i: number) => {
      if (picked !== null) return;
      setAnsweredAt(Date.now());
      setPicked(i);
      onAnswer(i === plan.answer);
    },
    [picked, onAnswer, plan.answer],
  );

  // The shared practice keys: replay / slow = "Nghe" / "Chậm"; skip = "Không biết, xem đáp án", then "Thẻ tiếp".
  useShortcuts({
    replay: () => void speak(text),
    slow: () => void speak(text, SLOW),
    skip: () => {
      if (!answered) return pick(-1);
      if (!tooSoonAfterCheck(answeredAt, Date.now())) onNext();
    },
  });
  const skipAria = useShortcutAria('skip');
  useEnter(answered, answeredAt, onNext);

  // 1–4 chọn · R nghe lại
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ignoreKey(e)) return;
      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        void speak(text);
        return;
      }
      const i = ['1', '2', '3', '4'].indexOf(e.key);
      if (!answered && i >= 0 && i < plan.options.length) {
        e.preventDefault();
        pick(i);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, pick, plan.options.length, text]);

  const ok = picked === plan.answer;
  const wrong = picked !== null && picked >= 0 && !ok;
  const chosen = wrong ? plan.options[picked] : null;
  const chosenSound = wrong ? plan.sounds[picked] : undefined;
  const reading = plan.task === 'reading';

  return (
    <div className="rev-item">
      <SessionBody mid={!answered}>
        {!answered ? (
          <>
            {lead && <p className="sess-lab">{lead}</p>}
            <h2 className="sess-ask rev-ask" ref={askRef} tabIndex={-1}>
              {reading
                ? tl`Từ “${asIs(source.item.word)}” trong câu bạn nghe đọc thế nào?`
                : context
                  ? 'Nghe câu. Từ nào dưới đây có trong câu?'
                  : 'Nghe và chọn từ bạn nghe được'}
            </h2>
            <ChoiceList
              choices={plan.options.map((o) => ({ id: o, text: o }))}
              picked={null}
              right={plan.answer}
              onPick={pick}
              label={reading ? 'Chọn cách đọc bạn nghe được' : 'Chọn từ bạn nghe được'}
            />
            <div className="sess-links">
              <button type="button" className="link-btn" onClick={() => pick(-1)} aria-keyshortcuts={skipAria}>
                <Icon icon={Eye} size={18} />
                Không biết, xem đáp án
              </button>
            </div>
          </>
        ) : (
          <div className="rev-answer" ref={answerRef} tabIndex={-1}>
            <Verdict
              ok={ok}
              title={ok ? 'Đúng rồi!' : wrong ? 'Chưa đúng' : 'Đáp án'}
              sub={chosen && (reading || !chosenSound ? tl`bạn chọn “${asIs(chosen)}”` : tl`bạn chọn “${asIs(chosen)}”, từ đó đọc là ${asIs(chosenSound)}`)}
            />
            <WordAnswer source={source} storyOpen={false} />
            {back && <p className="meta rev-line">{back}</p>}
          </div>
        )}
      </SessionBody>
      <SessionDock>
        <WordKeys audio={plan.audio} go={!answered} />
        {answered && <NextButton since={answeredAt} onNext={onNext} />}
      </SessionDock>
    </div>
  );
}

// ───────────────────────── read: read aloud → flip → self-grade ─────────────────────────

interface ReadViewProps {
  source: WordSource;
  state: CardState | undefined;
  lead?: ReactNode;
  /** Heteronyms: the context sentence shown (not played) on the front, so the asked reading is clear. */
  context: string | null;
  /** Records the grade and goes to the next card. */
  onGrade: (g: Grade) => void;
}

function ReadView({ source, state, lead, context, onGrade }: ReadViewProps) {
  const [flippedAt, setFlippedAt] = useState(0);
  const flipped = flippedAt > 0;
  const gradedRef = useRef(false);
  const flipRef = useRef<HTMLButtonElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const audio = wordAudio(source.item);

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (flipped) {
      answerRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    } else if (window.matchMedia?.('(pointer: fine)').matches) flipRef.current?.focus({ preventScroll: true });
  }, [flipped]);

  const flip = useCallback(() => {
    if (flipped) return;
    setFlippedAt(Date.now());
    void speak(audio.text);
  }, [flipped, audio.text]);

  const choose = useCallback(
    (g: Grade) => {
      if (gradedRef.current) return;
      gradedRef.current = true;
      onGrade(g);
    },
    [onGrade],
  );

  // The shared practice keys. Listening waits for the flip: before it the learner reads the word aloud. Skip turns the
  // card, then goes on with the suggested grade, as Enter does.
  useShortcuts({
    replay: () => (flipped ? void speak(audio.text) : false),
    slow: () => (flipped ? void speak(audio.text, SLOW) : false),
    skip: () => {
      if (!flipped) flip();
      else if (!tooSoonAfterCheck(flippedAt, Date.now())) choose(SUGGESTED);
    },
  });
  useEnter(true, flippedAt, () => (flipped ? choose(SUGGESTED) : flip()));

  // 1–4 tự chấm · R nghe lại (after flipping)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ignoreKey(e) || !flipped) return;
      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        void speak(audio.text);
        return;
      }
      const i = gradeKey(e);
      if (i >= 0) choose(GRADES[i]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, choose, audio.text]);

  const options = useMemo(() => (flipped ? gradeOptions(state, source.id, flippedAt) : []), [flipped, state, source.id, flippedAt]);

  if (!flipped) {
    return (
      <div className="rev-item">
        <SessionBody mid>
          {lead && <p className="sess-lab">{lead}</p>}
          <h2 className="sess-ask rev-ask">{context ? 'Đọc thử từ này như trong câu, rồi lật thẻ' : 'Đọc thử thành tiếng rồi lật thẻ'}</h2>
          <p className="say say--lg rev-word" lang="en">
            {source.item.word}
          </p>
          {context && (
            <p className="sess-gloss">
              <span className="sr-only">Trong câu: </span>
              <InSentence text={context} word={source.item.word} />
            </p>
          )}
        </SessionBody>
        <SessionDock>
          <button ref={flipRef} type="button" className="btn btn-primary btn-lg dock-main" onClick={flip}>
            Lật thẻ
          </button>
        </SessionDock>
      </div>
    );
  }
  return (
    <div className="rev-item">
      <SessionBody>
        <div className="rev-answer" ref={answerRef} tabIndex={-1}>
          <WordAnswer source={source} storyOpen />
        </div>
      </SessionBody>
      <SessionDock
        under={
          <SelfGrade
            question={
              <>
                Bạn đọc đúng như vậy chưa? <span className="muted">Bấm là sang thẻ sau.</span>
              </>
            }
            options={options}
            suggested={GRADES.indexOf(SUGGESTED)}
            onGrade={(i) => choose(GRADES[i])}
          />
        }
      >
        <div className="rev-keys">
          <WordKeys audio={audio} go={false} />
        </div>
      </SessionDock>
    </div>
  );
}

// ───────────────────────── the answer ─────────────────────────

/** A sentence with the word of the card in it, in bold. */
function InSentence({ text, word }: { text: string; word: string }) {
  return (
    <span lang="en">
      {markWordIn(text, word).map((p, i) => (p.hit ? <strong key={i} lang="en">{p.text}</strong> : <span key={i} lang="en">{p.text}</span>))}
    </span>
  );
}

function Spans({ spans }: { spans: MdSpan[] }) {
  return <>{spans.map((s, i) => (s.bold ? <strong key={i}>{s.text}</strong> : <Fragment key={i}>{s.text}</Fragment>))}</>;
}

function Story({ md }: { md: string }) {
  // translated before parsing: the dictionary's key is the whole story, never a parsed piece of it
  const blocks = useMemo(() => parseMd(tr(md)), [md]);
  return (
    <div className="rev-story">
      {blocks.map((b, i) =>
        b.kind === 'p' ? (
          <p key={i}>
            <Spans spans={b.spans} />
          </p>
        ) : (
          <ul key={i}>
            {b.items.map((it, j) => (
              <li key={j}>
                <Spans spans={it} />
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}

/**
 * The word big, how it is said right under it (as a phrase card shows its spoken form), with the letters that matter
 * marked ([..] looked at, (..) silent); then the note, the sentence it was heard in and its story.
 */
function WordAnswer({ source, storyOpen }: { source: WordSource; storyOpen: boolean }) {
  const { showIpa } = useSettings();
  const { item } = source;
  const parts = parseMark(item.word, item.mark) ?? [{ text: item.word, kind: 'plain' as const }];
  const audio = wordAudio(item);
  return (
    <>
      <p className="say say--lg rev-word">
        <span lang="en">
          <span className="sr-only" lang="en">{item.word}</span>
          <span aria-hidden="true">
            {parts.map((p, i) =>
              p.kind === 'mark' ? (
                <mark key={i} className="rev-word-mark" lang="en">
                  {p.text}
                </mark>
              ) : p.kind === 'silent' ? (
                <s key={i} className="rev-word-silent" lang="en">
                  {p.text}
                </s>
              ) : (
                <span key={i} lang="en">{p.text}</span>
              ),
            )}
          </span>
        </span>
        <span className="rev-word-sound">
          <span className="sr-only">đọc là </span>
          <span lang="en">{item.sound}</span>
          {showIpa && item.ipa && <span className="ipa">{item.ipa}</span>}
        </span>
      </p>
      {item.note && <p className="sess-gloss">{item.note}</p>}
      {audio.context && (
        <div className="sess-part rev-ex">
          <span className="rev-ex-play">
            <PlayButton text={audio.text} variant="bare" ariaLabel="Nghe câu" />
          </span>
          <p>
            <InSentence text={audio.text} word={item.word} />
          </p>
        </div>
      )}
      {item.why &&
        (storyOpen ? (
          <section className="sess-part" aria-label={tl`Chuyện của từ ${asIs(item.word)}`}>
            <Story md={item.why} />
          </section>
        ) : (
          <details className="rev-why">
            <summary>Vì sao?</summary>
            <Story md={item.why} />
          </details>
        ))}
    </>
  );
}
