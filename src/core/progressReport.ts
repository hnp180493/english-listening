// "Báo cáo tiến bộ" (Tiến độ → Báo cáo, #/stats?view=report): a pure, UI-ready model of the report.
// buildReport() reads nothing itself: the page passes the listening log, checkups, the daily archive
// (core/history), stats, review/lesson progress and settings. See docs/progress-report.md.
//
// Honesty rules for "Nhận xét" (insights) and the cards (docs/progress-report.md "Quy tắc trung thực"):
// - deterministic sentences from the numbers on the page only, about the period the learner picked;
// - never a claim about native-like listening;
// - nothing concluded from small samples: a listening comparison needs a base (MIN_LISTEN_BASE…), a big change
//   is said as "gấp N lần", not "+1900%"; a checkup change within SCORE_NOISE (one comprehension answer is worth
//   10 points) is "gần như không đổi"; a checkup trend is hedged until MIN_TREND_CHECKUPS tests, compares the
//   mean of the first and last tests (not one test against another) and says "dao động" when the series goes up
//   and down; quick retakes (RETAKE_WINDOW_DAYS) are left out of trends; a per-phenomenon change needs
//   MIN_PHENOMENON_SENTENCES sentences on each side and is said with "có vẻ", never "rõ"; a practice trend is
//   per module with MIN_PRACTICE_SAMPLE attempts on each side and worded as "trên các bài bạn chọn luyện";
// - the self-rating is always called "tự đánh giá" and depends on the content chosen;
// - a TTS voice change, different/repeated forms and an old last checkup are mentioned.

import {
  audioModeOf,
  checkupVersionOf,
  CHECKUP_CADENCE_DAYS,
  checkupDue,
  compareAll,
  DRAWN_FORM,
  isRepeatForm,
  trendCheckups,
  type CheckupAudioMode,
  type CheckupComparison,
  type CheckupDue,
  type CheckupResult,
  type PhenomenonChange,
} from './benchmark';
import { weakestRate } from './goals';
import {
  firstListenTotals,
  type FirstListen,
  GAME_MODULES,
  historyDays,
  HISTORY_MODULES,
  lessonsPassedByWeek,
  practiceDays,
  practiceTotals,
  reviewRetention,
  totalWithoutGames,
  weeklyModuleAccuracy,
  wordsLearnedCumulative,
  wordsLearnedBetween,
  countLearnedWords,
  type HistoryStore,
  type Retention,
  type WeekCount,
  type WeekCumulative,
  type WeekModuleAccuracy,
  type WeekRef,
  TYPED_MODULES,
} from './history';
import type { LessonProgress } from './lessons';
import {
  addDays,
  daysBetween,
  ddmm,
  formatDurationVi,
  fourWeekStart,
  listeningDays,
  minutesBetween,
  minutesOnDay,
  nextMilestone,
  sourceSplit,
  totalMinutes,
  understoodLevel,
  weekStartDay,
  type ListeningEntry,
  type ListeningSource,
  type Milestone,
  type SourceShare,
  type Understood,
} from './listening';
import { inSentence, PHENOMENON_INFO } from './phenomena';
import { localDay, MODULE_LABEL, type ModuleId } from './stats';
import { PHENOMENA, type Phenomenon } from './types';
import { getLang, tl, tr } from '../i18n';

export type ReportPeriod = '7d' | '4w' | '3m' | 'all';

export const REPORT_PERIODS: readonly { id: ReportPeriod; label: string }[] = [
  { id: '7d', label: '7 ngày' },
  { id: '4w', label: '4 tuần' },
  { id: '3m', label: '3 tháng' },
  { id: 'all', label: 'Tất cả' },
];

export function parseReportPeriod(v: unknown): ReportPeriod {
  return v === '7d' || v === '3m' || v === 'all' ? v : '4w';
}

/** "Tất cả" spanning more weeks than this is charted by month (every point of the period stays visible). */
export const MAX_CHART_WEEKS = 26;
/** Smallest previous-window base (minutes) for a listening comparison, per period. */
export const MIN_LISTEN_BASE: Readonly<Record<'7d' | '4w' | '3m', number>> = { '7d': 30, '4w': 120, '3m': 300 };
/** Attempts of one module needed on each side before a practice accuracy trend is stated. */
export const MIN_PRACTICE_SAMPLE = 20;
/** Grades on graduated cards needed before retention is stated. */
export const MIN_RETENTION_SAMPLE = 20;
/** New dictation sentences needed before "nghe 1 lần là đúng" is stated without a hedge, or compared between periods. */
export const MIN_FIRST_LISTEN_SAMPLE = 20;
/** From this day a word typed for another one ("went" for "want") is wrong, no longer a spelling slip (docs/progress-report.md §4). */
export const OTHER_WORD_DAY = '2026-12-26';
/** Smaller differences between two periods' first-listen rates are not called a change. */
export const MIN_FIRST_LISTEN_CHANGE = 10;
/**
 * Checkup score change (points) treated as noise. One of the 4 comprehension answers is worth 10 points, and two
 * tests of a learner of constant ability differ by about 15 points (SD, measured with buildCheckupResult on the
 * real forms): a smaller change says nothing.
 */
export const SCORE_NOISE = 15;
/** Checkups (after dropping quick retakes) before a score trend is stated without "mới có … lần". */
export const MIN_TREND_CHECKUPS = 4;
/**
 * Gap (points) that is clearly beyond noise before the report says "tăng" / "giảm". Fewer than MIN_TREND_CHECKUPS
 * tests: ONE difference of two tests (SD ≈ 15), so 25 ≈ 1.65 SD (a flat learner crosses it ~10% of the time, split
 * over up and down). From 4 tests the means of the first 2 and last 2 are compared (SD ≈ 10.6): 20 ≈ 1.9 SD.
 * (Audit 2026-12-18: with a gap of 10 about 45% of flat learners with 2–3 tests were told their score moved.)
 * The latest test against the FIRST or the PREVIOUS one is one test against one test at any count: SCORE_CLEAR_FEW.
 */
export const SCORE_CLEAR_FEW = 25;
export const SCORE_CLEAR_MEAN = 20;
export function scoreClearGap(trendCount: number): number {
  return trendCount < MIN_TREND_CHECKUPS ? SCORE_CLEAR_FEW : SCORE_CLEAR_MEAN;
}
/** Dictation sentences with a phenomenon needed on each side before its change is mentioned. */
export const MIN_PHENOMENON_SENTENCES = 5;
/** Change (percentage points of sentences missed) before a phenomenon "có vẻ tiến bộ". */
export const MIN_PHENOMENON_CHANGE = 30;
/** Fewer attempts than this in a chart point: drawn hollow ("ít dữ liệu"). */
export const MIN_WEEK_ATTEMPTS = 10;
/** Fewer rated entries than this in a chart point: drawn hollow. */
export const MIN_WEEK_RATINGS = 2;

export interface ReportInput {
  log: readonly ListeningEntry[];
  checkups: readonly CheckupResult[];
  history: HistoryStore;
  stats?: { attempts?: unknown; activeDays?: unknown; byPhenomenon?: unknown } | null;
  /** The stored review value (KEYS.review), for today's learned-words count. */
  review?: unknown;
  lessons?: LessonProgress | null;
  settings: { listenGoal: number };
  /** Learner finished onboarding (decides the "baseline" checkup suggestion). */
  onboardingDone?: boolean;
  now: number;
  period: ReportPeriod;
  /** The first day of something the report shows but does not read here ("Nói và viết"): "Tất cả" reaches back to it. */
  firstDay?: string | null;
}

/** One chart bucket: a Monday-based week, or a calendar month for a long "Tất cả". */
export interface ReportWeek extends WeekRef {
  rangeLabel: string; // 'dd/mm – dd/mm' | 'tháng 11/2025'
  isCurrent: boolean; // contains today (still running)
}

export type ChartUnit = 'day' | 'week' | 'month';

export interface OverviewSection {
  empty: string | null;
  /** There was practice at some time, in this period or before it: another period can be picked. */
  olderData: boolean;
  periodLabel: string; // "Từ 19/10" | "Từ 10/08" | "Từ đầu đến nay"
  fromDay: string;
  toDay: string;
  listenMinutes: number;
  listenLabel: string; // formatDurationVi: "3 giờ 20 phút" | "46,1 giờ"
  prevListenMinutes: number | null; // same-length window just before; null for "Tất cả"
  changePct: number | null; // null when prev < MIN_LISTEN_BASE
  changeLabel: string | null; // "nhiều hơn kỳ trước 40%" | "gấp khoảng 3 lần kỳ trước" | "gần bằng kỳ trước"
  totalMinutes: number;
  totalLabel: string; // formatDurationVi
  milestone: Milestone;
  avgPerWeekLabel: string | null; // "Tất cả" only: "2 giờ 10 phút" a week on average
  activeDays: number; // days with listening or practice in the period
  listeningDays: number;
  checkupsTaken: number; // in the period
}

export interface ListenBar extends ReportWeek {
  start: number; // local midnight of `key`
  minutes: number;
  bySource: Record<ListeningSource, number>;
  days: number; // distinct days with listening
  goalDays: number;
  avgPerDay: number; // minutes per elapsed day of the bucket
  minutesLabel: string;
  elapsedDays: number; // days of the bucket up to today
}

export interface ListeningSection {
  empty: string | null;
  unit: ChartUnit;
  weeks: ListenBar[]; // chart buckets, oldest first (weeks or months: see `unit`)
  goalPerDay: number; // 0 = no goal line
  goalPerWeek: number; // goalPerDay × 7
  goalPerBar: number; // reference line: goal × 7 (weeks) or × 30 (months)
  goalCurrent: number; // the goal pro-rated to the elapsed days of the current bucket (its own marker)
  maxMinutes: number; // y-scale top: max of the bars and the goal line
  sources: SourceShare[];
  summary: string; // text alternative of the chart
}

export interface CheckupPoint {
  id: string;
  at: number;
  dateLabel: string; // 'dd/mm/yyyy'
  form: string;
  score: number;
  dictationPct: number;
  comprehensionCorrect: number;
  comprehensionTotal: number;
  comprehensionPct: number;
  voiceName: string | null;
  voiceChanged: boolean; // differs from the previous test's voice
  audioMode: CheckupAudioMode; // 'standard' = an older result read from the standard text (benchmark.audioModeOf)
  audioModeChanged: boolean; // differs from the previous test's audio mode
  versionChanged: boolean; // a drawn test after a fixed form (or back): benchmark.checkupVersionOf differs
  repeatForm: boolean; // a form taken before: the learner saw its sentences and answers
  inTrend: boolean; // false for a quick retake (< RETAKE_WINDOW_DAYS after the previous counted test)
}

export interface ReportPhenomenonChange extends PhenomenonChange {
  /** Fewer than MIN_PHENOMENON_SENTENCES sentences on either side: shown greyed, "ít câu". */
  lowSample: boolean;
}

export interface CheckupSection {
  empty: string | null;
  count: number; // all checkups
  trendCount: number; // checkups the trend uses (quick retakes dropped)
  retakes: number; // quick retakes left out of the trend
  points: CheckupPoint[]; // in the period, oldest first
  earlier: number; // checkups before the period (not drawn)
  baselineOnly: boolean;
  comparison: CheckupComparison | null; // first vs previous vs latest of the trend tests
  firstScore: number | null;
  latestScore: number | null;
  deltaFirstLabel: string | null; // "+12 điểm so với lần đầu"
  deltaPrevLabel: string | null; // "+6 điểm so với lần trước"
  deltaHedge: string | null; // "chênh dưới 10 điểm: có thể do đề" | "mới có 2 lần đo"
  baselineNote: string | null; // "Đây là mốc đầu tiên …"
  /** Test-condition caveats: a voice change and/or an audio-mode change (older standard-text results vs connected speech). */
  voiceNote: string | null;
  formNote: string | null; // forms differ / a repeated form
  staleNote: string | null; // the latest test is old
  phenomena: ReportPhenomenonChange[]; // rows worth showing (not 0 → 0), biggest improvement first
  due: CheckupDue;
  nextLabel: string;
  summary: string;
}

export interface UnderstoodBar {
  key: string;
  label: string;
  rangeLabel: string;
  avg: number | null; // minutes-weighted mean of `understood` (1..5, one decimal)
  count: number; // rated entries
  minutes: number;
}

export interface UnderstoodSection {
  empty: string | null;
  note: string;
  weeks: UnderstoodBar[];
  avg: number | null; // minutes-weighted, 1..5
  avgLabel: string | null; // "3,2/5 · khoảng 50–70%"
  rated: number; // rated entries in the period
  summary: string;
}

export interface ModuleRow {
  module: ModuleId;
  label: string;
  n: number;
  ok: number;
  pct: number;
  /** Why the number is not comparable with a typed answer: guessing chance or self-grading; null for typed modules. */
  caveat: string | null;
}

/**
 * What a module's "đúng" is worth (audit 2026-12-18, finding 4–5): the chance of being right by guessing for a
 * pick between options, "tự chấm" where the learner grades themselves. Typed modules have none.
 */
export function moduleCaveat(m: ModuleId): string | null {
  switch (m) {
    case 'pairs':
      return 'đoán mò được ~50%';
    case 'lesson':
      return 'đoán mò được 25–50%';
    case 'drill':
      return 'tự chấm';
    case 'shadowing':
      return 'máy chấm hoặc tự chấm';
    case 'town':
      return 'trò chơi chọn nghĩa';
    default:
      return null;
  }
}

export interface PracticeSection {
  empty: string | null;
  weeks: WeekModuleAccuracy[];
  /** Without the game modules (history GAME_MODULES): the line and the "lượt · % đúng" of the card head. */
  total: { n: number; ok: number; pct: number | null };
  /** Labels of the game modules practised in the period: in the table, not in `total` or the line. */
  games: string[];
  modules: ModuleRow[]; // modules practised in the period, most attempts first
  retention: Retention & { label: string | null }; // "Nhớ được ở 85% lượt ôn thẻ đã thuộc (120 lượt)"
  /** New dictation sentences right after one normal-speed play (history DayAgg.once). label: "Câu mới nghe 1 lần là đúng: 35% (40 câu)". */
  firstListen: FirstListen & { label: string | null };
  /** The same on real speech: new lines of "Video thật" (history DayAgg.onceReal). label: "Video thật, câu mới nghe 1 lần là đúng: 20% (25 câu)". */
  firstListenReal: FirstListen & { label: string | null };
  lessonsPassed: number; // in the period
  lessonsPassedTotal: number;
  lessonsByWeek: WeekCount[];
  words: { total: number; added: number; weeks: WeekCumulative[] };
  /** Days before the archive existed show only the backfilled attempts (no review data). */
  archiveSince: string | null;
  summary: string;
}

export interface ProgressReport {
  period: ReportPeriod;
  generatedAt: number;
  unit: ChartUnit;
  weeks: ReportWeek[];
  overview: OverviewSection;
  listening: ListeningSection;
  checkups: CheckupSection;
  understood: UnderstoodSection;
  practice: PracticeSection;
  insights: string[]; // 2–4 items of 1–3 short Vietnamese sentences ("Nhận xét")
}

// ───────────────────────── helpers ─────────────────────────

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function dmy(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

/** 3.25 → "3,3" (Vietnamese decimal comma, one decimal, integers without ",0"); "3.3" in English mode. */
export function decimalVi(n: number): string {
  const r = Math.round(n * 10) / 10;
  return getLang() === 'en' ? String(r) : String(r).replace('.', ',');
}

/** The self-rating levels as prose (never "<30%" inside a sentence). */
const UNDERSTOOD_PROSE: Record<Understood, string> = {
  1: 'dưới 30%',
  2: 'khoảng 30–50%',
  3: 'khoảng 50–70%',
  4: 'khoảng 70–90%',
  5: 'trên 90%',
};

export function understoodProse(avg: number): string {
  return UNDERSTOOD_PROSE[understoodLevel(avg)];
}

function earliestDay(input: ReportInput, days: Map<string, unknown>): string | null {
  const cands: string[] = [];
  for (const e of input.log) cands.push(e.day);
  for (const c of input.checkups) cands.push(localDay(c.at));
  for (const d of days.keys()) cands.push(d);
  if (input.firstDay) cands.push(input.firstDay);
  const ad = input.stats?.activeDays;
  if (Array.isArray(ad)) for (const d of ad) if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) cands.push(d);
  return cands.length ? cands.reduce((a, b) => (b < a ? b : a)) : null;
}

function makeWeeks(currentMonday: string, n: number, today: string): ReportWeek[] {
  const out: ReportWeek[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const key = addDays(currentMonday, -7 * i);
    const end = addDays(key, 6);
    out.push({ key, end, label: ddmm(key), rangeLabel: `${ddmm(key)} – ${ddmm(end)}`, isCurrent: key <= today && today <= end });
  }
  return out;
}

const monthKey = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, '0')}-01`;

const WD_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const WD_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_SHORT_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** One bucket per day from `fromDay` to `today` (the "7 ngày" period), oldest first. */
function makeDays(fromDay: string, today: string): ReportWeek[] {
  const out: ReportWeek[] = [];
  const names = getLang() === 'en' ? WD_SHORT_EN : WD_SHORT;
  for (let d = fromDay; d <= today; d = addDays(d, 1)) {
    const [y, m, dd] = d.split('-').map(Number);
    const wd = names[new Date(y, m - 1, dd).getDay()];
    out.push({ key: d, end: d, label: wd, rangeLabel: `${wd} ${ddmm(d)}`, isCurrent: d === today });
  }
  return out;
}

/** Calendar months from the month of `fromDay` to the month of `today`, oldest first. */
function makeMonths(fromDay: string, today: string): ReportWeek[] {
  const [fy, fm] = fromDay.split('-').map(Number);
  const [ty, tm] = today.split('-').map(Number);
  const out: ReportWeek[] = [];
  const en = getLang() === 'en';
  for (let y = fy, m = fm - 1; y < ty || (y === ty && m <= tm - 1); m === 11 ? ((m = 0), (y += 1)) : (m += 1)) {
    const key = monthKey(y, m);
    const last = new Date(y, m + 1, 0).getDate();
    const end = `${y}-${String(m + 1).padStart(2, '0')}-${String(last).padStart(2, '0')}`;
    // English: "Nov ’25" on the axis, "Nov 2025" in full (a bare "11/25" would read as a date)
    const label = en ? `${MONTH_SHORT_EN[m]} ’${String(y).slice(2)}` : `T${m + 1}/${String(y).slice(2)}`;
    const rangeLabel = en ? `${MONTH_SHORT_EN[m]} ${y}` : tl`tháng ${m + 1}/${y}`;
    out.push({ key, end, label, rangeLabel, isCurrent: key <= today && today <= end });
  }
  return out;
}

/** "nhiều hơn kỳ trước 40%" / "gấp khoảng 3 lần kỳ trước" / "gần bằng kỳ trước" / "ít hơn kỳ trước 10%". */
export function listenChange(cur: number, prev: number, what = 'kỳ trước'): { pct: number; label: string } {
  const pct = Math.round(((cur - prev) / prev) * 100);
  if (Math.abs(pct) < 10) return { pct, label: tl`gần bằng ${what}` };
  if (cur <= 0) return { pct, label: tl`không nghe gì trong kỳ này, ${what} nghe ${formatDurationVi(prev)}` };
  if (pct >= 100) {
    const x = cur / prev;
    return { pct, label: tl`gấp khoảng ${x < 3 ? decimalVi(x) : Math.round(x)} lần ${what}` };
  }
  return { pct, label: pct > 0 ? tl`nhiều hơn ${what} ${pct}%` : tl`ít hơn ${what} ${Math.abs(pct)}%` };
}

/** Caveat when older checkups (standard text) are compared with connected-speech ones. */
export const AUDIO_MODE_NOTE =
  'Các lần kiểm tra cũ đọc câu rõ từng từ, nay đọc kiểu nói nối âm như ngoài đời (khó hơn), nên điểm hai kiểu không so trực tiếp được.';
const VOICE_NOTE = 'Giọng đọc đã đổi giữa các lần kiểm tra, nên điểm có thể lệch vì giọng chứ không chỉ vì bạn.';
/** Caveat when the fixed short forms (A–F) are compared with drawn tests (20 + 8, several voices; 2026-12-20). */
export const VERSION_NOTE =
  'Cách kiểm tra đã đổi (bài dài gấp đôi, nhiều giọng, có hội thoại), nên điểm kiểu mới không so trực tiếp được với kiểu cũ.';
/** Quiet label when only the FIRST compared test was a fixed short form. */
export const FIRST_VERSION_NOTE = 'Lần đầu là bài ngắn kiểu cũ (một giọng, 10 câu + 4 đoạn), nên so với lần đầu chỉ để tham khảo.';
/** Quiet label when only the FIRST compared test used the older standard reading (CheckupComparison.firstAudioModeDiffers). */
export const FIRST_AUDIO_MODE_NOTE = 'Lần đầu dùng giọng đọc chuẩn (rõ từng từ, dễ hơn), nên so với lần đầu chỉ để tham khảo.';
/** A drawn test counts as a repeat from REPEAT_SHARE of its items: never "the same form". */
export const DRAWN_REPEAT_NOTE = 'Lần gần nhất có nhiều câu bạn đã nghe trước đây: điểm có thể cao hơn thực tế.';

/** The checkup section's condition caveat (voice and/or audio mode changed between the compared tests), or null. */
function conditionNote(cmp: CheckupComparison | null): string | null {
  const notes = [
    cmp?.voiceChanged || cmp?.firstVoiceDiffers ? tr(VOICE_NOTE) : null,
    cmp?.audioModeChanged ? tr(AUDIO_MODE_NOTE) : cmp?.firstAudioModeDiffers ? tr(FIRST_AUDIO_MODE_NOTE) : null,
    cmp?.versionChanged ? tr(VERSION_NOTE) : cmp?.firstVersionDiffers ? tr(FIRST_VERSION_NOTE) : null,
  ].filter(Boolean);
  return notes.length ? notes.join(' ') : null;
}

function signed(n: number): string {
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '±0';
}

const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

/**
 * One bar of a chart's text alternative: "tuần 12/10: 3 giờ" (unit word + bar label + value). One template per
 * unit, so the English can put the words in its own order ("week of 12/10: 3 h", "Mon 19/10: …").
 */
function barLine(unit: ChartUnit, label: string, value: string): string {
  if (unit === 'month') return tl`tháng ${label}: ${value}`;
  if (unit === 'day') return tl`ngày ${label}: ${value}`;
  return tl`tuần ${label}: ${value}`;
}

function listenBars(log: readonly ListeningEntry[], refs: readonly ReportWeek[], today: string, goal: number): ListenBar[] {
  return refs.map((w) => {
    const bySource = { phim: 0, youtube: 0, podcast: 0, app: 0, khac: 0 } as Record<ListeningSource, number>;
    const perDay = new Map<string, number>();
    let minutes = 0;
    for (const e of log) {
      if (e.day < w.key || e.day > w.end) continue;
      minutes += e.minutes;
      bySource[e.source] += e.minutes;
      perDay.set(e.day, (perDay.get(e.day) ?? 0) + e.minutes);
    }
    let goalDays = 0;
    if (goal > 0) for (const m of perDay.values()) if (m >= goal) goalDays += 1;
    const elapsedDays = w.isCurrent ? daysBetween(w.key, today) + 1 : daysBetween(w.key, w.end) + 1;
    const [y, mo, d] = w.key.split('-').map(Number);
    return {
      ...w,
      start: new Date(y, mo - 1, d).getTime(),
      minutes,
      bySource,
      days: perDay.size,
      goalDays,
      avgPerDay: Math.round(minutes / Math.max(1, elapsedDays)),
      minutesLabel: formatDurationVi(minutes),
      elapsedDays,
    };
  });
}

function understoodBars(log: readonly ListeningEntry[], refs: readonly ReportWeek[]): UnderstoodBar[] {
  return refs.map((w) => {
    let sum = 0;
    let minutes = 0;
    let count = 0;
    for (const e of log) {
      if (!e.understood || e.day < w.key || e.day > w.end) continue;
      sum += e.understood * e.minutes;
      minutes += e.minutes;
      count += 1;
    }
    return { key: w.key, label: w.label, rangeLabel: w.rangeLabel, avg: minutes > 0 ? Math.round((sum / minutes) * 10) / 10 : null, count, minutes };
  });
}

// ───────────────────────── build ─────────────────────────

export function buildReport(input: ReportInput): ProgressReport {
  const now = input.now;
  const today = localDay(now);
  const currentMonday = weekStartDay(today);
  const goal = finite(input.settings?.listenGoal) && input.settings.listenGoal > 0 ? Math.round(input.settings.listenGoal) : 0;
  const log = Array.isArray(input.log) ? input.log : [];
  const checkups = [...(Array.isArray(input.checkups) ? input.checkups : [])].sort((a, b) => a.at - b.at);
  const days = historyDays(input.history);

  // ── period and chart buckets ──
  let nWeeks = input.period === '3m' ? 13 : 4;
  let fromDay = input.period === '7d' ? addDays(today, -6) : input.period === '4w' ? fourWeekStart(today) : addDays(currentMonday, -7 * (nWeeks - 1));
  if (input.period === 'all') {
    const first = earliestDay({ ...input, log, checkups }, days);
    const firstMonday = first && first < today ? weekStartDay(first) : currentMonday;
    fromDay = firstMonday;
    nWeeks = Math.max(4, Math.floor(daysBetween(firstMonday, currentMonday) / 7) + 1);
  }
  const unit: ChartUnit = input.period === '7d' ? 'day' : input.period === 'all' && nWeeks > MAX_CHART_WEEKS ? 'month' : 'week';
  const weeks = unit === 'day' ? makeDays(fromDay, today) : unit === 'month' ? makeMonths(fromDay, today) : makeWeeks(currentMonday, nWeeks, today);
  const periodLen = daysBetween(fromDay, today) + 1;
  const prevTo = addDays(fromDay, -1);
  const prevFrom = addDays(fromDay, -periodLen);
  const periodLabel = input.period === 'all' ? 'Từ đầu đến nay' : tl`Từ ${ddmm(fromDay)}`;

  // ── overview ──
  const listenMinutes = minutesBetween(log, fromDay, today);
  const prevListen = input.period === 'all' ? null : minutesBetween(log, prevFrom, prevTo);
  const change = prevListen !== null && input.period !== 'all' && prevListen >= MIN_LISTEN_BASE[input.period] ? listenChange(listenMinutes, prevListen) : null;
  const total = totalMinutes(log);
  const lDays = listeningDays(log, fromDay, today);
  const pDays = new Set(practiceDays(days, fromDay, today));
  const ad = input.stats?.activeDays;
  if (Array.isArray(ad)) for (const d of ad) if (typeof d === 'string' && d >= fromDay && d <= today) pDays.add(d);
  const olderData = practiceDays(days).length > 0 || (Array.isArray(ad) && ad.length > 0);
  const active = new Set([...lDays, ...pDays]);
  const checkupsInPeriod = checkups.filter((c) => localDay(c.at) >= fromDay);
  const overview: OverviewSection = {
    empty:
      total > 0 || pDays.size > 0 || checkups.length > 0
        ? null
        : olderData
          ? 'Bạn không luyện bài nào trong kỳ này. Chọn kỳ dài hơn để xem số liệu trước đó.'
          : 'Chưa có dữ liệu. Hãy ghi giờ nghe hoặc luyện một bài để báo cáo bắt đầu có số liệu.',
    olderData,
    periodLabel,
    fromDay,
    toDay: today,
    listenMinutes,
    listenLabel: formatDurationVi(listenMinutes),
    prevListenMinutes: prevListen,
    changePct: change?.pct ?? null,
    changeLabel: change?.label ?? null,
    totalMinutes: total,
    totalLabel: formatDurationVi(total),
    milestone: nextMilestone(total),
    avgPerWeekLabel: input.period === 'all' && total > 0 ? formatDurationVi(listenMinutes / Math.max(1, periodLen / 7)) : null,
    activeDays: active.size,
    listeningDays: lDays.length,
    checkupsTaken: checkupsInPeriod.length,
  };

  // ── listening by week / month ──
  const lw = listenBars(log, weeks, today, goal);
  const goalPerWeek = goal * 7;
  const goalPerBar = unit === 'month' ? goal * 30 : unit === 'day' ? goal : goalPerWeek;
  const cur = lw.find((w) => w.isCurrent);
  const goalCurrent = unit !== 'day' && cur && goal > 0 && cur.elapsedDays < (unit === 'month' ? 28 : 7) ? goal * cur.elapsedDays : 0;
  const listenInChart = lw.reduce((n, w) => n + w.minutes, 0);
  const unitWord = unit === 'month' ? 'tháng' : unit === 'day' ? 'ngày' : 'tuần';
  const listening: ListeningSection = {
    empty: listenInChart === 0 ? 'Chưa có giờ nghe trong kỳ này. Ghi giờ nghe ở trang Nhật ký nghe để thấy biểu đồ.' : null,
    unit,
    weeks: lw,
    goalPerDay: goal,
    goalPerWeek,
    goalPerBar,
    goalCurrent,
    maxMinutes: Math.max(goalPerBar, ...lw.map((w) => w.minutes), 1),
    sources: sourceSplit(log, fromDay, today),
    summary:
      tl`Giờ nghe theo ${unitWord}, ${tr(periodLabel).toLowerCase()}: ` +
      lw.map((w) => barLine(unit, w.label + (w.isCurrent ? tr(' (chưa hết)') : ''), w.minutesLabel)).join('; ') +
      (goal ? tl`. Mục tiêu ${goal} phút mỗi ngày.` : '.'),
  };

  // ── checkups ──
  const trend = trendCheckups(checkups);
  const trendIds = new Set(trend.map((c) => c.id));
  const comparison = compareAll(trend);
  const points: CheckupPoint[] = checkups.map((c, i) => ({
    id: c.id,
    at: c.at,
    dateLabel: dmy(c.at),
    form: c.form,
    score: c.score,
    dictationPct: c.dictation.pct,
    comprehensionCorrect: c.comprehension.correct,
    comprehensionTotal: c.comprehension.total,
    comprehensionPct: c.comprehension.pct,
    voiceName: c.voiceName,
    // across the two ways of measuring the voice line is not compared (versionChanged says it)
    voiceChanged: i > 0 && checkups[i - 1].voiceName !== c.voiceName && checkupVersionOf(checkups[i - 1]) === checkupVersionOf(c),
    audioMode: audioModeOf(c),
    audioModeChanged: i > 0 && audioModeOf(checkups[i - 1]) !== audioModeOf(c),
    versionChanged: i > 0 && checkupVersionOf(checkups[i - 1]) !== checkupVersionOf(c),
    repeatForm: isRepeatForm(checkups, c),
    inTrend: trendIds.has(c.id),
  }));
  const shown = points.filter((p) => localDay(p.at) >= fromDay);
  const due = checkupDue(checkups, now, input.onboardingDone ?? true);
  const first = trend[0] ?? null;
  const latest = trend[trend.length - 1] ?? null;
  const tn = trend.length;
  const dFirst = comparison?.vsFirst?.score ?? null;
  const latestPoint = latest ? points.find((p) => p.id === latest.id) : undefined;
  const checkupSection: CheckupSection = {
    empty: checkups.length === 0 ? 'Chưa có bài kiểm tra định kỳ. Làm bài đầu tiên (khoảng 12 phút) để có mốc so sánh.' : null,
    count: checkups.length,
    trendCount: tn,
    retakes: checkups.length - tn,
    points: shown,
    earlier: points.length - shown.length,
    baselineOnly: tn === 1,
    comparison,
    firstScore: first?.score ?? null,
    latestScore: latest?.score ?? null,
    deltaFirstLabel: dFirst !== null ? tl`${signed(dFirst)} điểm so với lần đầu` : null,
    deltaPrevLabel: comparison?.vsPrev && tn > 2 ? tl`${signed(comparison.vsPrev.score)} điểm so với lần trước` : null,
    deltaHedge:
      dFirst === null
        ? null
        : Math.abs(dFirst) <= SCORE_CLEAR_FEW
          ? tn < MIN_TREND_CHECKUPS
            ? tl`Chưa đủ để nói tăng hay giảm: chênh từ ${SCORE_CLEAR_FEW} điểm trở xuống có thể chỉ do đề hoặc may rủi.`
            : tl`Chênh từ ${SCORE_CLEAR_FEW} điểm trở xuống có thể chỉ do đề hoặc may rủi.`
          : tn < MIN_TREND_CHECKUPS
            ? tl`Mới có ${tn} lần đo, cần khoảng ${MIN_TREND_CHECKUPS} lần mới chắc được xu hướng.`
            : null,
    baselineNote: tn === 1 && first ? tl`Đây là mốc đầu tiên (${first.score} điểm). ${baselineNext(due)}` : null,
    voiceNote: conditionNote(comparison),
    formNote: latestPoint?.repeatForm
      ? latestPoint.form === DRAWN_FORM
        ? DRAWN_REPEAT_NOTE
        : tl`Lần gần nhất là đề ${latestPoint.form}, bạn đã làm đề này trước đây: điểm có thể cao hơn thực tế.`
      : tn >= 2 && trend.every((c) => c.form !== DRAWN_FORM)
        ? 'Mỗi lần là một đề khác nhau (A–F), độ khó tương đương nhưng không giống hệt.'
        : null,
    staleNote:
      due.daysSince !== null && due.daysSince > 2 * CHECKUP_CADENCE_DAYS
        ? tl`Lần gần nhất cách đây ${due.daysSince} ngày; làm bài mới để biết hiện tại.`
        : null,
    phenomena: (comparison?.phenomena ?? [])
      .filter((p) => !(p.firstMissed === 0 && p.latestMissed === 0) && p.change !== null)
      .map((p) => ({ ...p, lowSample: p.firstSeen < MIN_PHENOMENON_SENTENCES || p.latestSeen < MIN_PHENOMENON_SENTENCES }))
      .sort((a, b) => Number(a.lowSample) - Number(b.lowSample) || (a.change ?? 0) - (b.change ?? 0)),
    due,
    nextLabel:
      due.kind === 'due'
        ? 'Đến lúc kiểm tra định kỳ'
        : due.kind === 'baseline' || !due.nextDueAt
          ? 'Làm bài đầu tiên để có mốc so sánh'
          : tl`Lần kiểm tra tiếp theo: từ ${ddmm(localDay(due.nextDueAt))}`,
    summary: checkups.length
      ? tr('Điểm kiểm tra định kỳ: ') +
        points
          .map((p) =>
            p.form === DRAWN_FORM // drawn anew each time: no form to name
              ? tl`${p.dateLabel}: ${p.score} điểm (chép ${p.dictationPct}%, hiểu ${p.comprehensionCorrect}/${p.comprehensionTotal})`
              : tl`${p.dateLabel}, đề ${p.form}: ${p.score} điểm (chép ${p.dictationPct}%, hiểu ${p.comprehensionCorrect}/${p.comprehensionTotal})`,
          )
          .join('; ') +
        '.'
      : 'Chưa có bài kiểm tra định kỳ.',
  };

  // ── self-rated understanding ──
  const uw = understoodBars(log, weeks);
  let uSum = 0;
  let uMin = 0;
  let rated = 0;
  for (const e of log) {
    if (!e.understood || e.day < fromDay || e.day > today) continue;
    uSum += e.understood * e.minutes;
    uMin += e.minutes;
    rated += 1;
  }
  const uAvg = uMin > 0 ? Math.round((uSum / uMin) * 10) / 10 : null;
  const understood: UnderstoodSection = {
    empty: rated === 0 ? 'Chưa có đánh giá mức hiểu. Khi ghi giờ nghe, chọn mức hiểu để theo dõi phần này.' : null,
    note: 'Tự đánh giá của bạn khi ghi giờ nghe, không phải điểm đo. Mức hiểu còn tùy độ khó nội dung bạn chọn.',
    weeks: uw,
    avg: uAvg,
    avgLabel: uAvg !== null ? `${decimalVi(uAvg)}/5 · ${tr(understoodProse(uAvg))}` : null,
    rated,
    summary:
      tl`Tự đánh giá mức hiểu theo ${unitWord} (1 là dưới 30%, 5 là trên 90%): ` +
      uw.map((w) => barLine(unit, w.label, w.avg === null ? 'chưa có' : tl`${decimalVi(w.avg)} (${w.count} lần ghi)`)).join('; ') +
      '.',
  };

  // ── practice in the app ──
  const pw = weeklyModuleAccuracy(days, weeks);
  const pt = practiceTotals(days, fromDay, today);
  const modules: ModuleRow[] = HISTORY_MODULES.filter((m) => pt.byModule[m])
    .map((m) => ({ module: m, label: MODULE_LABEL[m], ...pt.byModule[m]!, caveat: moduleCaveat(m) }))
    .sort((a, b) => b.n - a.n);
  const ret = reviewRetention(days, fromDay, today);
  const once = firstListenTotals(days, fromDay, today);
  const oncePrev = input.period === 'all' ? null : firstListenTotals(days, prevFrom, prevTo);
  const onceReal = firstListenTotals(days, fromDay, today, 'onceReal');
  const onceRealPrev = input.period === 'all' ? null : firstListenTotals(days, prevFrom, prevTo, 'onceReal');
  const lessonsByWeek = lessonsPassedByWeek(input.lessons ?? {}, weeks);
  const passDays = Object.values(input.lessons ?? {})
    .map((r) => r?.completedAt)
    .filter((t): t is number => finite(t) && t > 0)
    .map((t) => localDay(t));
  const wordsWeeks = wordsLearnedCumulative(input.history, weeks, days);
  const wordsTotal = Math.max(
    (input.history.base?.wordsLearned ?? 0) + wordsLearnedBetween(days),
    input.review !== undefined ? countLearnedWords(input.review) : 0,
  );
  const practiceHead = totalWithoutGames(pt.byModule);
  const practice: PracticeSection = {
    empty:
      pt.n === 0 && ret.n === 0 && once.n === 0 && onceReal.n === 0 && !passDays.some((d) => d >= fromDay)
        ? 'Chưa có lượt luyện trong kỳ này. Luyện vài bài ở trang Hôm nay để thấy độ chính xác.'
        : null,
    weeks: pw,
    total: practiceHead,
    games: modules.filter((m) => GAME_MODULES.includes(m.module)).map((m) => m.label),
    modules,
    retention: { ...ret, label: ret.pct !== null ? tl`Nhớ được ở ${ret.pct}% lượt ôn thẻ đã thuộc (${ret.n} lượt)` : null },
    firstListen: { ...once, label: once.pct !== null ? tl`Câu mới nghe 1 lần là đúng: ${once.pct}% (${once.n} câu)` : null },
    firstListenReal: {
      ...onceReal,
      label: onceReal.pct !== null ? tl`Video thật, câu mới nghe 1 lần là đúng: ${onceReal.pct}% (${onceReal.n} câu)` : null,
    },
    lessonsPassed: passDays.filter((d) => d >= fromDay && d <= today).length,
    lessonsPassedTotal: passDays.length,
    lessonsByWeek,
    words: { total: wordsTotal, added: wordsLearnedBetween(days, fromDay, today), weeks: wordsWeeks },
    archiveSince: input.history.base ? localDay(input.history.base.until) : null,
    summary:
      tl`Độ chính xác khi luyện theo ${unitWord}, không tính Thị trấn: ` +
      pw.map((w) => barLine(unit, w.label, w.total.pct === null ? 'chưa luyện' : tl`${w.total.pct}% (${w.total.n} lượt)`)).join('; ') +
      '.',
  };

  return {
    period: input.period,
    generatedAt: now,
    unit,
    weeks,
    overview,
    listening,
    checkups: checkupSection,
    understood,
    practice,
    insights: buildInsights({
      log,
      checkups,
      goal,
      today,
      period: input.period,
      fromDay,
      listenMinutes,
      change,
      stats: input.stats,
      pw,
      ret,
      once,
      oncePrev,
      onceReal,
      onceRealPrev,
      rated,
      uAvg,
      daysSinceCheckup: due.daysSince,
      due,
      practicePct: practiceHead.pct,
      practiceN: practiceHead.n,
    }),
  };
}

function baselineNext(due: CheckupDue): string {
  if (due.daysSince !== null && due.daysSince >= CHECKUP_CADENCE_DAYS) return 'Đã đủ 2 tuần, làm bài lần 2 để thấy thay đổi.';
  if (due.nextDueAt) return tl`Làm lại từ ngày ${ddmm(localDay(due.nextDueAt))} để thấy thay đổi.`;
  return tl`Làm lại sau ${CHECKUP_CADENCE_DAYS} ngày để thấy thay đổi.`;
}

// ───────────────────────── "Nhận xét" ─────────────────────────

export interface InsightInput {
  log: readonly ListeningEntry[];
  checkups: readonly CheckupResult[];
  goal: number;
  today: string;
  period: ReportPeriod;
  fromDay: string;
  listenMinutes: number; // in the period
  change: { pct: number; label: string } | null; // vs the previous window (same rule as the tile)
  stats: ReportInput['stats'];
  pw: WeekModuleAccuracy[];
  ret: Retention;
  once?: FirstListen; // "nghe 1 lần là đúng" in the period
  oncePrev?: FirstListen | null; // the same-length window just before; null for "Tất cả"
  onceReal?: FirstListen; // the same on new lines of real videos
  onceRealPrev?: FirstListen | null;
  rated: number;
  uAvg: number | null;
  daysSinceCheckup: number | null;
  due?: CheckupDue | null;
  /** Practice accuracy of the period (typed modules only, no game) and its attempts. */
  practicePct?: number | null;
  practiceN?: number;
}

/** 2–4 rule-based items, in this order: listening, checkups, phenomena, first listen / practice / retention / self-rating. */
export function buildInsights(i: InsightInput): string[] {
  const out: string[] = [listeningInsight(i), checkupInsight(i)];
  const ph = phenomenonInsight(i);
  if (ph) out.push(ph);
  const fourth = firstListenInsight(i) ?? practiceInsight(i) ?? retentionInsight(i) ?? understoodInsight(i);
  if (fourth && out.length < 4) out.push(fourth);
  return out.slice(0, 4);
}

function listeningInsight(i: InsightInput): string {
  const total = totalMinutes(i.log);
  if (total === 0) return 'Chưa có giờ nghe nào được ghi. Nghe tiếng Anh thật 15–30 phút mỗi ngày là phần quan trọng nhất để quen tai.';
  const phrase = i.period === 'all' ? 'Từ đầu đến nay' : tl`Từ ${ddmm(i.fromDay)} đến nay`;
  if (i.listenMinutes === 0) return tl`${phrase} bạn chưa ghi giờ nghe nào; tổng cộng bạn đã nghe ${formatDurationVi(total)}.`;
  let s = tl`${phrase} bạn nghe ${formatDurationVi(i.listenMinutes)}${i.change ? `, ${i.change.label}` : ''}.`;
  const g = goalDays(i);
  if (g) s += tl` 7 ngày qua đạt mục tiêu ${i.goal} phút ${g.met}/${g.of} ngày.`;
  return s;
}

/**
 * Goal days in the last 7: days before the first log entry are not counted (a learner who started on Monday is
 * not "failing" the week before), and today counts only once its goal is met (the day is not over).
 */
function goalDays(i: InsightInput): { met: number; of: number } | null {
  if (i.goal <= 0 || !i.log.length) return null;
  const firstDay = i.log.reduce((a, e) => (e.day < a ? e.day : a), i.log[0].day);
  let met = 0;
  let of = 0;
  for (let k = 0; k < 7; k++) {
    const d = addDays(i.today, -k);
    if (d < firstDay) break;
    const ok = minutesOnDay(i.log, d) >= i.goal;
    if (k === 0 && !ok) continue;
    of += 1;
    if (ok) met += 1;
  }
  return of > 0 ? { met, of } : null;
}

function checkupInsight(i: InsightInput): string {
  const trend = trendCheckups(i.checkups);
  const n = trend.length;
  if (n === 0) return 'Chưa có bài kiểm tra định kỳ: làm bài đầu tiên (khoảng 12 phút) để có mốc so sánh.';
  const due: CheckupDue | null = i.due ?? null;
  const stale =
    i.daysSinceCheckup !== null && i.daysSinceCheckup > 2 * CHECKUP_CADENCE_DAYS
      ? tl` Lần gần nhất cách đây ${i.daysSinceCheckup} ngày; làm bài mới để biết hiện tại.`
      : due?.kind === 'due' && i.daysSinceCheckup !== null
        ? tl` Đã ${i.daysSinceCheckup} ngày từ lần kiểm tra gần nhất: đến lúc làm bài mới.`
        : '';
  if (n === 1) {
    const next = due ? baselineNext(due) : tl`Làm lại sau ${CHECKUP_CADENCE_DAYS} ngày để thấy thay đổi.`;
    return tl`Bài kiểm tra đầu tiên được ${trend[0].score} điểm, đây là mốc để so sánh. ${next}`;
  }
  // Compare the mean of the first k tests with the mean of the last k (k = 2 from 4 tests): one lucky or unlucky
  // test cannot make the trend on its own.
  const k = n >= MIN_TREND_CHECKUPS ? 2 : 1;
  const early = trend.slice(0, k);
  const late = trend.slice(n - k);
  const a = Math.round(mean(early.map((c) => c.score)));
  const b = Math.round(mean(late.map((c) => c.score)));
  const d = b - a;
  const scores = trend.map((c) => c.score);
  const lo = Math.min(...scores);
  const hi = Math.max(...scores);
  const lastStep = scores[n - 1] - scores[n - 2];
  const da = Math.round(mean(early.map((c) => c.dictation.pct)));
  const db = Math.round(mean(late.map((c) => c.dictation.pct)));
  const what = k === 2 ? tl`trung bình 2 lần đầu ${a}, 2 lần gần nhất ${b}` : `${a} → ${b}`;
  const gap = scoreClearGap(n);
  // every step went down and the last step is not most of the fall: a steady fall, not one bad test
  const steadyFall = n >= 3 && scores.every((v, j) => j === 0 || v < scores[j - 1]) && -lastStep <= 0.6 * (scores[0] - scores[n - 1]);
  let s: string;
  let falling = false;
  if (n >= 3 && (hi - lo > Math.abs(d) + SCORE_NOISE || (Math.abs(lastStep) > SCORE_NOISE && Math.sign(lastStep) === -Math.sign(d)))) {
    s = tl`Điểm kiểm tra dao động từ ${lo} đến ${hi}, chưa thấy xu hướng rõ.`;
  } else if (Math.abs(d) <= gap) {
    s =
      n < MIN_TREND_CHECKUPS
        ? tl`Mới có ${n} lần đo (${what}), chưa đủ để nói điểm tăng hay giảm: hai lần đo của cùng một người có thể lệch cỡ ${SCORE_NOISE} điểm chỉ do đề hoặc may rủi.`
        : tl`Điểm kiểm tra chưa thay đổi rõ (${what}): chênh từ ${gap} điểm trở xuống có thể chỉ do đề hoặc may rủi.`;
  } else if (d > 0) {
    s = tl`Điểm kiểm tra tăng (${what}); phần chép chính tả từ ${da}% lên ${db}%.`;
  } else {
    falling = true;
    s = steadyFall
      ? tl`Điểm kiểm tra giảm đều qua ${n} lần đo (${what}), nên xem lại mức độ nghe thật chứ không nên nghĩ là một lần kém.`
      : tl`Điểm kiểm tra giảm (${what}); một lần thấp có thể do đề hay do mệt.`;
  }
  if (n < MIN_TREND_CHECKUPS && Math.abs(d) > gap) s += tl` Mới có ${n} lần đo nên chưa chắc.`;
  if (falling && i.practicePct != null && (i.practiceN ?? 0) >= MIN_PRACTICE_SAMPLE && i.practicePct >= 85) {
    s += tl` Độ đúng khi luyện vẫn cao (${i.practicePct}%) vì bài luyện dễ hơn bài kiểm tra: thử bài khó hơn hoặc nghe 1 lần.`;
  }
  const cmp = compareAll(trend);
  if (cmp?.voiceChanged || cmp?.firstVoiceDiffers) s += tr(' Giọng đọc đã đổi giữa các lần, nên so sánh có thể lệch.');
  if (cmp?.audioModeChanged) s += ' ' + tr(AUDIO_MODE_NOTE);
  else if (cmp?.firstAudioModeDiffers) s += ' ' + tr(FIRST_AUDIO_MODE_NOTE);
  if (cmp?.versionChanged) s += ' ' + tr(VERSION_NOTE);
  else if (cmp?.firstVersionDiffers) s += ' ' + tr(FIRST_VERSION_NOTE);
  if (isRepeatForm(i.checkups, trend[n - 1]))
    s += trend[n - 1].form === DRAWN_FORM ? ' ' + tr(DRAWN_REPEAT_NOTE) : tr(' Lần gần nhất là đề đã làm trước đây, điểm có thể cao hơn thực tế.');
  return s + stale;
}

interface PooledPh {
  p: Phenomenon;
  label: string;
  early: { seen: number; missed: number };
  late: { seen: number; missed: number };
}

/** Per phenomenon, the dictation sentences of the first half vs the second half of the trend tests (pooled). */
export function pooledPhenomena(checkups: readonly CheckupResult[]): PooledPh[] {
  const trend = trendCheckups(checkups);
  const n = trend.length;
  if (n < 2) return [];
  const k = Math.floor(n / 2);
  const sum = (cs: readonly CheckupResult[], p: Phenomenon) =>
    cs.reduce((acc, c) => ({ seen: acc.seen + (c.byPhenomenon[p]?.seen ?? 0), missed: acc.missed + (c.byPhenomenon[p]?.missed ?? 0) }), { seen: 0, missed: 0 });
  return PHENOMENA.map((p) => ({ p, label: PHENOMENON_INFO[p].label, early: sum(trend.slice(0, k), p), late: sum(trend.slice(n - k), p) }));
}

const pctOf = (v: { seen: number; missed: number }) => Math.round((v.missed / Math.max(1, v.seen)) * 100);

function phenomenonInsight(i: InsightInput): string | null {
  const rows = pooledPhenomena(i.checkups).filter((r) => r.early.seen >= MIN_PHENOMENON_SENTENCES && r.late.seen >= MIN_PHENOMENON_SENTENCES);
  const better = rows
    .filter((r) => pctOf(r.early) - pctOf(r.late) >= MIN_PHENOMENON_CHANGE)
    .sort((a, b) => pctOf(b.early) - pctOf(b.late) - (pctOf(a.early) - pctOf(a.late)))[0];
  const weak = rows.filter((r) => pctOf(r.late) >= 50 && r !== better).sort((a, b) => pctOf(b.late) - pctOf(a.late))[0];
  const count = (v: { seen: number; missed: number }) => tl`${v.missed}/${v.seen} câu`;
  if (better) {
    let s = tl`Trong bài kiểm tra, ${inSentence(better.label)} có vẻ tiến bộ: sót ${count(better.early)} ở các lần đầu, ${count(better.late)} gần đây.`;
    if (weak) s += tl` ${capitalize(inSentence(weak.label))} vẫn hay bị nghe sót (${count(weak.late)}).`;
    return s;
  }
  if (weak) return tl`Trong bài kiểm tra, ${inSentence(weak.label)} vẫn hay bị nghe sót (${count(weak.late)} gần đây).`;
  const w = weakestRate(i.stats, 10);
  if (w && w.rate >= 0.3) {
    return tl`Khi luyện, ${inSentence(PH_LABEL(w.phenomenon))} là phần bạn hay nghe sót nhất (sót ${Math.round(w.rate * 100)}% lần gặp).`;
  }
  return null;
}

const PH_LABEL = (p: Phenomenon) => PHENOMENON_INFO[p].label;

function capitalize(s: string): string {
  return s.charAt(0).toLocaleUpperCase('vi') + s.slice(1);
}

/**
 * Practice accuracy trend of ONE module (a shift from hard to easy modules must not look like progress), first
 * half vs second half of the weeks that module was practised, MIN_PRACTICE_SAMPLE attempts on each side.
 * Review re-attempts and word cards are not in the archive (core/history noteAttempt), so a re-tested sentence
 * the learner memorised does not count; still worded as "trên các bài bạn chọn luyện", not as a skill gain.
 */
function practiceInsight(i: InsightInput): string | null {
  let best: { m: ModuleId; a: number; b: number; n: number } | null = null;
  for (const m of HISTORY_MODULES) {
    if (GAME_MODULES.includes(m)) continue; // the town is not practice
    const withData = i.pw.filter((w) => (w.byModule[m]?.n ?? 0) > 0);
    if (withData.length < 2) continue;
    const half = Math.floor(withData.length / 2);
    const sum = (ws: WeekModuleAccuracy[]) => ws.reduce((acc, w) => ({ n: acc.n + (w.byModule[m]?.n ?? 0), ok: acc.ok + (w.byModule[m]?.ok ?? 0) }), { n: 0, ok: 0 });
    const early = sum(withData.slice(0, half));
    const late = sum(withData.slice(half));
    if (early.n < MIN_PRACTICE_SAMPLE || late.n < MIN_PRACTICE_SAMPLE) continue;
    const n = early.n + late.n;
    if (!best || n > best.n) best = { m, a: Math.round((early.ok / early.n) * 100), b: Math.round((late.ok / late.n) * 100), n };
  }
  if (!best) return null;
  // a pick between options or a self-graded card says so next to its name, as in the table
  const caveat = moduleCaveat(best.m);
  const label = caveat ? `${tr(MODULE_LABEL[best.m])} (${tr(caveat)})` : MODULE_LABEL[best.m];
  const unit = 'trên các bài bạn chọn luyện';
  if (best.b - best.a >= 5) return tl`${label}: độ đúng ${unit} tăng từ ${best.a}% (nửa đầu kỳ) lên ${best.b}% (nửa sau).`;
  const why = TYPED_MODULES.includes(best.m) && stricterSince(i.fromDay, i.today) ? stricterReason() : tr('có thể bài đang khó hơn');
  if (best.a - best.b >= 5) return tl`${label}: độ đúng ${unit} giảm từ ${best.a}% (nửa đầu kỳ) xuống ${best.b}% (nửa sau); ${why}.`;
  return tl`${label}: độ đúng ${unit} ổn định quanh ${best.b}%.`;
}

/**
 * "Nghe 1 lần là đúng" on new dictation sentences: the practice number closest to real listening (said once, no
 * replay). Stated from MIN_FIRST_LISTEN_SAMPLE sentences; compared with the previous window only when that one has
 * the sample too and the gap is at least MIN_FIRST_LISTEN_CHANGE. Always with the caveat that the app's voice is
 * clearer than real speakers: it is not a claim about real-life listening.
 */
function firstListenInsight(i: InsightInput): string | null {
  const real = realFirstListenInsight(i);
  if (real) return real;
  const o = i.once;
  if (!o || o.pct === null || o.n < MIN_FIRST_LISTEN_SAMPLE) return null;
  const s = tl`Câu mới trong Chép chính tả: bạn nghe 1 lần là viết đúng ở ${o.pct}% số câu (${o.n} câu)${vsPrevious(o, i.oncePrev, i)}`;
  return tl`${s}. Ngoài đời người ta chỉ nói một lần nên đây là số sát thực tế nhất trong app; giọng trong app rõ hơn người thật, nên nghe thật sẽ khó hơn.`;
}

/**
 * A fall from the first half of `from`…`today` to the second may be the rule's (OTHER_WORD_DAY): at least half of the first
 * was checked by the old one, and a good part of the second by the new one.
 */
function stricterSince(from: string, today: string): boolean {
  const days = daysBetween(from, today);
  return daysBetween(from, OTHER_WORD_DAY) * 4 >= days && daysBetween(OTHER_WORD_DAY, today) * 8 >= days;
}
const stricterReason = (): string => tl`có thể vì từ ${ddmm(OTHER_WORD_DAY)} nghe nhầm ra từ khác bị tính sai`;

/** ", tăng so với 20% của kỳ trước" | ", thấp hơn …" | ", gần bằng …" | '' (no previous window with the sample). */
function vsPrevious(o: FirstListen, p: FirstListen | null | undefined, i: Pick<InsightInput, 'fromDay' | 'today'>): string {
  if (o.pct === null || !p || p.pct === null || p.n < MIN_FIRST_LISTEN_SAMPLE) return '';
  if (o.pct - p.pct >= MIN_FIRST_LISTEN_CHANGE) return tl`, tăng so với ${p.pct}% của kỳ trước`;
  // the window before this one is as long as this one
  const why = stricterSince(addDays(i.fromDay, -daysBetween(i.fromDay, i.today) - 1), i.today) ? stricterReason() : tr('có thể câu đang khó hơn');
  if (p.pct - o.pct >= MIN_FIRST_LISTEN_CHANGE) return tl`, thấp hơn ${p.pct}% của kỳ trước (${why})`;
  return tl`, gần bằng kỳ trước (${p.pct}%)`;
}

/**
 * The same on real speech (new lines of "Video thật"): preferred over the app-voice one when it has the sample,
 * since it is a real speaker at real speed. Its caveat is the other way round: the learner chose the videos, so
 * the number says how those videos went, not how any English will go.
 */
function realFirstListenInsight(i: InsightInput): string | null {
  const o = i.onceReal;
  if (!o || o.pct === null || o.n < MIN_FIRST_LISTEN_SAMPLE) return null;
  const s = tl`Video thật: với câu mới, bạn nghe 1 lần là viết đúng ở ${o.pct}% số câu (${o.n} câu)${vsPrevious(o, i.onceRealPrev, i)}`;
  return tl`${s}. Đây là người thật nói ở tốc độ thật, nên là số sát thực tế nhất trong app; nó còn tùy độ khó của video bạn chọn.`;
}

function retentionInsight(i: InsightInput): string | null {
  if (i.ret.n < MIN_RETENTION_SAMPLE || i.ret.pct === null) return null;
  return tl`Khi ôn tập, bạn nhớ được ở ${i.ret.pct}% lượt ôn thẻ đã thuộc (${i.ret.n} lượt).`;
}

function understoodInsight(i: InsightInput): string | null {
  if (i.rated < 4 || i.uAvg === null) return null;
  return tl`Theo tự đánh giá, bạn hiểu ${understoodProse(i.uAvg)} nội dung khi nghe (trung bình ${decimalVi(i.uAvg)}/5); mức hiểu còn tùy độ khó nội dung bạn chọn.`;
}
