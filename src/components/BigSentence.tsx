// The English sentence of a practice screen: printed ONCE and bigger than anything else. The big line is always the
// correct written text, whole. Under a group that changes, smaller and in the colour of the sound change: what the ear
// gets. Over a word the learner got wrong, small and struck: what they typed. (Until 2026-12-23 a checked sentence was
// on the screen three times: the diff, the decoded line, the example of the explanation.)
//
// A tap says that group (as SpokenSentence does: a shipped clip, else the browser's voice, never the paid AI voice) and
// opens its explanation. A group the learner heard keeps a thin line; its spoken form shows after a tap.
// Dense places (cards in a list, the game) keep <SpokenSentence compact>.

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import type { Annotation, DecodeResult } from '../core/types';
import { PHENOMENON_INFO } from '../core/phenomena';
import { naturalRate, segmentPlayback, segmentTapPlayback, snippetBrowserText } from '../core/playback';
import { speak, stopSpeakingIfOwner } from '../core/tts';
import { LONG_PART, partsOf, spaceAfter, type WordMark } from './bigSentenceParts';
import './BigSentence.css';
import { asIs, tl, tr } from '../i18n';

export type { WordMark } from './bigSentenceParts';

export interface BigSentenceProps {
  result: DecodeResult;
  /** 'say': a sentence (default). 'lg': one phrase alone. 'sm': an example inside a page. */
  size?: 'say' | 'lg' | 'sm';
  /** What was typed, by token index (words with no mark were right). */
  marks?: ReadonlyMap<number, WordMark>;
  /** What a screen reader says before a marked word ("bạn gõ" when absent: the sentence was typed). */
  markLabel?: string;
  /** Words typed that are not in the sentence, by the token they follow (−1: before the first). */
  extras?: ReadonlyMap<number, readonly string[]>;
  /** Annotations the learner heard: 'thin' line only (spoken form after a tap); 'all' = everything was heard. */
  heard?: ReadonlySet<string> | 'all';
  activeId?: string | null;
  /** A tap on a coloured group: its annotation (stepping through them when a group has several). */
  onPick?: (annotationId: string) => void;
  /** Off where a group said alone would sound unlike the line. */
  tapToHear?: boolean;
  /** Called when a tap is about to speak (the page stops its own playback first). */
  onPlay?: () => void;
  className?: string;
}

/** A group said on its own: a little slower than the learner's rate (a short chunk heard alone), still the connected form. */
const GROUP_RATE = 0.9;

type PartStyle = CSSProperties & { '--c'?: string; '--sn'?: number; '--tn'?: number };

export default function BigSentence({ result, size = 'say', marks, markLabel = 'bạn gõ', extras, heard, activeId = null, onPick, tapToHear = true, onPlay, className }: BigSentenceProps) {
  const [owner] = useState<object>(() => ({}));
  const [saying, setSaying] = useState(-1);
  const [shown, setShown] = useState<ReadonlySet<number>>(() => new Set());
  useEffect(() => () => void stopSpeakingIfOwner(owner), [owner]);
  const parts = useMemo(() => partsOf(result), [result]);
  if (parts.length === 0) return null;
  const segments = result.segments;
  const byId = new Map<string, Annotation>(result.annotations.map((a) => [a.id, a]));

  const hear = (part: number, seg: number, text: string) => {
    onPlay?.();
    setSaying(part);
    void speak(text, { rate: GROUP_RATE * naturalRate(), owner, mode: 'connected', browserOnly: true, browserText: snippetBrowserText(text, segments[seg]?.spoken ?? '') }).then(() => setSaying((s) => (s === part ? -1 : s)));
  };

  const word = (raw: string, token: number): ReactNode => {
    const m = marks?.get(token);
    if (!m) return raw;
    const typed = m.kind === 'missing' ? tr('thiếu') : m.answer;
    return (
      <span className={'say-tok is-' + m.kind} lang="en" style={{ '--tn': typed.length } as PartStyle}>
        <span className="say-typed" lang={m.kind === 'missing' ? undefined : 'en'}>
          <span className="sr-only">{m.kind === 'missing' ? '' : `${tr(markLabel)} `}</span>
          {m.kind === 'wrong' ? <s lang="en">{typed}</s> : typed}
        </span>
        {raw}
      </span>
    );
  };
  const extra = (after: number): ReactNode =>
    (extras?.get(after) ?? []).map((t, k) => (
      <span key={`x${after}-${k}`}>
        <span className="say-w say-extra" style={{ '--tn': t.length + tr('thừa').length + 1 } as PartStyle}>
          <span className="say-typed">
            <s lang="en">{t}</s> {tr('thừa')}
          </span>
          <span className="say-g">{'\u200b'}</span>
        </span>{' '}
      </span>
    ));

  return (
    <p className={['say', size === 'say' ? '' : `say--${size}`, className ?? ''].filter(Boolean).join(' ')} lang="en">
      {extra(-1)}
      {parts.map((p, i) => {
        const anns = p.annotationIds.map((id) => byId.get(id)).filter((a): a is Annotation => !!a);
        const active = anns.find((a) => a.id === activeId);
        const main = active ?? anns[0];
        const changed = p.spoken !== null && !!main;
        const wasHeard = changed && !!heard && (heard === 'all' || anns.every((a) => heard.has(a.id)));
        const hidden = wasHeard && heard !== 'all' && !active && !shown.has(i);
        const said = tapToHear && segments[p.seg] ? (segmentPlayback(segments[p.seg]) ?? (changed ? segmentTapPlayback(segments, p.seg) : null)) : null;
        const text = p.words.map((w, k) => (
          <span key={k} lang="en">
            {k > 0 && spaceAfter(result, p.from + k - 1) && ' '}
            {word(w, p.from + k)}
          </span>
        ));
        const written = p.words.join(' ');
        const marked = marks ? p.words.some((_, k) => marks.has(p.from + k)) : false;
        const cls = [
          'say-w',
          changed ? (hidden ? 'is-heard' : wasHeard ? 'is-said is-heard' : 'is-said') : '',
          marked ? 'has-typed' : '',
          active && changed ? 'is-active' : '',
          saying === i ? 'is-now' : '',
          written.length > LONG_PART ? 'is-long' : '',
        ]
          .filter(Boolean)
          .join(' ');
        const style: PartStyle | undefined = changed ? { '--c': PHENOMENON_INFO[main.type]?.color, '--sn': hidden ? 0 : p.spoken!.length } : undefined;
        const inner = (
          <>
            <span className="say-g">{text}</span>
            {changed && !hidden && (
              <span className="say-s" lang="en" aria-hidden="true">
                {p.spoken}
              </span>
            )}
          </>
        );
        const canTap = said !== null || (changed && !!onPick);
        const tail = changed ? tl`, đọc là ${asIs(p.spoken!)}, ${[...new Set(anns.map((a) => a.type))].map((t) => tr(PHENOMENON_INFO[t]?.label ?? t)).join(', ')}` : '';
        return (
          <span key={`${p.from}-${p.to}`}>
            {canTap ? (
              <button
                type="button"
                className={cls}
                style={style}
                aria-pressed={changed && onPick ? !!active : undefined}
                onClick={() => {
                  if (changed) {
                    if (hidden) setShown((s) => new Set(s).add(i));
                    if (onPick && anns.length > 0) {
                      const cur = anns.findIndex((a) => a.id === activeId);
                      onPick((cur === -1 ? anns[0] : anns[Math.min(cur + 1, anns.length - 1)]).id);
                    }
                  }
                  if (said !== null) hear(i, p.seg, said);
                }}
              >
                {inner}
                {tail && <span className="sr-only">{tail}</span>}
              </button>
            ) : (
              <span className={cls} style={style}>
                {inner}
                {tail && <span className="sr-only">{tail}</span>}
              </span>
            )}
            {i < parts.length - 1 && (spaceAfter(result, p.to) || extras?.has(p.to)) && ' '}
            {extras && Array.from({ length: p.to - p.from + 1 }, (_, k) => extra(p.from + k))}
          </span>
        );
      })}
    </p>
  );
}
