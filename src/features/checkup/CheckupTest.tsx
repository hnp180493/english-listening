// The test itself: one sentence to write down, or one passage and its question. It returns a session's body and dock
// (components/session); CheckupPage wraps them in <SessionScreen>. Nothing here tells right from wrong before the end.

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ArrowRight, Check, Volume2, VolumeX } from 'lucide-react';
import { Icon } from '../../components/Icon';
import OptionKey from '../../components/OptionKey';
import PlayButton from '../../components/PlayButton';
import AnswerField from '../../components/session/AnswerField';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { useWarmAhead } from '../../components/session/useWarmAhead';
import { inOpenPopover } from '../../components/popoverFocus';
import { useShortcutAria, useShortcuts } from '../../components/useShortcuts';
import { DRAWN_FORM } from '../../core/benchmark';
import { sayOf } from '../../core/playback';
import { prefetchSpeech } from '../../core/tts';
import type { BenchmarkForm } from '../../data/benchmarkTypes';
import { checkupClipVoice } from '../../data/checkupVoices';
import {
  advance,
  blocker,
  choose,
  chosenOf,
  currentItem,
  MAX_TYPED,
  nextLabel,
  optionOrder,
  partLabel,
  playLabel,
  playsLeft,
  playsNote,
  playsUsed,
  recordPlay,
  setTyped,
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
}: {
  form: BenchmarkForm;
  state: TestState;
  resumed: boolean;
  onChange: (next: TestState) => void;
  /** A voice actually spoke (the AI voice, or the browser voice it fell back to). */
  onVoice: (label: string | null) => void;
  onFinish: (final: TestState) => void;
}) {
  const item = currentItem(state, form);
  const audio = useCheckupAudio(onVoice, form.id === DRAWN_FORM);
  const { stop } = audio;
  const [nudgeFor, setNudgeFor] = useState<string | null>(null); // the item the empty-answer nudge is for
  const lastNext = useRef(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const askRef = useRef<HTMLHeadingElement>(null);
  const id = item ? (item.kind === 'sentence' ? item.sentence.id : item.question.id) : '';
  const [resumedAt] = useState(id); // the "resumed" note shows on the first item only
  const nudge = nudgeFor === id && !!id;
  const setNudge = (on: boolean) => setNudgeFor(on ? id : null);

  /** Where the work is: the answer lines, or the question. Not on a phone, where it would open the keyboard. */
  const focusWork = () => {
    if (isCoarse()) return;
    (inputRef.current ?? askRef.current)?.focus({ preventScroll: true });
  };

  useEffect(() => {
    stop();
    window.scrollTo({ top: 0 });
    focusWork();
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
  // its shipped clips, ready for the tap on "Nghe"
  useWarmAhead(upcoming ? upcoming.split('\n').map((text, i) => ({ text, mode: 'connected', voice: checkupClipVoice(voiceIds[i]) })) : []);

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
    focusWork(); // the key is disabled while it plays and would drop the focus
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
  }, { root: inputRef });
  const replayAria = useShortcutAria('replay');

  // Keys outside the answer field (it handles its own Enter): Enter = listen / next, 1–4 = pick an option.
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keyRef.current = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (inOpenPopover(t) || t?.closest('[role="dialog"]')) return;
      if (t && (t instanceof HTMLTextAreaElement || t instanceof HTMLInputElement || t instanceof HTMLSelectElement || t.isContentEditable)) return;
      if (e.key === 'Enter') {
        // a focused link / other button keeps its own Enter; the listen key and the options use "next"
        if (t && t.closest('a, button') && !t.closest('.ck-opt, .dock-key')) return;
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

  if (!item) return null;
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
    if (e.altKey || e.ctrlKey || e.metaKey) return; // Alt + ← goes back
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      pickAt(k + 1, true);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      pickAt(k - 1, true);
    }
  };

  return (
    <>
      <SessionBody mid>
        <p className="sess-lab">
          {partLabel(state)}
          {resumed && id === resumedAt && <> · Đã mở lại bài đang làm dở.</>}
        </p>
        {!audio.canSpeak && (
          <div className="callout callout-warn ck-novoice" role="alert">
            <Icon icon={VolumeX} size={16} />
            <div>Trình duyệt này không có giọng đọc tiếng Anh. Hãy dùng Chrome, Edge hoặc Safari bản mới.</div>
          </div>
        )}

        {item.kind === 'sentence' ? (
          <AnswerField
            id="ck-input"
            inputRef={inputRef}
            value={typedOf(state, form)}
            onChange={(v) => {
              onChange(setTyped(state, form, v));
              if (nudge) setNudge(false);
            }}
            onSubmit={() => goNext()}
            placeholder="Gõ lại những gì bạn nghe được"
            describedBy={nudge ? 'ck-nudge' : undefined}
            maxLength={MAX_TYPED}
          />
        ) : (
          <>
            <h2 className="sess-ask ck-question" id="ck-question" ref={askRef} tabIndex={-1}>
              {item.question.question}
            </h2>
            <div className="sess-choices" role="radiogroup" aria-labelledby="ck-question">
              {order.map((orig, k) => {
                const on = chosen === orig;
                return (
                  <button
                    key={orig}
                    ref={(el) => {
                      optionRefs.current[k] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    tabIndex={k === focusIdx ? 0 : -1}
                    className={'sess-choice ck-opt' + (on ? ' is-on' : '')}
                    onClick={() => pickAt(k, false)}
                    onKeyDown={(e) => onOptionKey(e, k)}
                    aria-keyshortcuts={String(k + 1)}
                  >
                    <OptionKey n={k + 1} />
                    <span className="sess-choice-text">{item.question.options[orig]}</span>
                    {on && <Icon icon={Check} size={21} strokeWidth={2.6} />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {nudge && (
          <p className="ck-nudge" id="ck-nudge" role="status">
            {item.kind === 'sentence' ? 'Bạn chưa gõ gì. Gõ vài từ nghe được, hoặc ' : 'Bạn chưa chọn đáp án. Chọn một đáp án, hoặc '}
            <button type="button" className="ck-link" onClick={() => goNext(true)}>
              {item.kind === 'sentence' ? 'bỏ qua câu này' : 'bỏ qua đoạn này'}
            </button>
            .
          </p>
        )}
      </SessionBody>
      <SessionDock over={playsNote(used)}>
        {/* one natural listening per play: it cannot be stopped, so the key only says that it is playing */}
        <PlayButton
          text=""
          variant={used === 0 ? 'key-go' : 'key'}
          icon={isPlaying ? Volume2 : undefined}
          label={isPlaying ? 'Đang phát' : 'Nghe'}
          playingLabel="Đang phát"
          ariaLabel={playLabel(used, isPlaying)}
          pending={isPlaying && audio.pending}
          onToggle={listen}
          disabled={!audio.canSpeak || left <= 0 || isPlaying}
          keyShortcuts={replayAria}
        />
        <button
          type="button"
          className={'btn btn-lg dock-main ' + (used > 0 && block === null ? 'btn-primary' : 'is-off')}
          onClick={() => goNext()}
          disabled={used === 0}
          aria-keyshortcuts="Enter"
        >
          {nextLabel(state, form)}
          <Icon icon={ArrowRight} size={19} />
        </button>
      </SessionDock>
    </>
  );
}
