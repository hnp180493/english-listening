// "Báo cáo" view of Tiến độ (#/stats?view=report). It only renders what core/progressReport buildReport()
// returns: no metric is computed here (labels and chart geometry only). On top the listening hours, the next step and
// the comments; beside them the two things measured (listening, checkups); the rest are folded rows. A part without
// data is one line of "Phần chưa có số liệu", with a link to what produces it.

import { Fragment, useId, useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { PhDot } from '../../components/PhTag';
import Segmented from '../../components/Segmented';
import SwapLabel from '../../components/SwapLabel';
import { DRAWN_FORM, useCheckups, type CheckupResult } from '../../core/benchmark';
import { loadHistory } from '../../core/history';
import { earTotals } from '../../core/town/gameEar';
import { useGameEar } from '../../core/town/gameEarStore';
import GameEarCard from './GameEarCard';
import { buildTownEarReport } from '../../core/town/townEarReport';
import ProducedCard from './ProducedCard';
import { buildProducedReport, firstProducedDay, producedInsight } from '../../core/chat/producedReport';
import { useSituations } from '../../core/chat/situationStore';
import { writingInsight } from '../../core/chat/notes';
import { useProduced, useWritingNotes } from '../../core/chat/store';
import { loadLessonProgress } from '../../core/lessons';
import { addDays, daysBetween, ddmmyyyy, formatDurationVi, useListeningEntries } from '../../core/listening';
import type { RouteId } from '../../core/nav';
import {
  buildReport,
  decimalVi,
  MIN_FIRST_LISTEN_SAMPLE,
  MIN_RETENTION_SAMPLE,
  MIN_WEEK_ATTEMPTS,
  MIN_WEEK_RATINGS,
  REPORT_PERIODS,
  understoodProse,
  type ProgressReport,
  type ReportPeriod,
} from '../../core/progressReport';
import { useSettings } from '../../core/settings';
import type { StatsState } from '../../core/stats';
import { KEYS, loadJSON } from '../../core/storage';
import AiCoach from '../ai/AiCoach';
import { parseOnboarding } from '../home/homeModel';
import Fold, { FoldList } from './Fold';
import NavLink from './NavLink';
import { DotLineChart, MinutesBarChart, Sparkline } from './ReportCharts';
import './report.css';
import { fullDateLabel, dayMonthLabel } from './statsModel';
import { getLang, tl, tr } from '../../i18n';

export interface ReportViewProps {
  period: ReportPeriod;
  onPeriod: (p: ReportPeriod) => void;
  stats: StatsState;
  /** The review store (KEYS.review value) from useReview(), for today's learned-word count. */
  reviewStore: unknown;
  now: number;
}

const PERIOD_OPTIONS = REPORT_PERIODS.map((p) => ({ value: p.id, label: p.label }));
/** Rows of the checkup table shown before "Xem cả N lần". */
const CHECKUP_ROWS = 4;
/** Phenomenon rows shown before "Xem cả N". */
const PHENOMENON_ROWS = 4;

export default function ReportView({ period, onPeriod, stats, reviewStore, now }: ReportViewProps) {
  const log = useListeningEntries();
  const checkups = useCheckups();
  const settings = useSettings();
  // The archive and lesson progress change only with practice (stats) or review grades: re-read with them.
  const history = useMemo(() => readAfter([stats, reviewStore], () => loadHistory(now)), [now, stats, reviewStore]);
  const gameEar = useGameEar();
  const writingNotes = useWritingNotes();
  const produced = useProduced();
  const situations = useSituations();
  const writing = useMemo(() => writingInsight(writingNotes, now), [writingNotes, now]);
  const lessons = useMemo(() => readAfter([stats], loadLessonProgress), [stats]);
  const onboardingDone = useMemo(() => parseOnboarding(loadJSON<unknown>(KEYS.onboarding, null)).done, []);

  const report = useMemo(
    () =>
      buildReport({
        log: [...log],
        checkups: [...checkups],
        history,
        stats,
        review: reviewStore,
        lessons,
        settings: { listenGoal: settings.listenGoal },
        onboardingDone,
        now,
        period,
        // only "Tất cả" reaches back to it, and it adds up every day of the store
        firstDay: period === 'all' ? firstProducedDay(produced) : null,
      }),
    [log, checkups, history, stats, reviewStore, lessons, settings.listenGoal, onboardingDone, now, period, produced],
  );

  const due = report.checkups.due.kind;
  // The checkup button on top already covers a missing baseline.
  const missing = missingRows(report).filter((m) => !(due && m.key === 'checkup'));
  // the game's own first-listen count (core/town/gameEar.ts), apart from the practice numbers
  const ear = earTotals(gameEar, report.overview.fromDay, report.overview.toDay);
  // the town's own answers (talks, episodes, the café, Westbay's scenes), their own number again
  const { fromDay, toDay } = report.overview;
  const prevWindow = useMemo(() => (period === 'all' ? null : { from: addDays(fromDay, -(daysBetween(fromDay, toDay) + 1)), to: addDays(fromDay, -1) }), [period, fromDay, toDay]);
  // (kept between renders, as the report is: the page renders again every minute and with every review snapshot)
  const townEar = useMemo(() => buildTownEarReport(gameEar, fromDay, toDay, prevWindow), [gameEar, fromDay, toDay, prevWindow]);
  // what the learner said and texted (core/chat/producedReport), apart from every listening number
  const speaking = useMemo(
    () => buildProducedReport({ produced, notes: writingNotes, situations, from: fromDay, to: toDay, prev: prevWindow, buckets: report.weeks }),
    [produced, writingNotes, situations, fromDay, toDay, prevWindow, report.weeks],
  );
  const spoken = producedInsight(speaking, period === 'all' ? 'all' : fromDay);
  const known = report.overview.empty === null;
  const insights = [...(known ? report.insights : []), ...(spoken ? [spoken] : [])];
  const measured = report.listening.empty === null || report.checkups.empty === null;

  const folds: ReactNode[] = [];
  if (report.understood.empty === null)
    folds.push(
      <Fold key="understood" level={2} title="Tự đánh giá mức hiểu" fact={report.understood.avg === null ? null : `${decimalVi(report.understood.avg)}/5`}>
        <UnderstoodPart report={report} />
      </Fold>,
    );
  if (report.practice.empty === null) {
    const { n, pct } = report.practice.total;
    folds.push(
      <Fold key="practice" level={2} title="Luyện trong app" fact={n > 0 ? tl`${n} lượt · ${pct}% đúng` : null}>
        <PracticePart report={report} />
      </Fold>,
    );
  }
  if (ear.browser.n + ear.clip.n > 0 || !townEar.empty)
    folds.push(
      <Fold key="game" level={2} title="Nghe trong game">
        <GameEarCard totals={ear} town={townEar} />
      </Fold>,
    );
  if (!speaking.empty || writing.notes > 0)
    folds.push(
      <Fold key="produced" level={2} title="Nói và viết">
        <ProducedCard report={speaking} insight={writing} unit={report.unit} />
      </Fold>,
    );
  if (known && missing.length > 0)
    folds.push(
      <Fold key="missing" level={2} title="Phần chưa có số liệu">
        <MissingRows rows={missing} />
      </Fold>,
    );

  return (
    <div className={'stats-cols rep-view' + (measured ? ' has-figures' : '')}>
      <div className="stats-col rep-main">
        {(known || report.overview.olderData) && <Segmented block ariaLabel="Khoảng thời gian" value={period} options={PERIOD_OPTIONS} onChange={onPeriod} />}
        {known ? <Headline report={report} logNow={!due} /> : <Start report={report} logNow={!due} />}

        {due && (
          <section className="rep-due" aria-label="Kiểm tra định kỳ">
            <p>
              {due === 'due' ? (
                <>
                  <strong>Đến lúc kiểm tra định kỳ.</strong> Bài nghe khoảng 12 phút để so với lần trước.
                </>
              ) : (
                <>
                  <strong>Chưa có mốc so sánh.</strong> Làm bài kiểm tra khoảng 12 phút để đo tiến bộ về sau.
                </>
              )}
            </p>
            <NavLink to="checkup" className="btn btn-primary btn-lg stats-go">
              Làm bài kiểm tra định kỳ
            </NavLink>
          </section>
        )}

        {insights.length > 0 && (
          <Insights items={insights} footer={known ? <AiCoach report={report} latest={latestCheckup(checkups)} checkups={checkups} /> : undefined} />
        )}
      </div>

      {measured && (
        <div className="stats-col rep-figures">
          {report.listening.empty === null && <ListeningPart report={report} />}
          {report.checkups.empty === null && <CheckupPart report={report} />}
        </div>
      )}

      {(folds.length > 0 || !known) && (
        <div className="rep-rest">
          {!known && <MissingRows rows={missing} />}
          {folds.length > 0 && <FoldList>{folds}</FoldList>}
        </div>
      )}
    </div>
  );
}

// ───────────────────────── bits ─────────────────────────

/** Reads a store that has no subscription of its own; `triggers` are the snapshots whose change means a new write. */
function readAfter<T>(triggers: readonly unknown[], read: () => T): T {
  void triggers;
  return read();
}

/** "Xem cả N" ↔ "Thu gọn" under a list cut short. */
function MoreButton({ all, onToggle, controls, label }: { all: boolean; onToggle: () => void; controls: string; label: string }) {
  return (
    <button type="button" className="link-btn" aria-expanded={all} aria-controls={controls} onClick={onToggle}>
      <SwapLabel show={all ? 0 : 1} labels={['Thu gọn', label]} />
      <Icon icon={all ? ChevronUp : ChevronDown} size={18} />
    </button>
  );
}

const weekAxisLabel = (w: { label: string; isCurrent: boolean }) => (w.isCurrent ? 'Nay' : w.label);

function markTitle(p: { repeatForm: boolean; inTrend: boolean }): string {
  return !p.inTrend ? 'Làm lại sớm (dưới 7 ngày): không tính vào xu hướng' : 'Có nhiều câu đã nghe trước đây: điểm có thể cao hơn thực tế';
}

// ───────────────────────── 1. the hours ─────────────────────────

/** The period's listening hours, what they compare with, and (when no checkup is due) the way to log more. */
function Headline({ report, logNow }: { report: ProgressReport; logNow: boolean }) {
  const id = useId();
  const o = report.overview;
  // "Tất cả": the period total equals the lifetime total, so the weekly average stands where the comparison was.
  const all = report.period === 'all';
  const never = o.totalMinutes === 0;
  const lines = never
    ? ['Mốc đầu tiên: 10 giờ']
    : [
        all ? (o.avgPerWeekLabel ? tl`Trung bình ${o.avgPerWeekLabel} mỗi tuần` : '') : o.listenMinutes > 0 ? listenHint(o) : '',
        all ? '' : tl`Tổng ${o.totalLabel}`,
        o.milestone.label,
      ];
  // Each part is translated before it is glued: the joined line is no dictionary key.
  const detail = lines
    .filter(Boolean)
    .map((s) => tr(s) + '.')
    .join(' ');
  const days = [
    o.activeDays > 0 ? tl`${o.activeDays} ngày hoạt động` : '',
    // "18 ngày có nghe" next to "18 ngày hoạt động" says nothing new: only when it differs
    o.listeningDays > 0 && o.listeningDays !== o.activeDays ? tl`${o.listeningDays} ngày có nghe` : '',
    o.checkupsTaken > 0 ? tl`${o.checkupsTaken} bài kiểm tra` : '',
  ].filter(Boolean);
  return (
    <section className="stats-hero" aria-labelledby={id}>
      <p className="stats-sub">{all ? 'Tổng giờ nghe' : tl`Giờ nghe ${inSentence(o.periodLabel)}`}</p>
      <h2 id={id} className="stats-hero-name">
        {(all ? o.totalMinutes : o.listenMinutes) === 0 ? 'Chưa ghi' : all ? o.totalLabel : o.listenLabel}
      </h2>
      {detail && <p className="stats-sub">{detail}</p>}
      {days.length > 0 && (
        <p className="stats-sub">
          {days.map((d, i) => (
            <Fragment key={d}>
              {i > 0 && ' '}
              <span className="nowrap-seg">{i < days.length - 1 ? `${d},` : d}</span>
            </Fragment>
          ))}
        </p>
      )}
      {logNow && (
        <NavLink to="listening" className="btn btn-primary btn-lg stats-go">
          Ghi giờ nghe
        </NavLink>
      )}
    </section>
  );
}

/** Nothing recorded anywhere yet. */
function Start({ report, logNow }: { report: ProgressReport; logNow: boolean }) {
  const id = useId();
  return (
    <section className="stats-hero" aria-labelledby={id}>
      <h2 id={id} className="stats-hero-name">
        Để báo cáo có số liệu
      </h2>
      <p className="stats-sub">{report.overview.empty}</p>
      {logNow && (
        <NavLink to="listening" className="btn btn-primary btn-lg stats-go">
          Ghi giờ nghe
        </NavLink>
      )}
    </section>
  );
}

function listenHint(o: ProgressReport['overview']): string {
  if (o.changeLabel) return capitalize(tr(o.changeLabel));
  if (o.listenMinutes === 0) return 'Chưa ghi giờ nghe trong kỳ này';
  if (o.prevListenMinutes === null) return '';
  return o.prevListenMinutes === 0 ? 'Kỳ trước chưa ghi giờ nghe' : 'Kỳ trước nghe ít, chưa so sánh được';
}

function capitalize(s: string): string {
  return s.charAt(0).toLocaleUpperCase('vi') + s.slice(1);
}

/**
 * The period label inside a sentence: "Từ 19/10" → "từ 19/10". English lowers only the first letter, so a month
 * name keeps its capital ("since Oct 19"); the label is translated first (it may reach here in Vietnamese).
 */
function inSentence(periodLabel: string): string {
  const s = tr(periodLabel);
  return getLang() === 'en' ? s.charAt(0).toLowerCase() + s.slice(1) : s.toLowerCase();
}

/** A checkup's date: its stored-style label in Vietnamese ("24/11/2026"), "Nov 24, 2026" in English. */
function checkupDate(p: { at: number; dateLabel: string }): string {
  return getLang() === 'en' ? fullDateLabel(new Date(p.at)) : p.dateLabel;
}

/** A checkup's date in the table: the year only when it is not this year (the row has to fit a phone). */
function checkupRowDate(p: { at: number; dateLabel: string }): string {
  return new Date(p.at).getFullYear() === new Date().getFullYear() ? checkupDayMonth(p) : checkupDate(p);
}

/** A checkup's date on the chart axis: "24/11" / "Nov 24". */
function checkupDayMonth(p: { at: number; dateLabel: string }): string {
  return getLang() === 'en' ? dayMonthLabel(new Date(p.at)) : p.dateLabel.slice(0, 5);
}

// ───────────────────────── 2. Nhận xét ─────────────────────────

/** The most recent checkup (its per-phenomenon misses go to the AI coach as numbers). */
function latestCheckup(list: readonly CheckupResult[]): CheckupResult | null {
  let best: CheckupResult | null = null;
  for (const c of list) if (!best || c.at > best.at) best = c;
  return best;
}

function Insights({ items, footer }: { items: readonly string[]; footer?: ReactNode }) {
  const id = useId();
  return (
    <section className="stats-sec" aria-labelledby={id}>
      <h2 id={id}>Nhận xét</h2>
      <ul className="rep-insights">
        {items.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      {footer}
    </section>
  );
}

// ───────────────────────── 3. giờ nghe ─────────────────────────

/** The hours by day, week or month against the goal, then where they came from. */
function ListeningPart({ report }: { report: ProgressReport }) {
  const id = useId();
  const sourcesId = useId();
  const l = report.listening;
  const month = l.unit === 'month';
  const day = l.unit === 'day';
  // One whole string per unit (not "theo ${unit}"): English needs "by week" where the bare unit word is a plural.
  const data = l.weeks.map((w) => ({
    key: w.key,
    label: weekAxisLabel(w),
    value: w.minutes,
    current: w.isCurrent,
    title:
      `${month || day ? capitalize(tr(w.rangeLabel)) : tl`Tuần ${w.rangeLabel}`}${w.isCurrent ? tr(' (chưa hết)') : ''}: ${w.minutesLabel}` +
      (w.minutes > 0 ? tl`, trung bình ${w.avgPerDay} phút/ngày` : ''),
  }));
  const goalText = formatDurationVi(l.goalPerBar);
  return (
    <>
      <section className="stats-sec" aria-labelledby={id}>
        <h2 id={id}>{month ? 'Giờ nghe theo tháng' : day ? 'Giờ nghe theo ngày' : 'Giờ nghe theo tuần'}</h2>
        <MinutesBarChart data={data} max={l.maxMinutes} goal={l.goalPerBar} goalCurrent={l.goalCurrent} label={l.summary} />
        {l.goalPerDay > 0 && (
          <p className="rep-legend">
            <span>
              <i className="rep-legend-goal" aria-hidden="true" />
              {day ? tl`Mục tiêu ${goalText} mỗi ngày` : month ? tl`Mục tiêu ${goalText} mỗi tháng` : tl`Mục tiêu ${goalText} mỗi tuần`}
            </span>
            {l.goalCurrent > 0 && (
              <span>
                <i className="rep-legend-now" aria-hidden="true" />
                {tl`Mức cần tới hôm nay: ${formatDurationVi(l.goalCurrent)}`}
              </span>
            )}
          </p>
        )}
      </section>
      {l.sources.length > 0 && (
        <section className="stats-sec" aria-labelledby={sourcesId}>
          <h2 id={sourcesId}>Nguồn nghe</h2>
          <ul className="rep-shares">
            {l.sources.map((s) => {
              const pct = Math.round(s.share * 100);
              return (
                <li key={s.source}>
                  <span>{s.label}</span>
                  <span className="rep-share-num">
                    {formatDurationVi(s.minutes)}, {pct}%
                  </span>
                  <span className="progress" aria-hidden="true">
                    <span style={{ width: `${Math.max(pct, 2)}%` }} />
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}

// ───────────────────────── 4. điểm kiểm tra định kỳ ─────────────────────────

/** The latest score against the first one, and the misses by sound change; every single test is in the fold. */
function CheckupPart({ report }: { report: ProgressReport }) {
  const id = useId();
  const phId = useId();
  const c = report.checkups;
  const [allPh, setAllPh] = useState(false);
  const ph = c.baselineOnly ? [] : c.phenomena;
  const shownPh = allPh ? ph : ph.slice(0, PHENOMENON_ROWS);
  const latest = [...c.points].reverse().find((p) => p.inTrend);
  const notes = [c.baselineOnly ? null : c.deltaHedge, c.baselineNote, c.staleNote, c.voiceNote, c.due.kind ? null : c.nextLabel];
  return (
    <section className="stats-sec" aria-labelledby={id}>
      <h2 id={id}>Điểm kiểm tra định kỳ</h2>
      {c.latestScore !== null && (
        <p className="stats-figure">
          <b>{c.latestScore}</b>
          <span>{c.baselineOnly ? 'Lần đầu, dùng làm mốc' : c.deltaFirstLabel}</span>
        </p>
      )}
      {latest && (
        <p className="rep-note">
          {c.deltaPrevLabel && `${c.deltaPrevLabel}. `}
          {tl`Chép đúng ${latest.dictationPct}%, hiểu ${latest.comprehensionCorrect}/${latest.comprehensionTotal} câu.`}
        </p>
      )}
      {notes.map((n) =>
        n ? (
          <p key={n} className="rep-note">
            {n}
          </p>
        ) : null,
      )}

      {ph.length > 0 && (
        <>
          <h3 className="rep-h3">Câu nghe sót: lần đầu → gần nhất</h3>
          <ul className="rep-ph" id={phId}>
            {shownPh.map((p) => (
              <li key={p.phenomenon} className={p.lowSample ? 'is-low' : undefined}>
                <PhDot p={p.phenomenon} />
                <span>{p.label}</span>
                <span className="rep-ph-first">
                  {p.firstMissed}/{p.firstSeen} →
                </span>
                <span className="rep-ph-latest">
                  {p.latestMissed}/{p.latestSeen}
                </span>
              </li>
            ))}
          </ul>
          {shownPh.some((p) => p.lowSample) && <p className="rep-note">Dòng mờ: ít câu, chưa đủ để kết luận.</p>}
          {ph.length > PHENOMENON_ROWS && <MoreButton all={allPh} onToggle={() => setAllPh((v) => !v)} controls={phId} label={tl`Xem cả ${ph.length}`} />}
        </>
      )}

      <FoldList>
        <Fold title="Từng lần kiểm tra" fact={tl`${c.count} lần`}>
          <CheckupHistory report={report} />
        </Fold>
      </FoldList>
    </section>
  );
}

function CheckupHistory({ report }: { report: ProgressReport }) {
  const tableId = useId();
  const c = report.checkups;
  const [allRows, setAllRows] = useState(false);
  const rows = [...c.points].reverse();
  const shownRows = allRows ? rows : rows.slice(0, CHECKUP_ROWS);
  const marked = shownRows.some((p) => p.repeatForm || !p.inTrend);
  return (
    <>
      {c.points.length >= 2 && (
        <DotLineChart
          values={c.points.map((p) => p.score)}
          xLabels={c.points.map(checkupDayMonth)}
          currentIndex={c.points.length - 1}
          min={0}
          max={100}
          ticks={[0, 50, 100].map((v) => ({ value: v, label: String(v) }))}
          format={(v) => String(v)}
          label={c.summary}
          left={40}
          weak={c.points.map((p) => !p.inTrend)}
          titles={c.points.map((p) => {
            const early = p.inTrend ? '' : ' (làm lại sớm, không tính vào xu hướng)';
            return p.form === DRAWN_FORM ? tl`${checkupDate(p)}: ${p.score} điểm${early}` : tl`${checkupDate(p)}, đề ${p.form}: ${p.score} điểm${early}`;
          })}
          labelEnds
        />
      )}
      {shownRows.length > 0 && (
        <>
          <table className="rep-table" id={tableId}>
            <caption className="sr-only">Các lần kiểm tra định kỳ, mới nhất trước</caption>
            <thead>
              <tr>
                <th scope="col">Ngày</th>
                <th scope="col">Điểm</th>
                <th scope="col">Chép</th>
                <th scope="col">Hiểu</th>
              </tr>
            </thead>
            <tbody>
              {shownRows.map((p) => (
                <tr key={p.id}>
                  <th scope="row">
                    {checkupRowDate(p)}{' '}
                    <span className="rep-form">
                      {p.form !== DRAWN_FORM && tl`Đề ${p.form}`}
                      {(p.repeatForm || !p.inTrend) && (
                        <span className="rep-mark" title={markTitle(p)} aria-label={markTitle(p)}>
                          *
                        </span>
                      )}
                    </span>
                  </th>
                  <td className="rep-strong">{p.score}</td>
                  <td>{p.dictationPct}%</td>
                  <td>
                    {p.comprehensionCorrect}/{p.comprehensionTotal}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > CHECKUP_ROWS && (
            <MoreButton all={allRows} onToggle={() => setAllRows((v) => !v)} controls={tableId} label={tl`Xem cả ${rows.length} lần`} />
          )}
        </>
      )}
      {c.earlier > 0 && (
        <p className="rep-note">
          {c.points.length === 0 ? tl`${c.earlier} bài kiểm tra trước kỳ này.` : tl`Cộng thêm ${c.earlier} bài trước kỳ này (xem ở "Tất cả").`}
        </p>
      )}
      {(c.formNote || marked) && (
        <p className="rep-note">
          {c.formNote}
          {marked ? ' Dấu * là bài có nhiều câu đã nghe trước đây hoặc bài làm lại sớm (dưới 7 ngày), không tính vào xu hướng.' : ''}
        </p>
      )}
    </>
  );
}

// ───────────────────────── 5. tự đánh giá ─────────────────────────

function UnderstoodPart({ report }: { report: ProgressReport }) {
  const u = report.understood;
  const current = u.weeks.length - 1;
  return (
    <>
      {u.avgLabel && <p>{u.avgLabel}</p>}
      <p className="rep-note">
        {u.note}
        {u.rated < 4 ? ' Mới có vài lần đánh giá nên chưa nói lên nhiều.' : ''}
        {u.weeks.some((w) => w.avg !== null && w.count < MIN_WEEK_RATINGS) ? ' Chấm xám: chỉ một lần ghi.' : ''}
      </p>
      {u.weeks.some((w) => w.avg !== null) && (
        <DotLineChart
          values={u.weeks.map((w) => w.avg)}
          xLabels={u.weeks.map((w, i) => (i === current ? 'Nay' : w.label))}
          currentIndex={current}
          min={1}
          max={5}
          ticks={[
            { value: 1, label: '<30%' },
            { value: 3, label: '50–70%' },
            { value: 5, label: '>90%' },
          ]}
          format={(v) => decimalVi(v)}
          label={u.summary}
          left={64}
          height={170}
          pointLabels={false}
          weak={u.weeks.map((w) => w.count < MIN_WEEK_RATINGS)}
          titles={u.weeks.map((w) => (w.avg === null ? '' : tl`${w.rangeLabel}: ${understoodProse(w.avg)} (${w.count} lần ghi)`))}
        />
      )}
    </>
  );
}

// ───────────────────────── 6. luyện trong app ─────────────────────────

function PracticePart({ report }: { report: ProgressReport }) {
  const p = report.practice;
  const weeks = p.weeks;
  const current = weeks.length - 1;
  const hasWeekly = weeks.some((w) => w.total.pct !== null);
  const facts: string[] = [];
  // Each part is translated before it is glued: the joined line is no dictionary key.
  if (p.firstListen.label)
    facts.push(tr(p.firstListen.label) + (p.firstListen.n < MIN_FIRST_LISTEN_SAMPLE ? tr(', còn ít câu nên chưa chắc') : ''));
  if (p.firstListenReal.label)
    facts.push(tr(p.firstListenReal.label) + (p.firstListenReal.n < MIN_FIRST_LISTEN_SAMPLE ? tr(', còn ít câu nên chưa chắc') : ''));
  if (p.retention.label) facts.push(tr(p.retention.label) + (p.retention.n < MIN_RETENTION_SAMPLE ? tr(', còn ít lượt nên chưa chắc') : ''));
  if (p.lessonsPassed > 0)
    facts.push(
      p.lessonsPassed === p.lessonsPassedTotal
        ? tl`Qua ${p.lessonsPassed} bài học`
        : tl`Qua ${p.lessonsPassed} bài học trong kỳ, tổng cộng ${p.lessonsPassedTotal} bài`,
    );
  else if (p.lessonsPassedTotal > 0) facts.push(tl`Đã qua ${p.lessonsPassedTotal} bài học, chưa có bài mới trong kỳ`);
  if (p.words.total > 0) facts.push(tl`Từ đã thuộc: ${p.words.total} từ${p.words.added > 0 ? tl`, thêm ${p.words.added} từ trong kỳ` : ''}`);
  const archiveNote = p.archiveSince && p.archiveSince > report.overview.fromDay ? tl`Số liệu ôn tập được ghi từ ${ddmmyyyy(p.archiveSince)}.` : null;
  return (
    <>
      {hasWeekly && (
        <DotLineChart
          values={weeks.map((w) => w.total.pct)}
          xLabels={weeks.map((w, i) => (i === current ? 'Nay' : w.label))}
          currentIndex={current}
          min={0}
          max={100}
          ticks={[0, 50, 100].map((v) => ({ value: v, label: `${v}%` }))}
          format={(v) => String(v)}
          label={p.summary}
          weak={weeks.map((w) => w.total.n < MIN_WEEK_ATTEMPTS)}
          titles={weeks.map((w, i) => tl`${w.label}${i === current ? ' (chưa hết)' : ''}: ${w.total.pct ?? 0}% (${w.total.n} lượt)`)}
        />
      )}
      {hasWeekly && weeks.some((w) => w.total.n > 0 && w.total.n < MIN_WEEK_ATTEMPTS) && (
        <p className="rep-note">Chấm xám: dưới {MIN_WEEK_ATTEMPTS} lượt, chưa đáng tin.</p>
      )}
      <p className="rep-note">
        Độ đúng khi luyện còn tùy độ khó bài bạn chọn; mức nghe thật được đo bằng Kiểm tra định kỳ.
      </p>
      <p className="rep-note">
        Tổng và đường biểu đồ chỉ tính phần gõ lại câu nghe được (Chép chính tả, Video thật) ở lần làm đầu. Phần chọn đáp án, tự chấm và trò chơi xem riêng trong bảng, kèm mức đoán mò.
      </p>
      {p.modules.length > 0 && (
        <table className="rep-table rep-mod-table">
          <caption className="sr-only">Độ chính xác theo phần luyện trong kỳ</caption>
          <thead>
            <tr>
              <th scope="col">Phần luyện</th>
              <th scope="col">Lượt</th>
              <th scope="col">Đúng</th>
              <th scope="col" className="rep-spark-col">
                <span className="sr-only">{report.weeks.length && report.unit === 'day' ? 'Theo ngày' : report.unit === 'month' ? 'Theo tháng' : 'Theo tuần'}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {p.modules.map((m) => (
              <tr key={m.module}>
                <th scope="row">
                  {m.label}
                  {m.caveat && <span className="rep-mod-caveat">{` (${tr(m.caveat)})`}</span>}
                </th>
                <td>{m.n}</td>
                <td className="rep-strong">{m.pct}%</td>
                <td className="rep-spark-col">
                  <Sparkline values={weeks.map((w) => ((w.byModule[m.module]?.n ?? 0) >= MIN_WEEK_ATTEMPTS ? (w.byModule[m.module]?.pct ?? null) : null))} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {facts.length > 0 && (
        <ul className="rep-facts">
          {facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      {archiveNote && <p className="rep-note">{archiveNote}</p>}
    </>
  );
}

// ───────────────────────── sections without data ─────────────────────────

interface MissingRow {
  key: string;
  title: string;
  text: string;
  to: RouteId;
}

function missingRows(r: ProgressReport): MissingRow[] {
  const out: MissingRow[] = [];
  // Listening and self-rating come from the same place: one row for both.
  if (r.listening.empty)
    out.push({
      key: 'listen',
      title: r.understood.empty ? 'Giờ nghe và mức hiểu' : 'Giờ nghe',
      text: r.understood.empty ? 'Ghi giờ nghe (kèm mức hiểu) ở Nhật ký nghe.' : r.listening.empty,
      to: 'listening',
    });
  else if (r.understood.empty)
    out.push({ key: 'understood', title: 'Tự đánh giá mức hiểu', text: r.understood.empty, to: 'listening' });
  if (r.checkups.empty) out.push({ key: 'checkup', title: 'Điểm kiểm tra định kỳ', text: r.checkups.empty, to: 'checkup' });
  if (r.practice.empty) out.push({ key: 'practice', title: 'Luyện trong app', text: r.practice.empty, to: 'home' });
  return out;
}

/** What is missing and where it comes from: each row opens the page that produces it. */
function MissingRows({ rows }: { rows: MissingRow[] }) {
  return (
    <ul className="list-rows">
      {rows.map((m) => (
        <li key={m.key}>
          <NavLink to={m.to} className="list-row">
            <span className="list-row-body">
              <span className="list-row-title">{m.title}</span>
              <span className="rep-missing-text">{m.text}</span>
            </span>
            <span className="list-row-end">
              <Icon icon={ChevronRight} size={18} />
            </span>
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
