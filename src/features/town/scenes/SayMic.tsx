// The learner's turn in a talk they began (SceneFlow): say the line into the microphone, the browser's speech
// recognition writes down what it heard, and a close enough match goes on by itself (owner 2026-12-12, "không có speech
// to text hay gì à?" → "Thêm đi"). Without recognition (Firefox, a plain-http page) only the old way is offered: read it
// aloud, then go on. The recognizer is the shadowing page's (core/speech.ts); Chrome and Edge send the audio to their
// own service, so it needs the Internet.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, MessageCircle, Mic } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { createRecognizer, recognitionErrorInfo, secureContextOk, speechRecognitionSupported, type Recognizer } from '../../../core/speech';
import { sayMatch } from './sayCheck';

/** How long a match stays on screen before the talk goes on. */
const OK_HOLD_MS = 900;

type MicState = { k: 'idle' } | { k: 'listening'; heard: string } | { k: 'heard'; heard: string; ok: boolean } | { k: 'error'; message: string };

export default function SayMic({ line, onSaid, onStop }: { line: string; onSaid: () => void; onStop?: () => void }) {
  const [can] = useState(() => speechRecognitionSupported() && secureContextOk());
  const [st, setSt] = useState<MicState>({ k: 'idle' });
  const rec = useRef<Recognizer | null>(null);
  const heard = useRef('');
  const failed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      rec.current?.dispose();
      rec.current = null;
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const listen = useCallback(() => {
    rec.current?.dispose();
    const r = createRecognizer({ lang: 'en-US', interim: true, continuous: false });
    if (!r) {
      setSt({ k: 'error', message: 'Máy này không nhận dạng giọng nói được. Đọc to câu trên rồi bấm “Nói xong, nghe tiếp”.' });
      return;
    }
    rec.current = r;
    heard.current = '';
    failed.current = false;
    r.onResult((text) => {
      heard.current = text;
      setSt({ k: 'listening', heard: text });
    });
    r.onError((code) => {
      const info = recognitionErrorInfo(code);
      if (info.kind === 'ignore') return;
      failed.current = true;
      setSt({
        k: 'error',
        message: info.kind === 'unavailable' ? 'Máy này không nhận dạng giọng nói được. Đọc to câu trên rồi bấm “Nói xong, nghe tiếp”.' : info.message,
      });
    });
    r.onEnd(() => {
      if (rec.current !== r) return;
      rec.current = null;
      r.dispose();
      if (failed.current) return;
      const text = heard.current;
      const m = sayMatch(line, text);
      setSt({ k: 'heard', heard: text, ok: m.ok });
      if (m.ok) timer.current = setTimeout(onSaid, OK_HOLD_MS);
    });
    setSt({ k: 'listening', heard: '' });
    r.start();
  }, [line, onSaid]);

  const done = useCallback(() => rec.current?.stop(), []);

  const skip = useCallback(() => {
    rec.current?.dispose();
    rec.current = null;
    if (timer.current) clearTimeout(timer.current);
    onSaid();
  }, [onSaid]);

  const stop = useCallback(() => {
    rec.current?.dispose();
    rec.current = null;
    if (timer.current) clearTimeout(timer.current);
    onStop?.();
  }, [onStop]);

  const status =
    st.k === 'listening' ? (
      <p className="town-say-status" aria-live="polite">
        <span className="town-say-dot" aria-hidden="true" />
        {st.heard ? <span lang="en">{st.heard}</span> : 'Đang nghe… nói câu trên đi.'}
      </p>
    ) : st.k === 'heard' ? (
      <p className={`town-say-status ${st.ok ? 'is-ok' : 'is-off'}`} aria-live="polite">
        {st.ok ? <Icon icon={Check} size={16} /> : null}
        {st.heard ? (
          <>
            Máy nghe được: <span lang="en">“{st.heard}”</span>
            {st.ok ? null : <span className="town-say-hint">Chưa khớp lắm, nói lại hoặc nghe tiếp.</span>}
          </>
        ) : (
          'Máy chưa nghe được gì. Nói to, rõ hơn rồi thử lại.'
        )}
      </p>
    ) : st.k === 'error' ? (
      <p className="town-say-status is-off" role="alert">
        {st.message}
      </p>
    ) : null;

  const going = st.k === 'heard' && st.ok;

  return (
    <>
      {status}
      <div className="town-talk-foot">
        {onStop && (
          <button type="button" className="btn btn-ghost" onClick={stop}>
            Dừng, vào câu hỏi
          </button>
        )}
        {can && st.k === 'listening' ? (
          <button type="button" className="btn btn-primary" onClick={done} autoFocus>
            <Icon icon={Check} size={18} strokeWidth={2.5} />
            Nói xong
          </button>
        ) : can && !going ? (
          <>
            <button type="button" className="btn btn-ghost" onClick={skip}>
              Nói xong, nghe tiếp
            </button>
            <button type="button" className="btn btn-primary" onClick={listen} autoFocus aria-keyshortcuts="Enter">
              <Icon icon={Mic} size={16} />
              {st.k === 'idle' ? 'Nói vào micro' : 'Nói lại'}
            </button>
          </>
        ) : going ? null : (
          <button type="button" className="btn btn-primary" onClick={skip} autoFocus aria-keyshortcuts="Enter">
            <Icon icon={MessageCircle} size={16} />
            Nói xong, nghe tiếp
          </button>
        )}
      </div>
    </>
  );
}
