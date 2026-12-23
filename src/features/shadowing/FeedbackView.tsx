import { useState } from 'react';
import BigSentence from '../../components/BigSentence';
import Verdict from '../../components/session/Verdict';
import SoundNotes from '../../components/SoundNotes';
import { marksOf } from '../../core/dictation/verdict';
import { hrefFor } from '../../core/nav';
import { PHENOMENON_INFO } from '../../core/phenomena';
import type { DecodeResult, Phenomenon } from '../../core/types';
import { scoreVerdict, type ShadowFeedback } from './feedback';
import { asIs, tl } from '../../i18n';

const quoted = (words: readonly string[]): string => words.map((w) => `“${w}”`).join(', ');

/** What the recognizer made of the take, over the same big sentence the learner just imitated. */
export default function FeedbackView({ fb, result, vi, onPlay }: { fb: ShadowFeedback; result: DecodeResult; vi?: string; onPlay: () => void }) {
  const verdict = scoreVerdict(fb.percent);
  const missed = fb.missedAnnotations;
  const [openId, setOpenId] = useState<string | null>(missed[0]?.id ?? null);
  // a place opened from the sentence that was not one of the missed ones gets its row too
  const [picked, setPicked] = useState<string | null>(null);
  const { marks, extras } = marksOf(fb.units);
  const missedIds = new Set(missed.map((a) => a.id));
  const heard = new Set(result.annotations.filter((a) => !missedIds.has(a.id)).map((a) => a.id));
  const notes = result.annotations.filter((a) => missedIds.has(a.id) || a.id === picked);
  const missedTypes: Phenomenon[] = [...new Set(missed.map((a) => a.type))];
  const all = fb.matched === fb.total && fb.extra.length === 0;

  const pick = (id: string) => {
    onPlay();
    setPicked(missedIds.has(id) ? picked : id);
    setOpenId(id === openId ? null : id);
  };

  return (
    <>
      <Verdict
        ok={all}
        title={verdict.title}
        sub={
          <>
            {fb.percent}%, {tl`máy nhận ra ${fb.matched}/${fb.total} từ`}
            {fb.extra.length > 0 && tl`, thêm ${fb.extra.length} từ không có trong câu`}
          </>
        }
      />
      <BigSentence result={result} marks={marks} markLabel="máy nghe thành" extras={extras} heard={all ? 'all' : heard} activeId={openId} onPick={pick} onPlay={onPlay} />
      {vi && <p className="sess-gloss">{vi}</p>}
      <p className="shadow-line">{verdict.detail}</p>
      <p className="shadow-line is-muted">
        Máy nghe được: <q lang="en">{fb.heard}</q>
      </p>
      {fb.repeats && fb.repeats.length > 1 && <p className="shadow-line is-muted">{tl`Mỗi lần đọc: ${fb.repeats.map((p) => `${p}%`).join(', ')}`}</p>}
      {fb.extra.length > 0 && (
        <p className="shadow-line is-muted">{tl`Từ thừa: ${quoted(fb.extra)}. Có thể bạn thêm âm, hoặc nói tách hai từ đáng lẽ phải nối.`}</p>
      )}

      {notes.length > 0 && (
        <SoundNotes
          notes={notes}
          segments={result.segments}
          openId={openId}
          onOpen={setOpenId}
          onPlay={onPlay}
          label="Vì sao máy chưa nhận ra?"
          extra={(a) => {
            const words = fb.classified.errors.filter((e) => e.annotationIds.includes(a.id)).map((e) => e.targetWord);
            return words.length > 0 && <p className="shadow-line">{tl`Máy không nhận ra ${quoted(words)}. Khi nói, hãy nối cụm này thành “${asIs(a.spoken)}”.`}</p>;
          }}
        />
      )}
      {missed.length > 0 && (
        <p className="shadow-line is-muted">Từ bị lỡ nằm đúng chỗ nối âm, nuốt âm hay rút gọn. Nói mượt được chỗ đó là sẽ nghe ra.</p>
      )}
      {fb.otherMisses.length > 0 && (
        <p className="shadow-line is-muted">
          {tl`${quoted(fb.otherMisses)} không nằm ở chỗ biến âm: có thể âm cuối hoặc trọng âm chưa rõ. Nghe mẫu chậm và nói rõ từng từ, nhất là phụ âm cuối.`}
        </p>
      )}
      {missedTypes.length > 0 && (
        <p className="shadow-more">
          <span className="muted">Luyện nghe thêm:</span>
          {missedTypes.map((p) => (
            <a key={p} className="link-btn" href={hrefFor('dictation', { focus: p })}>
              {PHENOMENON_INFO[p]?.label ?? p}
            </a>
          ))}
        </p>
      )}
      <p className="shadow-line is-muted">Điểm đo việc máy hiểu bạn nói gì (“nói cho người khác hiểu”), không chấm phát âm chi tiết.</p>
    </>
  );
}
