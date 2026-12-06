// Báo cáo tiến bộ → "Viết khi nhắn tin" (docs/chat.md; core/chat/notes writingInsight): the kinds of errors the AI
// noticed in the learner's chat messages over the last 30 days, the most frequent first, and where to practise the
// ones that recur. Shown only once there is a note. It is the AI's reading of a few messages, never a measurement:
// small samples say so, and nothing here is added to the listening numbers.

import { useId } from 'react';
import { CATEGORY_LABEL, INSIGHT_DAYS, RECURRING_MIN, helpFor, type WritingInsight } from '../../core/chat/notes';
import { hrefFor } from '../../core/nav';
import { tl, tr } from '../../i18n';

/** Under this many noted messages, whatever recurs is said to rest on few messages. */
const FEW = 10;

export default function WritingCard({ insight }: { insight: WritingInsight }) {
  const id = useId();
  if (insight.notes === 0) return null;
  const top = insight.cats.slice(0, 4);
  const helps = insight.recurring.map((c) => ({ c, help: helpFor(c.cat) })).filter((x) => x.help);
  return (
    <section className="card rep-card" aria-labelledby={id}>
      <div className="rep-head">
        <h2 id={id} className="rep-h2">
          Viết khi nhắn tin
        </h2>
      </div>
      <p className="rep-note">{tl`Lỗi AI phát hiện trong tin bạn nhắn với người ở thị trấn, ${INSIGHT_DAYS} ngày qua. AI có thể sai.`}</p>
      {top.length > 0 ? (
        <ul className="rep-facts">
          {top.map((c) => (
            <li key={c.cat}>{tl`${tr(CATEGORY_LABEL[c.cat])}: ${c.notes} tin nhắn`}</li>
          ))}
        </ul>
      ) : (
        <p className="rep-note">Chỉ có góp ý cho tự nhiên hơn, chưa thấy lỗi sai.</p>
      )}
      {insight.recurring.length === 0 ? (
        <p className="rep-note">{tl`Chưa có lỗi nào lặp lại từ ${RECURRING_MIN} tin trở lên.`}</p>
      ) : insight.notes < FEW ? (
        <p className="rep-note">{tl`Mới dựa trên ${insight.notes} tin nhắn: xem như gợi ý, chưa phải kết luận.`}</p>
      ) : null}
      {helps.map(({ c, help }) =>
        help ? (
          <p key={c.cat} className="rep-note">
            {tr(help.why)}{' '}
            <a href={hrefFor(help.route, help.params)}>{tl`Xem bài ${tr(help.title)}`}</a>
          </p>
        ) : null,
      )}
      <p className="rep-note">Câu có lỗi thật quay lại trong Ôn tập để bạn viết lại.</p>
    </section>
  );
}
