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

/** Which map remembers full-screen for this tab session (town and Westbay must not share one choice). */
export type FullStagePlace = 'town' | 'city';

/**
 * Full screen was chosen per place: kept for this session only (another page and back keeps it, a reload does not).
 * Null until the learner chooses. Town: a phone starts full (owner, 2026-11-24); a computer does not. City
 * (Westbay): defaults on until they turn it off once this session — then that off is kept for later visits.
 *
 * Entering full on open only turns on the CSS overlay (`is-full`). The browser Fullscreen API still needs a tap
 * (desktop keeps the address bar until then; phones ask on the first pointerup, as below).
 */
const fullChosen: Record<FullStagePlace, boolean | null> = { town: null, city: null };

/** Default when this place has no choice yet this session. */
function fullDefault(_place: FullStagePlace, defaultOn?: boolean): boolean {
  if (defaultOn != null) return defaultOn;
  return phoneScreen();
}

export type UseFullStageOpts = {
  /** Which map's session choice to read/write. Default `town`. */
  place?: FullStagePlace;
  /** First visit this session when unset: Westbay passes true. */
  defaultOn?: boolean;
};

/** Whether full should be on when entering this place (session choice, else default). */
export function resolveFullOnEntry(place: FullStagePlace, defaultOn?: boolean): boolean {
  return fullChosen[place] ?? fullDefault(place, defaultOn);
}

/** Remember the learner's full-screen choice for this place until reload. */
export function rememberFullChosen(place: FullStagePlace, on: boolean): void {
  fullChosen[place] = on;
}

/** Test helper: clear both places' session choices (a reload of the page does the same). */
export function resetFullChosenForTests(): void {
  fullChosen.town = null;
  fullChosen.city = null;
}

/** Test helper: read the session choice for a place. */
export function peekFullChosenForTests(place: FullStagePlace): boolean | null {
  return fullChosen[place];
}

/**
 * "Toàn màn hình": the stage covers the whole window. The Fullscreen API when the browser has it for an element
 * (it also hides the browser's bars), and in any case a fixed overlay through CSS (`is-full`), which is all an
 * iPhone gets. Esc is the game's (owner, 2026-11-26: "esc là để tắt các action, còn muốn tắt full màn hình thì nhấn
 * f11"): it closes a talk or a panel and never leaves; F11 or the HUD's button leaves. The browser would leave its
 * real full screen on Esc by itself, so Esc is held for the page with the Keyboard Lock API (Chrome, Edge: holding Esc
 * still leaves, the browser says so); a computer's browser without it (Firefox, Safari) gets the overlay only
 * (realFullScreenOk), so Esc never leaves there either.
 */
export function useFullStage(box: () => HTMLElement | null, opts?: UseFullStageOpts): { full: boolean; toggle: () => void } {
  const place = opts?.place ?? 'town';
  const defaultOn = opts?.defaultOn;
  const [full, setFull] = useState(() => resolveFullOnEntry(place, defaultOn));
  const viaApi = useRef(false);

  const set = useCallback(
    (on: boolean) => {
      rememberFullChosen(place, on);
      setFull(on);
      const el = box();
      if (on) {
        const real = realFullScreenOk(typeof keyboardOf()?.lock === 'function', phoneScreen());
        if (real && el && typeof el.requestFullscreen === 'function' && document.fullscreenEnabled && !document.fullscreenElement) {
          viaApi.current = true;
          el.requestFullscreen()
            .then(() => lockEsc(true))
            .catch(() => {
              // refused (no user gesture, a policy): the overlay alone does the job
              viaApi.current = false;
            });
        }
      } else if (document.fullscreenElement) {
        viaApi.current = false;
        lockEsc(false);
        document.exitFullscreen().catch(() => undefined);
      }
    },
    [box, place],
  );
  const toggle = useCallback(() => set(!(fullChosen[place] ?? fullDefault(place, defaultOn))), [set, place, defaultOn]);

  // a phone in the overlay: its first tap on the town also asks the browser for real full screen (its own bars and the
  // phone's status bar go too); a browser only allows that from a tap, so it cannot happen when the page opens
  useEffect(() => {
    if (!full || !phoneScreen()) return;
    const el = box();
    if (!el || typeof el.requestFullscreen !== 'function' || !document.fullscreenEnabled) return;
    const onTap = () => {
      if (document.fullscreenElement) return;
      viaApi.current = true;
      el.requestFullscreen()
        .then(() => lockEsc(true))
        .catch(() => {
          viaApi.current = false;
        });
    };
    el.addEventListener('pointerup', onTap, { once: true });
    return () => el.removeEventListener('pointerup', onTap);
  }, [full, box]);

  // the browser left full screen by itself (its own Esc, a gesture): the overlay goes too
  useEffect(() => {
    const onChange = () => {
      if (document.fullscreenElement) return;
      lockEsc(false);
      if (viaApi.current) {
        viaApi.current = false;
        rememberFullChosen(place, false);
        setFull(false);
      }
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [place]);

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
    if (!el.contains(document.activeElement)) el.querySelector<HTMLElement>('canvas')?.focus({ preventScroll: true });
    return undo;
  }, [full, box]);

  // leaving the page leaves full screen (the overlay is gone with the stage)
  useEffect(
    () => () => {
      lockEsc(false);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    },
    [],
  );
  return { full, toggle };
}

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
      const status = stage.querySelector('.city-status')?.getBoundingClientRect();
      if (status && status.height > 0) next.top = Math.max(next.top, Math.round(status.bottom - sr.top + 6));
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
      const open = stage.querySelector<HTMLElement>('.town-talk, .town-build');
      let p = { right: 0, bottom: 0 };
      if (open) {
        const r = open.getBoundingClientRect();
        // docked to a side (starting right of the stage's first third, near its top) or along the bottom
        p = r.left - sr.left > sr.width * 0.3 && r.top - sr.top < sr.height * 0.3 ? { right: Math.round(sr.right - r.left + 12), bottom: 0 } : { right: 0, bottom: Math.round(sr.bottom - r.top + 12) };
        if (narrowStage()) {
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
