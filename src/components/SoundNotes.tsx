// Why it sounded different, one row per sound change of the sentence above it: ▶ says it as in the sentence, a tap on
// the row opens the explanation. At most one is open, so a hard sentence stays one screen high. Open, the two ways of
// saying it stand side by side: the words said clearly, then what they turn into.

import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { PHENOMENON_INFO } from '../core/phenomena';
import { annotationPlayback, CAREFUL_RATE, citationText, contradictsShown, naturalRate, snippetBrowserText } from '../core/playback';
import { useSettings } from '../core/settings';
import type { Annotation, SpokenSegment } from '../core/types';
import { Icon } from './Icon';
import PlayButton from './PlayButton';
import './SoundNotes.css';
import { asIs, tl, tr } from '../i18n';

export interface SoundNotesProps {
  notes: readonly Annotation[];
  /** The sentence's decoder segments: ▶ says the stretch as it is joined there. */
  segments?: readonly SpokenSegment[];
  openId: string | null;
  onOpen: (id: string | null) => void;
  /** Called when a ▶ starts (the page stops its own playback first). */
  onPlay?: () => void;
  /** More under an open explanation (what was typed …). */
  extra?: (a: Annotation) => ReactNode;
  /** Accessible name of the list. */
  label?: string;
  className?: string;
}

/** The ▶ of a sound change; null: it would say a lone weak word in its strong form, the opposite of what is shown. */
function speechOf(a: Annotation, segments?: readonly SpokenSegment[]): string | null {
  const fallback = a.original || a.spoken;
  return segments ? annotationPlayback(a, segments) : contradictsShown(fallback, a.original, a.spoken) ? null : fallback;
}

/** "last night → las night": the words that change are coloured, the rest stay quiet. */
export function SoundMap({ a }: { a: Pick<Annotation, 'original' | 'spoken'> }) {
  const from = a.original.replace(/[.,!?;:]+$/, '');
  const said = a.spoken.trim().split(/\s+/);
  const were = from.trim().toLowerCase().split(/\s+/);
  const same = said.length === were.length ? said.map((w, i) => w.toLowerCase() === were[i]) : [];
  return (
    <span className="snd-map" lang="en">
      <span lang="en">{from}</span>
      <span className="snd-arrow" aria-hidden="true">
        →
      </span>
      <span className="sr-only">{tr('đọc là')}</span>
      <span>
        {said.map((w, i) => (
          <span key={i} className={same[i] ? undefined : 'snd-c'} lang="en">
            {i > 0 && ' '}
            {w}
          </span>
        ))}
      </span>
    </span>
  );
}

export default function SoundNotes({ notes, segments, openId, onOpen, onPlay, extra, label = 'Các chỗ biến âm trong câu', className }: SoundNotesProps) {
  const { showIpa } = useSettings();
  if (notes.length === 0) return null;
  return (
    <ul className={'snd-notes' + (className ? ' ' + className : '')} aria-label={label}>
      {notes.map((a) => {
        const info = PHENOMENON_INFO[a.type];
        const name = info?.label ?? a.type;
        const speech = speechOf(a, segments);
        const open = a.id === openId;
        const words = a.original.replace(/[.,!?;:]+$/, '').trim();
        const style = { '--c': info?.color } as React.CSSProperties;
        const play = (variant: 'bare' | 'default', shown: string) =>
          speech !== null && (
            <PlayButton
              text={speech}
              browserText={snippetBrowserText(speech, a.spoken)}
              mode="connected"
              rate={0.85 * naturalRate()}
              variant={variant}
              label={shown}
              ariaLabel={tl`Nghe ${asIs(a.spoken)}, như trong câu`}
              title="Nghe như trong câu"
              onPlay={onPlay}
            />
          );
        return (
          <li key={a.id} className={'snd-note' + (open ? ' is-open' : '')} style={style}>
            <div className="snd-row">
              {!open && play('bare', '')}
              <button type="button" className="snd-head" aria-expanded={open} onClick={() => onOpen(open ? null : a.id)}>
                <SoundMap a={a} />
                <span className="snd-kind">{name}</span>
                <Icon icon={ChevronDown} size={18} />
              </button>
            </div>
            {open && (
              <div className="snd-body">
                {speech !== null && (
                  <div className="snd-pair" role="group" aria-label={tl`So sánh hai cách đọc “${asIs(words)}”`}>
                    {/\s/.test(words) && (
                      <PlayButton text={citationText(words)} mode="careful" rate={CAREFUL_RATE} label="Rõ từng từ" title="Đọc rõ từng từ" onPlay={onPlay} />
                    )}
                    {play('default', 'Như trong câu')}
                  </div>
                )}
                <p className="snd-rule">
                  <b>{name}.</b> {a.rule}
                  {showIpa && a.ipa && <span className="ipa snd-ipa"> {a.ipa}</span>}
                </p>
                {extra?.(a)}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
