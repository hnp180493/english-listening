// The exercises of a lesson, one question per screen with the answer explained at once. Also a card of Ôn tập
// (`embedded`). It returns the body and the dock of a session as siblings (components/session): whoever renders it
// gives the frame.

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, TriangleAlert, Turtle } from 'lucide-react';
import { Icon } from '../../components/Icon';
import BigSentence from '../../components/BigSentence';
import PlayButton from '../../components/PlayButton';
import AnswerField from '../../components/session/AnswerField';
import ChoiceList from '../../components/session/ChoiceList';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { useWarmAhead, WARM_AHEAD } from '../../components/session/useWarmAhead';
import Verdict from '../../components/session/Verdict';
import { useShortcutAria, useShortcuts } from '../../components/useShortcuts';
import { WordByWord } from '../../components/WordByWord';
import { decode } from '../../core/decoder';
import { splitWords } from '../../core/dictation/normalize';
import { CAREFUL_ARIA, CAREFUL_LABEL, CAREFUL_RATE, CAREFUL_TITLE, CONNECTED_SLOW_TITLE, CONNECTED_TITLE, carefulPlan } from '../../core/playback';
import { stopSpeaking, ttsSupported } from '../../core/tts';
import type { DecodeResult } from '../../core/types';
import type { Lesson, QuizItem } from '../../data/lessonTypes';
import { clickTooSoon } from '../dictation/constants';
import { heldOnButton } from '../dictation/useDictationKeys';
import { MarkedWord } from './Blocks';
import { gapMarks } from './gapMarks';
import { NoBreakRespell } from './LessonBits';
import { SaidLine } from './LineText';
import {
  checkAnswer,
  correctIndices,
  displayOrder,
  exactSpelling,
  isConnectedSpeechItem,
  itemSentence,
  keyOf,
  letterDiff,
  letterDiffSummary,
  letterGroups,
  letterIndices,
  optionLabels,
  optionUnit,
  parseGap,
  silentParts,
  type OptionUnit,
  type QuizOutcome,
  type QuizResponse,
} from './logic';
import { quizLines, quizPlayback, resultPlayback, type QuizPlayback } from './quizPlayback';
import type { Plan } from './sectionModel';
import SpotSentence from './SpotSentence';
import { useKeyboard } from './useKeyboard';
import { usePlayKeys } from './usePlayKeys';
import { asIs, tl, tr } from '../../i18n';
import './lessons.css';

/** The listen-choose prompt as one whole sentence per kind of option, so each has its own English (docs/i18n.md). */
function listenChooseTitle(unit: OptionUnit): string {
  if (unit === 'từ') return 'Nghe và chọn từ bạn nghe được';
  if (unit === 'cụm từ') return 'Nghe và chọn cụm từ bạn nghe được';
  return 'Nghe và chọn câu bạn nghe được';
}

/** What is asked, as one line. */
function askOf(item: QuizItem): string {
  switch (item.type) {
    case 'listen-choose':
      return listenChooseTitle(optionUnit(item.options));
    case 'listen-type':
      return 'Nghe và điền từ còn thiếu';
    case 'which-rule':
      return 'Hiện tượng nào giải thích sự thay đổi này?';
    case 'silent-letter':
      return item.prompt ?? 'Chạm vào các chữ câm (viết nhưng không đọc).';
    default:
      return item.prompt;
  }
}

const isListening = (item: QuizItem): boolean => item.type === 'listen-choose' || item.type === 'listen-type' || (item.type === 'choose' && !!item.play);

/** The sentence with no sound changes marked (courses that teach the spelling; the decoder knows phrases, not words). */
const asWritten = (sentence: string): DecodeResult => ({ ...decode(sentence), annotations: [], segments: [] });

/** Both listen keys stay in the item's own mode: "Rõ từng từ" would give the answer away before it is given. */
const slowOf = (p: QuizPlayback): Plan => ({ text: p.text, mode: p.mode, rate: p.slowRate, slow: true });

export interface QuizProps {
  lesson: Lesson;
  onFinish: (outcomes: QuizOutcome[]) => void;
  onExit: () => void; // back to the lesson content
  /** Rendered inside another page (Ôn tập): the page has its own frame and its own way out. */
  embedded?: boolean;
  /** The question on screen and how many are answered, for the bar of the page around it. */
  onProgress?: (index: number, answered: number) => void;
}

export default function Quiz({ lesson, onFinish, onExit, embedded = false, onProgress }: QuizProps) {
  const items = lesson.quiz;
  const total = items.length;
  const [seed] = useState(() => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<QuizOutcome[]>([]);
  // what is being answered: letters typed, letters marked, and the reminder when neither
  const [typed, setTyped] = useState('');
  const [picked, setPicked] = useState<number[]>([]);
  const [nudge, setNudge] = useState(false);
  const nextRef = useRef<HTMLButtonElement>(null);
  const askRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const checkedAt = useRef(0);

  const item: QuizItem | undefined = items[index];
  const current: QuizOutcome | undefined = outcomes[index];
  const order = useMemo(() => (item ? displayOrder(item, seed + index * 7919) : []), [item, seed, index]);

  const play = useMemo(() => (item ? quizPlayback(item, lesson.course) : null), [item, lesson.course]);
  // once answered, an item with no audio of its own ("Chạm vào một từ…") has the sentence of its answer to hear
  const after = useMemo(() => (current && item && !play ? resultPlayback(item, lesson.course) : null), [current, item, play, lesson.course]);
  const heard = play ?? after;
  // "Rõ từng từ" only after answering
  const careful = current && item && isConnectedSpeechItem(item, lesson.course) && itemSentence(item).trim() ? carefulPlan(itemSentence(item), CAREFUL_RATE) : null;
  const keys = usePlayKeys({ replay: heard && { text: heard.text, mode: heard.mode }, slow: heard && slowOf(heard), careful });

  useWarmAhead(useMemo(() => quizLines(items.slice(index + 1, index + 1 + WARM_AHEAD), lesson.course), [items, index, lesson.course]));

  // Auto-play listening items as they appear (their clips were fetched during the item before), right after the effect
  // so the key's "playing" look is not set inside it; stop audio when leaving.
  const sayIt = keys.play;
  useEffect(() => {
    if (!play) return;
    let here = true;
    queueMicrotask(() => {
      if (here) sayIt('replay');
    });
    return () => {
      here = false;
      stopSpeaking();
    };
  }, [play, sayIt]);

  useEffect(() => onProgress?.(index, index + (current ? 1 : 0)), [index, current, onProgress]);

  // Where the keyboard goes: the answer box of a typed question, else the question itself (a screen reader reads it).
  useEffect(() => {
    const to = () => (item?.type === 'listen-type' ? inputRef.current : index > 0 || !embedded ? askRef.current : null);
    to()?.focus({ preventScroll: true });
    // a second try after the paint: a page-level focus move (route change, heading) may land after the first
    const t = window.setTimeout(() => {
      const a = document.activeElement;
      if (!a || a === document.body || (a !== to() && /^H[12]$/.test(a.tagName))) to()?.focus({ preventScroll: true });
    }, 120);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // Move focus to "Tiếp" after answering so Enter continues.
  useEffect(() => {
    if (current) nextRef.current?.focus();
  }, [current]);

  // Guards against a second answer/advance landing before React re-renders
  // (double click, "1" then "2" in the same frame, Enter held on a button…).
  const answeredRef = useRef(-1);
  const advancedRef = useRef(-1);

  const answer = (resp: QuizResponse) => {
    if (current || !item || answeredRef.current === index) return;
    answeredRef.current = index;
    checkedAt.current = Date.now();
    const o = checkAnswer(item, resp, lesson.course);
    setOutcomes((prev) => {
      const next = [...prev];
      next[index] = o;
      return next;
    });
  };

  /** "Kiểm tra": what was typed or marked; a reminder when there is nothing yet. */
  const check = () => {
    if (current || !item) return;
    if (item.type === 'silent-letter' ? picked.length === 0 : !typed.trim()) {
      setNudge(true);
      if (item.type === 'listen-type') inputRef.current?.focus({ preventScroll: true });
      return;
    }
    answer(item.type === 'silent-letter' ? { kind: 'set', indices: picked } : { kind: 'text', value: typed });
  };

  const goNext = () => {
    if (!current || advancedRef.current === index) return;
    advancedRef.current = index;
    stopSpeaking();
    if (index + 1 < total) {
      setIndex(index + 1);
      setTyped('');
      setPicked([]);
      setNudge(false);
      window.scrollTo({ top: 0 });
    } else {
      onFinish(items.map((_, i) => outcomes[i]).filter((o): o is QuizOutcome => !!o));
    }
  };

  // The shared practice keys (they work while typing). skip = "Không nghe ra" before answering (typed items), "Tiếp" after.
  useShortcuts({
    replay: () => keys.play('replay'),
    slow: () => keys.play('slow'),
    careful: () => keys.play('careful'),
    skip: () => {
      if (current) return goNext();
      if (item?.type === 'listen-type') return answer({ kind: 'text', value: '' });
      return false;
    },
  }, { root: inputRef });
  const skipAria = useShortcutAria('skip');

  // Answered: Enter goes on even when a button of the question has focus (a click on "Nghe" left it there, and Enter
  // then played it again instead), as in Chép chính tả (owner, 2026-12-01).
  const goNextRef = useRef(goNext);
  useEffect(() => {
    goNextRef.current = goNext;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // the Enter that answered, still held: "Tiếp" has the focus now and it would skip the explanation unread
      if (heldOnButton(e)) return e.preventDefault();
      if (!current || e.key !== 'Enter' || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const t = e.target instanceof HTMLButtonElement ? e.target : null;
      if (!t || !t.closest('.lessons-quiz, .lessons-quiz-dock') || t.closest('[data-popover], [role="dialog"]')) return;
      e.preventDefault();
      e.stopPropagation();
      goNextRef.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [current]);

  useKeyboard((e) => {
    if (!item) return false;
    if (e.key === 'Enter' || e.key === 'ArrowRight') {
      if (current) {
        goNext();
        return true;
      }
      // letters marked: Enter checks them, wherever the focus is
      if (e.key === 'Enter' && item.type === 'silent-letter') {
        check();
        return true;
      }
      return false;
    }
    if (e.key === 'r' || e.key === 'R') return keys.play('replay');
    if (/^[1-9]$/.test(e.key) && !current && item.type !== 'listen-type' && item.type !== 'silent-letter') {
      const pos = Number(e.key) - 1;
      if (pos < order.length) {
        answer({ kind: 'choice', index: order[pos] });
        return true;
      }
    }
    return false;
  });

  if (!item) {
    return (
      <SessionBody mid>
        <p>Bài này chưa có câu hỏi.</p>
        <button type="button" className="btn" onClick={onExit}>
          Quay lại bài học
        </button>
      </SessionBody>
    );
  }

  const checks = item.type === 'listen-type' || item.type === 'silent-letter';
  const begun = item.type === 'listen-type' ? !!typed.trim() : picked.length > 0;
  const canSpeak = ttsSupported();

  return (
    <>
      <SessionBody mid className="lessons-quiz">
        {!canSpeak && isListening(item) && (
          <div className="callout callout-warn lessons-notice" role="alert">
            <Icon icon={TriangleAlert} size={16} />
            <div>
              Trình duyệt này không có giọng đọc nên không phát được câu nghe. Hãy dùng Chrome, Edge hoặc Safari bản mới.
            </div>
          </div>
        )}

        {current ? (
          <VerdictOf item={item} outcome={current} />
        ) : (
          <h2 className="sess-ask" ref={askRef} tabIndex={-1}>
            {askOf(item)}
          </h2>
        )}

        <ItemView
          key={index}
          item={item}
          course={lesson.course}
          order={order}
          outcome={current}
          onAnswer={answer}
          typed={typed}
          onType={(v) => {
            setTyped(v);
            setNudge(false);
          }}
          picked={picked}
          onLetter={(i) => {
            setPicked((p) => (i === null ? [] : p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
            setNudge(false);
          }}
          onCheck={check}
          inputRef={inputRef}
        />

        {nudge && !current && (
          <p className="meta lessons-nudge" role="status">
            {item.type === 'listen-type' ? 'Gõ những gì bạn nghe được, sai cũng không sao.' : 'Chạm vào ít nhất một chữ bạn nghĩ là không đọc.'}
          </p>
        )}
        {current && (
          <p className="sess-gloss lessons-explain">
            <NoBreakRespell text={item.explain} />
          </p>
        )}
      </SessionBody>

      {(current || checks || (heard && canSpeak)) && (
        <SessionDock className="lessons-quiz-dock">
          {heard && canSpeak && (
            <>
              <PlayButton {...keys.button('replay')} variant={current || begun ? 'key' : 'key-go'} label="Nghe" title={heard.mode === 'connected' ? CONNECTED_TITLE : undefined} />
              <PlayButton {...keys.button('slow')} variant="key" icon={Turtle} label="Chậm" title={heard.mode === 'connected' ? CONNECTED_SLOW_TITLE : 'Nghe chậm'} />
            </>
          )}
          {careful && canSpeak && <PlayButton {...keys.button('careful')} variant="key" icon={WordByWord} label={CAREFUL_LABEL} ariaLabel={CAREFUL_ARIA} title={CAREFUL_TITLE} />}
          {current ? (
            <button
              ref={nextRef}
              type="button"
              className="btn btn-primary btn-lg dock-main"
              onClick={(e) => {
                // it stands where "Kiểm tra" was: the second tap of a double tap would skip the answer unread
                if (!clickTooSoon(checkedAt.current, Date.now(), e.detail)) goNext();
              }}
              aria-keyshortcuts={['Enter', skipAria].filter(Boolean).join(' ')}
            >
              {index + 1 === total ? 'Xem kết quả' : 'Tiếp'}
              <Icon icon={ArrowRight} size={19} />
            </button>
          ) : (
            checks && (
              <button type="button" className={'btn btn-lg dock-main ' + (begun ? 'btn-primary' : 'is-off')} onClick={check} aria-keyshortcuts="Enter">
                Kiểm tra
              </button>
            )
          )}
        </SessionDock>
      )}
    </>
  );
}

/** How it went, in words. */
function VerdictOf({ item, outcome }: { item: QuizItem; outcome: QuizOutcome }) {
  if (outcome.correct) {
    // heard right, typed as it sounds ("bedder"): the sentence below shows how it is written
    if (outcome.heardAs) return <Verdict ok title="Nghe đúng" sub="bạn gõ theo âm, xem cách viết bên dưới" />;
    return <Verdict ok title="Đúng" sub={outcome.typo ? 'sai chính tả nhẹ, vẫn tính đúng' : undefined} />;
  }
  if (item.type === 'listen-type' && !outcome.typed.trim()) return <Verdict title="Đáp án" />;
  return <Verdict title="Chưa đúng" />;
}

interface ItemViewProps {
  item: QuizItem;
  course: string;
  order: number[];
  outcome: QuizOutcome | undefined;
  onAnswer: (r: QuizResponse) => void;
  typed: string;
  onType: (v: string) => void;
  picked: number[];
  /** A letter tapped (marks it, or takes the mark off); null = take all marks off. */
  onLetter: (i: number | null) => void;
  onCheck: () => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

/** "Bạn chọn: at this. Đáp án: look at" under a wrong answer that is not marked in a list. */
function Yours({ label = 'Bạn chọn', yours, expected, right = 'Đáp án' }: { label?: string; yours: string; expected: string; right?: string }) {
  return (
    <p className="lessons-yours">
      <span>
        {tr(label)}: <s lang="en">{yours}</s>
      </span>
      <span>
        {tr(right)}: <b lang="en">{expected}</b>
      </span>
    </p>
  );
}

function ItemView(props: ItemViewProps) {
  const { item, course, outcome, onAnswer } = props;
  const sentence = itemSentence(item);
  // Only connected-speech items are decoded: the decoder knows phrases, not spelling (a lone word decodes to itself,
  // and a heteronym in a sentence may be respelled with the wrong vowel).
  const connected = isConnectedSpeechItem(item, course);
  const result = useMemo(() => (connected ? decode(sentence) : asWritten(sentence)), [connected, sentence]);
  const big = outcome && (item.type === 'listen-type' || item.type === 'spot' || item.type === 'which-rule') && (
    <BigSentence result={result} heard={outcome.correct ? 'all' : undefined} tapToHear={connected} {...(item.type === 'listen-type' && !outcome.correct ? gapMarks(item.text, outcome.typed) : {})} />
  );

  switch (item.type) {
    case 'listen-choose':
      return <Choices {...props} item={item} said={connected} english />;
    case 'choose': {
      // what was played, once answered: not when it is one of the words listed below
      const heard = outcome && item.play?.trim();
      const term = item.show?.trim() || (heard && !item.options.some((o) => keyOf(o) === keyOf(heard)) ? heard : '');
      return (
        <>
          {outcome && <p className="lessons-asked">{item.prompt}</p>}
          {term && (
            <p className="lessons-term" lang="en">
              {term}
            </p>
          )}
          <Choices {...props} item={item} />
        </>
      );
    }
    case 'which-rule':
      return (
        <>
          {big || (
            <p className="lessons-term" lang="en">
              {item.written}
              {/* no colour yet: the colour of a sound change is its name */}
              <span className="lessons-term-said">
                <span className="sr-only">{tr('đọc là')} </span>
                {item.spoken}
              </span>
            </p>
          )}
          <Choices {...props} item={item} />
        </>
      );
    case 'spot':
      if (!outcome) return <SpotSentence item={item} onPick={(i) => onAnswer({ kind: 'choice', index: i })} />;
      return (
        <>
          <p className="lessons-asked">{item.prompt}</p>
          {big}
          {!outcome.correct && <Yours yours={optionLabels(item)[outcome.chosen] ?? ''} expected={outcome.expected} />}
        </>
      );
    case 'listen-type':
      return outcome ? (
        <>
          {big}
          {!outcome.correct && exactSpelling(course) && outcome.typed.trim() && <LetterSlip expected={outcome.expected} typed={outcome.typed} />}
        </>
      ) : (
        <TypeGap {...props} text={item.text} />
      );
    case 'silent-letter':
      return outcome ? (
        <>
          <p className="lessons-term">
            <MarkedWord word={item.word} parts={silentParts(item.word, item.silent)} />
          </p>
          {!outcome.correct && <Yours yours={letterGroups(item.word, outcome.picked ?? [])} right="Chữ câm" expected={outcome.expected} />}
        </>
      ) : (
        <SilentLetters word={item.word} picked={props.picked} onLetter={props.onLetter} onCheck={props.onCheck} />
      );
  }
}

/** The list to pick from. `said`: once answered, how the right one and the picked one are said. */
function Choices({ item, order, outcome, onAnswer, english = false, said = false }: Pick<ItemViewProps, 'item' | 'order' | 'outcome' | 'onAnswer'> & { english?: boolean; said?: boolean }) {
  const labels = optionLabels(item);
  const accepted = correctIndices(item);
  const right = order.indexOf(outcome && accepted.includes(outcome.chosen) ? outcome.chosen : (accepted[0] ?? -1));
  const mine = outcome ? order.indexOf(outcome.chosen) : null;
  const saidLine = (text: string) => {
    const r = decode(text);
    return keyOf(r.spokenText) === keyOf(text) ? undefined : <SaidLine result={r} />;
  };
  return (
    <ChoiceList
      className="lessons-choices"
      label="Các lựa chọn"
      lang={english ? 'en' : 'vi'}
      choices={order.map((authored, pos) => ({
        id: String(authored),
        text: labels[authored],
        after: said && outcome && (pos === right || pos === mine) ? saidLine(labels[authored]) : undefined,
      }))}
      picked={mine}
      right={right}
      onPick={(pos) => onAnswer({ kind: 'choice', index: order[pos] })}
    />
  );
}

/** The sentence with its gap, and the lines to type on. */
function TypeGap({ text, typed, onType, onCheck, onAnswer, inputRef }: Pick<ItemViewProps, 'typed' | 'onType' | 'onCheck' | 'onAnswer' | 'inputRef'> & { text: string }) {
  const gap = parseGap(text);
  const slots = gap ? splitWords(gap.gap).length : 1;
  const skipAria = useShortcutAria('skip');
  return (
    <>
      <p className="lessons-term lessons-gapped" lang="en">
        {gap?.before}
        {Array.from({ length: slots }, (_, i) => (
          // one ruled place per missing word, all as wide: its length would be a hint
          <Fragment key={i}>
            {' '}
            <span className="lessons-slot" role="img" aria-label="chỗ trống" />
          </Fragment>
        ))}
        {gap?.after && !/^[.,!?;:]/.test(gap.after) && ' '}
        {gap?.after}
      </p>
      <AnswerField value={typed} onChange={onType} onSubmit={onCheck} rows={1} placeholder={tl`Gõ ${slots} từ còn thiếu`} inputRef={inputRef} maxLength={200} />
      <div className="sess-links">
        <button type="button" className="link-btn is-muted" onClick={() => onAnswer({ kind: 'text', value: '' })} aria-keyshortcuts={skipAria}>
          Không nghe ra
        </button>
      </div>
    </>
  );
}

/** Tap the silent letters of a word (toggle buttons with aria-pressed), then "Kiểm tra" in the dock. */
function SilentLetters({ word, picked, onLetter, onCheck }: { word: string; picked: number[]; onLetter: (i: number | null) => void; onCheck: () => void }) {
  const tappable = useMemo(() => new Set(letterIndices(word)), [word]);
  return (
    <>
      <div
        className="lessons-letters"
        role="group"
        aria-label={tl`Các chữ cái của từ ${asIs(word)}`}
        lang="en"
        onKeyDown={(e) => {
          // Enter checks, as the dock says: the letter tapped last keeps the focus and would take its mark off (Space marks)
          if (e.key !== 'Enter' || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
          e.preventDefault();
          if (!e.repeat) onCheck();
        }}
      >
        {[...word].map((ch, i) =>
          tappable.has(i) ? (
            <button
              key={i}
              type="button"
              aria-pressed={picked.includes(i)}
              aria-label={tl`${ch}, chữ thứ ${i + 1}`}
              onClick={() => onLetter(i)}
            >
              {ch}
            </button>
          ) : (
            <span key={i} aria-hidden="true">
              {ch}
            </span>
          ),
        )}
      </div>
      <div className="sess-links lessons-unpick">
        {picked.length > 0 && (
          <button type="button" className="link-btn is-muted" onClick={() => onLetter(null)}>
            Bỏ chọn
          </button>
        )}
      </div>
    </>
  );
}

/**
 * Courses about spelling: the typed letters against the answer, wrong / extra ones struck, missing ones underlined,
 * plus a plain "thiếu b, thừa p" (what screen readers get), so the marks never carry the meaning alone.
 */
function LetterSlip({ expected, typed }: { expected: string; typed: string }) {
  const parts = useMemo(() => letterDiff(expected, typed), [expected, typed]);
  const summary = letterDiffSummary(parts);
  if (parts.length === 0 || !summary) return null;
  return (
    <p className="lessons-slip">
      <span lang="en" aria-hidden="true">
        {parts.map((p, i) => (p.kind === 'same' ? <span key={i} lang="en">{p.text}</span> : p.kind === 'extra' ? <del key={i} lang="en">{p.text}</del> : <ins key={i} lang="en">{p.text}</ins>))}
      </span>{' '}
      <span className="meta">{summary}</span>
    </p>
  );
}
