// "Lịch sử chi tiết" of Tiến độ: the numbers looked up now and then, one folded row each.

import { useMemo, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { MIN_WEEK_ATTEMPTS } from '../../core/progressReport';
import { forecast, isNewWord, unsuspendAll, WORD_NEW_PER_DAY, type ReviewEntry, type ReviewSnapshot } from '../../core/review';
import type { Attempt } from '../../core/stats';
import { tl, tr } from '../../i18n';
import { attemptSource, attemptText } from './attemptText';
import Fold, { FoldList } from './Fold';
import NavLink from './NavLink';
import { trendDelta, type HistoryInfo, type ModuleRow, type Tally, type WeekBucket } from './progressModel';
import { DotLineChart } from './ReportCharts';
import { forecastBars, fullDateLabel, moduleLabel, relativeTimeVi, reviewLine, withTodayCount } from './statsModel';

export default function DetailedHistory({
  weeks,
  modules,
  recent,
  history,
  review,
  now,
}: {
  weeks: WeekBucket[];
  modules: ModuleRow[];
  recent: Attempt[];
  history: HistoryInfo;
  review: ReviewSnapshot;
  now: number;
}) {
  const practised = modules.filter((r) => r.all.total > 0);
  const { tracked, dueToday } = review.summary;
  return (
    <section className="stats-sec" aria-labelledby="stats-history-h">
      <h2 id="stats-history-h">Lịch sử chi tiết</h2>
      <FoldList>
        <Fold title="Độ chính xác theo tuần">
          <WeeklyAccuracy weeks={weeks} />
        </Fold>
        {practised.length > 0 && (
          <Fold title="Theo từng phần luyện">
            <Modules rows={practised} now={now} history={history} />
          </Fold>
        )}
        {tracked > 0 && (
          <Fold title="Ôn tập 7 ngày tới" fact={dueToday > 0 ? tl`${dueToday} mục đến hạn` : null}>
            <Forecast snapshot={review} />
          </Fold>
        )}
        <Fold title="Lượt luyện gần đây">
          <Recent recent={recent} now={now} />
        </Fold>
      </FoldList>
      {/* storage only keeps the most recent attempts */}
      {history.trimmed && history.oldestAt !== null && (
        <p className="stats-sub">Chỉ lưu chi tiết các lượt từ {fullDateLabel(new Date(history.oldestAt))}; số liệu trước đó không còn.</p>
      )}
    </section>
  );
}

function WeeklyAccuracy({ weeks }: { weeks: WeekBucket[] }) {
  const known = weeks.filter((w) => w.pct !== null);
  if (known.length === 0) return <p className="stats-sub">Chưa có lượt luyện nào trong 8 tuần qua.</p>;
  const delta = trendDelta(weeks, MIN_WEEK_ATTEMPTS);
  return (
    <>
      <DotLineChart
        values={weeks.map((w) => w.pct)}
        xLabels={weeks.map((w) => (w.isCurrent ? 'Nay' : w.label))}
        currentIndex={weeks.findIndex((w) => w.isCurrent)}
        min={0}
        max={100}
        ticks={[0, 50, 100].map((v) => ({ value: v, label: `${v}%` }))}
        format={(v) => String(v)}
        label={tl`Độ chính xác 8 tuần gần nhất: ${known.map((w) => tl`tuần ${w.label} ${w.pct}%`).join(', ')}`}
        weak={weeks.map((w) => w.total < MIN_WEEK_ATTEMPTS)}
      />
      {delta !== null && (
        <p className="stats-sub">
          {delta > 0 ? `+${delta}` : delta < 0 ? `−${Math.abs(delta)}` : '±0'} điểm so với tuần trước
        </p>
      )}
      {known.some((w) => w.total < MIN_WEEK_ATTEMPTS) && <p className="stats-sub">Chấm xám: dưới {MIN_WEEK_ATTEMPTS} lượt, chưa đáng tin.</p>}
    </>
  );
}

function Modules({ rows, now, history }: { rows: ModuleRow[]; now: number; history: HistoryInfo }) {
  return (
    <table className="stats-mod-table">
      <caption className="sr-only">Số lượt và độ chính xác theo từng phần luyện, 7 ngày qua và từ trước tới nay</caption>
      <thead>
        <tr>
          <th scope="col">Phần luyện</th>
          <th scope="col">7 ngày</th>
          <th scope="col">{history.trimmed ? 'Đã lưu' : 'Tất cả'}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.module}>
            <th scope="row">
              <NavLink to={r.route} className="stats-mod-link" ariaLabel={tl`Mở ${r.label}`}>
                {r.label}
              </NavLink>
              {r.lastAt != null && <span className="stats-mod-last">{relativeTimeVi(r.lastAt, now)}</span>}
            </th>
            <td>
              <TallyCell t={r.week} />
            </td>
            <td>
              <TallyCell t={r.all} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TallyCell({ t }: { t: Tally }) {
  if (t.total === 0) return <span className="stats-dash">—</span>;
  return (
    <span className="stats-tally">
      <span className="stats-tally-pct">{t.pct}% đúng</span>
      <span>
        {t.total} {tr('lượt', t.total)}
      </span>
    </span>
  );
}

/** Word cards in Ôn tập: all of them, and those never answered yet (they start a few a day). */
function wordCounts(entries: readonly ReviewEntry[]): { total: number; waiting: number } {
  let total = 0;
  let waiting = 0;
  for (const e of entries) {
    if (e.kind !== 'word') continue;
    total++;
    if (isNewWord(e)) waiting++;
  }
  return { total, waiting };
}

/**
 * Ôn tập: what is due today (the same field as the nav badge, the session and Hôm nay: one source in core/review), the
 * next 7 days, and turning items the learner switched off back on.
 */
function Forecast({ snapshot }: { snapshot: ReviewSnapshot }) {
  const { summary, entries, now } = snapshot;
  const { dueToday, dueTodaySec } = summary;
  const bars = useMemo(
    () => forecastBars(withTodayCount(forecast(entries, now, 7, snapshot.store), { count: dueToday, seconds: dueTodaySec })),
    [entries, now, snapshot.store, dueToday, dueTodaySec],
  );
  const words = useMemo(() => wordCounts(entries), [entries]);
  const [restored, setRestored] = useState<number | null>(null);
  const { heldBack, suspended } = summary;
  return (
    <>
      <p className="stats-sub">
        {reviewLine(summary)}. <NavLink to="review">{dueToday > 0 ? 'Ôn ngay' : 'Mở Ôn tập'}</NavLink>
      </p>
      <ol className="stats-fc">
        {bars.map((b) => (
          <li key={b.key} className={'stats-fc-day' + (b.isToday ? ' is-today' : '') + (b.count === 0 ? ' is-zero' : '')}>
            <span className="stats-fc-count" aria-hidden="true">
              {b.count}
            </span>
            <span className="stats-fc-track" aria-hidden="true">
              <span className="stats-fc-bar" style={{ height: `${b.pct}%` }} />
            </span>
            <span className="stats-fc-label" aria-hidden="true">
              {b.label}
            </span>
            <span className="sr-only">
              {b.longLabel}: {b.count} mục{b.minutes > 0 ? tl`, khoảng ${b.minutes} phút` : ''}
            </span>
          </li>
        ))}
      </ol>
      {words.total > 0 && (
        <p className="stats-sub">
          {words.waiting > 0
            ? tl`Từ đã học: ${words.total - words.waiting} từ đang ôn · ${words.waiting} từ mới chờ vào lịch, tối đa ${WORD_NEW_PER_DAY} từ mỗi ngày.`
            : tl`Từ đã học: ${words.total} từ đang ôn.`}
        </p>
      )}
      {heldBack > 0 && (
        <p className="stats-sub">
          {summary.backlogClears
            ? tl`Còn ${heldBack} mục đến hạn sẽ được chia sang các ngày tới cho nhẹ.`
            : tl`Bạn đang có ${heldBack} mục tồn. Ôn thêm một chút mỗi ngày sẽ đỡ hơn.`}
        </p>
      )}
      <span className="stats-suspended" role="status">
        {suspended > 0 ? (
          <>
            <span>Đã tắt ôn {suspended} mục</span>
            <button type="button" className="link-btn" onClick={() => setRestored(unsuspendAll())}>
              <Icon icon={RotateCcw} size={16} />
              Bật lại
            </button>
          </>
        ) : restored ? (
          <span>Đã bật lại {restored} mục.</span>
        ) : null}
      </span>
    </>
  );
}

function Recent({ recent, now }: { recent: Attempt[]; now: number }) {
  return (
    <ul className="stats-recent">
      {recent.map((a, i) => {
        const t = attemptText(a);
        const source = attemptSource(a, moduleLabel(a.module));
        return (
          <li key={`${a.at}-${i}`} className="stats-recent-item">
            <span className={'stats-mark ' + (a.correct ? 'is-ok' : 'is-bad')} role="img" aria-label={a.correct ? 'Đúng' : 'Sai'} title={a.correct ? 'Đúng' : 'Sai'}>
              <Icon icon={a.correct ? Check : X} size={16} strokeWidth={2.5} />
            </span>
            <span className="stats-recent-main">
              {t ? (
                <span className="stats-recent-text" lang={t.en ? 'en' : undefined}>
                  {t.text}
                  {t.spoken && (
                    <>
                      <span className="respell-sep" aria-hidden="true">
                        →
                      </span>
                      <span className="respell" lang="en">{t.spoken}</span>
                    </>
                  )}
                </span>
              ) : (
                <span className="stats-recent-text">{source}</span>
              )}
              <span className="stats-recent-meta">
                {t ? `${tr(source)} · ` : ''}
                {relativeTimeVi(a.at, now)}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
