import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, TriangleAlert, X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import SwapLabel from '../../components/SwapLabel';
import { decode } from '../../core/decoder';
import { speak, stopSpeaking, ttsSupported } from '../../core/tts';
import ListenPair from '../../components/ListenPair';
import PlayButton from '../../components/PlayButton';
import SpokenSentence from '../../components/SpokenSentence';
import { useShortcutAria, useShortcuts } from '../../components/useShortcuts';
import { CAREFUL_RATE, CONNECTED_SLOW_TITLE, CONNECTED_TITLE, carefulPlan } from '../../core/playback';
import type { ChooseItem, Lesson, ListenTypeItem, QuizItem, SilentLetterItem } from '../../data/lessonTypes';
import { MarkedWord, WordListen } from './Blocks';
import { quizPlayback, resultPlayback, type QuizPlayback } from './quizPlayback';
import SpeakIconButton from './SpeakIconButton';
import {
  checkAnswer,
  correctIndices,
  displayOrder,
  exactSpelling,
  isConnectedSpeechItem,
  itemSentence,
  letterDiff,
  letterDiffSummary,
  letterIndices,
  optionLabels,
  optionUnit,
  parseGap,
  silentParts,
  type OptionUnit,
  type QuizOutcome,
  type QuizResponse,
} from './logic';
import { useKeyboard } from './useKeyboard';
import { splitWords } from '../../core/dictation/normalize';
import { tl, tr } from '../../i18n';

/** The listen-choose prompt as one whole sentence per kind of option, so each has its own English (docs/i18n.md). */
function listenChooseTitle(unit: OptionUnit): string {
  if (unit === 'từ') return 'Nghe và chọn từ bạn nghe được';
  if (unit === 'cụm từ') return 'Nghe và chọn cụm từ bạn nghe được';
  return 'Nghe và chọn câu bạn nghe được';
}

/** The listen buttons of a quiz item before answering: "Nghe" + turtle, both in the item's playback mode. */
function QuizListen({ play }: { play: QuizPlayback }) {
  return (
    <div className="lessons-q-audio">
      <PlayButton
        text={play.text}
        mode={play.mode}
        label="Nghe"
        variant="soft"
        title={play.mode === 'connected' ? CONNECTED_TITLE : undefined}
      />
      {/* connected items: still the connected version, slower (the careful one would give the answer away) */}
      <SpeakIconButton
        text={play.text}
        mode={play.mode}
        rate={play.slowRate}
        slow={play.mode === 'connected'}
        label={play.mode === 'connected' ? CONNECTED_SLOW_TITLE : undefined}
        size="md"
      />
    </div>
  );
}

export interface QuizProps {
  lesson: Lesson;
  onFinish: (outcomes: QuizOutcome[]) => void;
  onExit: () => void; // back to the lesson content
  /** Rendered inside another page (Ôn tập): hides "Câu x/y" and "Xem lại bài học". */
  embedded?: boolean;
}

/** One-item-per-screen quiz with immediate feedback. */
export default function Quiz({ lesson, onFinish, onExit, embedded = false }: QuizProps) {
  const items = lesson.quiz;
  const total = items.length;
  const [seed] = useState(() => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<QuizOutcome[]>([]);
  const nextRef = useRef<HTMLButtonElement>(null);

  const item: QuizItem | undefined = items[index];
  const current: QuizOutcome | undefined = outcomes[index];
  const order = useMemo(() => (item ? displayOrder(item, seed + index * 7919) : []), [item, seed, index]);

  // Auto-play listening items when they appear; stop audio when leaving.
  const play = useMemo(() => (item ? quizPlayback(item, lesson.course) : null), [item, lesson.course]);
  useEffect(() => {
    if (!play) return;
    const t = window.setTimeout(() => void speak(play.text, { mode: play.mode }), 300);
    return () => {
      window.clearTimeout(t);
      stopSpeaking();
    };
  }, [play]);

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
    const o = checkAnswer(item, resp, lesson.course);
    setOutcomes((prev) => {
      const next = [...prev];
      next[index] = o;
      return next;
    });
  };

  const goNext = () => {
    if (!current || advancedRef.current === index) return;
    advancedRef.current = index;
    stopSpeaking();
    if (index + 1 < total) {
      setIndex(index + 1);
      window.scrollTo({ top: 0 });
    } else {
      onFinish(items.map((_, i) => outcomes[i]).filter((o): o is QuizOutcome => !!o));
    }
  };

  // once answered, an item with no audio of its own ("Chạm vào một từ…") has the result's "Nghe": the keys play that
  const after = useMemo(() => (current && item && !play ? resultPlayback(item, lesson.course) : null), [current, item, play, lesson.course]);
  const heard = play ?? after;

  const replay = () => {
    if (heard) void speak(heard.text, { mode: heard.mode });
  };

  // The shared practice keys (they work while typing): replay / slow = the item's "Nghe" and turtle (still the
  // item's own mode); careful = "Rõ từng từ" of the feedback, so only after answering; skip = "Không nghe ra"
  // before answering (typed items), "Câu tiếp" after.
  useShortcuts({
    replay: () => (heard ? void replay() : false),
    slow: () => (heard ? void speak(heard.text, { rate: heard.slowRate, mode: heard.mode, slow: heard.mode === 'connected' }) : false),
    careful: () => {
      if (!current || !item || !isConnectedSpeechItem(item, lesson.course)) return false;
      const sentence = itemSentence(item);
      if (!sentence.trim()) return false;
      const plan = carefulPlan(sentence, CAREFUL_RATE);
      void speak(plan.text, { rate: plan.rate, mode: plan.mode });
    },
    skip: () => {
      if (current) return goNext();
      if (item?.type === 'listen-type') return answer({ kind: 'text', value: '' });
      return false;
    },
  });
  const skipAria = useShortcutAria('skip');

  // Answered: Enter goes on even when a button of the quiz has focus (a click on the result's "Nghe" left it there,
  // and Enter then played it again instead), as in Chép chính tả (owner, 2026-12-01). "Xem lại bài học" keeps its own.
  const goNextRef = useRef(goNext);
  useEffect(() => {
    goNextRef.current = goNext;
  });
  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const t = e.target instanceof HTMLButtonElement ? e.target : null;
      if (!t || !t.closest('.lessons-quiz') || t.closest('.lessons-quiz-exit, [data-popover], [role="dialog"]')) return;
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
      return false;
    }
    if (e.key === 'r' || e.key === 'R') {
      replay();
      return heard !== null;
    }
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
      <div className="card lessons-empty">
        <p>Bài này chưa có câu hỏi.</p>
        <button type="button" className="btn" onClick={onExit}>
          <Icon icon={ArrowLeft} size={16} />
          Quay lại bài học
        </button>
      </div>
    );
  }

  const isLast = index + 1 === total;

  return (
    <div className="lessons-quiz">
      {!ttsSupported() && (item.type === 'listen-choose' || item.type === 'listen-type' || (item.type === 'choose' && !!item.play)) && (
        <div className="callout callout-warn" role="alert">
          <Icon icon={TriangleAlert} size={16} />
          <div>
            Trình duyệt này không có giọng đọc nên không phát được câu nghe. Hãy dùng Chrome, Edge hoặc Safari bản mới.
          </div>
        </div>
      )}

      <div className="card lessons-quiz-card">
        {!embedded && (
          <p className="meta lessons-quiz-count">
            {tl`Câu ${index + 1}/${total}`}
          </p>
        )}
        <ItemView key={index} item={item} order={order} outcome={current} onAnswer={answer} play={play} />

        {current && <Feedback item={item} outcome={current} course={lesson.course} />}

        {current && (
          <div className="lessons-quiz-actions">
            <button
              ref={nextRef}
              type="button"
              className="btn btn-primary btn-lg"
              onClick={goNext}
              aria-keyshortcuts={['Enter', skipAria].filter(Boolean).join(' ')}
            >
              <SwapLabel show={isLast ? 0 : 1} labels={['Xem kết quả', 'Câu tiếp']} />
              <Icon icon={ArrowRight} size={17} />
            </button>
          </div>
        )}
      </div>

      {!embedded && (
        <button type="button" className="btn btn-ghost btn-sm lessons-quiz-exit" onClick={onExit}>
          <Icon icon={ArrowLeft} size={15} />
          Xem lại bài học
        </button>
      )}
    </div>
  );
}

interface ItemViewProps {
  item: QuizItem;
  order: number[];
  outcome: QuizOutcome | undefined;
  onAnswer: (r: QuizResponse) => void;
  play: QuizPlayback | null;
}

function ItemView({ item, order, outcome, onAnswer, play }: ItemViewProps) {
  switch (item.type) {
    case 'listen-choose': {
      return (
        <>
          <h2 className="lessons-q-title">{listenChooseTitle(optionUnit(item.options))}</h2>
          {play && <QuizListen play={play} />}
          <Options item={item} order={order} outcome={outcome} onAnswer={onAnswer} english />
        </>
      );
    }
    case 'listen-type':
      return <TypeItemView item={item} outcome={outcome} onAnswer={onAnswer} play={play} />;
    case 'spot':
      return (
        <>
          <h2 className="lessons-q-title">{item.prompt}</h2>
          <p className="lessons-q-sentence" lang="en">
            {item.text}
          </p>
          <p className="lessons-q-sub muted">
            {item.unit === 'boundary' ? 'Chạm vào chỗ nối giữa hai từ:' : 'Chạm vào một từ:'}
          </p>
          <Options item={item} order={order} outcome={outcome} onAnswer={onAnswer} chips />
        </>
      );
    case 'choose':
      return <ChooseView item={item} order={order} outcome={outcome} onAnswer={onAnswer} play={play} />;
    case 'silent-letter':
      return <SilentLetterView item={item} outcome={outcome} onAnswer={onAnswer} play={play} />;
    case 'which-rule':
      return (
        <>
          <h2 className="lessons-q-title">Hiện tượng nào giải thích sự thay đổi này?</h2>
          <div className="lessons-q-rule" lang="en">
            <span className="lessons-q-written">{item.written}</span>
            <span className="lessons-q-arrow" role="img" aria-label="đọc là">
              <Icon icon={ArrowRight} size={20} />
            </span>
            <span className="lessons-q-spoken">{item.spoken}</span>
          </div>
          <Options item={item} order={order} outcome={outcome} onAnswer={onAnswer} />
        </>
      );
  }
}

interface OptionsProps {
  item: QuizItem;
  order: number[];
  outcome: QuizOutcome | undefined;
  onAnswer: (r: QuizResponse) => void;
  english?: boolean;
  chips?: boolean;
}

function Options({ item, order, outcome, onAnswer, english = false, chips = false }: OptionsProps) {
  const labels = optionLabels(item);
  const right = new Set(correctIndices(item));
  const answered = !!outcome;

  return (
    <div className={chips ? 'lessons-chips' : 'lessons-options'} role="group" aria-label="Các lựa chọn">
      {order.map((authored, pos) => {
        const isRight = right.has(authored);
        const isChosen = outcome?.chosen === authored;
        const cls = [
          chips ? 'lessons-chip-opt' : 'lessons-opt',
          answered && isRight ? 'is-correct' : '',
          answered && isChosen && !isRight ? 'is-wrong' : '',
          answered && !isRight && !isChosen ? 'is-dim' : '',
        ]
          .filter(Boolean)
          .join(' ');
        let label = labels[authored];
        if (chips && item.type === 'spot' && item.unit === 'boundary') label = label.replace(' ', '‿');
        const state = answered ? (isRight ? ', đáp án đúng' : isChosen ? ', bạn chọn — sai' : '') : '';
        return (
          <button
            key={authored}
            type="button"
            className={cls}
            disabled={answered}
            onClick={() => onAnswer({ kind: 'choice', index: authored })}
            aria-label={`${pos + 1}. ${tr(labels[authored])}${tr(state)}`}
            aria-keyshortcuts={pos < 9 ? String(pos + 1) : undefined}
          >
            {pos < 9 && (
              <span className="lessons-opt-key" aria-hidden="true">
                {pos + 1}
              </span>
            )}
            <span className="lessons-opt-label" lang={english || chips ? 'en' : undefined}>
              {label}
            </span>
            {answered && isRight && <Icon icon={Check} size={18} strokeWidth={2.5} className="lessons-opt-mark" />}
            {answered && isChosen && !isRight && (
              <Icon icon={X} size={18} strokeWidth={2.5} className="lessons-opt-mark" />
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Plain multiple choice: Vietnamese prompt, optional English word shown big, optional audio. */
function ChooseView({
  item,
  order,
  outcome,
  onAnswer,
  play,
}: {
  item: ChooseItem;
  order: number[];
  outcome: QuizOutcome | undefined;
  onAnswer: (r: QuizResponse) => void;
  play: QuizPlayback | null;
}) {
  return (
    <>
      <h2 className="lessons-q-title">{item.prompt}</h2>
      {item.show?.trim() && (
        <p className="lessons-q-sentence lessons-q-show" lang="en">
          {item.show}
        </p>
      )}
      {play && <QuizListen play={play} />}
      <Options item={item} order={order} outcome={outcome} onAnswer={onAnswer} />
    </>
  );
}

/** Tap the silent letters of a word (toggle buttons with aria-pressed), then "Kiểm tra". */
function SilentLetterView({
  item,
  outcome,
  onAnswer,
  play,
}: {
  item: SilentLetterItem;
  outcome: QuizOutcome | undefined;
  onAnswer: (r: QuizResponse) => void;
  play: QuizPlayback | null;
}) {
  const [picked, setPicked] = useState<number[]>([]);
  const [nudge, setNudge] = useState(false);
  const tappable = useMemo(() => new Set(letterIndices(item.word)), [item.word]);
  const silent = useMemo(() => new Set(item.silent), [item.silent]);
  const chosen = new Set(outcome ? (outcome.picked ?? []) : picked);
  const toggle = (i: number) => {
    if (outcome) return;
    setNudge(false);
    setPicked((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]));
  };
  const check = () => {
    if (outcome) return;
    if (picked.length === 0) {
      setNudge(true);
      return;
    }
    onAnswer({ kind: 'set', indices: picked });
  };

  return (
    <>
      <h2 className="lessons-q-title">{item.prompt ?? 'Chạm vào các chữ câm (viết nhưng không đọc).'}</h2>
      {play && <QuizListen play={play} />}
      <div className="lessons-letters" role="group" aria-label={tl`Các chữ cái của từ ${item.word}`} lang="en">
        {[...item.word].map((ch, i) => {
          if (!tappable.has(i)) {
            return (
              <span key={i} className="lessons-letter-gap" aria-hidden="true">
                {ch}
              </span>
            );
          }
          const on = chosen.has(i);
          const state = outcome
            ? silent.has(i)
              ? on
                ? ' is-correct'
                : ' is-missed'
              : on
                ? ' is-wrong'
                : ' is-dim'
            : '';
          const sr = outcome ? (silent.has(i) ? ', chữ câm' : on ? ', không phải chữ câm' : '') : '';
          return (
            <button
              key={i}
              type="button"
              className={'lessons-letter' + state}
              aria-pressed={on}
              aria-label={tl`${ch}, chữ thứ ${i + 1}${sr}`}
              disabled={!!outcome}
              onClick={() => toggle(i)}
            >
              {ch}
            </button>
          );
        })}
      </div>
      {!outcome && (
        <div className="lessons-letters-actions">
          <button type="button" className="btn btn-primary" onClick={check}>
            Kiểm tra
          </button>
          {picked.length > 0 && (
            <button type="button" className="btn btn-ghost" onClick={() => setPicked([])}>
              Bỏ chọn
            </button>
          )}
        </div>
      )}
      {nudge && !outcome && (
        <p className="lessons-hint" role="status">
          Chạm vào ít nhất một chữ bạn nghĩ là không đọc.
        </p>
      )}
    </>
  );
}

function TypeItemView({
  item,
  outcome,
  onAnswer,
  play,
}: {
  item: ListenTypeItem;
  outcome: QuizOutcome | undefined;
  onAnswer: (r: QuizResponse) => void;
  play: QuizPlayback | null;
}) {
  const [value, setValue] = useState('');
  const [nudge, setNudge] = useState(false);
  const gap = parseGap(item.text);
  const slots = gap ? splitWords(gap.gap).length : 1;
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the box whenever a typed item appears (the item is remounted per question). Not `autoFocus`: it fires
  // once, during the commit, and a parent's effect (or the previous "Tiếp" button leaving) could take it away.
  useEffect(() => {
    if (outcome) return;
    inputRef.current?.focus({ preventScroll: true });
    // a second try after the paint: a page-level focus move (route change, heading) may land after the first
    const t = window.setTimeout(() => {
      if (!outcome && document.activeElement !== inputRef.current) {
        const a = document.activeElement;
        if (!a || a === document.body || a.tagName === 'H2' || a.tagName === 'H1') inputRef.current?.focus({ preventScroll: true });
      }
    }, 120);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (outcome) return;
    if (!value.trim()) {
      setNudge(true);
      return;
    }
    onAnswer({ kind: 'text', value });
  };

  return (
    <>
      <h2 className="lessons-q-title">Nghe và điền từ còn thiếu</h2>
      {play && <QuizListen play={play} />}
      <p className="lessons-q-sentence lessons-q-gapped" lang="en">
        {gap?.before}{' '}
        <span className={'lessons-gap' + (outcome ? (outcome.correct ? ' is-correct' : ' is-wrong') : '')}>
          {outcome ? gap?.gap : Array.from({ length: slots }, () => '____').join(' ')}
        </span>{' '}
        {gap?.after}
      </p>
      <form className="lessons-type-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="lessons-type-input">
          Từ còn thiếu ({slots} từ)
        </label>
        <input
          id="lessons-type-input"
          className="input"
          lang="en"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setNudge(false);
          }}
          disabled={!!outcome}
          ref={inputRef}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder={slots > 1 ? tl`${slots} từ…` : '1 từ…'}
        />
        {!outcome && (
          <>
            <button type="submit" className="btn btn-primary" aria-keyshortcuts="Enter">
              Kiểm tra
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => onAnswer({ kind: 'text', value: '' })}>
              Không nghe ra
            </button>
          </>
        )}
      </form>
      {nudge && !outcome && (
        <p className="lessons-hint" role="status">
          Gõ những gì bạn nghe được, sai cũng không sao.
        </p>
      )}
    </>
  );
}

function Feedback({ item, outcome, course }: { item: QuizItem; outcome: QuizOutcome; course: string }) {
  const sentence = itemSentence(item);
  // Only connected-speech items are decoded: the decoder knows phrases, not spelling (a lone word decodes to itself,
  // and a heteronym in a sentence may be respelled with the wrong vowel).
  const connected = isConnectedSpeechItem(item, course);
  const result = useMemo(() => (connected ? decode(sentence) : null), [connected, sentence]);
  // a listen-choose `say` is the authored speakable text of its answer
  const sayOverride = item.type === 'listen-choose' ? item.say : undefined;
  return (
    <div
      className={'lessons-feedback ' + (outcome.correct ? 'is-correct' : 'is-wrong')}
      role="status"
      aria-live="polite"
    >
      <p className="lessons-feedback-head">
        <span className="lessons-feedback-icon" aria-hidden="true">
          <Icon icon={outcome.correct ? Check : X} size={15} strokeWidth={2.75} />
        </span>
        {outcome.correct ? (
          outcome.heardAs ? (
            <span>
              Nghe đúng! Bạn gõ theo âm, chữ viết là <strong lang="en">{outcome.expected}</strong>.
            </span>
          ) : (
            <span>{outcome.typo ? 'Đúng (chỉ sai chính tả nhẹ).' : 'Chính xác!'}</span>
          )
        ) : item.type === 'silent-letter' ? (
          <span>
            Chưa đúng. Chữ câm: <strong lang="en">{outcome.expected}</strong>
          </span>
        ) : (
          <span>
            Chưa đúng. Đáp án: <strong lang={item.type === 'choose' ? undefined : 'en'}>{outcome.expected}</strong>
          </span>
        )}
      </p>
      {item.type === 'listen-type' && outcome.typed.trim() && !outcome.correct && (
        <TypedMistake expected={outcome.expected} typed={outcome.typed} letters={exactSpelling(course)} />
      )}
      <p className="lessons-feedback-explain">{item.explain}</p>
      {!connected && sentence.trim() && (
        <div className="lessons-feedback-word">
          {item.type === 'silent-letter' ? (
            <MarkedWord word={item.word} parts={silentParts(item.word, item.silent)} className="lessons-feedback-term" />
          ) : (
            <span className="lessons-feedback-term" lang="en">
              {sentence}
            </span>
          )}
          <WordListen text={sentence} name={item.type === 'silent-letter' ? item.word : sentence} />
        </div>
      )}
      {result && result.tokens.length > 0 && (
        <div className="lessons-feedback-decoded">
          <SpokenSentence result={result} compact />
          {/* answered: now the careful word-by-word version may be heard, next to the connected one */}
          <ListenPair text={sentence} decoded={result} say={sayOverride} className="lessons-listen" />
        </div>
      )}
    </div>
  );
}

/**
 * "Bạn gõ: …" under a wrong typed answer. In spelling-focused courses (`letters`) a "Chỗ sai" line follows: the typed
 * letters against the answer, wrong/extra ones struck in red, missing ones inserted and underlined, plus a plain
 * "thiếu b · thừa p" (what screen readers get) so the colours never carry the meaning alone.
 */
function TypedMistake({ expected, typed, letters }: { expected: string; typed: string; letters: boolean }) {
  const parts = useMemo(() => (letters ? letterDiff(expected, typed) : []), [letters, expected, typed]);
  const summary = letterDiffSummary(parts);
  if (!letters || parts.length === 0 || !summary) {
    return (
      <p className="lessons-feedback-typed">
        Bạn gõ: <span lang="en">{typed}</span>
      </p>
    );
  }
  return (
    <p className="lessons-feedback-typed lessons-typed-diff">
      <span>
        Bạn gõ: <span lang="en">{typed.trim()}</span>
      </span>
      <span>
        Chỗ sai:{' '}
        <span className="lessons-diff-word" lang="en" aria-hidden="true">
          {parts.map((p, i) =>
            p.kind === 'same' ? (
              <span key={i}>{p.text}</span>
            ) : p.kind === 'extra' ? (
              <del key={i} className="lessons-diff-extra">
                {p.text}
              </del>
            ) : (
              <ins key={i} className="lessons-diff-missing">
                {p.text}
              </ins>
            ),
          )}
        </span>{' '}
        <span className="lessons-diff-summary">({summary})</span>
      </span>
    </p>
  );
}
