// Ôn tập item: a dictation sentence (dict), a line of a video (media: heard from the video itself where it can be played,
// else read by the app's voice), or a line of a town episode missed in Thị trấn (talk), said in its speaker's voice.

import { useRef, useState } from 'react';
import { hrefFor } from '../../../core/nav';
import { recordTypedCheck } from '../../../core/practice/outcome';
import type { ReviewContext } from '../../../core/review';
import { isSecondVoiceTurn } from '../../../core/studyVoice';
import { tl } from '../../../i18n';
import Exercise, { type CheckedInfo } from '../../dictation/Exercise';
import { talkSource, talkVoice, type Resolved } from '../resolve';
import { useClip } from '../useClip';
import type { ItemBaseProps } from './types';

type DictLike = Extract<Resolved, { kind: 'dict' | 'media' | 'talk' }>;

export interface DictItemProps extends ItemBaseProps {
  item: DictLike;
  onRetry: () => void;
  onSkip: () => void;
  /**
   * 'review' (default): a due item of Ôn tập. 'practice': a line practised by choice on "Câu trong game" (#/review?view=game):
   * graded like a practice answer (core/review/schedule applyReview), outside Ôn tập's daily budget and counts.
   */
  ctx?: ReviewContext;
}

/** Where the line came from and who says it: "Câu từ video · Mở video". Nothing for a sentence of Chép chính tả. */
function Source({ item, ctx, voice }: { item: DictLike; ctx: ReviewContext; voice: 'real' | 'machine' | 'instead' }) {
  if (item.kind === 'dict') return null;
  if (item.kind === 'media') {
    return (
      <span className="rev-note-line">
        {voice === 'real' ? 'Câu từ video, đúng giọng người nói' : voice === 'instead' ? 'Không phát được video, tạm nghe giọng máy' : 'Câu từ video · giọng đọc máy'}
        {' · '}
        <a className="rev-note-link" href={hrefFor('media', { id: item.itemId, unit: item.unit })}>
          Mở video
        </a>
      </span>
    );
  }
  return (
    <span className="rev-note-line">
      {tl`${item.speaker} · ${talkSource(item)} · giọng đọc máy`}
      {ctx === 'review' && (
        <>
          {' · '}
          <a className="rev-note-link" href={hrefFor('town')}>
            Mở thị trấn
          </a>
        </>
      )}
    </span>
  );
}

export default function DictItem({ item, state, graded, onGraded, onNext, onRetry, onSkip, lead, back, ctx = 'review' }: DictItemProps) {
  // A second check in the same tick (or after a retry remount) must not grade twice.
  const doneRef = useRef(false);
  // "Làm lại câu này" remounts with graded = true: the answer was just shown, so no "Nghe 1 lần là đúng" praise.
  // Read once at mount: `graded` flips in the same batch as the first check and must not change that verdict.
  const [retried] = useState(graded);
  // a town line is said by its own speaker (the same voice, so the same shipped clip, as in the town)
  // (a line of a Westbay job: its speaker in the browser's voice, never a clip or the paid voice)
  const [voice] = useState(() => (item.kind === 'talk' ? talkVoice(item) : null));
  // a sentence of Chép chính tả that comes back: every other time in a man's voice, where that clip is made
  const [secondVoice] = useState(() => item.kind === 'dict' && isSecondVoiceTurn(state?.reps ?? 0));

  // the very moment of the video it was missed in: a real voice is what has to be understood
  const { source: clip, failed, owed } = useClip(item.kind === 'media' ? item.clip : undefined);

  const onChecked = (info: CheckedInfo) => {
    if (graded || doneRef.current) return; // a retry is practice only
    doneRef.current = true;
    const { correct, review } = recordTypedCheck({ at: 'card', kind: item.kind, ref: item.ref, ctx }, info);
    onGraded({ grade: review.grade, correct, current: review.current, why: review.why });
  };

  return (
    <Exercise
      sentence={item.sentence}
      known={retried}
      autoPlay={!failed || owed}
      focusOnMount
      onChecked={onChecked}
      onNext={onNext}
      onRetry={onRetry}
      onSkip={onSkip}
      voice={voice}
      secondVoice={secondVoice}
      lead={lead}
      clip={clip}
      browserOnly={item.kind === 'talk' && !!item.job}
      nextLabel={ctx === 'review' ? 'Thẻ tiếp' : undefined}
      note={
        back || item.kind !== 'dict' ? (
          <>
            {back && <span className="rev-note-line">{back}</span>}
            <Source item={item} ctx={ctx} voice={clip ? 'real' : failed ? 'instead' : 'machine'} />
          </>
        ) : undefined
      }
    />
  );
}
