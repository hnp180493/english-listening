// Which keys the stage takes (walking: arrows, WASD, Shift, E; the map: M): whenever no sheet is open and the keyboard
// is not in a field (owner, 2026-11-29: "nhiều lúc bấm phím di chuyển không ăn, phải click ra chỗ bất kỳ"). A greeting's
// bubble and the card of an order in hand pop up over the stage as small floating things, not sheets: they carried
// role="dialog", so every key was refused while one showed, and the keyboard left on one of their buttons stayed
// refused until a click elsewhere. They are marked `data-floating` and never count as an open sheet.

/**
 * A sheet or a modal that has the keyboard (a floating bubble / card / HUD popover is not one). Popovers use
 * role="dialog" but carry data-floating so WASD still walks (owner 2026-12-01: Việc hôm nay open → still move). A job's
 * notebook is a region that holds the city still (`data-holds-town`): M opened the map over it, G got off the vehicle.
 */
export const BLOCKING = '[role="dialog"]:not([data-floating]), dialog[open], [aria-modal="true"]:not([data-floating]), [data-holds-town]';

/** What the stage needs to know of a key press. */
export interface StageKey {
  code: string;
  down: boolean;
  /** Ctrl, Alt or ⌘ held. */
  mod: boolean;
  /** The keyboard is in a field or a real sheet (isTypingTarget). */
  typing: boolean;
  /** A sheet or a modal is open somewhere (blockingOpen). */
  sheet: boolean;
  /** The keyboard is on a control of the page (a HUD button reached with Tab): Enter and Space are that control's. */
  onControl: boolean;
  /**
   * A panel beside the moving town is open (the vehicle's radio: scenes/rideRadio.ts, SIDE_PANEL): Enter and Space are
   * its own (Enter goes on after an answer wherever the keyboard is), never "get off" even with the keyboard on the town.
   */
  sidePanel?: boolean;
}

/** A panel open beside the town that still moves (the vehicle's radio): floating, but Enter / Space are its own. */
export const SIDE_PANEL = '[data-floating][data-side-panel]';

/** Whether the stage takes the key (walks, uses, opens the map). A key let go always reaches it (nothing stays held). */
export function stageTakesKey(k: StageKey): boolean {
  if (k.down && (k.mod || k.typing || k.sheet)) return false;
  if ((k.code === 'Enter' || k.code === 'Space') && (k.onControl || (k.down && k.sidePanel))) return false;
  return true;
}

/** A side panel (SIDE_PANEL) is open. */
export function sidePanelOpen(): boolean {
  return !!document.querySelector(SIDE_PANEL);
}

/**
 * The keyboard is in a field, a real sheet, or a group that uses the arrows itself. A HUD popover (data-popover)
 * is not typing: focus lands on its panel, and walking must keep working.
 */
export function isTypingTarget(target: EventTarget | null): boolean {
  const el = target instanceof HTMLElement ? target : null;
  if (!el) return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return !!el.closest(`${BLOCKING}, [role="radiogroup"], [role="tablist"], [role="listbox"], [role="menu"], [role="slider"]`);
}

/** A sheet or a modal is open (a floating bubble or card does not count). */
export function blockingOpen(): boolean {
  return !!document.querySelector(BLOCKING);
}
