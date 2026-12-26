// Hash router shared by every page. URL shape: #/<route>?key=value&key2=value2
// Legacy "#dictation" (no slash) is still accepted.

import { useSyncExternalStore } from 'react';

export type RouteId =
  | 'home'
  | 'review'
  | 'lessons'
  | 'decoder'
  | 'dictation'
  | 'pairs'
  | 'drill'
  | 'shadowing'
  | 'media'
  | 'town'
  | 'stats'
  | 'listening'
  | 'checkup'
  | 'challenge'
  | 'settings'
  | 'duyet-k7q2m9x4';

export type RouteGroup = 'learn' | 'practice' | 'track';

export interface RouteInfo {
  id: RouteId;
  label: string; // Vietnamese nav label
  hint: string; // one-line Vietnamese description
  icon: string; // legacy text glyph; the UI renders the SVG icon from ROUTE_ICON (src/components/routeIcons.ts)
  group: RouteGroup;
  /** false: a real page (links, shortcuts, document title work) that is not listed in the sidebar / drawer / tabs. */
  nav?: false;
}

export const ROUTES: readonly RouteInfo[] = [
  { id: 'home', label: 'Hôm nay', hint: 'Kế hoạch luyện hôm nay', icon: '☀', group: 'learn' },
  { id: 'review', label: 'Ôn tập', hint: 'Ôn lại đúng lúc những gì đã học', icon: '↻', group: 'learn' },
  { id: 'lessons', label: 'Bài học', hint: 'Nối âm, cách đọc chữ, từ bất quy tắc', icon: '📘', group: 'learn' },
  { id: 'decoder', label: 'Giải mã câu', hint: 'Xem câu được nói ra như thế nào', icon: '🔍', group: 'learn' },
  { id: 'dictation', label: 'Chép chính tả', hint: 'Nghe và gõ lại từng câu', icon: '✍', group: 'practice' },
  { id: 'pairs', label: 'Phân biệt âm', hint: 'Can hay can’t? Nghe và chọn', icon: '⚖', group: 'practice' },
  { id: 'drill', label: 'Cụm từ', hint: 'Ôn các cụm hay bị nói nhanh', icon: '🃏', group: 'practice' },
  { id: 'shadowing', label: 'Nói nhại', hint: 'Nghe, nói theo, so sánh', icon: '🎙', group: 'practice' },
  { id: 'media', label: 'Video thật', hint: 'Luyện với YouTube / podcast có phụ đề', icon: '🎬', group: 'practice' },
  { id: 'town', label: 'Thị trấn', hint: 'Đi quanh thị trấn, nghe người dân nói gì', icon: '🗺', group: 'practice' },
  // the lines missed in the game, practised apart from Ôn tập (features/gameLines, owner 2026-12-19)
  { id: 'stats', label: 'Tiến độ', hint: 'Bạn đang yếu phần nào', icon: '📈', group: 'track' },
  { id: 'listening', label: 'Nhật ký nghe', hint: 'Ghi lại giờ nghe tiếng Anh thật mỗi ngày', icon: '🎧', group: 'track' },
  // Reached from Home / Nhật ký nghe / Báo cáo, never from the menu: a test is not something to open by habit.
  { id: 'checkup', label: 'Kiểm tra định kỳ', hint: 'Bài nghe khoảng 12 phút để đo tiến bộ', icon: '✔', group: 'track', nav: false },
  // "Thử thách tuần" (docs/motivation.md §5): reached from Home and the town's statue, never from the menu
  { id: 'challenge', label: 'Thử thách tuần', hint: '8 câu khó của tuần, giữ điểm cao nhất', icon: '🏆', group: 'track', nav: false },
  { id: 'settings', label: 'Cài đặt', hint: 'Giọng đọc, giao diện, sao lưu', icon: '⚙', group: 'track' },
  // the owner's review of every scene (features/admin): reached by its address only
  { id: 'duyet-k7q2m9x4', label: 'Duyệt nội dung', hint: 'Đọc và nghe mọi cảnh của thị trấn và Westbay', icon: '🔎', group: 'track', nav: false },
];

/** The routes the navigation lists (sidebar, drawer): every route without `nav: false`, in ROUTES order. */
export const NAV_ROUTES: readonly RouteInfo[] = ROUTES.filter((r) => r.nav !== false);

/** True when the route is listed in the navigation. */
export function isNavRoute(id: RouteId): boolean {
  return NAV_ROUTES.some((r) => r.id === id);
}

export const GROUP_LABEL: Record<RouteGroup, string> = {
  learn: 'Học',
  practice: 'Luyện',
  track: 'Theo dõi',
};

export interface Route {
  id: RouteId;
  params: Record<string, string>;
}

/**
 * Query params each page understands (all optional; keep in sync with what each page reads):
 * - home, listening, checkup, challenge: none
 * - town:      talk=<placeId> (opens straight into a conversation with that place's resident when it is built;
 *              the param is dropped from the address when the conversation closes) | build=<placeId | 1> (opens the
 *              build panel, on that empty lot) | activity=<fish|farm|eggs|wardrobe|album> (opens that activity's panel;
 *              Ôn tập's done screens link back to activity=farm when opened with from=town). Place ids: data/town.ts. The character's tile is kept for the session.
 *              at=city shows Westbay, the city (features/town/TownRoute; bus no. 9 sets it), from=city puts the player
 *              at the town's bus station (back from Westbay).
 * - settings:  section=ai (scrolls to the "Trợ lý AI" card; anything else → top of the page)
 * - stats:     view=report (the "Báo cáo" view; anything else → the default "Tổng quan" view)
 * - review:    view=game ("Câu trong game": the game's lines and Nhắn tin sentences, a section of Ôn tập kept out of
 *              its count, owner 2026-12-20) | from=town (done screens link back to the farm). #/game-lines (a page
 *              for a few minutes on 2026-12-20) still opens view=game.
 * - lessons:   id=<lessonId> (one lesson; ids are unique across courses) | course=<CourseId> (that course's
 *              lesson list). Neither → the course list. Unknown ids fall back one level with a notice.
 * - decoder:   text=<english sentence> | back=<route?params> (core/back.ts: the page it was opened from)
 * - dictation: focus=<Phenomenon> | level=1|2|3 | mode=normal|cloze|review|custom
 *              | topic=<topic label, or __mine__ for the learner's own sentences; normal/cloze only>
 *              | id=<sentence id or custom sentence id>
 *              A bare #/dictation (no filter param) resumes the last session's filters; any filter
 *              param makes the link a complete request (missing ones fall back to the defaults).
 * - pairs:     focus=<Phenomenon> | set=<pairSetId> | mode=mix (a mixed round, optionally with focus)
 * - drill:     focus=<Phenomenon> (a round of it) | view=list (the phrase list; neither → the start page)
 * - shadowing: id=<sentenceId|chunkId> | text=<english sentence> (id wins when both are given) | back=<route?params>
 * - media:     id=<itemId> | unit=<n> (player at that transcript line) | add=1 (the add form); none → the library
 */
export function parseHash(hash: string): Route {
  const h = hash.replace(/^#\/?/, '');
  // Split on the first '?' only: a raw '?' inside a value (e.g. a decoded share link) is kept.
  const i = h.indexOf('?');
  const path = i < 0 ? h : h.slice(0, i);
  const query = i < 0 ? '' : h.slice(i + 1);
  const params: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(query)) params[k] = v;
  // "Câu trong game" was its own page (#/game-lines) before it became a section of Ôn tập (2026-12-20)
  if (path === 'game-lines') return { id: 'review', params: { ...params, view: 'game' } };
  const id = (ROUTES.some((r) => r.id === path) ? path : 'home') as RouteId;
  return { id, params };
}

export function hrefFor(id: RouteId, params?: Record<string, string | number | undefined>): string {
  const q = new URLSearchParams();
  if (params) for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') q.set(k, String(v));
  const qs = q.toString();
  return `#/${id}${qs ? '?' + qs : ''}`;
}

export function navigate(id: RouteId, params?: Record<string, string | number | undefined>): void {
  const next = hrefFor(id, params);
  if (window.location.hash !== next) window.location.hash = next;
  window.scrollTo({ top: 0 });
}

let cached: Route | null = null;
let cachedHash = '';

function getRoute(): Route {
  const h = typeof window === 'undefined' ? '' : window.location.hash;
  if (!cached || h !== cachedHash) {
    cached = parseHash(h);
    cachedHash = h;
  }
  return cached;
}

function subscribe(fn: () => void): () => void {
  window.addEventListener('hashchange', fn);
  return () => window.removeEventListener('hashchange', fn);
}

/** Current route; re-renders on hash change. */
export function useRoute(): Route {
  return useSyncExternalStore(subscribe, getRoute, getRoute);
}
