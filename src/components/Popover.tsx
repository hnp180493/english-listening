import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Icon } from './Icon';
import { focusAfterClose, focusNow } from './popoverFocus';
import { shiftInto } from './popoverPlace';

export interface PopoverProps {
  /** Visible content of the trigger button (icon and/or text). */
  trigger: ReactNode;
  /** Accessible name of the trigger; required when it shows only an icon. */
  triggerLabel?: string;
  /** Tooltip of the trigger. */
  triggerTitle?: string;
  /** Classes of the trigger button. Default: 'btn btn-ghost btn-sm'. */
  triggerClassName?: string;
  /** Visible heading of the panel; also names the dialog. */
  title: string;
  /** Panel content. A function receives `close` (focus goes back to where it was before the popover opened). */
  children: ReactNode | ((close: () => void) => ReactNode);
  /** Optional row of buttons at the bottom of the panel. */
  footer?: ReactNode | ((close: () => void) => ReactNode);
  /** Which edge of the trigger the panel lines up with on ≥ 600px. Default 'end' (right edge). */
  align?: 'start' | 'end';
  /** A key that toggles the popover from anywhere on the page (not while typing), e.g. '?'. */
  hotkey?: string;
  /** Extra class on the wrapper. */
  className?: string;
  /** Extra class on the panel. */
  panelClassName?: string;
  onOpenChange?: (open: boolean) => void;
  /**
   * Under 600px, draw the bottom sheet at the end of <body>: for a trigger inside a bar whose backdrop-filter or
   * transform would otherwise hold the fixed sheet inside it (the shell's top bar).
   */
  sheetToBody?: boolean;
}

const PHONE_QUERY = '(max-width: 599px)';

/**
 * Where the keyboard was before the popover of this trigger opened: it goes back there. By trigger, not a ref: `close`
 * is handed to render-prop children.
 */
const openedFrom = new WeakMap<Element, Element | null>();

/** Room kept between the panel and the edge it is kept inside. */
const EDGE = 8;

/**
 * The horizontal stretch a panel can be seen in: the window, narrowed by every ancestor that clips its overflow (a
 * scrolling side panel, the town's talk panel). A fixed panel is clipped by none of them.
 */
function visibleSpan(panel: HTMLElement): { left: number; right: number } {
  let left = EDGE;
  let right = document.documentElement.clientWidth - EDGE;
  if (getComputedStyle(panel).position === 'fixed') return { left, right };
  for (let el = panel.parentElement; el && el !== document.body; el = el.parentElement) {
    const st = getComputedStyle(el);
    if (st.overflowX === 'visible' && st.overflow === 'visible') continue;
    const r = el.getBoundingClientRect();
    left = Math.max(left, r.left + EDGE);
    right = Math.min(right, r.right - EDGE);
  }
  return { left, right };
}

function isTypingTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  const tag = t.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
}

/**
 * Shared popover: a trigger button plus a non-modal dialog panel. Focus moves into the panel on open; Esc and
 * the close button return focus to where it was before (popoverFocus.ts); an outside click or tabbing out closes it.
 * Under 600px the panel is a bottom sheet over a backdrop (body scroll locked). The wrapper carries `data-popover`,
 * and the panel is role="dialog", so page-level key handlers can ignore events from inside it (inOpenPopover).
 */
export default function Popover({
  trigger,
  triggerLabel,
  triggerTitle,
  triggerClassName = 'btn btn-ghost btn-sm',
  title,
  children,
  footer,
  align = 'end',
  hotkey,
  className,
  panelClassName,
  onOpenChange,
  sheetToBody = false,
}: PopoverProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const triggerId = useId();
  const titleId = useId();

  // Report open/close to the caller (skips the initial closed state).
  const onOpenChangeRef = useRef(onOpenChange);
  const reported = useRef(false);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  });
  useEffect(() => {
    if (!reported.current && !open) return;
    reported.current = true;
    onOpenChangeRef.current?.(open);
  }, [open]);

  // A press of the mouse moves the focus to the trigger before the click opens anything, so what had it is read as the
  // mouse goes down.
  const pressed = useRef<{ from: Element | null } | null>(null);

  // Looks the trigger up by id (not by ref) so `close` can be handed to render-prop children.
  const close = useCallback(() => {
    setOpen(false);
    const button = document.getElementById(triggerId);
    if (button) focusAfterClose(button, openedFrom.get(button) ?? null);
  }, [triggerId]);

  // Optional page-wide hotkey (e.g. "?").
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      // a letter either case (Caps Lock, Shift); a key another handler took first is left to it
      const hit = /^[a-z]$/i.test(hotkey) ? e.key.toLowerCase() === hotkey.toLowerCase() : e.key === hotkey;
      if (!hit || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.defaultPrevented || isTypingTarget(e.target)) return;
      // Hidden trigger (e.g. ShortcutsHelp on touch devices): nothing to anchor to.
      if (!buttonRef.current || buttonRef.current.offsetParent === null) return;
      e.preventDefault();
      if (panelRef.current) return close();
      openedFrom.set(buttonRef.current, focusNow());
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hotkey, close]);

  // While open: focus the panel, close on outside pointer down, lock body scroll for the phone bottom sheet.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      const t = e.target;
      if (wrapRef.current && t instanceof Node && !wrapRef.current.contains(t) && !panelRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    const sheet = typeof window.matchMedia === 'function' && window.matchMedia(PHONE_QUERY).matches;
    const prevOverflow = document.body.style.overflow;
    if (sheet) document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('pointerdown', onDown);
      if (sheet) document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Anchored panel (≥ 600px): keep it inside what can be seen. Lined up with an edge of its trigger, it could run past
  // the window or past a panel that clips it (a trigger near the left of the town's talk panel lost half its panel).
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    const place = () => {
      panel.style.translate = '';
      panel.style.maxWidth = '';
      panel.style.minWidth = '';
      if (typeof window.matchMedia === 'function' && window.matchMedia(PHONE_QUERY).matches) return; // bottom sheet
      const span = visibleSpan(panel);
      const room = span.right - span.left;
      // the page is zoomed on a wide window (src/index.css): rects are the window's pixels, styles the page's
      const zoom = (panel as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom || 1;
      let r = panel.getBoundingClientRect();
      if (r.width > room && room > 0) {
        panel.style.maxWidth = `${room / zoom}px`;
        panel.style.minWidth = '0';
        r = panel.getBoundingClientRect();
      }
      const dx = shiftInto(r.left, r.right, span);
      if (dx !== 0) panel.style.translate = `${Math.round(dx / zoom)}px 0`;
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open]);

  const body = typeof children === 'function' ? children(close) : children;
  const toBody = open && sheetToBody && typeof window.matchMedia === 'function' && window.matchMedia(PHONE_QUERY).matches;
  const foot = typeof footer === 'function' ? footer(close) : footer;

  const sheet = open ? (
    <>
      <div className="popover-backdrop" aria-hidden="true" onClick={close} />
      <div
        id={panelId}
        ref={panelRef}
        className={'popover-panel' + (align === 'start' ? ' is-start' : '') + (panelClassName ? ' ' + panelClassName : '')}
        role="dialog"
        data-floating=""
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            close();
          }
        }}
      >
        <div className="popover-head">
          <h2 id={titleId} className="popover-title">
            {title}
          </h2>
          <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label="Đóng" onClick={close}>
            <Icon icon={X} size={16} />
          </button>
        </div>
        {body}
        {foot && <div className="popover-foot">{foot}</div>}
      </div>
    </>
  ) : null;

  return (
    <div
      className={'popover' + (className ? ' ' + className : '')}
      ref={wrapRef}
      data-popover=""
      onBlur={(e) => {
        // Tabbing out of the popover closes it (a click elsewhere is handled by pointerdown).
        const to = e.relatedTarget;
        if (open && to instanceof Node && !e.currentTarget.contains(to) && !panelRef.current?.contains(to)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        id={triggerId}
        type="button"
        className={triggerClassName + ' popover-trigger'}
        aria-label={triggerLabel}
        title={triggerTitle}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onPointerDown={(e) => {
          pressed.current = e.pointerType === 'mouse' ? { from: focusNow() } : null;
        }}
        onClick={(e) => {
          if (open) return close();
          // a key press (detail 0) or a tap: back to the trigger. A tap never brings the phone's keyboard up again.
          openedFrom.set(e.currentTarget, e.detail > 0 && pressed.current ? pressed.current.from : e.currentTarget);
          setOpen(true);
        }}
      >
        {trigger}
      </button>
      {open && (toBody ? createPortal(<div className="popover" data-popover="">{sheet}</div>, document.body) : sheet)}
    </div>
  );
}
