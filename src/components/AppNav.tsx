import { useCallback, useEffect, useId, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { ArrowUpRight, Flame, Languages, Menu, PenLine, X } from 'lucide-react';
import { hrefFor, NAV_ROUTES, type RouteId } from '../core/nav';
import { updateSettings, useSettings } from '../core/settings';
import { DAILY_ENGLISH_URL, noteReviewLeft } from '../core/dailyEnglish';
import { useCloudSync } from '../core/cloud/cloudController';
import { useReview } from '../core/review';
import { currentStreak } from '../core/stats';
import { todayProgress } from '../core/goals';
import { useLiveStats, useNow } from '../features/home/hooks';
import { Icon } from './Icon';
import AccountBox from './AccountBox';
import ListeningTimerPill from './ListeningTimerPill';
import { ROUTE_ICON } from './routeIcons';
import { closeMenu, menuOpener, openMenu, useMenuOpen } from './shellMenu';
import './AppNav.css';
import { tl, tr } from '../i18n';

/**
 * The menu, in two weights (2026-12-23): what is opened every day first and big, the other ways to practise under it.
 * Words only: fourteen coloured icon tiles said nothing the words did not. Every NAV_ROUTES entry is in one of the
 * lists (AppNav.test.ts).
 */
const MAIN_ROUTES: readonly RouteId[] = ['home', 'review', 'lessons', 'dictation', 'town', 'stats'];
const MORE_ROUTES: readonly RouteId[] = ['decoder', 'pairs', 'drill', 'shadowing', 'media', 'listening'];
const FOOT_ROUTES: readonly RouteId[] = ['settings'];

/** The app's name: the same in both languages. */
const APP_NAME = 'Daily Listening';

/** Bottom tab bar (phones, tablets). Short labels keep five tabs readable at 375px. */
const TABS: { id: RouteId; short: string }[] = [
  { id: 'home', short: 'Hôm nay' },
  { id: 'review', short: 'Ôn tập' },
  { id: 'lessons', short: 'Bài học' },
  { id: 'dictation', short: 'Chính tả' },
  { id: 'stats', short: 'Tiến độ' },
];

/** The game keeps a bar of its own above its stage (its height is part of the stage's size); so does the admin page. */
const BAR_ROUTES: readonly RouteId[] = ['town', 'duyet-k7q2m9x4'];

/** Count text: "99+" above 99. */
function countLabel(n: number): string {
  return n > 99 ? '99+' : String(n);
}

/** Screen-reader text for the Ôn tập count (the figure itself is aria-hidden). */
function dueLabel(n: number): string {
  return tl`${n} mục đến hạn`;
}

const DESKTOP_QUERY = '(min-width: 900px)';


export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg className="nav-mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect className="nav-mark-bg" width="64" height="64" rx="16" />
      <g className="nav-mark-fg" fill="none" strokeWidth="5" strokeLinecap="round">
        <path d="M14 30v8M22 24v20M30 30v8" />
        <path d="M34 34c0-6 4-10 8-10s8 4 8 10" />
        <path d="M42 34v6M50 28v12" />
      </g>
    </svg>
  );
}

function Brand({ mark = false, onNavigate }: { mark?: boolean; onNavigate?: () => void }) {
  return (
    <a className="nav-brand" href={hrefFor('home')} aria-label={tl`${APP_NAME}, về trang Hôm nay`} onClick={onNavigate}>
      {mark && <BrandMark size={32} />}
      <span className="nav-brand-name">{APP_NAME}</span>
    </a>
  );
}

/**
 * The language switch: one tap goes to the other language (the choice is a synced setting, also in Cài đặt → Hiển thị).
 * `row`: a line of the menu, "Ngôn ngữ … Tiếng Việt" (the language now). `chip`: the game's bar, the code of the
 * language it goes to.
 */
function LangSwitch({ look }: { look: 'row' | 'chip' }) {
  const { lang } = useSettings();
  const next = lang === 'en' ? 'vi' : 'en';
  const label = next === 'en' ? 'Switch to English' : 'Đổi sang tiếng Việt';
  const flip = () => updateSettings({ lang: next });
  if (look === 'chip') {
    return (
      <button type="button" className="nav-lang" data-vi="" lang={next} aria-label={label} title={label} onClick={flip}>
        <Icon icon={Languages} size={16} />
        {next === 'en' ? 'EN' : 'VI'}
      </button>
    );
  }
  return (
    <button type="button" className="nav-row" onClick={flip} title={label}>
      <span>Ngôn ngữ</span>
      <span className="nav-row-v" data-vi="">
        {lang === 'en' ? 'English' : 'Tiếng Việt'}
        <span className="sr-only">. {label}</span>
      </span>
    </button>
  );
}

function NavLink({ id, current, count = 0, onNavigate }: { id: RouteId; current: RouteId; count?: number; onNavigate?: () => void }) {
  const info = NAV_ROUTES.find((r) => r.id === id);
  if (!info) return null;
  return (
    <a className="nav-link" href={hrefFor(id)} aria-current={id === current ? 'page' : undefined} title={info.hint} onClick={onNavigate}>
      <span className="nav-label">{info.label}</span>
      {count > 0 && (
        <>
          <span className="nav-count" aria-hidden="true">
            {countLabel(count)}
          </span>
          <span className="sr-only">, {dueLabel(count)}</span>
        </>
      )}
    </a>
  );
}

function LinkList({ ids, className, ...rest }: { ids: readonly RouteId[]; className: string; current: RouteId; counts: Partial<Record<RouteId, number>>; onNavigate?: () => void }) {
  return (
    <ul className={'nav-list ' + className}>
      {ids.map((id) => (
        <li key={id}>
          <NavLink id={id} current={rest.current} count={rest.counts[id]} onNavigate={rest.onNavigate} />
        </li>
      ))}
    </ul>
  );
}

/**
 * The streak and today's goal, on every page (sidebar only; phones have them under Hôm nay's title). The owner missed them
 * when the redesign of 2026-12-23 left one grey line on Hôm nay. Nothing before the first practice, no "0 ngày".
 */
function Streak() {
  const stats = useLiveStats();
  const now = useNow();
  const { dailyGoal } = useSettings();
  const days = Array.isArray(stats.activeDays) ? stats.activeDays : [];
  if (days.length === 0) return null;
  const p = todayProgress(stats, now, dailyGoal);
  const streak = currentStreak(days, now);
  const label =
    (p.attempts > 0 ? tl`Mục tiêu hôm nay: ${p.attempts} trên ${p.goal} lượt.` : tl`Mục tiêu hôm nay: ${p.goal} lượt.`) +
    (streak > 0 ? tl` Chuỗi ${streak} ngày.` : '');
  return (
    <a className="nav-streak" href={hrefFor('stats')} aria-label={label}>
      {streak > 0 && (
        <span className="nav-streak-days">
          <Icon icon={Flame} size={20} />
          <span>{streak} ngày liên tiếp</span>
        </span>
      )}
      <span className="nav-streak-goal tabular">{p.attempts > 0 ? tl`${p.attempts}/${p.goal} lượt hôm nay` : tl`Mục tiêu ${p.goal} lượt`}</span>
      {p.attempts > 0 && (
        <span className={'progress nav-streak-bar' + (p.done ? ' is-done' : '')} aria-hidden="true">
          <span style={{ width: `${p.pct}%` }} />
        </span>
      )}
    </a>
  );
}

/** The other app, a card under the list as Daily English has one for this app (its Shell.tsx, .sister). */
function Sister() {
  return (
    <a className="nav-sister" href={DAILY_ENGLISH_URL}>
      <Icon icon={PenLine} size={22} />
      <span className="nav-sister-text">
        <span data-vi="">Daily English</span>
        <small>Dịch Việt sang Anh</small>
      </span>
      <Icon icon={ArrowUpRight} size={16} />
    </a>
  );
}

/** Settings, language, the account: the quiet end of the menu. */
function Foot({ current, onNavigate, first }: { current: RouteId; onNavigate?: () => void; first?: ReactNode }) {
  return (
    <div className="nav-foot">
      {first}
      {FOOT_ROUTES.map((id) => (
        <NavLink key={id} id={id} current={current} onNavigate={onNavigate} />
      ))}
      <LangSwitch look="row" />
      <AccountBox variant="row" />
    </div>
  );
}

function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'));
}

export interface AppNavProps {
  current: RouteId;
}

export default function AppNav({ current }: AppNavProps) {
  const open = useMenuOpen();
  const drawer = useRef<HTMLDivElement>(null);
  const drawerId = useId();
  const close = useCallback(() => closeMenu(), []);
  // Mounted on every page (hidden during a session): also runs the once-per-load review reconcile (useReview's effect).
  const { summary } = useReview();
  const counts: Partial<Record<RouteId, number>> = { review: summary.dueToday };
  const user = useCloudSync().user?.id ?? null;
  useEffect(() => noteReviewLeft(summary.dueToday, summary.tracked > 0, user, summary.now), [summary.dueToday, summary.tracked, user, summary.now]);

  // Going anywhere closes the menu.
  useEffect(() => closeMenu(), [current]);

  // Close when the viewport becomes desktop-sized.
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => {
      if (mq.matches) closeMenu();
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Body scroll lock + Esc + focus management while the drawer is open.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
      }
    };
    document.addEventListener('keydown', onKey);
    // Any URL change (back/forward, even within the same page) closes the drawer.
    const onHash = () => closeMenu();
    window.addEventListener('hashchange', onHash);
    const el = drawer.current;
    const raf = requestAnimationFrame(() => {
      if (!el) return;
      const target = el.querySelector<HTMLElement>('.nav-link[aria-current]') ?? focusables(el)[0];
      target?.focus();
    });
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', onHash);
      // Return focus to the menu button only if focus was left inside the (now closed) drawer.
      const active = document.activeElement;
      if (!active || active === document.body || el?.contains(active)) menuOpener()?.focus({ preventScroll: true });
    };
  }, [open]);

  const onDrawerKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !drawer.current) return;
    const items = focusables(drawer.current);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <>
      <aside className="nav-sidebar">
        <Brand />
        <nav className="nav-main" aria-label="Điều hướng chính">
          <LinkList ids={MAIN_ROUTES} className="nav-list--main" current={current} counts={counts} />
          <LinkList ids={MORE_ROUTES} className="nav-list--more" current={current} counts={counts} />
        </nav>
        <Sister />
        <Foot current={current} first={
            <>
              <ListeningTimerPill current={current} placement="sidebar" />
              <Streak />
            </>
          } />
      </aside>

      {BAR_ROUTES.includes(current) && (
        <header className="nav-topbar">
          <Brand mark />
          <ListeningTimerPill current={current} placement="topbar" />
          <LangSwitch look="chip" />
          <AccountBox variant="chip" />
          <button
            type="button"
            className="nav-menu-btn"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label="Mở menu"
            onClick={(e) => openMenu(e.currentTarget)}
          >
            <Icon icon={Menu} size={22} />
          </button>
        </header>
      )}

      {open && (
        <div ref={drawer} id={drawerId} className="nav-drawer" role="dialog" aria-modal="true" aria-label="Menu" onKeyDown={onDrawerKeyDown}>
          <div className="nav-drawer-head">
            <Brand onNavigate={close} />
            <button type="button" className="nav-close-btn" onClick={close} aria-label="Đóng menu">
              <Icon icon={X} size={24} />
            </button>
          </div>
          <nav aria-label="Điều hướng chính">
            <LinkList ids={MAIN_ROUTES} className="nav-list--main" current={current} counts={counts} onNavigate={close} />
            <LinkList ids={MORE_ROUTES} className="nav-list--more" current={current} counts={counts} onNavigate={close} />
          </nav>
          <Sister />
          <Foot current={current} onNavigate={close} />
        </div>
      )}

      <nav className="nav-tabbar" aria-label="Lối tắt">
        {TABS.map((t) => {
          const info = NAV_ROUTES.find((r) => r.id === t.id);
          if (!info) return null;
          const active = t.id === current;
          const n = counts[t.id] ?? 0;
          return (
            <a
              key={t.id}
              className="nav-tab"
              href={hrefFor(t.id)}
              aria-current={active ? 'page' : undefined}
              aria-label={n > 0 ? `${tr(info.label)}, ${dueLabel(n)}` : info.label}
            >
              <span className="nav-tab-icon" aria-hidden="true">
                <Icon icon={ROUTE_ICON[t.id]} size={22} strokeWidth={active ? 2.25 : 1.9} />
                {n > 0 && <span className="nav-tab-count">{countLabel(n)}</span>}
              </span>
              <span className="nav-tab-label" aria-hidden="true">
                {t.short}
              </span>
            </a>
          );
        })}
      </nav>
    </>
  );
}
