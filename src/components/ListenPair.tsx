import { ExternalLink, Users } from 'lucide-react';
import { CAREFUL_ARIA, CAREFUL_LABEL, CAREFUL_RATE, CAREFUL_TITLE, CONNECTED_TITLE, carefulPlan, connectedPlan, writtenText, youglishUrl, type MaybeSpeakable } from '../core/playback';
import type { SpeakVoice } from '../core/tts';
import { Icon } from './Icon';
import PlayButton from './PlayButton';
import { WordByWord } from './WordByWord';
import './ListenPair.css';
import { asIs, tl, tr } from '../i18n';

export interface ListenPairProps {
  /** The standard written text (what the careful button reads). */
  text: string;
  /** Decoder result of `text`: its speakable spelling (speakText) is what the main "Nghe" speaks. */
  decoded?: MaybeSpeakable | null;
  /** Authored speakable override (content `say`), used before the decoder's speakText. */
  say?: string;
  size?: 'sm' | 'md';
  /** Style of the main "Nghe" (default soft). */
  variant?: 'primary' | 'soft' | 'ghost';
  /** Rate of the main "Nghe" (default: the learner's rate). */
  rate?: number;
  /**
   * Content shown AS WRITTEN (courses spelling / irregular / loanwords): "Nghe" speaks `say ?? text` unchanged, in
   * the AI voice's default style, never the decoder's eye dialect (it would blur the word the lesson teaches).
   */
  asWritten?: boolean;
  className?: string;
  /** Who speaks (SpeakOptions.voice), on both buttons; omitted = the app's voice. */
  voice?: SpeakVoice | null;
  /** Never the paid AI voice (SpeakOptions.browserOnly): a Westbay speaker's line, as its review card plays it. */
  browserOnly?: boolean;
  /** Called when either button starts playing (a page that shows the text only after listening). */
  onPlay?: () => void;
}

/**
 * The playback pattern for any sentence the app shows decoded (docs/design-system.md → Playback):
 *  - "Nghe": the CONNECTED version (say ?? speakText ?? text) at the normal rate, like real speech;
 *  - "Rõ từng từ" (three separate blocks): the STANDARD written text, slower: the deliberate contrast.
 */
export default function ListenPair({ text, decoded, say, size = 'sm', variant = 'soft', rate, asWritten, className, voice, browserOnly, onPlay }: ListenPairProps) {
  const fast = asWritten ? { text: writtenText(text, say), mode: undefined, rate } : connectedPlan(text, decoded, say, rate);
  const slow = carefulPlan(text, CAREFUL_RATE);
  return (
    <div className={['listen-pair', className].filter(Boolean).join(' ')} role="group" aria-label={tl`Nghe: ${asIs(text)}`}>
      <PlayButton
        text={fast.text}
        rate={fast.rate}
        mode={fast.mode}
        label="Nghe"
        size={size}
        variant={variant}
        title={asWritten ? 'Nghe câu' : CONNECTED_TITLE}
        ariaLabel={asWritten ? undefined : tl`Nghe, ${tr(CONNECTED_TITLE).toLowerCase()}`}
        voice={voice}
        browserOnly={browserOnly}
        onPlay={onPlay}
      />
      <PlayButton
        text={slow.text}
        rate={slow.rate}
        mode={slow.mode}
        icon={WordByWord}
        label={CAREFUL_LABEL}
        size={size}
        variant="ghost"
        title={CAREFUL_TITLE}
        ariaLabel={CAREFUL_ARIA}
        voice={voice}
        browserOnly={browserOnly}
        onPlay={onPlay}
      />
    </div>
  );
}

/**
 * Quiet link to real native speakers saying `phrase`: YouGlish (YouTube clips) in a new tab. No embedding, no key.
 * Machine voices only approximate real connected speech; this is the honest way to hear the real thing.
 * `iconOnly`: a small icon beside the listen buttons, for a list of examples (the same words under each of ten
 * examples were ten extra lines); the name and the tooltip stay the full ones.
 */
export function RealVoiceLink({ phrase, className, iconOnly }: { phrase: string; className?: string; iconOnly?: boolean }) {
  if (!phrase.trim()) return null;
  if (iconOnly) {
    return (
      <a
        className={['btn btn-ghost btn-sm btn-icon', className].filter(Boolean).join(' ')}
        href={youglishUrl(phrase)}
        target="_blank"
        rel="noopener noreferrer"
        title={tl`Nghe người thật nói “${asIs(phrase)}” trên YouGlish (mở tab mới)`}
        aria-label={tl`Nghe người thật nói “${asIs(phrase)}” trên YouGlish (mở tab mới)`}
      >
        <Icon icon={Users} size={16} />
      </a>
    );
  }
  return (
    <a
      className={['real-voice-link', className].filter(Boolean).join(' ')}
      href={youglishUrl(phrase)}
      target="_blank"
      rel="noopener noreferrer"
      title={tl`Video thật trên YouGlish: “${asIs(phrase)}” (mở tab mới)`}
    >
      <Icon icon={ExternalLink} size={14} />
      Nghe người thật nói
      <span className="sr-only"> “{phrase}” trên YouGlish (mở tab mới)</span>
    </a>
  );
}
