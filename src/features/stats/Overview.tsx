// "Tổng quan" of Tiến độ: the weakest sound change with its one next step, then the other weak spots, the last 7 days,
// 12 weeks of practice and the detailed history (folded).

import { useId, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';
import BigSentence from '../../components/BigSentence';
import { Icon } from '../../components/Icon';
import { PhDot } from '../../components/PhTag';
import PlayButton from '../../components/PlayButton';
import SwapLabel from '../../components/SwapLabel';
import { useCheckups } from '../../core/benchmark';
import { useCloudSync, useSharedDays } from '../../core/cloud/cloudController';
import { unionDays } from '../../core/cloud/shared';
import { weakWords, type WeakWord } from '../../core/dictation/heardWords';
import { readDailyEnglish } from '../../core/dailyEnglish';
import { historyDays, loadHistory } from '../../core/history';
import { useListeningEntries } from '../../core/listening';
import { hrefFor } from '../../core/nav';
import { PHENOMENON_INFO } from '../../core/phenomena';
import type { ReviewSnapshot } from '../../core/review';
import { useSettings } from '../../core/settings';
import { currentStreak, type StatsState } from '../../core/stats';
import { wordDays } from '../../core/weakSpot';
import { tl } from '../../i18n';
import ActivityCalendar, { CalendarLegend } from './ActivityCalendar';
import DetailedHistory from './DetailedHistory';
import NavLink from './NavLink';
import {
  activityHeatmap,
  historyInfo,
  longestStreak,
  mergeActiveDays,
  moduleBreakdown,
  practiceAttempts,
  sanitizeGoal,
  weakestPhenomenon,
  weeklyAccuracy,
} from './progressModel';
import { accuracyLast7Days, recentAttempts, reviewLine, validAttempts, weaknessReport, type MissRate } from './statsModel';
import { exampleResult } from '../../components/exampleResult';

/** Small words shown: the most missed ones. */
const WORDS_SHOWN = 5;
/** Other weak spots shown before "Xem cả N". */
const OTHERS_VISIBLE = 4;

export default function Overview({ stats, now, review }: { stats: StatsState; now: number; review: ReviewSnapshot }) {
  const settings = useSettings();
  const attempts = useMemo(() => validAttempts(stats.attempts), [stats.attempts]);
  const shared = useSharedDays();
  const user = useCloudSync().user?.id ?? null;
  const archive = useMemo(() => historyDays(loadHistory(now)), [now]);
  const translated = useMemo(() => readDailyEnglish(now, user)?.days ?? [], [now, user]);

  if (attempts.length === 0) return <Empty review={review} />;

  // days, streak, goal and accuracy are practice only; the town has its row in the history
  const practice = practiceAttempts(attempts);
  // Stored active days may be junk or lag behind attempts: merge both sources.
  const activeDays = mergeActiveDays(stats.activeDays, practice);
  const history = historyInfo(practice, activeDays);
  const streak = currentStreak(activeDays, now);
  const best = Math.max(streak, longestStreak(activeDays));
  // The streak counting Daily English too (shown only when it says more than this app's own): the days of its old site come
  // from the account, those of the new one from this browser.
  const others = [...(shared ?? []), ...translated.map((day) => ({ day, nna: false, de: true }))];
  const bothStreak = others.some((d) => d.de) ? currentStreak(unionDays(activeDays, others), now) : 0;
  const week = accuracyLast7Days(practice, now);
  const weak = weaknessReport(stats.byPhenomenon);
  const weakest = weakestPhenomenon(weak);
  const words = weakWords(stats.attempts, now).slice(0, WORDS_SHOWN);
  const heat = activityHeatmap(practice, now, 12, activeDays);

  // one day is no streak yet
  const run =
    streak > 1
      ? best > streak
        ? tl`${streak} ngày liền (kỷ lục ${best})`
        : tl`${streak} ngày liền`
      : best > 1
        ? tl`kỷ lục ${best} ngày liền`
        : '';
  // only the town so far: no zeros
  const practised = [heat.total > 0 && tl`${heat.total} lượt`, heat.activeDays > 0 && tl`${heat.activeDays} ngày có luyện`, run].filter(Boolean).join(', ');

  return (
    <div className="stats-cols">
      <div className="stats-col">
        <WeakestSpot weakest={weakest} ranked={weak.ranked.length} />
        <OtherSpots rows={weak.ranked.filter((r) => r !== weakest)} total={weak.ranked.length} />
        <MissedWords rows={words} days={wordDays(stats.attempts, now)} />
      </div>
      <div className="stats-col">
        <section className="stats-sec" aria-labelledby="stats-week-h">
          <h2 id="stats-week-h">7 ngày qua</h2>
          {week.pct === null ? (
            <p className="stats-sub">Chưa luyện 7 ngày qua</p>
          ) : (
            <p className="stats-figure">
              <b>{week.pct}%</b>
              <span>{tl`đúng, trên ${week.total} lượt`}</span>
            </p>
          )}
        </section>
        <section className="stats-sec" aria-labelledby="stats-heat-h">
          <div className="stats-sec-head">
            <h2 id="stats-heat-h">12 tuần gần đây</h2>
            <CalendarLegend />
          </div>
          {practised && <p className="stats-sub">{practised}</p>}
          {bothStreak > streak && <p className="stats-sub">{tl`Tính cả Daily English: ${bothStreak} ngày`}</p>}
          <ActivityCalendar heat={heat} goal={sanitizeGoal(settings.dailyGoal)} />
        </section>
        <DetailedHistory
          weeks={weeklyAccuracy(practice, now, 8, history.trimmed ? history.oldestAt : null)}
          modules={moduleBreakdown(attempts, now, archive)}
          recent={recentAttempts(attempts, 10)}
          history={history}
          review={review}
          now={now}
        />
      </div>
    </div>
  );
}

/** Nothing practised yet: the first step, and what is already recorded elsewhere (listening hours, checkups, due cards). */
function Empty({ review }: { review: ReviewSnapshot }) {
  const listened = useListeningEntries().length > 0;
  const tested = useCheckups().length > 0;
  return (
    <section className="stats-hero" aria-labelledby="stats-empty-h">
      <h2 id="stats-empty-h" className="stats-hero-name">
        Chưa có lượt luyện nào
      </h2>
      <p className="stats-sub">Luyện vài câu, chuỗi ngày, độ chính xác và điểm yếu của bạn sẽ hiện ở đây.</p>
      <NavLink to="dictation" params={{ level: 1 }} className="btn btn-primary btn-lg stats-go">
        Luyện câu đầu tiên
      </NavLink>
      {(listened || tested) && (
        <p className="stats-sub">
          Giờ nghe và bài kiểm tra định kỳ đã có trong <a href={hrefFor('stats', { view: 'report' })}>Báo cáo</a>.
        </p>
      )}
      {review.summary.dueToday > 0 && (
        <p className="stats-sub">
          {reviewLine(review.summary)}. <a href={hrefFor('review')}>Mở Ôn tập</a>
        </p>
      )}
    </section>
  );
}

function WeakestSpot({ weakest, ranked }: { weakest: MissRate | null; ranked: number }) {
  if (!weakest) {
    return (
      <section className="stats-hero" aria-labelledby="stats-weak-h">
        <h2 id="stats-weak-h" className="stats-hero-name">
          {ranked > 0 ? 'Chưa sót chỗ nào' : 'Chưa rõ yếu ở đâu'}
        </h2>
        <p className="stats-sub">
          {ranked > 0
            ? 'Bạn chưa nghe sót hiện tượng nào trong số đã đủ dữ liệu.'
            : 'Chưa đủ dữ liệu để xếp hạng. Chép chính tả hoặc phân biệt âm thêm vài lượt nhé.'}
        </p>
        <NavLink to="dictation" className="btn btn-primary btn-lg stats-go">
          Luyện chép chính tả
        </NavLink>
      </section>
    );
  }
  const { phenomenon, missed, seen, rate } = weakest;
  const info = PHENOMENON_INFO[phenomenon];
  return (
    <section className="stats-hero" aria-labelledby="stats-weak-h">
      <p className="stats-sub">Yếu nhất từ trước tới nay</p>
      <h2 id="stats-weak-h" className="stats-hero-name">
        {info.label}
      </h2>
      <p className="stats-sub">{tl`Nghe sót ${missed}/${seen} lần gặp, tức ${Math.round(rate * 100)}%`}</p>
      <div className="stats-example">
        {/* a group said alone ("nex") would not sound like the example: the button next to it says the whole of it */}
        <BigSentence result={exampleResult(phenomenon)} size="sm" tapToHear={false} />
        <PlayButton text={info.example.say} mode="connected" ariaLabel={tl`Nghe “${info.example.written}”`} />
      </div>
      <NavLink to="pairs" params={{ focus: phenomenon }} className="btn btn-primary btn-lg stats-go" ariaLabel={tl`Luyện ngay: ${info.label}`}>
        Luyện ngay
      </NavLink>
    </section>
  );
}

/** Every other sound change with enough data, worst first; a row opens its practice. */
function OtherSpots({ rows, total }: { rows: MissRate[]; total: number }) {
  const [all, setAll] = useState(false);
  const listId = useId();
  if (rows.length === 0) return null;
  const missed = rows.filter((r) => r.missed > 0);
  const first = (missed.length > 0 ? missed : rows).slice(0, OTHERS_VISIBLE);
  return (
    <section className="stats-sec" aria-labelledby="stats-others-h">
      <div className="stats-sec-head">
        <h2 id="stats-others-h">Các chỗ khác</h2>
        <span className="stats-sub">tỉ lệ nghe sót</span>
      </div>
      <ul className="stats-rates" id={listId}>
        {(all ? rows : first).map((r) => {
          const label = PHENOMENON_INFO[r.phenomenon].label;
          const pct = Math.round(r.rate * 100);
          return (
            <li key={r.phenomenon}>
              <NavLink
                to="pairs"
                params={{ focus: r.phenomenon }}
                className="stats-rate"
                ariaLabel={tl`Luyện ${label}: nghe sót ${r.missed} trên ${r.seen} lần, ${pct}%`}
              >
                <PhDot p={r.phenomenon} />
                <span>{label}</span>
                <span className="stats-rate-count">
                  {r.missed}/{r.seen}
                </span>
                <span className="stats-rate-pct">{pct}%</span>
                <Icon icon={ChevronRight} size={18} />
                <span className="stats-rate-bar" aria-hidden="true">
                  <span style={{ width: `${pct}%` }} />
                </span>
              </NavLink>
            </li>
          );
        })}
      </ul>
      {rows.length > first.length && (
        <button type="button" className="link-btn" aria-expanded={all} aria-controls={listId} onClick={() => setAll((v) => !v)}>
          <SwapLabel show={all ? 0 : 1} labels={['Thu gọn', tl`Xem cả ${total}`]} />
          <Icon icon={all ? ChevronUp : ChevronDown} size={18} />
        </button>
      )}
    </section>
  );
}

/** The small words missed in the last `days` days (core/dictation/heardWords); a row opens sentences with that word. */
function MissedWords({ rows, days }: { rows: WeakWord[]; days: number }) {
  if (rows.length === 0) return null;
  return (
    <section className="stats-sec" aria-labelledby="stats-words-h">
      <div className="stats-sec-head">
        <h2 id="stats-words-h">Chữ hay nghe sót</h2>
        <span className="stats-sub">{tl`${days} ngày qua`}</span>
      </div>
      <ul className="stats-rates">
        {rows.map((r) => {
          const pct = Math.round((r.lost / r.sentences) * 100);
          return (
            <li key={r.word}>
              <NavLink to="dictation" params={{ word: r.word }} className="stats-rate" ariaLabel={tl`Luyện chữ “${r.word}”: nghe sót ở ${r.lost} trên ${r.sentences} câu`}>
                <span className="stats-rate-word" lang="en">
                  {r.word}
                </span>
                <span className="stats-rate-count">{tl`${r.lost}/${r.sentences} câu`}</span>
                <span className="stats-rate-pct">{pct}%</span>
                <Icon icon={ChevronRight} size={18} />
                <span className="stats-rate-bar" aria-hidden="true">
                  <span style={{ width: `${pct}%` }} />
                </span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
