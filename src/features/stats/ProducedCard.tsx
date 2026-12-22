// Báo cáo tiến bộ → "Nói và viết" (docs/progress-report.md §8; the numbers: core/chat/producedReport): what the learner said and
// texted in English, how much of it the AI found no error in, the kinds of errors and where to practise them, old mistakes
// met again, situations got through. Shown only once there is something. Every judgement is the AI's and says so.

import { useId } from 'react';
import { CATEGORY_LABEL, INSIGHT_DAYS, helpFor, type WritingInsight } from '../../core/chat/notes';
import { ddmmyyyy } from '../../core/listening';
import { MIN_JUDGED, MIN_WEEK_JUDGED, oldText, vsText, type KindRow, type ProducedBucket, type ProducedReport } from '../../core/chat/producedReport';
import { hrefFor } from '../../core/nav';
import type { ChartUnit } from '../../core/progressReport';
import { tl, tr } from '../../i18n';
import { DotLineChart } from './ReportCharts';

const KINDS = 5;
/** Under this many noted messages, whatever they show is a hint. */
const FEW = 10;

export default function ProducedCard({ report: r, insight, unit }: { report: ProducedReport; insight: WritingInsight; unit: ChartUnit }) {
  const id = useId();
  const { sum } = r;
  const vs = vsText(r);
  const weeks = r.buckets.filter((b) => b.text + b.face > 0);
  const solid = r.buckets.filter((b) => b.judged >= MIN_WEEK_JUDGED).length;
  const thin = r.buckets.some((b) => b.judged > 0 && b.judged < MIN_WEEK_JUDGED);
  const met = r.old.ok + r.old.seen + r.old.again;
  // until the counts can say something the list is that of the notes, which reach back further (docs/chat.md §17)
  const noted = r.pct === null && insight.notes > 0;
  const kinds: KindRow[] = (noted ? insight.cats.map((c) => ({ cat: c.cat, n: c.notes, rates: null, change: null })) : r.kinds).slice(0, KINDS);
  const helps = insight.recurring.filter((c) => kinds.some((k) => k.cat === c.cat)).map((c) => ({ c, help: helpFor(c.cat) }));
  return (
    <section className="card rep-card" aria-labelledby={id}>
      <div className="rep-head">
        <h2 id={id} className="rep-h2">
          Nói và viết
        </h2>
      </div>
      <p className="rep-note">Câu tiếng Anh bạn tự nói hoặc nhắn với người trong game. Đúng sai là do AI nhận định, có thể sai.</p>
      {!r.empty && (
        <ul className="rep-facts">
          {r.turns > 0 && <li>{turnsText(r)}</li>}
          {sum.judged > 0 && (
            <li>
              {r.pct === null
                ? tl`AI không thấy lỗi ở ${sum.clean}/${sum.judged} lượt. Còn ít (dưới ${MIN_JUDGED}), chưa nói được gì.`
                : tl`AI không thấy lỗi ở ${r.pct}% số lượt được chấm (${sum.clean}/${sum.judged}).`}
              {vs && ` ${vs}`}
            </li>
          )}
          {met > 0 && <li>{oldText(r.old)}</li>}
          {r.situations.done > 0 && <li>{tl`Tình huống làm xong: ${r.situations.done}, trong đó ${r.situations.unaided} không cần gợi ý.`}</li>}
        </ul>
      )}
      {r.since && <p className="rep-note">{tl`Số lượt được ghi từ ${ddmmyyyy(r.since)}. Tin nhắn cũ hơn không có trong đó.`}</p>}
      {solid >= 2 && (
        <DotLineChart
          values={r.buckets.map((b) => b.pct)}
          xLabels={r.buckets.map((b) => (b.isCurrent ? 'Nay' : b.label))}
          currentIndex={r.buckets.findIndex((b) => b.isCurrent)}
          min={0}
          max={100}
          ticks={[0, 50, 100].map((v) => ({ value: v, label: `${v}%` }))}
          format={(v) => `${v}%`}
          label={tl`Phần lượt nói và nhắn AI không thấy lỗi: ${r.buckets.filter((b) => b.pct !== null).map((b) => `${tr(b.label)} ${b.pct}%${b.judged < MIN_WEEK_JUDGED ? tr(' (ít dữ liệu)') : ''}`).join('; ')}`}
          weak={r.buckets.map((b) => b.judged < MIN_WEEK_JUDGED)}
        />
      )}
      {solid >= 2 && (
        <p className="rep-note">
          {tr(unit === 'day' ? 'Mỗi chấm là một ngày: phần trăm số lượt AI không thấy lỗi.' : unit === 'month' ? 'Mỗi chấm là một tháng: phần trăm số lượt AI không thấy lỗi.' : 'Mỗi chấm là một tuần: phần trăm số lượt AI không thấy lỗi.')}
          {thin ? ` ${tl`Chấm xám: dưới ${MIN_WEEK_JUDGED} lượt, chưa đáng tin.`}` : ''}
        </p>
      )}
      {noted && kinds.length === 0 && <p className="rep-note">Chỉ có góp ý cho tự nhiên hơn, chưa thấy lỗi sai.</p>}
      {kinds.length > 0 && (
        <div className="rep-sub">
          <h3 className="rep-h3">Loại lỗi</h3>
          <ul className="rep-facts">
            {kinds.map((k) => (
              <li key={k.cat}>{noted ? tl`${tr(CATEGORY_LABEL[k.cat])}: ${k.n} tin nhắn` : kindText(k)}</li>
            ))}
          </ul>
          {noted && <p className="rep-note">{tl`Lỗi AI ghi lại trong ${INSIGHT_DAYS} ngày qua.`}</p>}
          {noted && insight.notes < FEW && <p className="rep-note">{tl`Mới dựa trên ${insight.notes} tin nhắn: xem như gợi ý, chưa phải kết luận.`}</p>}
          {helps.map(({ c, help }) =>
            help ? (
              <p key={c.cat} className="rep-note">
                {tr(help.why)} <a href={hrefFor(help.route, help.params)}>{tl`Xem bài ${tr(help.title)}`}</a>
              </p>
            ) : null,
          )}
          <p className="rep-note">
            Câu có lỗi thật nằm trong <a href={hrefFor('review', { view: 'game' })}>Câu trong game</a> để bạn viết lại.
          </p>
        </div>
      )}
      {weeks.length > 1 && (
        <details className="how">
          <summary>{unit === 'day' ? 'Từng ngày' : unit === 'month' ? 'Từng tháng' : 'Từng tuần'}</summary>
          <ul className="rep-facts">
            {weeks.map((b) => (
              <li key={b.key}>{bucketText(b)}</li>
            ))}
          </ul>
        </details>
      )}
      <details className="how">
        <summary>Đọc các số này thế nào?</summary>
        <div className="stack-sm">
          <p className="rep-note">Một lượt là một lần bấm Gửi. Lượt nào AI chưa kịp chấm thì vẫn tính là một lượt, nhưng không tính vào phần trăm. Góp ý cho tự nhiên hơn không phải là lỗi.</p>
          <p className="rep-note">Câu ngắn và dễ thì ít lỗi hơn, nên phần trăm cao hơn chưa chắc là giỏi hơn. AI có khi bỏ sót lỗi, có khi bắt nhầm. Đổi nhà cung cấp hay model AI thì cách bắt lỗi cũng đổi theo. Bỏ một lỗi AI bắt nhầm thì nó cũng thôi tính ở đây.</p>
          <p className="rep-note">Đây là gõ hoặc nói với nhân vật trong game. Nó không đo phát âm và không nói gì về lúc nói chuyện với người thật.</p>
        </div>
      </details>
    </section>
  );
}

function turnsText(r: ProducedReport): string {
  const { text, face } = r.sum;
  return !face ? tl`${text} lượt nhắn tin.` : !text ? tl`${face} lượt nói trực tiếp.` : tl`${r.turns} lượt: ${face} nói trực tiếp, ${text} nhắn tin.`;
}

function kindText(k: KindRow): string {
  const label = tr(CATEGORY_LABEL[k.cat]);
  if (!k.rates || !k.change || k.change === 'same') return tl`${label}: ${k.n} lượt mắc`;
  const { now, before } = k.rates;
  return k.change === 'down' ? tl`${label}: có vẻ giảm, ${before} → ${now} lượt mắc trong mỗi 100 lượt` : tl`${label}: có vẻ tăng, ${before} → ${now} lượt mắc trong mỗi 100 lượt`;
}

function bucketText(b: ProducedBucket): string {
  const range = tr(b.rangeLabel);
  const n = b.text + b.face;
  return b.judged >= MIN_WEEK_JUDGED ? tl`${range}: ${n} lượt (${b.face} nói, ${b.text} nhắn), ${b.pct}% không thấy lỗi` : tl`${range}: ${n} lượt (${b.face} nói, ${b.text} nhắn)`;
}
