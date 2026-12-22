// The explaining part of a checked answer (whole sentence and "Điền từ"): the sentence as it is said, and ONE
// explanation at a time under it. The spots the learner missed are stepped through with the arrows, any other coloured
// spot opens with a tap. (Until 2026-12-22 every missed spot was a card of its own, then the sentence came after them:
// a hard sentence was a 3,000px column on a phone, with "Câu tiếp" at its end.)

import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Icon } from '../../components/Icon';
import SpokenSentence from '../../components/SpokenSentence';
import type { DictationError } from '../../core/dictation/classify';
import type { DecodeResult } from '../../core/types';
import { tl } from '../../i18n';
import { CarefulListen } from './ListenControls';
import { AnnotationCard } from './WhyWrong';
import type { Player } from './usePlayer';

export default function SpokenWhy({
  decoded,
  missedIds,
  missedTitle,
  errors = [],
  activeId,
  onActive,
  player,
  children,
}: {
  decoded: DecodeResult;
  /** The annotations behind the learner's mistakes, in sentence order. */
  missedIds: readonly string[];
  /** Heading while there are missed spots ("Vì sao bạn nghe sai?"). */
  missedTitle: string;
  errors?: readonly DictationError[];
  activeId: string | null;
  onActive: (id: string) => void;
  player: Player;
  /** One line when nothing is explained by a sound change, or when all was right. */
  children?: ReactNode;
}) {
  if (decoded.tokens.length === 0) return null;
  const missed = missedIds.filter((id) => decoded.annotations.some((a) => a.id === id));
  const active = decoded.annotations.find((a) => a.id === activeId) ?? null;
  const at = active ? missed.indexOf(active.id) : -1;
  const step = (d: 1 | -1) => {
    player.stop();
    // from a spot that was not missed, the arrows go back to the missed ones
    onActive(missed[at < 0 ? 0 : (at + d + missed.length) % missed.length]);
  };
  return (
    <section className="dict-spoken">
      <div className="dict-spoken-head">
        <h3 className="dict-h3">{missed.length > 0 ? missedTitle : 'Câu này được nói như thế nào'}</h3>
        {missed.length > 1 && (
          <div className="dict-spots" role="group" aria-label="Các chỗ bạn hụt">
            <button type="button" className="btn btn-ghost btn-icon" onClick={() => step(-1)} aria-label="Chỗ hụt trước">
              <Icon icon={ChevronLeft} size={18} />
            </button>
            <span className="meta" aria-live="polite">{at < 0 ? tl`${missed.length} chỗ` : `${at + 1}/${missed.length}`}</span>
            <button type="button" className="btn btn-ghost btn-icon" onClick={() => step(1)} aria-label="Chỗ hụt sau">
              <Icon icon={ChevronRight} size={18} />
            </button>
          </div>
        )}
      </div>
      {children}
      <div className="panel dict-spoken-box">
        <SpokenSentence result={decoded} compact activeAnnotationId={activeId} onAnnotationClick={onActive} />
        <CarefulListen player={player} />
      </div>
      {active ? (
        <AnnotationCard
          a={active}
          errors={errors.filter((e) => e.annotationIds.includes(active.id))}
          onPlayStart={player.stop}
          segments={decoded.segments}
        />
      ) : (
        decoded.annotations.length > 0 && <p className="dict-small dict-spoken-tip">Bấm chỗ tô màu để xem giải thích</p>
      )}
    </section>
  );
}
