import { ArrowRight } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PhTag from '../../components/PhTag';
import PlayButton from '../../components/PlayButton';
import type { DictationError } from '../../core/dictation/classify';
import { PHENOMENON_INFO } from '../../core/phenomena';
import { useSettings } from '../../core/settings';
import { annotationPlayback, contradictsShown, snippetBrowserText } from '../../core/playback';
import type { Annotation, Phenomenon, SpokenSegment } from '../../core/types';

/** One phenomenon tag for an item (the first one, "+N" for the rest): the design budget is one tag per item. */
export function PhenomenonChips({ list }: { list: readonly Phenomenon[] }) {
  const known = list.filter((p) => !!PHENOMENON_INFO[p]);
  if (known.length === 0) return null;
  return <PhTag p={known[0]} more={known.length - 1} className="dict-phtag" />;
}

function errorText(e: DictationError) {
  if (e.kind === 'del') return <>bỏ sót “{e.targetWord}”</>;
  return (
    <>
      gõ <s>{e.answerWord || '…'}</s> thay vì “{e.targetWord}”
    </>
  );
}

export function AnnotationCard({
  a,
  errors,
  onPlayStart,
  segments,
}: {
  a: Annotation;
  errors?: DictationError[];
  onPlayStart?: () => void; // lets the exercise cancel its own (chunk) playback first
  /** The sentence's decoder segments: "Nghe" speaks this stretch's connected form (playback.annotationSpeech). */
  segments?: readonly SpokenSegment[];
}) {
  const { showIpa } = useSettings();
  const info = PHENOMENON_INFO[a.type];
  // null: the ▶ would say a lone weak word in its strong form, the opposite of a.spoken (playback.contradictsShown)
  const fallback = a.original || a.spoken;
  const speech = segments ? annotationPlayback(a, segments) : contradictsShown(fallback, a.original, a.spoken) ? null : fallback;
  return (
    <div className="panel dict-ann">
      <div className="dict-ann-head">
        {info && <PhTag p={a.type} />}
        <span className="dict-ann-map">
          <span className="dict-ann-orig">{a.original}</span>
          <Icon icon={ArrowRight} size={14} className="dict-ann-arrow" />
          <span className="respell dict-ann-spoken">{a.spoken}</span>
          {showIpa && a.ipa && <span className="ipa dict-ann-ipa">{a.ipa}</span>}
        </span>
        {speech !== null && (
          <span className="dict-ann-play">
            <PlayButton
              text={speech}
              browserText={snippetBrowserText(speech, a.spoken)}
              mode="connected"
              size="sm"
              label="Nghe"
              variant="ghost"
              rate={0.85}
              title="Nghe riêng cụm này"
              onPlay={onPlayStart}
            />
          </span>
        )}
      </div>
      {a.rule && <p className="dict-ann-rule">{a.rule}</p>}
      {errors && errors.length > 0 && (
        <p className="dict-ann-err">
          Bạn đã{' '}
          {errors.map((e, k) => (
            <span key={k}>
              {k > 0 && '; '}
              {errorText(e)}
            </span>
          ))}
          .
        </p>
      )}
    </div>
  );
}
