import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Check, Play, RotateCcw, Square } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { connectedText } from '../../core/playback';
import { speak, stopSpeaking, ttsSupported } from '../../core/tts';
import type { DecodeResult } from '../../core/types';
import { buildSteps, repeatPauseMs } from './steps';
import { tl, tr } from '../../i18n';

const STEP_RATE = 0.85;

/** True when the respelling is worth showing (not just the written words again). */
function differs(spoken: string, written: string): boolean {
  const f = (x: string) => x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return !!spoken.trim() && f(spoken) !== f(written);
}

type RunState =
  | { index: number; phase: 'listen' } // index -1 = the whole sentence at the end
  | { index: number; phase: 'repeat'; ms: number };

interface StepGuideProps {
  result: DecodeResult;
  interruptKey: number; // bump to stop the guide (e.g. when recording starts)
  disabled?: boolean;
  /** The guide is about to speak: whatever else sounds stops. */
  onPlay?: () => void;
  onFinished?: () => void;
  /** Nghe trước, ẩn chữ: show only the phrase number, never its words or respelling. */
  blind?: boolean;
}

/** "Từng cụm": the model says one short phrase, then waits while the learner repeats it. */
export default function StepGuide({ result, interruptKey, disabled, onPlay, onFinished, blind = false }: StepGuideProps) {
  const steps = useMemo(() => buildSteps(result), [result]);
  const [run, setRun] = useState<RunState | null>(null);
  const [finished, setFinished] = useState(false);
  const token = useRef(0); // bumped to cancel the running loop
  const owner = useRef(0); // token of the loop that currently owns the UI state
  const active = useRef(false);
  const timer = useRef<number | null>(null);
  const wake = useRef<(() => void) | null>(null);
  const onFinishedRef = useRef(onFinished);
  useEffect(() => {
    onFinishedRef.current = onFinished;
  });

  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      wake.current = resolve;
      timer.current = window.setTimeout(() => {
        timer.current = null;
        wake.current = null;
        resolve();
      }, ms);
    });

  /**
   * Cancel the running loop; the loop itself clears its UI state when it notices.
   * `silence` also cuts the current TTS (not wanted when something else just started speaking).
   */
  const halt = useCallback((silence: boolean) => {
    token.current++;
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    const w = wake.current;
    wake.current = null;
    w?.();
    if (active.current) {
      active.current = false;
      if (silence) stopSpeaking();
    }
  }, []);

  const stop = () => {
    halt(true);
    owner.current = 0;
    setRun(null);
  };

  useEffect(() => {
    if (interruptKey > 0) halt(false);
  }, [interruptKey, halt]);

  // Unmount: end the loop (resolving any pending wait so it does not hang) and its speech.
  useEffect(
    () => () => {
      owner.current = 0;
      halt(true);
    },
    [halt],
  );

  const runFrom = async (start: number) => {
    onPlay?.();
    const t = ++token.current;
    owner.current = t;
    active.current = true;
    setFinished(false);
    const cancelled = () => {
      if (t === token.current) return false;
      if (owner.current === t) {
        owner.current = 0;
        setRun(null);
      }
      return true;
    };
    for (let i = start; i < steps.length; i++) {
      setRun({ index: i, phase: 'listen' });
      await speak(steps[i].speak, { rate: STEP_RATE, mode: 'connected' });
      if (cancelled()) return;
      setRun({ index: i, phase: 'repeat', ms: repeatPauseMs(steps[i].words, STEP_RATE) });
      await wait(repeatPauseMs(steps[i].words, STEP_RATE));
      if (cancelled()) return;
    }
    if (steps.length > 1) {
      const words = steps.reduce((n, s) => n + s.words, 0);
      setRun({ index: -1, phase: 'listen' });
      await speak(connectedText(result.input, result), { rate: STEP_RATE, mode: 'connected' });
      if (cancelled()) return;
      setRun({ index: -1, phase: 'repeat', ms: repeatPauseMs(words, STEP_RATE) });
      await wait(repeatPauseMs(words, STEP_RATE));
      if (cancelled()) return;
    }
    active.current = false;
    owner.current = 0;
    setRun(null);
    setFinished(true);
    onFinishedRef.current?.();
  };

  const playOne = (i: number) => {
    stop();
    onPlay?.();
    void speak(steps[i].speak, { rate: STEP_RATE, mode: 'connected' });
  };

  if (steps.length === 0) return null;
  const running = run !== null;
  const current = run && run.index >= 0 ? steps[run.index] : null;
  const now = !run ? '' : !current ? tr('cả câu') : blind ? tl`Cụm ${run.index + 1}` : current.text;
  const nowLang = current && !blind ? 'en' : undefined; // the learner's own words are no label (docs/i18n.md)

  return (
    <div role="group" aria-label="Luyện từng cụm">
      <p className="sess-lab">
        Máy đọc từng cụm ({STEP_RATE}×) rồi dừng để bạn nhắc lại. Cuối cùng là cả câu.
      </p>

      <ol className="shadow-steps" aria-label="Các cụm trong câu">
        {steps.map((s, i) => {
          const isCur = run?.index === i;
          const isDone = run ? (run.index < 0 ? true : i < run.index) : finished;
          return (
            <li key={`${s.from}-${s.to}`}>
              <button
                type="button"
                className={'shadow-step' + (isCur ? ' is-current' : '') + (isDone ? ' is-done' : '')}
                onClick={() => playOne(i)}
                aria-current={isCur ? 'step' : undefined}
                title="Nghe riêng cụm này"
                disabled={disabled || !ttsSupported()}
              >
                <Icon icon={isDone ? Check : Play} size={isDone ? 18 : 15} {...(isDone ? { strokeWidth: 2.4 } : { fill: 'currentColor', strokeWidth: 1.5 })} />
                <span lang={blind ? undefined : 'en'}>{blind ? tl`Cụm ${i + 1}` : s.text}</span>
                {!blind && differs(s.spoken, s.text) && (
                  <span className="respell" lang="en">
                    {s.spoken}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="shadow-steps-foot">
        {running ? (
          <button type="button" className="btn" onClick={stop}>
            <Icon icon={Square} size={14} fill="currentColor" strokeWidth={1.5} />
            Dừng
          </button>
        ) : (
          <button type="button" className="btn" onClick={() => void runFrom(0)} disabled={disabled || !ttsSupported()}>
            {finished ? <Icon icon={RotateCcw} size={15} /> : <Icon icon={Play} size={15} fill="currentColor" strokeWidth={1.5} />}
            {finished ? 'Luyện lại từng cụm' : 'Bắt đầu từng cụm'}
          </button>
        )}
        <div className="shadow-steps-now" role="status" aria-live="polite">
          {run?.phase === 'listen' && (
            <p>
              Nghe: <b lang={nowLang}>{now}</b>
            </p>
          )}
          {run?.phase === 'repeat' && (
            <>
              <p>
                Đến lượt bạn, nhắc lại: <b lang={nowLang}>{now}</b>
              </p>
              <span className="shadow-countdown" aria-hidden="true">
                <i key={run.index} style={{ '--shadow-dur': `${run.ms}ms` } as CSSProperties} />
              </span>
            </>
          )}
          {!running && finished && <p>Xong! Giờ hãy ghi âm cả câu.</p>}
        </div>
      </div>
    </div>
  );
}
