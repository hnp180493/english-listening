// What the town page and the city page share round their stage: the day / night theme, the phone checks and "Toàn
// màn hình" (moved out of TownPage.tsx when the city came, 2026-11-25).

import { skyNow } from '../../core/town/skyNow';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SafeInsets, TownTheme } from './engine/stage';
import { inertOutside } from './inertOutside';

/**
 * Day or night in the town, for what is drawn in 2D (the map, the overlay's colours): the GAME's clock
 * (core/town/sky.ts, a day in 48 real minutes), not the app's light or dark theme as it was until 2026-11-26.
 */
export function useTownTheme(): TownTheme {
  const [night, setNight] = useState(() => skyNow().night > 0.5);
  useEffect(() => {
    const id = window.setInterval(() => setNight(skyNow().night > 0.5), 2000);
    return () => window.clearInterval(id);
  }, []);
  return night ? 'night' : 'day';
}

/** A sheet that covers the whole width (a phone): buying closes it so the new thing can be seen. */
export function narrowStage(): boolean {
  try {
    return window.matchMedia('(max-width: 720px)').matches;
  } catch {
    return false;
  }
}

/** A phone (a narrow screen held in the hand): the town is a game there, it takes the whole screen. */
export function phoneScreen(): boolean {
  try {
    return window.matchMedia('(max-width: 720px) and (pointer: coarse)').matches;
  } catch {
    return false;
  }
}

type KeyboardLock = { lock?: (keys: string[]) => Promise<void>; unlock?: () => void };
const keyboardOf = (): KeyboardLock | undefined => (typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { keyboard?: KeyboardLock }).keyboard);

/**
 * The browser's real full screen may be asked for: where Esc can be kept for the page (Keyboard Lock), or on a phone
 * (no Esc key; the bars matter there). Elsewhere (Firefox, Safari on a computer) the browser always leaves its full
 * screen on Esc, whatever the page does (QA BUG-17, 2026-11-28): the overlay alone covers the window, so Esc stays the
 * game's; F11 still gives the browser's own full screen.
 */
export function realFullScreenOk(hasLock: boolean, phone: boolean): boolean {
  return hasLock || phone;
}

/** Keep Esc for the page in the browser's real full screen (Keyboard Lock API, Chromium only); a no-op elsewhere. */
function lockEsc(on: boolean): void {
  const kb = keyboardOf();
  try {
    if (on) kb?.lock?.(['Escape'])?.catch(() => undefined);
    else kb?.unlock?.();
  } catch {
    // not allowed here (an iframe, a policy): Esc stays the browser's
  }
}

/**
 * Full screen was chosen: kept for this session only (a visit of another page and back keeps it, a reload does not).
 * Null until the learner chooses: a phone starts in full screen (owner, 2026-11-24, on a OnePlus: "giao diện điện
 * thoại của game thị trấn lỏ vậy, có cách nào bật full màn hình không?"), a computer does not.
 */
let fullChosen: boolean | null = null;

/**
 * Ask the browser for real full screen on `el` when Esc can be kept (or on a phone). Overlay-only callers skip this.
 * Returns whether a request was started (the promise may still refuse without a user gesture).
 */
/** A request for real full screen is on its way: never two at once (the toggle and the restore after it both ask). */
let asking = false;

function askRealFull(el: HTMLElement, viaApi: { current: boolean }): boolean {
  if (!realFullScreenOk(typeof keyboardOf()?.lock === 'function', phoneScreen())) return false;
  if (asking || typeof el.requestFullscreen !== 'function' || !document.fullscreenEnabled || document.fullscreenElement) return false;
  viaApi.current = true;
  asking = true;
  el.requestFullscreen()
    .then(() => {
      asking = false;
      // keep Esc for the game where the browser lets us. If the lock is refused, real full screen STAYS (owner,
      // 2026-12-12: "sao full màn hình mà không thật sự full màn hình?"): Esc then only takes the browser's bars
      // away, the overlay stays (clearFullOnBrowserExit), and the next tap on the town asks again.
      lockEsc(true);
    })
    .catch(() => {
      asking = false;
      // refused (no user gesture, a policy): the overlay alone does the job
      viaApi.current = false;
    });
  return true;
}

/**
 * Whether a `fullscreenchange` that left full screen should clear the session choice.
 * Never: Esc is the game's, and the browser leaving its real full screen must not shrink the overlay
 * (owner, 2026-11-26 and 2026-12-12). F11 and the HUD button clear it. A torn-down stage (town ↔ city)
 * also keeps the choice, so the next stage restores.
 */
export function clearFullOnBrowserExit(_el?: HTMLElement | null): boolean {
  return false;
}

/**
 * After "Toàn màn hình" (or leaving it) the keyboard should be the town's. The button that was clicked sits inside
 * the stage, so it kept the focus: Space then pressed it again and left full screen (owner, 2026-12-12). A field
 * or an open panel keeps the keyboard; a HUD button does not.
 */
export function townTakesKeys(active: { inside: boolean; canvas: boolean; field: boolean; panel: boolean; hud: boolean } | null): boolean {
  if (!active || !active.inside) return true;
  if (active.canvas || active.field || active.panel) return false;
  return active.hud;
}

function focusBits(active: Element | null, stage: HTMLElement) {
  if (!(active instanceof HTMLElement) || !stage.contains(active)) return null;
  const tag = active.tagName;
  return {
    inside: true,
    canvas: tag === 'CANVAS',
    field: active.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT',
    // (an open popover too: the settings, the people; taking the keys from it closed it)
    panel: !!active.closest('.town-talk, .town-build, [role="dialog"]:not([data-floating]), [data-popover] [role="dialog"]'),
    hud: !!active.closest('.town-hud-btns'),
  };
}

/** A tap on the town's own canvas (the ground, the people), not on the HUD, a panel or a popover. */
export function tapOnTown(target: EventTarget | null): boolean {
  return !!target && (target as { tagName?: string }).tagName === 'CANVAS';
}

function giveTownTheKeys(el: HTMLElement | null): void {
  if (!el || typeof document === 'undefined') return;
  // the first canvas is the sky, which cannot take the keyboard; the town's own canvas can
  const canvas = el.querySelector<HTMLElement>('canvas.town-stage-canvas');
  if (!canvas || !townTakesKeys(focusBits(document.activeElement, el))) return;
  canvas.focus({ preventScroll: true });
}

/**
 * "Toàn màn hình": the stage covers the whole window. The Fullscreen API when the browser has it for an element
 * (it also hides the browser's bars), and in any case a fixed overlay through CSS (`is-full`), which is all an
 * iPhone gets. Esc is the game's (owner, 2026-11-26: "esc là để tắt các action, còn muốn tắt full màn hình thì nhấn
 * f11"): it closes a talk or a panel and never leaves; F11 or the HUD's button leaves. The browser would leave its
 * real full screen on Esc by itself, so Esc is held for the page with the Keyboard Lock API (Chrome, Edge: holding Esc
 * still leaves, the browser says so); a computer's browser without it (Firefox, Safari) gets the overlay only
 * (realFullScreenOk), so Esc never leaves there either.
 *
 * Town ↔ Westbay remounts the stage (TownPage / CityPage). The browser drops full screen when that element goes away;
 * the session choice stays, the new stage puts the overlay back and asks for real full screen again (may need a tap
 * if the gesture from the bus ride has expired). `stageKey`: the stage's own React key where the page remounts it while
 * it stays open (Westbay, a new guest): what hangs on the stage's element is done again on the new one.
 */
export function useFullStage(box: () => HTMLElement | null, stageKey = ''): { full: boolean; toggle: () => void } {
  const [full, setFull] = useState(() => fullChosen ?? phoneScreen());
  const viaApi = useRef(false);

  const set = useCallback(
    (on: boolean) => {
      fullChosen = on;
      setFull(on);
      const el = box();
      if (on) {
        if (el) askRealFull(el, viaApi);
      } else if (document.fullscreenElement) {
        viaApi.current = false;
        lockEsc(false);
        document.exitFullscreen().catch(() => undefined);
      }
      // the click left the keyboard on the button; Space must walk / act, not press it again
      giveTownTheKeys(el);
    },
    [box],
  );
  const toggle = useCallback(() => set(!(fullChosen ?? phoneScreen())), [set]);

  // restore after a remount (bus to Westbay / back): preference stayed, stage element is new
  useEffect(() => {
    if (!full) return;
    const state = { n: 0, id: 0 };
    const tick = () => {
      const el = box();
      if (el) {
        askRealFull(el, viaApi);
        return;
      }
      if (++state.n > 60) return;
      state.id = requestAnimationFrame(tick);
    };
    state.id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(state.id);
  }, [full, box, stageKey]);

  // a phone in the overlay: its first tap on the town also asks the browser for real full screen (its own bars and the
  // phone's status bar go too); a browser only allows that from a tap, so it cannot happen when the page opens
  useEffect(() => {
    if (!full || !phoneScreen()) return;
    const el = box();
    if (!el || typeof el.requestFullscreen !== 'function' || !document.fullscreenEnabled) return;
    const onTap = () => {
      if (document.fullscreenElement) return;
      askRealFull(el, viaApi);
    };
    el.addEventListener('pointerup', onTap, { once: true });
    return () => el.removeEventListener('pointerup', onTap);
  }, [full, box, stageKey]);

  // the browser left its real full screen (Esc got through, or the lock was not ready): the overlay stays.
  // Esc closes a talk or a panel; F11 and the HUD button are what leave (owner, 2026-11-26, again 2026-12-12).
  useEffect(() => {
    const onChange = () => {
      if (document.fullscreenElement) {
        lockEsc(true);
        // the browser can put the keyboard back on the button that asked for full screen
        giveTownTheKeys(box());
        return;
      }
      lockEsc(false);
      viaApi.current = false;
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [box]);

  // real full screen dropped but the overlay is still on: the next tap ON THE TOWN ITSELF asks again (a tap is the
  // gesture it needs). Never a tap on a button or a panel: asking there resized the whole screen under the click, the
  // keyboard went back to the canvas and the popover it opened shut again; it looked like a reload (owner, 2026-12-12:
  // "không bấm được button setting? bấm xong nó cứ reload trang")
  useEffect(() => {
    if (!full) return;
    const el = box();
    if (!el) return;
    const onTap = (e: PointerEvent) => {
      if (document.fullscreenElement || !(fullChosen ?? false)) return;
      if (!tapOnTown(e.target)) return;
      askRealFull(el, viaApi);
    };
    el.addEventListener('pointerup', onTap);
    return () => el.removeEventListener('pointerup', onTap);
  }, [full, box, stageKey]);

  // F11 leaves full screen (Esc never does: it closes a talk or a panel, the game's own keys handle it)
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'F11' || e.defaultPrevented || e.repeat) return;
      // ours, not the browser's own F11 full screen on top
      e.preventDefault();
      set(false);
    };
    window.addEventListener('keydown', onKey);
    document.documentElement.classList.add('town-full-open');
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('town-full-open');
    };
  }, [full, set]);

  // the page under the overlay is still there: the keyboard and the screen reader stay in the town until it ends
  useEffect(() => {
    if (!full) return;
    const el = box();
    if (!el) return;
    const undo = inertOutside(el, document.body);
    giveTownTheKeys(el);
    return undo;
  }, [full, box, stageKey]);

  // leaving the page: unlock Esc. Do not force-exit or clear the choice while the learner still wants full screen —
  // the browser drops it when the element goes away; CityPage / TownPage restores from fullChosen.
  useEffect(
    () => () => {
      lockEsc(false);
      if (fullChosen) return;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    },
    [],
  );
  return { full, toggle };
}

/** The sheets drawn wide in the middle of a big stage (skin/skin.css). */
const WIDE_SHEETS = "[data-activity='gifts'], [data-activity='journal']";

export const NO_INSETS: SafeInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const sameInsets = (a: SafeInsets, b: SafeInsets) => a.top === b.top && a.right === b.right && a.bottom === b.bottom && a.left === b.left;

/**
 * What the game's own chrome covers on the stage, measured on the page: the counters along the top, the column of
 * buttons down the right edge of a phone, the main button at the bottom, and an open panel (the conversation at the
 * bottom or docked to the side, the build sheet). The stage keeps its name tags out of `safe` and centres what the
 * camera looks at in what is left of `panel`.
 */
export function useStageInsets(box: () => HTMLElement | null, key: string): { safe: SafeInsets; panel: { right: number; bottom: number } } {
  const [safe, setSafe] = useState<SafeInsets>(NO_INSETS);
  const [panel, setPanel] = useState({ right: 0, bottom: 0 });
  // phone only: while a talk / build panel is open, keep the largest inset seen (owner 2026-12-01: growing /
  // shrinking each step jerked the camera). Desktop follows the panel as before.
  const panelLatch = useRef<{ right: number; bottom: number } | null>(null);
  useLayoutEffect(() => {
    const stage = box();
    if (!stage) return;
    panelLatch.current = null;
    const measure = () => {
      const sr = stage.getBoundingClientRect();
      if (sr.width < 1) return;
      const next = { ...NO_INSETS };
      // the counters along the top count in a conversation too: the two people's heads must stay below them
      const level = stage.querySelector('.town-level')?.getBoundingClientRect();
      if (level && level.height > 0) next.top = Math.round(level.bottom - sr.top + 6);
      const coins = stage.querySelector('.town-hud-counts')?.getBoundingClientRect();
      if (coins && coins.height > 0) next.top = Math.max(next.top, Math.round(coins.bottom - sr.top + 6));
      const btns = stage.querySelector('.town-hud-btns')?.getBoundingClientRect();
      if (btns && btns.height > 0) {
        // a column down the right edge (a phone), or part of the top row
        if (btns.height > btns.width) next.right = Math.round(sr.right - btns.left + 6);
        else next.top = Math.max(next.top, Math.round(btns.bottom - sr.top + 6));
      }
      const prompt = stage.querySelector('.town-prompt .btn')?.getBoundingClientRect();
      if (prompt) next.bottom = Math.round(sr.bottom - prompt.top + 6);
      // Leo's first words: the player and Leo stand above the card, not under it
      const welcome = stage.querySelector('.town-welcome')?.getBoundingClientRect();
      if (welcome) next.bottom = Math.max(next.bottom, Math.round(sr.bottom - welcome.top + 6));
      setSafe((old) => (sameInsets(old, next) ? old : next));
      // (a wide sheet in the middle of the stage, Tiệm quà or Sổ tay, covers nearly all of it: the camera stays where it is)
      const found = stage.querySelector<HTMLElement>('.town-talk, .town-build');
      const open = found && !narrowStage() && found.matches(WIDE_SHEETS) ? null : found;
      let p = { right: 0, bottom: 0 };
      if (open) {
        const r = open.getBoundingClientRect();
        // docked to a side (starting right of the stage's first third, near its top) or along the bottom
        // (a talk's panel is always along the bottom; one full of words leaves the camera at least a third of the stage)
        const foot = !!open.closest('.game-talk') && !narrowStage();
        p = !foot && r.left - sr.left > sr.width * 0.3 && r.top - sr.top < sr.height * 0.3 ? { right: Math.round(sr.right - r.left + 12), bottom: 0 } : { right: 0, bottom: Math.min(Math.round(sr.bottom - r.top + 12), foot ? Math.round(sr.height * 0.66) : Infinity) };
        // (a break-up's sheet has one fixed height on a phone: no latch, or the taller sheet before it keeps the pair in a sliver)
        if (narrowStage() && !open.querySelector('.is-breakup')) {
          const held = panelLatch.current;
          if (held) p = { right: Math.max(held.right, p.right), bottom: Math.max(held.bottom, p.bottom) };
          panelLatch.current = p;
        } else {
          panelLatch.current = null;
        }
      } else {
        panelLatch.current = null;
      }
      setPanel((old) => (old.right === p.right && old.bottom === p.bottom ? old : p));
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(stage);
    const watched = stage.querySelectorAll('.town-hud, .town-talk, .town-build, .town-prompt, .town-welcome');
    watched.forEach((el) => ro?.observe(el));
    return () => ro?.disconnect();
  }, [box, key]);
  return { safe, panel };
}
