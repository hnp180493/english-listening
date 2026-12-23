// The one frame of every practice round (docs/design-system.md → "A session"): a thin bar on top (leave, how far, one
// tool), the work in the middle, and a dock at the foot whose first key is always "Nghe" and whose last button is the
// next step. No menu. A page composes it from siblings, so the part that owns the playback can render the dock itself:
//
//   <SessionScreen title="Chép chính tả" exitHref={hrefFor('home')} steps={{ total: 10, done: 0, open: true }} count="1/10" help={…}>
//     <SessionBody mid>…</SessionBody>
//     <SessionDock>{listen keys}<button className="btn btn-primary btn-lg dock-main">Câu tiếp</button></SessionDock>
//   </SessionScreen>
//
// Outside a page (the game's "Nhờ việc" panel) the same body and dock go in a <div className="sess-embed">.

import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Icon } from '../Icon';
import { useSessionMode } from './sessionMode';
import { tapTooSoon } from './tapGuard';
import './session.css';
import { tr } from '../../i18n';

export interface SessionSteps {
  total: number;
  /** Items answered so far (the one on screen counts once it is checked). */
  done: number;
  /** The item on screen is still open: its tick is half filled. */
  open?: boolean;
}

export interface SessionScreenProps {
  /** The page's only <h1>: written beside × on a desktop, for screen readers only on a phone. */
  title: string;
  /** Where × goes: a link, or a callback (a round that asks, or that returns to its own page). */
  exitHref?: string;
  onExit?: () => void;
  exitLabel?: string;
  /** One tick per item; more than 20 items become one line. */
  steps?: SessionSteps;
  /** Instead of `steps`: a line filled this far (0–1), for a session whose length changes. */
  fill?: number;
  /** "1/10", "Phiên này còn 18". */
  count?: ReactNode;
  /** One quiet control at the end of the bar (the practice mode). */
  tools?: ReactNode;
  /** <ShortcutsHelp look="text" …>: desktop only. */
  help?: ReactNode;
  /** 1000px for a two-column lesson; the usual column is 860px. */
  wide?: boolean;
  className?: string;
  children: ReactNode;
}

const MAX_TICKS = 20;

function Progress({ steps, fill }: Pick<SessionScreenProps, 'steps' | 'fill'>) {
  if (steps && steps.total > 0 && steps.total <= MAX_TICKS) {
    return (
      <span className="sess-ticks" aria-hidden="true">
        {Array.from({ length: steps.total }, (_, i) => (
          <i key={i} className={i < steps.done ? 'is-on' : i === steps.done && steps.open ? 'is-at' : undefined} />
        ))}
      </span>
    );
  }
  const part = steps && steps.total > 0 ? steps.done / steps.total : fill;
  if (part === undefined) return <span className="sess-ticks" aria-hidden="true" />;
  return (
    <span className="sess-ticks" aria-hidden="true">
      <i className="is-line">
        <b style={{ width: `${Math.round(Math.min(1, Math.max(0, part)) * 100)}%` }} />
      </i>
    </span>
  );
}

/**
 * iPhone: Safari draws its keyboard over the page without telling the layout (Chrome shrinks the page, index.html's
 * interactive-widget). The dock is lifted by what the keyboard covers (`--kb`).
 */
function useKeyboardLift(ref: React.RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const vv = window.visualViewport;
    const el = ref.current;
    if (!vv || !el) return;
    const place = () => {
      // a pinch zoom also shrinks the visual viewport: only a real keyboard counts
      const covered = vv.scale > 1.01 ? 0 : Math.round(window.innerHeight - vv.height - vv.offsetTop);
      el.style.setProperty('--kb', covered > 80 ? `${covered}px` : '0px');
    };
    place();
    vv.addEventListener('resize', place);
    vv.addEventListener('scroll', place);
    return () => {
      vv.removeEventListener('resize', place);
      vv.removeEventListener('scroll', place);
    };
  }, [ref]);
}

export default function SessionScreen({ title, exitHref, onExit, exitLabel = 'Thoát', steps, fill, count, tools, help, wide, className, children }: SessionScreenProps) {
  const root = useRef<HTMLDivElement>(null);
  useSessionMode();
  useKeyboardLift(root);
  const leave = (
    <>
      <Icon icon={X} size={23} />
      <span className="sess-title" aria-hidden="true">
        {title}
      </span>
    </>
  );
  const label = `${tr(exitLabel)}: ${tr(title)}`;
  return (
    <div ref={root} className={['sess', wide ? 'is-wide' : '', className ?? ''].filter(Boolean).join(' ')}>
      <header className="sess-top">
        <div className="sess-top-in">
          {exitHref !== undefined ? (
            <a className="sess-exit" href={exitHref} aria-label={label} title={exitLabel}>
              {leave}
            </a>
          ) : (
            <button type="button" className="sess-exit" onClick={onExit} aria-label={label} title={exitLabel}>
              {leave}
            </button>
          )}
          <h1 className="sr-only">{title}</h1>
          <Progress steps={steps} fill={fill} />
          <div className="sess-end">
            {count !== undefined && count !== null && <span className="sess-count tabular">{count}</span>}
            {tools}
            {help}
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}

/** The work: one column. `mid`: a short task (a question, an answer box) starts lower on a desktop. */
export function SessionBody({ mid, className, children }: { mid?: boolean; className?: string; children: ReactNode }) {
  return <div className={['sess-body', mid ? 'is-mid' : '', className ?? ''].filter(Boolean).join(' ')}>{children}</div>;
}

/** When the last tap that moved on was. Outside the component: the next screen has a dock of its own. */
let movedOn = 0;

function dropDoubleTap(e: MouseEvent) {
  if (!(e.target instanceof Element)) return;
  const now = Date.now();
  if (tapTooSoon(movedOn, now, e.detail)) {
    e.preventDefault();
    e.stopPropagation();
  } else if (e.target.closest('.dock-main, .sess-grade-btn')) {
    movedOn = now;
  }
}

/**
 * The bar at the foot: listen keys first (PlayButton variant="key" / "key-go"), the next step last
 * (`.btn-primary.btn-lg.dock-main`). `over`: one muted line above the keys. `under`: what replaces the next step
 * (<SelfGrade>).
 */
export function SessionDock({ over, under, className, children }: { over?: ReactNode; under?: ReactNode; className?: string; children?: ReactNode }) {
  return (
    <div className={'sess-dock' + (className ? ' ' + className : '')} onClickCapture={dropDoubleTap}>
      <div className="sess-dock-in">
        {over && <p className="sess-dock-over">{over}</p>}
        {children && <div className="sess-keys">{children}</div>}
        {under}
      </div>
    </div>
  );
}
