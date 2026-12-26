// One sentence to imitate: hear it, say it, compare. It returns a session's body and dock (components/session) as
// siblings; ShadowingPage wraps them in <SessionScreen>. The dock always starts with "Nghe mẫu" and ends with the next
// step: record, stop, then the next sentence, or the way back to the video or the exercise this sentence came from.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  AudioLines,
  CircleAlert,
  LoaderCircle,
  Mic,
  Play,
  RotateCcw,
  ScanText,
  SkipForward,
  Square,
  TriangleAlert,
  Turtle,
  type LucideIcon,
} from 'lucide-react';
import BigSentence from '../../components/BigSentence';
import { writtenWords } from '../../components/bigSentenceParts';
import { Icon } from '../../components/Icon';
import PlayButton from '../../components/PlayButton';
import { focusedByClick } from '../../components/session/focusedByClick';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { useWarmAhead } from '../../components/session/useWarmAhead';
import Verdict from '../../components/session/Verdict';
import SoundNotes, { SoundMap } from '../../components/SoundNotes';
import SwapLabel from '../../components/SwapLabel';
import { inOpenPopover } from '../../components/popoverFocus';
import { useShortcutAria, useShortcuts } from '../../components/useShortcuts';
import { WordByWord } from '../../components/WordByWord';
import { decode } from '../../core/decoder';
import { backParam, type BackLink } from '../../core/back';
import { hrefFor, navigate, type Route } from '../../core/nav';
import { CAREFUL_ARIA, CAREFUL_LABEL, CAREFUL_RATE, CAREFUL_TITLE, CONNECTED_SLOW_TITLE, connectedText, naturalRate, sayOf } from '../../core/playback';
import { secureContextOk } from '../../core/speech';
import { recordAttempt } from '../../core/stats';
import { speak, stopSpeaking, ttsSupported, useSpeechPending } from '../../core/tts';
import { clickTooSoon } from '../dictation/constants';
import { transcriptCoversTarget } from './autostop';
import { evaluateShadow, seenPhenomena } from './feedback';
import FeedbackView from './FeedbackView';
import PrivacyNote from './PrivacyNote';
import type { ShadowSource } from './sources';
import StepGuide from './StepGuide';
import { buildSteps } from './steps';
import { SELF_LABEL, SELF_SCORE, saveShadowAttempt, toPercent, type SelfRating, type ShadowItem, type ShadowState } from './store';
import { useClipPlayer } from './useClipPlayer';
import { useShadowRecorder, type RecOutcome } from './useRecorder';
import { getLang, tl, tr } from '../../i18n';

const RATINGS: SelfRating[] = ['good', 'ok', 'bad'];

/** The ways to hear the model: as it is said, the same slower, the written words one by one. */
type Way = 'normal' | 'slow' | 'careful';

function delay(ms: number): Promise<void> {
  return new Promise((r) => window.setTimeout(r, ms));
}

function isTypingTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  const tag = t.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
}

/** The last takes of this sentence as one line. One take is no history: its score is already on the screen. */
function History({ item }: { item: ShadowItem | undefined }) {
  if (!item || item.attempts.length < 2) return null;
  return (
    <div className="shadow-history meta">
      <span>{tl`Cao nhất ${toPercent(item.best)}% · ${item.total} lần`}</span>
      <ol aria-label="Điểm các lần gần nhất, cũ nhất trước">
        {item.attempts.map((a, i) => (
          <li key={`${a.at}-${i}`} title={new Date(a.at).toLocaleString(getLang() === 'en' ? 'en-US' : 'vi-VN')}>
            {a.self ? SELF_LABEL[a.self] : `${toPercent(a.score)}%`}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A key of the dock that plays the learner's recording or records again (PlayButton is for the app's voice). */
function DockKey({ icon, label, on, go, ...rest }: { icon: LucideIcon; label: string; on?: boolean; go?: boolean; onClick: () => void; disabled?: boolean; title?: string; keys?: string }) {
  const { keys, ...btn } = rest;
  return (
    <button type="button" className={'dock-key' + (go ? ' is-go' : '')} aria-pressed={on} aria-keyshortcuts={keys} {...btn}>
      <Icon icon={on ? Square : icon} size={20} {...(on || icon === Play ? { fill: 'currentColor', strokeWidth: 1.5 } : {})} />
      <SwapLabel show={on ? 1 : 0} labels={[label, 'Dừng']} />
    </button>
  );
}

interface PracticePanelProps {
  source: ShadowSource;
  item: ShadowItem | undefined;
  nextId: string | null;
  /** The page this one sentence was opened from: its last step goes back there, not to another sentence. */
  back?: BackLink | null;
  /** Nothing recorded in Nói nhại yet: where the recording goes is said here (later only in "Nói nhại là gì?"). */
  firstTime: boolean;
  /** "Ẩn chữ": the written text stays hidden until the learner shows it. */
  blind: boolean;
  /** How many of the three steps are done (nghe mẫu, nói theo, so sánh), for the session's bar. */
  onStage: (done: number) => void;
  onSaved: (state: ShadowState) => void;
}

export default function PracticePanel({ source, item, nextId, back, firstTime, blind, onStage, onSaved }: PracticePanelProps) {
  const result = useMemo(() => decode(source.text), [source.text]);
  // The model the learner imitates must SOUND like the annotated sentence (tur-ni-doff), not a newsreader: the
  // connected version (say ?? speakText). "Rõ từng từ" is the only careful playback.
  const model = useMemo(() => connectedText(source.text, result, sayOf(source)), [source, result]);
  useWarmAhead([{ text: model, mode: 'connected' }]); // ready for the tap on "Nghe mẫu"
  const [activeAnn, setActiveAnn] = useState<string | null>(null);
  const [interruptKey, setInterruptKey] = useState(0);
  const [stepsOpen, setStepsOpen] = useState(false);
  const hasSteps = useMemo(() => buildSteps(result).length > 1, [result]);
  const canSpeak = ttsSupported();

  const workRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<HTMLButtonElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
  const onLevel = useCallback((lv: number) => {
    meterRef.current?.style.setProperty('--shadow-level', lv.toFixed(3));
  }, []);
  const words = result.tokens.length;
  const targetRaw = useMemo(() => writtenWords(result), [result]);
  const isComplete = useCallback((t: string) => transcriptCoversTarget(targetRaw, t), [targetRaw]);
  const rec = useShadowRecorder({
    maxMs: Math.min(40000, Math.max(10000, words * 1000 + 6000)),
    onLevel,
    isComplete,
  });
  const busy = rec.phase === 'recording' || rec.phase === 'starting' || rec.phase === 'stopping';
  const noInput = !rec.canRecord && !rec.canRecognize;
  const customText = source.kind === 'custom' ? source.text : undefined;
  const outcome = rec.outcome;
  const clip = useClipPlayer(outcome?.audioUrl ?? null);

  const fb = useMemo(() => (outcome && outcome.transcript ? evaluateShadow(result, outcome.transcript) : null), [outcome, result]);
  const seen = useMemo(() => seenPhenomena(result, source.focus), [result, source.focus]);

  // Auto-scored take: save once per outcome.
  const recordedFor = useRef<RecOutcome | null>(null);
  useEffect(() => {
    if (!fb || !outcome || recordedFor.current === outcome) return;
    recordedFor.current = outcome;
    onSaved(saveShadowAttempt(source.itemId, { at: Date.now(), score: fb.score }, customText));
    recordAttempt({
      module: 'shadowing',
      itemId: source.itemId,
      correct: fb.score >= 0.9,
      seen,
      missed: fb.classified.missedPhenomena,
    });
  }, [fb, outcome, onSaved, seen, source.itemId, customText]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);
  // The result takes the focus when a take finishes (keyboard / screen-reader users); Enter then goes on.
  const doneAt = useRef(0);
  useEffect(() => {
    // "Nói lại" is gone once the take starts: the keyboard goes on from the button that stops it
    if (rec.phase === 'starting' && document.activeElement === document.body) recRef.current?.focus({ preventScroll: true });
    if (rec.phase !== 'done') return;
    doneAt.current = Date.now();
    workRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [rec.phase]);

  // Self rating (no recognition, or nothing recognised).
  const [rating, setRating] = useState<{ for: RecOutcome | null; value: SelfRating } | null>(null);
  const rated = rating && rating.for === outcome ? rating.value : null;
  const rateSelf = (r: SelfRating) => {
    if (rated) return;
    setRating({ for: outcome, value: r });
    onSaved(saveShadowAttempt(source.itemId, { at: Date.now(), score: SELF_SCORE[r], self: r }, customText));
    recordAttempt({
      module: 'shadowing',
      itemId: source.itemId,
      correct: r === 'good',
      seen,
      missed: r === 'bad' ? seen : [],
    });
    workRef.current?.focus({ preventScroll: true }); // the three buttons are gone
  };

  // ---------------------------------------------------------------- playback: the model, the learner, one after the other
  const [heard, setHeard] = useState(false);
  const [heardSelf, setHeardSelf] = useState<RecOutcome | null>(null);
  const [owner] = useState<object>(() => ({}));
  const pending = useSpeechPending(owner);
  const [saying, setSaying] = useState<Way | null>(null);
  const sayRun = useRef(0);
  const abToken = useRef(0);
  const [abPlaying, setAbPlaying] = useState(false);
  const stopAB = useCallback(() => {
    abToken.current++;
    setAbPlaying(false);
  }, []);
  /** Everything but the app's voice (what speaks next takes that over by itself). */
  const quiet = () => {
    setInterruptKey((k) => k + 1);
    stopAB();
    clip.stop();
  };
  const hush = () => {
    sayRun.current++;
    setSaying(null);
    stopSpeaking();
  };

  const say = (way: Way) => {
    if (busy || !canSpeak) return false; // the model voice must not leak into the microphone
    quiet();
    const run = ++sayRun.current;
    setSaying(way);
    setHeard(true);
    const spoken =
      way === 'careful'
        ? speak(source.text, { rate: CAREFUL_RATE, mode: 'careful', owner })
        : speak(model, { rate: way === 'slow' ? 0.8 : naturalRate(), mode: 'connected', slow: way === 'slow', owner });
    void spoken.then(() => {
      if (run === sayRun.current) setSaying(null);
    });
  };
  const toggleSay = (way: Way) => {
    if (saying === way) hush();
    else say(way);
  };

  const playAB = async () => {
    const t = ++abToken.current;
    sayRun.current++;
    setSaying(null);
    setAbPlaying(true);
    clip.stop();
    await speak(model, { rate: naturalRate(), mode: 'connected' });
    if (t !== abToken.current) return;
    await delay(350);
    if (t !== abToken.current) return;
    await clip.play();
    if (t === abToken.current) setAbPlaying(false);
  };
  const onAB = () => {
    if (abPlaying) {
      stopAB();
      stopSpeaking();
      clip.stop();
      return;
    }
    setInterruptKey((k) => k + 1); // the steps would go on over it
    setHeardSelf(outcome);
    void playAB();
  };
  const onUserClip = () => {
    const was = clip.playing && !abPlaying;
    stopAB();
    hush();
    if (was) return clip.stop();
    setInterruptKey((k) => k + 1);
    setHeardSelf(outcome);
    void clip.play();
  };
  useEffect(
    () => () => {
      abToken.current++;
      stopSpeaking();
    },
    [],
  );

  // ---------------------------------------------------------------- recording
  const onMic = () => {
    if (!busy) {
      quiet();
      setRating(null);
      setHeard(true);
    }
    rec.toggle();
  };
  const onward = !!back || !!nextId;
  const goNext = () => {
    if (back) navigate(back.id, back.params);
    else if (nextId) navigate('shadowing', { id: nextId });
  };

  // The shared practice keys (core/shortcuts.ts), the same as the keys of the dock.
  useShortcuts({
    replay: () => say('normal'),
    slow: () => say('slow'),
    careful: () => say('careful'),
    skip: () => (nextId && !back && !busy ? goNext() : false),
  });
  const aria = { normal: useShortcutAria('replay'), slow: useShortcutAria('slow'), careful: useShortcutAria('careful') };

  // The page's own keys: R record / stop, Enter next sentence (or back). Keys pressed inside the nav (incl. the modal drawer) or
  // any dialog, or already handled, are not ours.
  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
    if (e.target instanceof Element && (inOpenPopover(e.target) || e.target.closest('nav, [role="dialog"], [role="alertdialog"]'))) return;
    const k = e.key.toLowerCase();
    if (k === 'r' && !noInput) {
      e.preventDefault();
      onMic();
    } else if (e.key === 'Enter' && onward && !busy) {
      // Enter on a focused button or link keeps its own action, until there is a take: from "Nghe mình", clicked to
      // compare, Enter is then "Câu tiếp" (as in Chép chính tả). A button reached with Tab always keeps it.
      const compared = (outcome || rated) && focusedByClick(e.target);
      if (!compared && e.target instanceof Element && e.target.closest('button, a, input, select, textarea, [role="button"]')) return;
      e.preventDefault();
      if (!clickTooSoon(doneAt.current, Date.now(), 0)) goNext();
    } else if (k === 'escape' && busy) {
      // while recording Esc still stops (the shared Esc = "Nghe lại" does nothing then: replay returns false)
      e.preventDefault();
      if (rec.phase === 'recording' || rec.phase === 'starting') rec.stop();
      quiet();
      hush();
    }
  };
  useEffect(() => {
    keyHandler.current = onKey;
  });
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyHandler.current(e);
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  // ---------------------------------------------------------------- what is on the screen
  /** This sentence's address, for the pages opened from it. */
  const here: Route = { id: 'shadowing', params: { ...(source.kind === 'custom' ? { text: source.text } : { id: source.itemId }), ...(back && { back: back.href.slice(2) }) } };
  const settled = !!fb || !!rated;
  const stage = settled ? 3 : outcome ? 2 : heard ? 1 : 0;
  useEffect(() => onStage(stage), [stage, onStage]);

  const activeAnnotation = result.annotations.find((a) => a.id === activeAnn) ?? null;
  const hidden = blind && !outcome;
  const gloss = source.vi && !hidden && <p className="sess-gloss">{source.vi}</p>;
  const pick = (id: string) => {
    quiet();
    setActiveAnn(id === activeAnn ? null : id);
  };

  const stepsLink = hasSteps && (
    <button type="button" className="link-btn" aria-expanded={stepsOpen} aria-controls="shadow-steps" onClick={() => setStepsOpen((o) => !o)}>
      <Icon icon={AudioLines} size={18} />
      Luyện từng cụm
    </button>
  );
  // the recording is not the app's voice: a step does not cut it by speaking (not `quiet`, which stops the steps too)
  const beforeStep = () => {
    stopAB();
    clip.stop();
  };
  const steps = stepsOpen && (
    <div id="shadow-steps" className="sess-part">
      <StepGuide result={result} interruptKey={interruptKey} disabled={busy} blind={hidden} onPlay={beforeStep} />
    </div>
  );

  /** "Tự chấm": where nothing was recognised, or nothing can be. */
  const selfGrade = !settled && !busy && (outcome || (noInput && heard)) && (
    <div className="shadow-self" role="group" aria-labelledby="shadow-self-title">
      <p id="shadow-self-title" className="sess-grade-q">
        <b>Tự chấm:</b> bạn nói giống mẫu đến đâu?
      </p>
      <div className="shadow-rates">
        {RATINGS.map((r) => (
          <button key={r} type="button" className="sess-grade-btn" onClick={() => rateSelf(r)}>
            {SELF_LABEL[r]}
          </button>
        ))}
      </div>
    </div>
  );
  const ratedLine = rated && (
    <p className="shadow-line" role="status">
      Đã ghi nhận: {SELF_LABEL[rated]}. {rated === 'good' ? (nextId && !back ? 'Thử câu tiếp theo nhé!' : '') : 'Luyện từng cụm rồi nói lại một lần nữa.'}
    </p>
  );
  const selfTips = (
    <ul className="shadow-tips">
      <li>Các từ trong cùng một cụm màu có được nối liền?</li>
      <li>Âm yếu (to, and, of…) có lướt nhẹ như mẫu?</li>
      <li>Nhịp, trọng âm và ngữ điệu có giống?</li>
    </ul>
  );

  const modelKey = (go: boolean) => (
    <PlayButton
      text=""
      variant={go ? 'key-go' : 'key'}
      label="Nghe mẫu"
      title="Nghe mẫu, nói nhanh như ngoài đời"
      playing={saying === 'normal'}
      pending={pending && saying === 'normal'}
      onToggle={() => toggleSay('normal')}
      disabled={busy}
      keyShortcuts={aria.normal}
    />
  );
  const nextButton = (go: boolean): ReactNode =>
    onward && (
      <button
        type="button"
        className={'btn btn-lg dock-main ' + (go ? 'btn-primary' : 'is-off')}
        // "Câu tiếp" comes where "Dừng" was: the second tap of a double tap must not skip the result
        onClick={(e) => {
          if (!clickTooSoon(doneAt.current, Date.now(), e.detail)) goNext();
        }}
        aria-keyshortcuts="Enter"
      >
        {back && <Icon icon={ArrowLeft} size={19} />}
        {back ? back.label : 'Câu tiếp'}
        {!back && <Icon icon={ArrowRight} size={19} />}
      </button>
    );

  // ---------------------------------------------------------------- after a take
  if (outcome && !busy) {
    const hasClip = !!outcome.audioUrl;
    // not scored: the learner compares first, then grades; without a recording the only way on is to say it again
    const hearGo = !settled && hasClip && heardSelf !== outcome;
    const againGo = !settled && !hasClip;
    return (
      <div className="shadow-ex">
        <SessionBody>
          <div className="shadow-work" ref={workRef} tabIndex={-1}>
            {fb ? (
              <FeedbackView fb={fb} result={result} vi={source.vi} onPlay={quiet} />
            ) : (
              <>
                <Verdict title="So với câu mẫu" />
                <BigSentence result={result} activeId={activeAnn} onPick={pick} onPlay={quiet} />
                {gloss}
                <p className="shadow-line">
                  {outcome.usedRecognition
                    ? tr(outcome.recognitionError?.message ?? 'Máy chưa nhận ra câu nào. Hãy nói to, rõ và gần micro hơn rồi thử lại.') +
                      (hasClip ? tr(' Trong lúc đó, bạn có thể nghe lại bản ghi và tự chấm.') : '')
                    : 'Hãy nghe lại giọng mình, so sánh A-B với mẫu, rồi tự chấm thật lòng.'}
                </p>
                {rated ? ratedLine : selfTips}
              </>
            )}
            <div className="sess-links is-grid">
              {hasClip && canSpeak && (
                <button type="button" className="link-btn" onClick={onAB} aria-pressed={abPlaying} title="Phát câu mẫu, rồi ngay sau đó phát giọng bạn">
                  <Icon icon={abPlaying ? Square : ArrowLeftRight} size={18} {...(abPlaying ? { fill: 'currentColor', strokeWidth: 1.5 } : {})} />
                  <SwapLabel show={abPlaying ? 1 : 0} labels={['So sánh A-B', 'Dừng']} />
                </button>
              )}
              {canSpeak && (
                <button type="button" className="link-btn" onClick={() => toggleSay('slow')} aria-pressed={saying === 'slow'} aria-keyshortcuts={aria.slow} title={CONNECTED_SLOW_TITLE}>
                  <Icon icon={Turtle} size={18} />
                  <SwapLabel show={saying === 'slow' ? 1 : 0} labels={['Mẫu chậm', 'Dừng']} />
                </button>
              )}
              {canSpeak && (
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => toggleSay('careful')}
                  aria-pressed={saying === 'careful'}
                  aria-keyshortcuts={aria.careful}
                  aria-label={CAREFUL_ARIA}
                  title={CAREFUL_TITLE}
                >
                  <Icon icon={WordByWord} size={18} />
                  <SwapLabel show={saying === 'careful' ? 1 : 0} labels={[CAREFUL_LABEL, 'Dừng']} />
                </button>
              )}
              {stepsLink}
            </div>
            {steps}
            <History item={item} />
          </div>
        </SessionBody>
        <SessionDock under={selfGrade}>
          {modelKey(false)}
          <DockKey
            icon={Play}
            label="Nghe mình"
            go={hearGo}
            on={clip.playing && !abPlaying}
            onClick={onUserClip}
            disabled={!hasClip}
            title={hasClip ? 'Nghe lại bản ghi của bạn' : 'Không có bản ghi âm'}
          />
          {onward ? (
            <>
              <DockKey icon={Mic} label="Nói lại" go={againGo} onClick={onMic} title="Ghi âm (R)" keys="R" />
              {nextButton(settled)}
            </>
          ) : (
            <button type="button" className={'btn btn-lg dock-main ' + (settled || againGo ? 'btn-primary' : 'is-off')} onClick={onMic} aria-keyshortcuts="R" title="Ghi âm (R)">
              Nói lại
              <Icon icon={RotateCcw} size={19} />
            </button>
          )}
        </SessionDock>
      </div>
    );
  }

  // ---------------------------------------------------------------- hear it, say it
  const live = rec.phase === 'recording' || rec.phase === 'stopping';
  const scoring = rec.canRecognize && !rec.notice;
  const recordGo = heard || !canSpeak || busy;
  const over = noInput ? undefined : (
    <span className="shadow-over" role="status">
      {rec.phase === 'starting' ? (
        'Đang mở micro…'
      ) : rec.phase === 'recording' ? (
        <>
          <i className="shadow-dot" aria-hidden="true" />
          <span>Đang ghi âm</span>
          <span className="shadow-meter" ref={meterRef} aria-hidden="true">
            <i />
          </span>
        </>
      ) : rec.phase === 'stopping' ? (
        'Đang xử lý…'
      ) : !heard && canSpeak ? (
        'Nghe mẫu rồi nói theo'
      ) : rec.canRecognize ? (
        'Nói xong thì ngừng, máy tự dừng.'
      ) : (
        'Nói xong thì bấm lần nữa để dừng.'
      )}
    </span>
  );

  return (
    <div className="shadow-ex">
      <SessionBody mid>
        <div className="shadow-work" ref={workRef} tabIndex={-1}>
          {hidden ? (
            <p className="shadow-hidden">Nghe trước, chữ sẽ hiện khi bạn bấm “Hiện chữ”.</p>
          ) : (
            <>
              <BigSentence result={result} activeId={activeAnn} onPick={busy ? undefined : pick} tapToHear={!busy} onPlay={quiet} />
              {gloss}
              {source.chunk && (
                <p className="shadow-chunk">
                  <SoundMap a={{ original: source.chunk.written, spoken: source.chunk.spoken }} />
                  <span className="muted">{source.chunk.meaning}</span>
                </p>
              )}
            </>
          )}

          {rec.error && !busy && (
            <div className="callout callout-bad shadow-alert" role="alert">
              <Icon icon={CircleAlert} size={16} />
              <div>
                {rec.error.kind === 'permission' ? (
                  <>
                    <p>
                      <b>Micro đang bị chặn.</b> Hãy cho phép trang dùng micro:
                    </p>
                    <ol>
                      <li>Bấm biểu tượng ổ khóa / micro ở bên trái thanh địa chỉ.</li>
                      <li>Ở mục “Micro”, chọn “Cho phép”.</li>
                      <li>Tải lại trang rồi bấm “Ghi âm” lần nữa.</li>
                    </ol>
                  </>
                ) : (
                  <p>{rec.error.message}</p>
                )}
              </div>
            </div>
          )}

          {rec.phase === 'starting' && (
            <div className="sess-part">
              <p className="shadow-live-text is-empty">Nếu trình duyệt hỏi, hãy cho phép dùng micro.</p>
            </div>
          )}
          {live && (
            <div className="sess-part" aria-live="polite">
              {scoring && <p className="sess-lab">Máy đang nghe</p>}
              <p className={'shadow-live-text' + (rec.interim ? '' : ' is-empty')} lang={rec.interim ? 'en' : undefined}>
                {rec.interim || (scoring ? 'Hãy bắt đầu nói…' : 'Nói cả câu, xong bấm nút để dừng.')}
              </p>
              {rec.notice && <p className="shadow-line">{rec.notice}</p>}
            </div>
          )}

          {!busy && (
            <>
              {!hidden && activeAnnotation && (
                <SoundNotes
                  notes={[activeAnnotation]}
                  segments={result.segments}
                  openId={activeAnnotation.id}
                  onOpen={() => setActiveAnn(null)}
                  onPlay={quiet}
                  extra={() => (
                    <a className="link-btn" href={hrefFor('decoder', { text: source.text, back: backParam('decoder', here) })}>
                      <Icon icon={ScanText} size={18} />
                      Giải mã chi tiết
                    </a>
                  )}
                />
              )}
              {!secureContextOk() && (
                <p className="callout callout-warn shadow-alert">
                  <Icon icon={TriangleAlert} size={16} />
                  <span>
                    Trang đang mở qua kết nối không bảo mật (http), nên trình duyệt sẽ chặn micro. Hãy mở ứng dụng bằng https:// hoặc
                    http://localhost.
                  </span>
                </p>
              )}
              {noInput && (
                <p className="callout callout-warn shadow-alert">
                  <Icon icon={TriangleAlert} size={16} />
                  <span>Trình duyệt này không cho dùng micro. Bạn vẫn luyện được: nghe mẫu, nói to theo, rồi tự chấm.</span>
                </p>
              )}
              {!hidden && !activeAnnotation && !item && !rec.error && !(noInput && heard) && result.annotations.length > 0 && (
                <p className="shadow-line is-muted">Đọc liền các từ trong cùng một cụm. Bấm cụm có màu để xem quy tắc.</p>
              )}
              {rated && ratedLine}
              {noInput && !rated && heard && selfTips}
              <div className="sess-links">
                {stepsLink}
                {noInput && rated && (
                  <button type="button" className="link-btn" onClick={() => setRating(null)}>
                    <Icon icon={RotateCcw} size={18} />
                    Chấm lần nữa
                  </button>
                )}
                {onward && !noInput && (
                  <button type="button" className="link-btn" onClick={goNext} aria-keyshortcuts="Enter">
                    <Icon icon={back ? ArrowLeft : SkipForward} size={18} />
                    {back ? back.label : 'Câu tiếp'}
                  </button>
                )}
              </div>
              {steps}
              {!rec.canRecognize && rec.canRecord && (
                <p className="shadow-line is-muted">
                  Trình duyệt này không có nhận dạng giọng nói (ví dụ Firefox), nên máy không chấm tự động. Bạn vẫn ghi âm, so sánh
                  A-B và tự chấm. Dùng Chrome hoặc Edge để được chấm tự động.
                </p>
              )}
              {!canSpeak && <p className="shadow-line is-muted">Trình duyệt này không có giọng đọc mẫu.</p>}
              {firstTime && !noInput && !stepsOpen && <PrivacyNote recognition={rec.canRecognize} />}
              <History item={item} />
            </>
          )}
        </div>
      </SessionBody>
      <SessionDock over={over} under={selfGrade}>
        {canSpeak && (
          <>
            {modelKey(!heard)}
            <PlayButton
              text=""
              variant="key"
              icon={Turtle}
              label="Chậm"
              title={CONNECTED_SLOW_TITLE}
              playing={saying === 'slow'}
              pending={pending && saying === 'slow'}
              onToggle={() => toggleSay('slow')}
              disabled={busy}
              keyShortcuts={aria.slow}
            />
            <PlayButton
              text=""
              variant="key"
              icon={WordByWord}
              label={CAREFUL_LABEL}
              ariaLabel={CAREFUL_ARIA}
              title={CAREFUL_TITLE}
              playing={saying === 'careful'}
              pending={pending && saying === 'careful'}
              onToggle={() => toggleSay('careful')}
              disabled={busy}
              keyShortcuts={aria.careful}
            />
          </>
        )}
        {noInput ? (
          nextButton(!!rated)
        ) : (
          <button
            ref={recRef}
            type="button"
            className={'btn btn-lg dock-main shadow-rec ' + (recordGo && rec.phase !== 'starting' ? 'btn-primary' : 'is-off')}
            onClick={onMic}
            disabled={rec.phase === 'stopping'}
            aria-keyshortcuts="R"
            title="Ghi âm (R)"
          >
            <span>
              <Icon
                icon={rec.phase === 'recording' ? Square : rec.phase === 'stopping' || rec.phase === 'starting' ? LoaderCircle : Mic}
                size={20}
                className={rec.phase === 'stopping' || rec.phase === 'starting' ? 'icon-spin' : undefined}
                {...(rec.phase === 'recording' ? { fill: 'currentColor', strokeWidth: 1.5 } : {})}
              />
              {rec.phase === 'recording' ? 'Dừng' : rec.phase === 'starting' ? 'Hủy' : 'Ghi âm'}
            </span>
          </button>
        )}
      </SessionDock>
    </div>
  );
}
