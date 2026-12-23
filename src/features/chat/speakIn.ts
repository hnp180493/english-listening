// Speaking a message into Nhắn tin (owner 2026-12-20, "thêm voice vào phần chat … ý tao là tao nói"): the mic button by
// "Gửi" listens through the browser's speech recognition (core/speech.ts, the shadowing page's and SayMic's recognizer)
// and writes what it heard into the box; nothing is sent by itself, the learner reads it, fixes it and presses Gửi.
// Free, no AI key: Chrome and Edge send the audio to their own speech service (Internet needed); Firefox has none,
// so the button is not there. The recognizer writes standard spelling, so the quiet review sees grammar, not accent.

import { useCallback, useEffect, useRef, useState } from 'react';
import { createRecognizer, recognitionErrorInfo, secureContextOk, speechRecognitionSupported, type Recognizer } from '../../core/speech';

const NO_LISTEN = 'Trình duyệt này không nhận dạng giọng nói được. Hãy dùng Chrome hoặc Edge, hoặc gõ bằng tay.';

/** The box after speaking: what was there, a space, what was heard (first letter up when it starts the message). */
export function withSpoken(before: string, heard: string, max: number): string {
  const h = heard.replace(/\s+/g, ' ').trim();
  if (!h) return before;
  const b = before.replace(/\s+$/, '');
  const said = b ? h : h.charAt(0).toUpperCase() + h.slice(1);
  return (b ? `${b} ${said}` : said).slice(0, max);
}

export interface SpeakIn {
  /** The browser can listen here (not Firefox, not a plain-http page). */
  can: boolean;
  listening: boolean;
  /** What went wrong the last time (Vietnamese), until the next try. */
  error: string | null;
  /** Start listening after what the box holds now (`before`), or stop when listening. */
  toggle: (before: string) => void;
  /** Stop at once, dropping what was not heard yet (sending, leaving, the box edited by hand). */
  cancel: () => void;
}

/** Listen and write into the box: `set` it with what was there and what was heard so far. */
export function useSpeakIn(set: (text: string) => void, max: number): SpeakIn {
  const [can] = useState(() => speechRecognitionSupported() && secureContextOk());
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Recognizer | null>(null);

  const cancel = useCallback(() => {
    rec.current?.dispose();
    rec.current = null;
    setListening(false);
  }, []);
  useEffect(() => () => rec.current?.dispose(), []);

  const toggle = useCallback((before: string) => {
    if (rec.current) {
      rec.current.stop();
      return;
    }
    const r = createRecognizer({ lang: 'en-US', interim: true, continuous: true });
    if (!r) {
      setError(NO_LISTEN);
      return;
    }
    rec.current = r;
    setError(null);
    r.onResult((text) => set(withSpoken(before, text, max)));
    r.onError((code) => {
      const info = recognitionErrorInfo(code);
      if (info.kind === 'unavailable') setError(NO_LISTEN);
      else if (info.kind !== 'ignore') setError(info.message);
    });
    r.onEnd(() => {
      if (rec.current !== r) return;
      rec.current = null;
      r.dispose();
      setListening(false);
    });
    setListening(true);
    r.start();
  }, [set, max]);

  return { can, listening, error, toggle, cancel };
}
