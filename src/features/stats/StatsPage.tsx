import { useEffect, useState, useSyncExternalStore } from 'react';
import MenuButton from '../../components/MenuButton';
import Segmented from '../../components/Segmented';
import { navigate, useRoute } from '../../core/nav';
import type { ReportPeriod } from '../../core/progressReport';
import { useReview } from '../../core/review';
import { loadStats, subscribeStats, type StatsState } from '../../core/stats';
import Overview from './Overview';
import ReportView from './ReportView';
import './stats.css';

// ---------------------------------------------------------------------------
// Data hooks
// ---------------------------------------------------------------------------

// Stats snapshot shared by every mounted StatsPage. Invalidated when the last
// subscriber leaves, so a remount always reads fresh storage.
let statsCache: StatsState | null = null;
let statsSubscribers = 0;

function getStatsSnapshot(): StatsState {
  if (!statsCache) statsCache = loadStats();
  return statsCache;
}

function subscribeStatsStore(onChange: () => void): () => void {
  statsSubscribers += 1;
  const unsubscribe = subscribeStats((s) => {
    statsCache = s;
    onChange();
  });
  // Another tab recorded progress or reset it: reload from storage.
  const onStorage = () => {
    statsCache = null;
    onChange();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    unsubscribe();
    window.removeEventListener('storage', onStorage);
    statsSubscribers -= 1;
    if (statsSubscribers === 0) statsCache = null;
  };
}

function useStats(): StatsState {
  return useSyncExternalStore(subscribeStatsStore, getStatsSnapshot, getStatsSnapshot);
}

/** Re-render every minute so "5 phút trước" and "today" stay fresh. */
function useNow(intervalMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, intervalMs);
    // Timers are throttled in background tabs: refresh as soon as the page is visible again.
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [intervalMs]);
  return now;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

type StatsView = 'overview' | 'report';

const VIEW_OPTIONS = [
  { value: 'overview' as const, label: 'Tổng quan' },
  { value: 'report' as const, label: 'Báo cáo' },
];

/** Period of the report, kept while the page stays open in this tab (not a URL param, not stored). */
let lastPeriod: ReportPeriod = '4w';

export default function StatsPage() {
  const route = useRoute();
  const view: StatsView = route.params.view === 'report' ? 'report' : 'overview';
  const [period, setPeriodState] = useState<ReportPeriod>(lastPeriod);
  const setPeriod = (p: ReportPeriod) => {
    lastPeriod = p;
    setPeriodState(p);
  };
  const stats = useStats();
  const now = useNow();
  const review = useReview();

  return (
    <div className="stack-lg page-browse stats-page">
      {/* The view switch says where one is: the title is there for screen readers and the shell's focus only. */}
      <header className="page-head">
        <div className="page-head-text">
          <h1 className="sr-only">Tiến độ</h1>
          <Segmented
            ariaLabel="Chế độ xem"
            value={view}
            options={VIEW_OPTIONS}
            onChange={(v) => navigate('stats', v === 'report' ? { view: 'report' } : undefined)}
          />
        </div>
        <MenuButton />
      </header>
      {view === 'report' ? (
        <ReportView period={period} onPeriod={setPeriod} stats={stats} reviewStore={review.store} now={now} />
      ) : (
        <Overview stats={stats} now={now} review={review} />
      )}
    </div>
  );
}
