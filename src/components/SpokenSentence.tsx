import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Annotation, DecodeResult, SpokenSegment } from '../core/types';
import { PHENOMENON_INFO } from '../core/phenomena';
import { segmentPlayback, segmentTapPlayback, snippetBrowserText } from '../core/playback';
import { useSettings } from '../core/settings';
import { speak, stopSpeakingIfOwner, useSpeechPending } from '../core/tts';
import { LoaderCircle, Play, X } from 'lucide-react';
import { Icon } from './Icon';
import './SpokenSentence.css';
import { tl, tr } from '../i18n';

export interface SpokenSentenceProps {
  result: DecodeResult;
  compact?: boolean; // smaller, no legend; used inside dictation feedback
  activeAnnotationId?: string | null;
  onAnnotationClick?: (annotationId: string) => void;
  /**
   * A tap on a coloured block says it AND opens its explanation; a second tap says it again (it never hides the card).
   * With this, a small ✕ after the sentence and a tap on plain space elsewhere close the explanation.
   */
  onAnnotationClose?: () => void;
  /** Optional: show a small ▶ on each block that speaks how the block sounds (its speakable form, connected style). */
  playable?: boolean;
  /**
   * Each block is itself a button that says that chunk (owner, 2026-11-29: "bấm vào từng cụm để nghe", everywhere a
   * decoded line is shown), as dictation's "Từng cụm" plays it: a shipped clip, else the browser's voice, never the paid
   * AI voice and never a new clip. A block whose sound would contradict what it shows (core/playback segmentPlayback
   * null: a weak word alone) stays a plain block. On by default; off where the page has a ▶ per block of its own
   * (`playable`: the decoder) or passes false. A coloured block that explains itself (onAnnotationClick) does both.
   */
  tapToHear?: boolean;
}

/** Per-block ▶: a little slower than normal (a short chunk heard alone), still the connected form. */
const SEGMENT_RATE = 0.9;

type ColorStyle = CSSProperties & { '--ss-color'?: string };

/** Segments to render; falls back to one plain block per token if the decoder gave no segments. */
function getSegments(result: DecodeResult): SpokenSegment[] {
  if (result.segments.length > 0) return result.segments;
  return result.tokens.map((t) => ({
    from: t.index,
    to: t.index,
    written: t.raw,
    spoken: t.raw,
    annotationIds: [],
  }));
}

/** Two aligned rows per segment: written words on top, spoken respelling below, colored by phenomenon. */
export default function SpokenSentence({
  result,
  compact = false,
  activeAnnotationId = null,
  onAnnotationClick,
  onAnnotationClose,
  playable = false,
  tapToHear = !playable,
}: SpokenSentenceProps) {
  const { showIpa } = useSettings();
  // Ownership token for the per-block ▶ buttons: on unmount stop only speech this sentence started.
  const [owner] = useState<object>(() => ({}));
  // AI voice: which block's ▶ is waiting for its clip (spinner on that block only).
  const pending = useSpeechPending(owner);
  const [lastPlayed, setLastPlayed] = useState(-1);
  // tapToHear: the block being said now (-1: none); another block, or any other playback, stops it
  const [saying, setSaying] = useState(-1);
  // a click always (re)plays the chunk: a toggle stopped it on a double click's second click, so the owner heard nothing
  // (2026-11-29, "fə-rə" for "for a"); another chunk or any other playback stops it
  const hear = (i: number, text: string) => {
    setSaying(i);
    void speak(text, { rate: SEGMENT_RATE, owner, mode: 'connected', browserOnly: true, browserText: snippetBrowserText(text, segments[i]?.spoken ?? '') }).then(() => setSaying((s) => (s === i ? -1 : s)));
  };
  useEffect(
    () => () => {
      stopSpeakingIfOwner(owner);
    },
    [owner],
  );
  // tap on plain space elsewhere closes the open explanation (taps on controls, links and the sentence itself do not)
  const open = !!activeAnnotationId && !!onAnnotationClose;
  const closeRef = useRef(onAnnotationClose);
  useEffect(() => {
    closeRef.current = onAnnotationClose;
  });
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t || t.closest('.ss, button, a, input, textarea, select, summary, [role="dialog"], [data-popover]')) return;
      closeRef.current?.();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);
  if (result.tokens.length === 0) return null;

  const byId = new Map<string, Annotation>();
  for (const a of result.annotations) byId.set(a.id, a);
  const segments = getSegments(result);

  return (
    <div className={'ss' + (compact ? ' ss--compact' : '')} role="group" aria-label="Câu khi nói tự nhiên">
      {segments.map((seg, i) => {
        const anns = seg.annotationIds.map((id) => byId.get(id)).filter((a): a is Annotation => !!a);
        const isActive = !!activeAnnotationId && anns.some((a) => a.id === activeAnnotationId);
        const primary = (isActive ? anns.find((a) => a.id === activeAnnotationId) : undefined) ?? anns[0];
        const color = primary ? PHENOMENON_INFO[primary.type]?.color : undefined;
        const style: ColorStyle | undefined = color ? { '--ss-color': color } : undefined;

        const changed = anns.length > 0;
        const labels = anns.map((a) => tr(PHENOMENON_INFO[a.type]?.label ?? a.type));
        // compare without punctuation: "TV." and "TV" sound the same
        const plain = (s: string) => s.replace(/[^\p{L}\p{N}'\s-]/gu, '').trim().toLowerCase();
        const sameSound = plain(seg.spoken) === plain(seg.written);
        const ariaLabel = [
          seg.written,
          sameSound ? null : tl`đọc là ${seg.spoken}`,
          labels.length ? labels.join(', ') : null,
        ]
          .filter(Boolean)
          .join(', ');

        // IPA: only for annotations that start inside this segment (avoid repeating across blocks).
        const ipaAnn = showIpa
          ? ((primary && primary.ipa && primary.from >= seg.from && primary.from <= seg.to ? primary : undefined) ??
            anns.find((a) => a.ipa && a.from >= seg.from && a.from <= seg.to))
          : undefined;

        const inner = (
          <>
            <span className="ss-written">{seg.written}</span>
            <span className="ss-spoken">{seg.spoken}</span>
            {ipaAnn && <span className="ss-ipa">{ipaAnn.ipa}</span>}
            {anns.length > 1 && (
              <span className="ss-dots" aria-hidden="true">
                {anns.map((a) => (
                  <span
                    key={a.id}
                    className={'ss-dot' + (a.id === activeAnnotationId ? ' is-on' : '')}
                    style={{ background: PHENOMENON_INFO[a.type]?.color }}
                    title={PHENOMENON_INFO[a.type]?.label}
                  />
                ))}
              </span>
            )}
          </>
        );

        const blockCls =
          'ss-block' + (changed ? ' is-changed' : ' is-plain') + (changed && seg.spoken.trim() === seg.written.trim() ? ' is-same' : '') + (isActive ? ' is-active' : '');
        const clickable = changed && !!onAnnotationClick;
        const said = tapToHear ? segmentPlayback(seg) : null;
        // an explaining block never goes silent: a weak word alone (shown reduced) is said with its neighbour
        const saidOnTap = tapToHear ? (said ?? (clickable ? segmentTapPlayback(segments, i) : null)) : null;

        const onClick = () => {
          if (!onAnnotationClick || anns.length === 0) return;
          // Several annotations: step through them on repeated clicks; on the last one (or a single one) the same id
          // again: the explanation stays and the block is said again (closing is the ✕ / a tap elsewhere).
          const cur = anns.findIndex((a) => a.id === activeAnnotationId);
          const next = cur === -1 ? anns[0] : anns[Math.min(cur + 1, anns.length - 1)];
          onAnnotationClick(next.id);
          if (saidOnTap !== null) hear(i, saidOnTap);
        };

        return (
          <span key={`${seg.from}-${seg.to}-${i}`} className="ss-seg" style={style}>
            {clickable ? (
              <button
                type="button"
                className={blockCls + (saidOnTap !== null ? ' is-tap' : '') + (saying === i ? ' is-playing' : '')}
                onClick={onClick}
                aria-label={ariaLabel}
                aria-pressed={isActive}
                title={labels.join(' · ')}
              >
                {inner}
              </button>
            ) : said !== null ? (
              <button
                type="button"
                className={blockCls + ' is-tap' + (saying === i ? ' is-playing' : '')}
                onClick={() => hear(i, said)}
                aria-label={tl`Nghe cụm ${ariaLabel}`}
                aria-pressed={saying === i}
                title={labels.join(' · ') || undefined}
              >
                {inner}
              </button>
            ) : (
              <span className={blockCls} title={labels.join(' · ') || undefined}>
                <span className="ss-sr">{ariaLabel}</span>
                <span className="ss-inner" aria-hidden="true">
                  {inner}
                </span>
              </span>
            )}
            {playable && segmentPlayback(seg) !== null && (
              <button
                type="button"
                className="ss-play"
                onClick={() => {
                  setLastPlayed(i);
                  void speak(segmentPlayback(seg) ?? seg.written, { rate: SEGMENT_RATE, owner, mode: 'connected', browserText: snippetBrowserText(segmentPlayback(seg), seg.spoken) });
                }}
                aria-label={tl`Nghe "${seg.written}"`}
                aria-busy={(pending && lastPlayed === i) || undefined}
                title={tl`Nghe "${seg.written}"`}
              >
                {pending && lastPlayed === i ? (
                  <Icon icon={LoaderCircle} size={13} className="icon-spin" />
                ) : (
                  <Icon icon={Play} size={10} fill="currentColor" strokeWidth={1.5} />
                )}
              </button>
            )}
          </span>
        );
      })}
      {open && (
        <button type="button" className="ss-close" onClick={onAnnotationClose} aria-label="Đóng giải thích" title="Đóng giải thích">
          <Icon icon={X} size={13} />
        </button>
      )}
    </div>
  );
}
