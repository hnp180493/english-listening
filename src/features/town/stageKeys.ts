// Which keys the stage takes (walking: arrows, WASD, Shift, E; the map: M): whenever no sheet is open and the keyboard
// is not in a field (owner, 2026-11-29: "nhiều lúc bấm phím di chuyển không ăn, phải click ra chỗ bất kỳ"). A greeting's
// bubble and the card of an order in hand pop up over the stage as small floating things, not sheets: they carried
// role="dialog", so every key was refused while one showed, and the keyboard left on one of their buttons stayed
// refused until a click elsewhere. They are marked `data-floating` and never count as an open sheet.

/** A sheet or a modal that has the keyboard (a floating bubble or card is not one). */
export const BLOCKING = '[role="dialog"]:not([data-floating]), dialog[open], [aria-modal="true"]';

/** What the stage needs to know of a key press. */
export interface StageKey {
  code: string;
  down: boolean;
  /** Ctrl, Alt or ⌘ held. */
  mod: boolean;
  /** The keyboard is in a field, a popover or a sheet (isTypingTarget). */
  typing: boolean;
  /** A sheet or a modal is open somewhere (blockingOpen). */
  sheet: boolean;
  /** The keyboard is on a control of the page (a HUD button reached with Tab): Enter and Space are that control's. */
  onControl: boolean;
}

/** Whether the stage takes the key (walks, uses, opens the map). A key let go always reaches it (nothing stays held). */
export function stageTakesKey(k: StageKey): boolean {
  if (k.down && (k.mod || k.typing || k.sheet)) return false;
  if ((k.code === 'Enter' || k.code === 'Space') && k.onControl) return false;
  return true;
}

/** The keyboard is in a field, a popover, a sheet or a group that uses the arrows itself. */
export function isTypingTarget(target: EventTarget | null): boolean {
  const el = target instanceof HTMLElement ? target : null;
  if (!el) return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return !!el.closest(`[data-popover], ${BLOCKING}, [role="radiogroup"], [role="tablist"], [role="listbox"], [role="menu"], [role="slider"]`);
}

/** A sheet or a modal is open (a floating bubble or card does not count). */
export function blockingOpen(): boolean {
  return !!document.querySelector(BLOCKING);
}
