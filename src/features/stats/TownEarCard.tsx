// Báo cáo tiến bộ → "Trong thị trấn" (docs/progress-report.md §4 "In the town"; core/town/townEarReport.ts): the share of
// the town's lines, orders and Westbay's scenes met for the first time that were answered rightly after ONE play, by
// area, week by week, and by sound. Shown only once there is a count; under MIN_TOWN_SAMPLE a number says it is too few
// to tell. Kept apart from the dictation's and the real videos' numbers: lines written for a game, said by a machine,
// with a choice of three or a tray to serve. Never a claim about real listening.

import { useId } from 'react';
import { MIN_TOWN_SAMPLE, type TownEarReport } from '../../core/town/townEarReport';
import type { TownArea } from '../../core/town/gameEar';
import { tl, tr } from '../../i18n';

const AREA_LABEL: Record<TownArea, string> = {
  talk: 'Nói chuyện với người dân',
  episode: 'Chuyện ở thị trấn',
  cafe: 'Quầy cà phê',
  scene: 'Cảnh nghe ở Westbay',
};

const ddmm = (day: string): string => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

function line(label: string, n: number, ok: number, pct: number | null, enough: boolean): string {
  return enough ? tl`${label}: ${pct}% (${ok}/${n} câu)` : tl`${label}: ${ok}/${n} câu, còn ít, chưa nói được gì`;
}

export default function TownEarCard({ report }: { report: TownEarReport }) {
  const id = useId();
  if (report.empty) return null;
  const { all, rows, weeks, vs, phenomena } = report;
  const recent = weeks.slice(-6);
  return (
    <section className="card rep-card" aria-labelledby={id}>
      <div className="rep-head">
        <h2 id={id} className="rep-h2">
          Trong thị trấn
        </h2>
      </div>
      <p className="rep-note">Câu, đơn hàng và cảnh nghe bạn gặp lần đầu ở thị trấn và Westbay, trả lời đúng sau đúng 1 lần nghe (không nghe lại, không nghe chậm).</p>
      <ul className="rep-facts">
        <li>{line(tr('Tất cả'), all.n, all.ok, all.pct, all.enough)}</li>
        {rows.length > 1 && rows.map((r) => <li key={r.area}>{line(tr(AREA_LABEL[r.area]), r.n, r.ok, r.pct, r.enough)}</li>)}
        {all.n - all.ok > 0 && (
          <li>
            {tl`Trong ${all.n} câu: ${all.wrong} trả lời sai, ${all.many} phải nghe từ 3 lần trở lên. Câu nói chuyện và chuyện ở thị trấn như vậy đã vào Ôn tập.`}
          </li>
        )}
        {vs && <li>{vs.change === 'up' ? tl`Cao hơn kỳ trước (${vs.pct}%, ${vs.n} câu)` : vs.change === 'down' ? tl`Thấp hơn kỳ trước (${vs.pct}%, ${vs.n} câu): có thể câu đang khó hơn` : tl`Gần bằng kỳ trước (${vs.pct}%, ${vs.n} câu)`}</li>}
      </ul>
      {recent.length > 1 && (
        <details className="how">
          <summary>Từng tuần</summary>
          <ul className="rep-facts">
            {recent.map((w) => (
              <li key={w.from}>{w.n < MIN_TOWN_SAMPLE ? tl`Tuần từ ${ddmm(w.from)}: ${w.ok}/${w.n} câu` : tl`Tuần từ ${ddmm(w.from)}: ${w.pct}% (${w.ok}/${w.n} câu)`}</li>
            ))}
          </ul>
          <p className="rep-note">{tl`Tuần có dưới ${MIN_TOWN_SAMPLE} câu chỉ ghi số đếm, không tính phần trăm.`}</p>
        </details>
      )}
      {phenomena.length > 0 && (
        <details className="how">
          <summary>Theo hiện tượng nối âm</summary>
          <ul className="rep-facts">
            {phenomena.map((p) => (
              <li key={p.id}>{tl`${tr(p.label)}: ${p.pct}% (${p.ok}/${p.n} câu)`}</li>
            ))}
          </ul>
          <p className="rep-note">Một câu có thể có nhiều hiện tượng nên được tính ở từng hiện tượng của nó; số mẫu nhỏ, chỉ để tham khảo.</p>
        </details>
      )}
      <p className="rep-note">
        Đây là lời thoại viết sẵn, đọc bằng giọng máy, với 3 đáp án để chọn hoặc khay để bưng, nên dễ hơn người thật nói và có thể đoán trúng; không cộng vào số của Chép chính tả hay Video thật,
        và không nói gì về việc nghe ngoài đời.
      </p>
    </section>
  );
}
