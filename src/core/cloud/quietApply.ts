// When the account holds data this page has not taken in (another machine practised), the page takes it by itself at
// a quiet moment and reloads (owner, 2026-12-07: "sao cứ bắt đồng bộ tay vậy": the "Có dữ liệu mới… Tải lại" banner
// came up every time another machine wrote). A quiet moment never loses what the learner is doing: nothing typed in
// the focused field, no dialog open, nothing playing, and not Video thật (a YouTube video may be playing in it).

/** Why the page looks now: a sync cycle ran (hidden tab, or a page nobody touched yet), or the learner changed page. */
export type QuietMoment = 'now' | 'page';

export interface PageNow {
  /** The tab is hidden (another tab, minimised, screen locked). */
  hidden: boolean;
  /** The learner pressed, clicked, touched or scrolled since the page was loaded or last came back into view. */
  touched: boolean;
  /** The route the page shows (core/nav RouteId). */
  route: string;
  /** The focused field holds text the learner typed. */
  typing: boolean;
  /** A dialog / modal sheet is open. */
  dialog: boolean;
  /** An <audio> / <video> element is playing. */
  playing: boolean;
  /** This tab reloaded to take account data less than RELOAD_GAP_MS ago (never a loop of reloads). */
  justReloaded: boolean;
}

export const RELOAD_GAP_MS = 30_000;

/** Pages where something may be playing that the page cannot see (a YouTube iframe): taken only on a page change. */
const LISTENING_ROUTES = new Set(['media']);

/** May the account's newer data replace this page's now (followed by a reload)? */
export function quietToApply(moment: QuietMoment, p: PageNow): boolean {
  if (p.playing || p.justReloaded) return false;
  // a page change: the page left holds nothing any more, the new one nothing yet
  if (moment === 'page') return true;
  if (LISTENING_ROUTES.has(p.route) || p.typing || p.dialog) return false;
  return p.hidden || !p.touched;
}
