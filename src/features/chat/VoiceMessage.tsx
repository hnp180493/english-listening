// A voice message of "Nhắn tin" (docs/chat.md §15): a play button and no words. After one listen to its end: slower (still
// connected: the slow version must not give the words away, docs/design-system.md Playback), and "Hiện chữ". The words are
// never in the page before that. Played only on a click, through core/tts like every other line.

import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, Play, Square, Turtle } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PlayButton from '../../components/PlayButton';
import { pendingWords } from '../../components/pendingLabel';
import { listenOutcome, saidWords, spokenText } from '../../core/chat/voice';
import type { ChatMsg } from '../../core/chat/types';
import { CAREFUL_ARIA, CAREFUL_LABEL, CAREFUL_RATE, CAREFUL_TITLE, CONNECTED_SLOW_RATE, CONNECTED_SLOW_TITLE } from '../../core/playback';
import { currentUtteranceId, speak, stopSpeakingIfOwner, useSpeechPending, useSpeechPendingKind, type SpeakVoice } from '../../core/tts';
import { tl } from '../../i18n';

const BARS = 18;
/** The shape of the bars: only a drawing, the same for a message every time (nothing is measured from the sound). */
const barsOf = (id: string) => Array.from({ length: BARS }, (_, i) => 25 + (((id.charCodeAt(i % id.length) * 37 + i * i * 13) >>> 0) % 75));

export function VoiceMessage({ msg, name, voice, heard, onPlay, onHeard, onSilent, onShow }: { msg: ChatMsg; name: string; voice?: SpeakVoice; heard: boolean; onPlay: (stop?: () => void) => void; onHeard: () => void; onSilent: () => void; onShow: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [owner] = useState<object>(() => ({}));
  /** The playback in flight; null once it is over or stopped here. */
  const run = useRef<object | null>(null);
  const pending = useSpeechPending(owner);
  const words = pendingWords(useSpeechPendingKind());
  useEffect(
    () => () => {
      run.current = null;
      stopSpeakingIfOwner(owner);
    },
    [owner],
  );
  const text = spokenText(msg.text);
  /** Stopped here (■, or the mic opening): not a listen, not a silence. */
  const stop = () => {
    if (!run.current) return;
    run.current = null;
    setPlaying(false);
    stopSpeakingIfOwner(owner);
  };
  const toggle = async () => {
    if (run.current) return stop();
    const mine = {};
    run.current = mine;
    const sound = { on: false };
    setPlaying(true);
    onPlay(stop);
    await speak(text, { mode: 'connected', owner, ...(voice ? { voice } : {}), onStart: () => void (sound.on = true) });
    const stopped = run.current !== mine;
    const out = listenOutcome({ sounded: sound.on, stopped, replaced: currentUtteranceId() !== null });
    if (stopped) return;
    run.current = null;
    setPlaying(false);
    if (out === 'heard') onHeard();
    else if (out === 'silent') onSilent();
  };
  const label = pending ? words.aria : playing ? 'Dừng' : tl`Nghe tin thoại của ${name}`;
  return (
    <div className="chat-them-body chat-voice">
      <div className={'chat-bubble chat-voice-bubble' + (playing && !pending ? ' is-playing' : '')}>
        <button type="button" className="btn btn-soft btn-icon chat-voice-play" onClick={() => void toggle()} aria-busy={pending || undefined} aria-label={label} title={label}>
          {pending ? <Icon icon={LoaderCircle} size={16} className="icon-spin" /> : <Icon icon={playing ? Square : Play} size={16} fill="currentColor" strokeWidth={1.5} />}
        </button>
        <span className="chat-voice-bars" aria-hidden="true">
          {barsOf(msg.id).map((h, i) => (
            <span key={i} style={{ height: `${h}%` }} />
          ))}
        </span>
      </div>
      {heard && (
        <div className="chat-voice-more">
          <PlayButton text={text} mode="connected" rate={CONNECTED_SLOW_RATE} slow icon={Turtle} label="Chậm" size="sm" variant="ghost" title={CONNECTED_SLOW_TITLE} ariaLabel={CONNECTED_SLOW_TITLE} voice={voice} onPlay={() => onPlay()} />
          <button type="button" className="btn btn-ghost btn-sm" onClick={onShow}>
            Hiện chữ
          </button>
        </div>
      )}
    </div>
  );
}

/** Under words shown just now: the careful version (allowed only from here on), or why they show without a listen. It takes the focus of the button that is gone. */
export function JustShown({ msg, voice, silent, onPlay }: { msg: ChatMsg; voice?: SpeakVoice; silent: boolean; onPlay: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button, p')?.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={ref} className="chat-voice-more">
      {silent ? (
        <p className="chat-voice-note meta" tabIndex={-1}>
          Máy này không phát được tiếng, nên hiện chữ luôn.
        </p>
      ) : (
        <PlayButton text={saidWords(msg.text) || msg.text} mode="careful" rate={CAREFUL_RATE} icon={Turtle} label={CAREFUL_LABEL} size="sm" variant="ghost" title={CAREFUL_TITLE} ariaLabel={CAREFUL_ARIA} voice={voice} onPlay={onPlay} />
      )}
    </div>
  );
}
