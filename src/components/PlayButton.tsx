import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, Play, Square, VolumeX, type LucideIcon } from 'lucide-react';
import type { SpeechMode } from '../core/playback';
import { speak, stopSpeakingIfOwner, ttsSupported, useSpeechPending, useSpeechPendingKind, type SpeakVoice } from '../core/tts';
import { Icon } from './Icon';
import { pendingWords } from './pendingLabel';
import './session/session.css';
import SwapLabel from './SwapLabel';

export interface PlayButtonProps {
  text: string; // what to speak
  rate?: number; // overrides the global rate
  label?: string; // visible label; defaults to "Nghe"
  size?: 'sm' | 'md';
  primary?: boolean; // shorthand for variant="primary"
  /**
   * Visual style. Default: plain .btn. 'key' / 'key-go': a listen key of a session's dock (components/session; -go =
   * the honey one, the next step while nothing was heard yet). 'bare': the 44px round ▶ at the start of a row, no
   * visible label (give `ariaLabel`).
   */
  variant?: 'default' | 'primary' | 'soft' | 'ghost' | 'key' | 'key-go' | 'bare';
  onPlay?: () => void; // called each time playback starts
  title?: string;
  /** Accessible name when the visible label alone is not enough (must contain the visible label). */
  ariaLabel?: string;
  /** Playback mode (src/core/playback.ts): picks the AI voice style. `text` must already be the matching text. */
  mode?: SpeechMode;
  /** A slowed playback: never faster than 0.8 × the learner's rate (SpeakOptions.slow; careful mode always is). */
  slow?: boolean;
  /** Icon at rest (default Play, filled). */
  icon?: LucideIcon;
  /** Who speaks (SpeakOptions.voice: a town resident, a Westbay speaker); omitted = the app's voice. */
  voice?: SpeakVoice | null;
  /** Never the paid AI voice for this playback (SpeakOptions.browserOnly). */
  browserOnly?: boolean;
  /** What the browser voice says instead of `text` (SpeakOptions.browserText). */
  browserText?: string;
  /** The page plays and stops this speech itself (a reply spoken as it arrives, a shortcut key): the button only shows
   *  `playing` and reports the click; it speaks nothing by itself. Both props go together. */
  playing?: boolean;
  /** With `onToggle`: the page's playback is still waiting for its sound (a spinner). */
  pending?: boolean;
  onToggle?: () => void;
  /** Shown while playing instead of "Dừng" ("Cụm 2/5"); a click still stops. */
  playingLabel?: string;
  disabled?: boolean;
  /** `aria-keyshortcuts` of the shared practice key that does what this button does (useShortcutAria). */
  keyShortcuts?: string;
}

/** Speak `text` with TTS. Click again while playing to stop (or, while the AI voice is generating, to cancel). */
export default function PlayButton({
  text,
  rate,
  label = 'Nghe',
  size = 'md',
  primary,
  variant,
  onPlay,
  title,
  ariaLabel,
  mode,
  icon,
  slow,
  voice,
  browserOnly,
  browserText,
  playing: shownPlaying,
  pending: shownPending,
  onToggle,
  playingLabel = 'Dừng',
  disabled,
  keyShortcuts,
}: PlayButtonProps) {
  const [ownPlaying, setPlaying] = useState(false);
  const playing = onToggle ? !!shownPlaying : ownPlaying;
  const alive = useRef(true);
  // Ownership token for speak(): unmount and "Dừng" stop speech only while it is still this
  // button's own (another button, a page's autoplay or the next page may have taken over).
  const [owner] = useState<object>(() => ({}));
  // Bumped on every play/stop; a finished speak() only resets `playing` if no newer play/stop
  // happened meanwhile (fixes play → stop → play quickly ending with the button showing "Nghe"
  // while the second play is still speaking).
  const playGen = useRef(0);
  // AI voice: the clip is being generated (1–5 s). The button shows a spinner; a click still stops.
  const ownPending = useSpeechPending(owner);
  const pending = shownPending ?? ownPending;
  const pw = pendingWords(useSpeechPendingKind());
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      // The button (and its "Dừng" control) is going away: don't leave its own speech running.
      stopSpeakingIfOwner(owner);
    };
  }, [owner]);

  // (a caller that plays the sound itself, a video's own, needs no speech engine)
  if (!onToggle && !ttsSupported()) {
    return (
      <button className="btn btn-sm" disabled title="Trình duyệt không hỗ trợ đọc giọng nói">
        <Icon icon={VolumeX} size={15} />
        Không có giọng đọc
      </button>
    );
  }

  const onClick = async () => {
    if (onToggle) return onToggle();
    const gen = ++playGen.current;
    if (playing) {
      stopSpeakingIfOwner(owner);
      setPlaying(false);
      return;
    }
    setPlaying(true);
    onPlay?.();
    await speak(text, { rate, owner, mode, slow, ...(voice ? { voice } : {}), ...(browserOnly ? { browserOnly } : {}), ...(browserText ? { browserText } : {}) });
    if (alive.current && gen === playGen.current) setPlaying(false);
  };

  const look = variant ?? (primary ? 'primary' : 'default');
  const key = look === 'key' || look === 'key-go';
  const bare = look === 'bare';
  const cls = (
    key
      ? ['dock-key', 'play-btn', look === 'key-go' ? 'is-go' : '', playing ? 'is-playing' : '']
      : bare
        ? ['play-bare', 'play-btn', playing ? 'is-playing' : '']
        : ['btn', 'play-btn', size === 'sm' ? 'btn-sm' : '', look !== 'default' ? `btn-${look}` : '', playing ? 'is-playing' : '']
  )
    .filter(Boolean)
    .join(' ');
  const iconSize = key ? 20 : bare ? 15 : size === 'sm' ? 13 : 15;
  const boxSize = iconSize + 1; // the custom icon is drawn 1px larger; every icon sits in this box
  return (
    <button
      type="button"
      className={cls}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={playing}
      aria-busy={pending || undefined}
      aria-keyshortcuts={keyShortcuts}
      aria-label={pending ? pw.aria : playing ? undefined : ariaLabel}
      title={pending ? pw.aria : title}
    >
      <span className="btn-icon-box" style={{ width: boxSize, height: boxSize }}>
        {pending ? (
          <Icon icon={LoaderCircle} size={iconSize} className="icon-spin" />
        ) : playing ? (
          <Icon icon={Square} size={iconSize} fill="currentColor" strokeWidth={1.5} />
        ) : icon ? (
          <Icon icon={icon} size={iconSize + 1} />
        ) : (
          <Icon icon={Play} size={iconSize} fill="currentColor" strokeWidth={1.5} />
        )}
      </span>
      {/* both labels in one cell: "Câu ví dụ" → "Dừng" must not resize the button and shift the row (owner, 2026-12-08).
          While the AI voice is generating, the spinner says so and the label stays "Dừng" (a click cancels; the title and
          accessible name say "Đang tải giọng" / "Đang tạo giọng AI"): a hidden "Đang tạo…" would widen every small button and fold the
          row on a phone. */}
      {!bare && <SwapLabel show={pending || playing ? 1 : 0} labels={[label, playingLabel]} />}
    </button>
  );
}
