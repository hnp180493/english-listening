// Pure helpers for the "Hôm nay" page.

import type { ListeningLine, PlanItem } from '../../core/goals';
import { localDay } from '../../core/stats';
import { getLang, tl, tr } from '../../i18n';

export function greeting(hour: number): string {
  if (!Number.isFinite(hour)) return 'Xin chào';
  if (hour >= 4 && hour < 11) return 'Chào buổi sáng';
  if (hour >= 11 && hour < 13) return 'Chào buổi trưa';
  if (hour >= 13 && hour < 18) return 'Chào buổi chiều';
  if (hour >= 18 && hour < 22) return 'Chào buổi tối';
  return 'Khuya rồi';
}

const WEEKDAY_VI = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/** "Thứ Sáu, 6 tháng 11" (English mode: "Friday, November 6"). */
export function formatDateVi(now: number): string {
  const d = new Date(now);
  if (getLang() === 'en') return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  return tl`${WEEKDAY_VI[d.getDay()]}, ${d.getDate()} tháng ${d.getMonth() + 1}`;
}

/** FNV-1a 32-bit hash: stable across sessions and browsers. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Deterministic pick for the local calendar day of `now`; the same all day long. */
export function pickOfTheDay<T>(items: readonly T[], now: number): T | null {
  if (!Array.isArray(items) || items.length === 0) return null;
  return items[hashString('sentence-of-day:' + localDay(now)) % items.length] ?? null;
}

export interface OnboardingState {
  done: boolean;
}

export function parseOnboarding(raw: unknown): OnboardingState {
  if (raw === true) return { done: true };
  if (raw && typeof raw === 'object' && (raw as Record<string, unknown>).done === true) return { done: true };
  return { done: false };
}

/**
 * Beside the date: how today goes. "4/30 lượt hôm nay, chuỗi 7 ngày"; before the first try of the day the goal instead of
 * a zero; nothing at all for a learner who has not started.
 */
export function todayLine(p: { attempts: number; goal: number; streak: number; started: boolean }): string | null {
  if (!p.started) return null;
  const today = p.attempts > 0 ? tl`${p.attempts}/${p.goal} lượt hôm nay` : tl`Mục tiêu ${p.goal} lượt`;
  return p.streak > 0 ? `${today}, ${tl`chuỗi ${p.streak} ngày`}` : today;
}

/** "a · b" reads as one phrase when b goes on from a ("40 mục đến hạn, khoảng 11 phút"): then a comma; else the dot stays. */
function joinParts(parts: readonly string[]): string {
  return parts.reduce((a, b) => a + (/^[\p{Ll}\d]/u.test(b) ? ', ' : ' · ') + b);
}

/**
 * What a row prints of a plan item: its title, and one muted line. The time in "Ôn tập · khoảng 11 phút" goes with the
 * counts under the title, and counts that are still zero ("0/10 bài đã xong", "(0/5)") are dropped: nothing to show
 * before the learner starts.
 */
export function planText(it: Pick<PlanItem, 'title' | 'detail'>): { title: string; detail: string | null } {
  const [title, ...more] = tr(it.title).split(' · ');
  const parts = [...tr(it.detail || '').split(' · '), ...more]
    .filter((part) => part && !/^0\/\d+/.test(part))
    .map((part) => part.replace(/\s*\(0\/\d+\)/g, ''));
  return { title, detail: parts.length > 0 ? joinParts(parts) : null };
}

/** The one job of the page, in big type: "Học bài 8: Viết tắt: I'll, she'd" → "Học bài 8", the rest on a line of its own. */
export function jobText(it: Pick<PlanItem, 'title' | 'detail'>): { title: string; name: string | null; detail: string | null } {
  const { title, detail } = planText(it);
  const at = title.indexOf(': ');
  return at < 0 ? { title, name: null, detail } : { title: title.slice(0, at), name: title.slice(at + 2), detail };
}

/** A short quoted phrase stays on one line: “give him” is never cut after "give". */
export function keepQuote(s: string): string {
  return s.replace(/“[^”]{1,18}”/g, (q) => q.replace(/ /g, '\u00a0'));
}

/**
 * The day's plan: unfinished items stay in plan order (the back-pressure line included); finished ones are only counted
 * ("N việc đã xong").
 */
export function splitPlan(items: readonly PlanItem[]): { open: PlanItem[]; done: PlanItem[] } {
  const list = Array.isArray(items) ? items : [];
  return { open: list.filter((it) => !it.done), done: list.filter((it) => it.done && !it.muted) };
}

/**
 * Text of Hôm nay's listening row. Before anything is logged today it states the goal instead of "0/30 phút"
 * (no zeros for a learner who has not started).
 */
export function listenRowText(line: Pick<ListeningLine, 'minutes' | 'goal' | 'title' | 'detail' | 'timerLabel' | 'actionLabel'>): {
  title: string;
  detail: string | null;
  action: string;
} {
  const fresh = line.minutes <= 0;
  const title = fresh ? (line.goal > 0 ? tl`Nghe tiếng Anh ${line.goal} phút` : 'Nghe tiếng Anh') : line.title;
  const detail = line.timerLabel ?? (fresh ? 'Phim, YouTube, podcast… rồi ghi lại giờ nghe' : line.detail);
  return { title, detail, action: line.timerLabel ? 'Mở đồng hồ' : line.actionLabel };
}
