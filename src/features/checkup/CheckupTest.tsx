import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ArrowRight, Check, LoaderCircle, Play, TriangleAlert, VolumeX } from 'lucide-react';
import { pendingWords } from '../../components/pendingLabel';
import { Icon } from '../../components/Icon';
import SwapLabel from '../../components/SwapLabel';
import { useShortcutAria, useShortcuts } from '../../components/useShortcuts';
import { MAX_PLAYS } from '../../core/benchmark';
import { sayOf } from '../../core/playback';
import { DRAWN_FORM } from '../../core/benchmark';
import { checkupClipVoice } from '../../data/checkupVoices';
import { prefetchSpeech, useSpeechPendingKind } from '../../core/tts';
import type { BenchmarkForm } from '../../data/benchmarkTypes';
import {
  advance,
  blocker,
  choose,
  chosenOf,
  currentItem,
  nextLabel,
  optionOrder,
  playLabel,
  playsLeft,
  playsUsed,
  progressPct,
  recordPlay,
  setTyped,
  stepLabel,
  typedOf,
  type TestState,
} from './checkupModel';
import { connectedLines, useCheckupAudio } from './useCheckupAudio';

/** Ignore a second "next" within this window (held or double Enter). */
const NEXT_GUARD_MS = 350;

function isCoarse(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

export default function CheckupTest({
  form,
  state,
  resumed,
  onChange,
  onVoice,
  onFinish,
  onAbandon,
}: {
  form: BenchmarkForm;
  state: TestState;
  resumed: boolean;
  onChange: (next: TestState) => void;
  /** A voice actually spoke (the AI voice, or the browser voice it fell back to). */
  onVoice: (label: string | null) => void;
  onFinish: (final: TestState) => void;
  onAbandon: () => void;
}) {
  const item = currentItem(state, form);
  const audio = useCheckupAudio(onVoice, form.id === DRAWN_FORM);
  const pendingKind = useSpeechPendingKind();
  const { stop } = audio;
  const [nudgeFor, setNudgeFor] = useState<string | null>(null); // the item the empty-answer nudge is for
  const [confirmQuit, setConfirmQuit] = useState(false);
  const lastNext = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const headRef = useRef<HTMLHeadingElement>(null);
  const id = item ? (item.kind === 'sentence' ? item.sentence.id : item.question.id) : '';
  const [resumedAt] = useState(id); // the "resumed" note shows on the first item only
  const nudge = nudgeFor === id && !!id;
  const setNudge = (on: boolean) => setNudgeFor(on ? id : null);

  // A new item: stop the audio, put focus where the work is.
  useEffect(() => {
    stop();
    if (isCoarse()) return;
    if (inputRef.current) inputRef.current.focus({ preventScroll: true });
    else headRef.current?.focus({ preventScroll: true });
  }, [id, stop]);

  // AI voice: generate this item's connected audio in the background (no-op with the browser voice). Only the current
  // item (all its lines: they are played anyway): a free key allows a few speech requests a minute and ~30 a day.
  const upcoming = (
    !item ? [] : item.kind === 'sentence' ? connectedLines([item.sentence.text], sayOf(item.sentence)) : connectedLines(item.question.lines, item.question.say)
  ).join('\n');
  // the speaker of the first line; a two-person talk arms only that line (one voice per prefetch)
  const voiceIds = !item ? [] : item.kind === 'sentence' ? [item.sentence.voice] : item.question.lines.map((_, i) => item.question.voices?.[i]);
  const oneVoice = voiceIds.every((v) => v === voiceIds[0]);
  const firstVoice = voiceIds[0];
  useEffect(() => {
    if (!upcoming) return;
    const lines = upcoming.split('\n');
    prefetchSpeech(lines, { mode: 'connected', ahead: oneVoice ? lines.length - 1 : 0, voice: checkupClipVoice(firstVoice) });
  }, [upcoming, oneVoice, firstVoice]);

  const used = playsUsed(state, form);
  const left = playsLeft(state, form);
  const isPlaying = audio.playing === id && !!id;
  const block = blocker(state, form);

  const listen = () => {
    if (!item || isPlaying || !audio.canSpeak) return;
    const next = recordPlay(state, form);
    if (!next) return;
    onChange(next); // saved before speaking: a reload never gives a free play
    setNudge(false);
    if (item.kind === 'sentence') void audio.play(id, [item.sentence.text], sayOf(item.sentence), item.sentence.voice);
    else void audio.play(id, item.question.lines, item.question.say, item.question.voices);
  };

  const goNext = (force = false) => {
    const now = Date.now();
    if (now - lastNext.current < NEXT_GUARD_MS) return;
    if (block === 'not-played') {
      listen();
      return;
    }
    if (block === 'empty' && !nudge && !force) {
      setNudge(true);
      return;
    }
    lastNext.current = now;
    stop();
    const { state: next, done } = advance(state, form);
    if (done) onFinish(state);
    else onChange(next);
  };

  // The shared "listen again" key (Esc / Ctrl+Space, works in the answer field too): exactly the "Nghe" button's path,
  // so the limit of plays (MAX_PLAYS) and the saved count are the same. Nothing else is shared here: no slow, no
  // careful, no hint (the test measures one natural listening).
  useShortcuts({
    replay: () => {
      if (!item || isPlaying || !audio.canSpeak || left <= 0) return false;
      listen();
    },
  });
  const replayAria = useShortcutAria('replay');

  // Keys outside the text field: Enter = listen / next, 1–4 = pick an option.
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keyRef.current = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (t?.closest('[role="dialog"], [data-popover]')) return;
      if (t && (t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement || t.isContentEditable)) return;
      if (t instanceof HTMLInputElement) return; // the answer field handles its own keys
      if (e.key === 'Enter') {
        // a focused link / other button keeps its own Enter; the listen button and options use "next"
        if (t && t.closest('a, button') && !t.closest('.ck-opt, .ck-play')) return;
        e.preventDefault();
        if (!e.repeat) goNext();
        return;
      }
      if (item?.kind === 'question' && /^[1-9]$/.test(e.key)) {
        const k = Number(e.key) - 1;
        const order = optionOrder(state, item.question);
        if (k < order.length) {
          e.preventDefault();
          onChange(choose(state, form, order[k]));
          setNudge(false);
        }
      }
    };
  });
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const onInputKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) goNext();
    }
  };

  if (!item) return null;
  const partLabel = item.kind === 'sentence' ? 'Phần 1 · Chép chính tả' : 'Phần 2 · Nghe hiểu';
  const pct = progressPct(state, form);
  const chosen = chosenOf(state, form);
  // Options in this attempt's shuffled order; `order[k]` is the original index (what is stored).
  const order = item.kind === 'question' ? optionOrder(state, item.question) : [];
  const focusIdx = Math.max(0, chosen === null ? 0 : order.indexOf(chosen));
  const pickAt = (k: number, focus: boolean) => {
    const n = order.length;
    const kk = ((k % n) + n) % n;
    onChange(choose(state, form, order[kk]));
    setNudge(false);
    if (focus) optionRefs.current[kk]?.focus();
  };
  // Radio group keys: arrows move the selection (and focus) like native radios.
  const onOptionKey = (e: ReactKeyboardEvent<HTMLButtonElement>, k: number) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      pickAt(k + 1, true);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      pickAt(k - 1, true);
    }
  };

  return (
    <section className="card ck-test" aria-labelledby="ck-test-title">
      <div className="ck-top">
        <h2 id="ck-test-title" className="ck-part" ref={headRef} tabIndex={-1}>
          {partLabel}
        </h2>
        <span className="ck-step tabular" aria-live="polite">
          {stepLabel(state, form)}
        </span>
      </div>
      <div
        className="progress ck-progress"
        role="progressbar"
        aria-label="Tiến độ bài kiểm tra"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <span style={{ width: `${pct}%` }} />
      </div>
      {resumed && id === resumedAt && <p className="meta ck-resumed">Đã mở lại bài đang làm dở.</p>}

      {item.kind === 'question' && (
        <p className="ck-question" id="ck-question">
          {item.question.question}
        </p>
      )}

      <div className="panel ck-listen">
        <button
          type="button"
          className={'btn btn-lg ck-play ' + (used === 0 ? 'btn-primary' : 'btn-soft')}
          onClick={listen}
          disabled={!audio.canSpeak || left <= 0 || isPlaying}
          aria-busy={(isPlaying && audio.pending) || undefined}
          aria-keyshortcuts={replayAria}
        >
          {isPlaying && audio.pending ? (
            <Icon icon={LoaderCircle} size={17} className="icon-spin" />
          ) : (
            <Icon icon={Play} size={17} fill="currentColor" strokeWidth={1.5} />
          )}
          {/* sized for the longest label it can show: the count, "Đang phát…" and "Đang tạo…" never resize it */}
          <SwapLabel
            show={isPlaying ? (audio.pending ? 2 : 1) : 0}
            labels={[playLabel(used, false), playLabel(used, true), pendingWords(pendingKind).label, playLabel(1, false), playLabel(MAX_PLAYS, false)]}
          />
        </button>
        <span className="ck-listen-note">
          Tối đa {MAX_PLAYS} lần · tốc độ tự nhiên
        </span>
      </div>

      {!audio.canSpeak && (
        <div className="callout callout-warn" role="alert">
          <Icon icon={VolumeX} size={16} />
          <div>Trình duyệt này không có giọng đọc tiếng Anh. Hãy dùng Chrome, Edge hoặc Safari bản mới.</div>
        </div>
      )}

      {item.kind === 'sentence' ? (
        <div className="ck-answer">
          <label htmlFor="ck-input" className="field-label">
            Gõ lại những gì bạn nghe được
          </label>
          <input
            id="ck-input"
            ref={inputRef}
            className="input ck-input"
            value={typedOf(state, form)}
            onChange={(e) => {
              onChange(setTyped(state, form, e.target.value));
              if (nudge) setNudge(false);
            }}
            onKeyDown={onInputKey}
            maxLength={500}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="next"
            lang="en"
            aria-describedby={nudge ? 'ck-nudge' : undefined}
          />
        </div>
      ) : (
        <div className="ck-options" role="radiogroup" aria-labelledby="ck-question">
          {order.map((orig, k) => {
            const on = chosen === orig;
            const o = item.question.options[orig];
            return (
              <button
                key={orig}
                ref={(el) => {
                  optionRefs.current[k] = el;
                }}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={o}
                tabIndex={k === focusIdx ? 0 : -1}
                className={'ck-opt' + (on ? ' is-on' : '')}
                onClick={() => pickAt(k, false)}
                onKeyDown={(e) => onOptionKey(e, k)}
                aria-keyshortcuts={String(k + 1)}
              >
                <span className="ck-opt-key" aria-hidden="true">
                  {on ? <Icon icon={Check} size={15} strokeWidth={2.5} /> : k + 1}
                </span>
                <span className="ck-opt-label" aria-hidden="true">
                  {o}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {nudge && (
        <div className="callout callout-warn ck-nudge" id="ck-nudge" role="status">
          <Icon icon={TriangleAlert} size={16} />
          <div>
            {item.kind === 'sentence' ? 'Bạn chưa gõ gì. Gõ vài từ nghe được, hoặc ' : 'Bạn chưa chọn đáp án. Chọn một đáp án, hoặc '}
            <button type="button" className="ck-link" onClick={() => goNext(true)}>
              {item.kind === 'sentence' ? 'bỏ qua câu này' : 'bỏ qua đoạn này'}
            </button>
            .
          </div>
        </div>
      )}

      <div className="ck-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmQuit(true)} disabled={confirmQuit}>
          Bỏ bài
        </button>
        <button
          type="button"
          className={'btn btn-lg ck-next' + (used > 0 ? ' btn-primary' : '')}
          onClick={() => goNext()}
          disabled={used === 0}
          aria-keyshortcuts="Enter"
        >
          {nextLabel(state, form)}
          <Icon icon={ArrowRight} size={17} />
        </button>
      </div>

      {confirmQuit && (
        <div className="callout callout-warn ck-quit" role="alert">
          <Icon icon={TriangleAlert} size={16} />
          <div className="stack-sm">
            <span>Bỏ bài đang làm? Các câu trả lời sẽ không được lưu.</span>
            <span className="row">
              <button type="button" className="btn btn-sm btn-danger" onClick={onAbandon}>
                Bỏ bài
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setConfirmQuit(false)}>
                Làm tiếp
              </button>
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
