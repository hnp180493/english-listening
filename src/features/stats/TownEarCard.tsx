// Báo cáo tiến bộ → "Nghe trong game" → "Trong thị trấn" (a block of GameEarCard, not a card of its own) (docs/progress-report.md §4 "In the town"; core/town/townEarReport.ts): the share of
// the town's lines, orders and Westbay's scenes met for the first time that were answered rightly after ONE play, by
// area, week by week, and by sound. Shown only once there is a count; under MIN_TOWN_SAMPLE a number says it is too few
// to tell. Kept apart from the dictation's and the real videos' numbers: lines written for a game, said by a machine,
// with a choice of three or a tray to serve. Never a claim about real listening.

import { MIN_TOWN_SAMPLE, type TownEarReport } from '../../core/town/townEarReport';
import type { TownArea } from '../../core/town/gameEar';
import { tl, tr } from '../../i18n';
import Fold, { FoldList } from './Fold';

const AREA_LABEL: Record<TownArea, string> = {
  talk: 'Nói chuyện với người dân',
  episode: 'Chuyện ở thị trấn',
  cafe: 'Quầy cà phê (bưng đúng khay, gần với bài nhớ lại)',
  scene: 'Cảnh nghe ở Westbay',
};

const ddmm = (day: string): string => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

function line(label: string, n: number, ok: number, pct: number | null, enough: boolean, chance: number): string {
  const base = enough ? tl`${label}: ${pct}% (${ok}/${n} câu)` : tl`${label}: ${ok}/${n} câu, còn ít, chưa nói được gì`;
  // next to the rate: what a pure guesser would get (0: typed words and served trays, which cannot be guessed)
  return chance > 0 ? tl`${base}; đoán mò cũng trúng khoảng ${chance}%` : tl`${base}; khó đoán mò`;
}

export default function TownEarCard({ report }: { report: TownEarReport }) {
  if (report.empty) return null;
  const { all, rows, weeks, vs, phenomena } = report;
  const recent = weeks.slice(-6);
  return (
    <div className="rep-sub">
      <h3 className="rep-h3">Trong thị trấn</h3>
      <p className="rep-note">Câu, đơn hàng và cảnh nghe bạn gặp lần đầu ở thị trấn và Westbay, trả lời đúng sau đúng 1 lần nghe (không nghe lại, không nghe chậm).</p>
      <ul className="rep-facts">
        <li>{line(tr('Tất cả'), all.n, all.ok, all.pct, all.enough, all.chance)}</li>
        {rows.length > 1 && rows.map((r) => <li key={r.area}>{line(tr(AREA_LABEL[r.area]), r.n, r.ok, r.pct, r.enough, r.chance)}</li>)}
        {all.n - all.ok > 0 && (
          <li>
            {tl`Trong ${all.n} câu: ${all.wrong} trả lời sai, ${all.many} phải nghe từ 3 lần trở lên. Câu như vậy được giữ lại để luyện: câu có trong bài vào Ôn tập, câu riêng của game vào mục Câu trong game.`}
          </li>
        )}
        {vs && <li>{vs.change === 'up' ? tl`Cao hơn kỳ trước (${vs.pct}%, ${vs.n} câu)` : vs.change === 'down' ? tl`Thấp hơn kỳ trước (${vs.pct}%, ${vs.n} câu): có thể câu đang khó hơn` : tl`Gần bằng kỳ trước (${vs.pct}%, ${vs.n} câu)`}</li>}
      </ul>
      <p className="rep-note">
        Phần lớn câu ở đây là chọn 1 trong 3 nghĩa, nên đoán mò cũng trúng khoảng 1/3: đọc số này cùng mức đoán mò, đừng so với Chép chính tả. Khay cà phê có nhiều món nên gần bài nhớ
        lại hơn là chọn đáp án. Đây là lời thoại viết sẵn, đọc bằng giọng máy; không cộng vào số của Chép chính tả hay Video thật, và không nói gì về việc nghe ngoài đời.
      </p>
      <FoldList>
        {recent.length > 1 && (
          <Fold level={4} title="Từng tuần">
            <ul className="rep-facts">
              {recent.map((w) => (
                <li key={w.from}>{w.n < MIN_TOWN_SAMPLE ? tl`Tuần từ ${ddmm(w.from)}: ${w.ok}/${w.n} câu` : tl`Tuần từ ${ddmm(w.from)}: ${w.pct}% (${w.ok}/${w.n} câu)`}</li>
              ))}
            </ul>
            <p className="rep-note">{tl`Tuần có dưới ${MIN_TOWN_SAMPLE} câu chỉ ghi số đếm, không tính phần trăm.`}</p>
          </Fold>
        )}
        {phenomena.length > 0 && (
          <Fold level={4} title="Theo hiện tượng nối âm">
            <ul className="rep-facts">
              {phenomena.map((p) => (
                <li key={p.id}>{tl`${tr(p.label)}: ${p.pct}% (${p.ok}/${p.n} câu)`}</li>
              ))}
            </ul>
            <p className="rep-note">Một câu có thể có nhiều hiện tượng nên được tính ở từng hiện tượng của nó; số mẫu nhỏ, chỉ để tham khảo.</p>
          </Fold>
        )}
      </FoldList>
    </div>
  );
}
