// Ôn tập item: a "Cụm từ" card, graded by the learner with the drill's own buttons (drill store, manual SM-2).
// The grade moves straight on to the next item: the card already showed the answer, and a result screen with only
// "Bạn tự chấm" and "Tiếp" cost a click for nothing (owner, 2026-12-11: "đã làm xong rồi còn hiện cái này thêm chi").

import { useMemo, useRef } from 'react';
import { recordChunkReview } from '../../../core/review';
import { useSettings } from '../../../core/settings';
import type { Grade } from '../../../core/srs';
import { recordAttempt } from '../../../core/stats';
import { buildChoices, cardKind, choiceSeed } from '../../drill/choice';
import DrillCard from '../../drill/DrillCard';
import { gradeOutcome } from '../../drill/focus';
import { ALL_CHUNKS, type Resolved } from '../resolve';
import type { ItemBaseProps } from './types';

export interface ChunkItemProps extends ItemBaseProps {
  item: Extract<Resolved, { kind: 'chunk' }>;
}

export default function ChunkItem({ item, state, graded, onGraded, onNext, lead }: ChunkItemProps) {
  const { chunk } = item;
  const settings = useSettings();
  const doneRef = useRef(false);
  const kind = cardKind(chunk, state);
  const options = useMemo(() => (kind === 'choose' ? buildChoices(chunk, ALL_CHUNKS, choiceSeed(chunk, state)) : null), [chunk, kind, state]);

  const onGrade = (g: Grade) => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (!graded) {
      const res = recordChunkReview(chunk.id, g);
      const { correct, missed } = gradeOutcome(g, chunk.phenomena);
      try {
        recordAttempt(
          {
            module: 'drill',
            itemId: chunk.id,
            correct,
            seen: chunk.phenomena,
            missed,
          },
          { inReview: true },
        );
      } catch {
        // stats are best effort
      }
      onGraded({ grade: g, correct, current: res.state });
    }
    onNext();
  };

  return (
    <DrillCard
      chunk={chunk}
      state={state}
      kind={kind === 'choose' && options ? 'choose' : 'type'}
      options={options}
      showIpa={settings.showIpa}
      autoPlay
      onGrade={onGrade}
      lead={lead}
    />
  );
}
