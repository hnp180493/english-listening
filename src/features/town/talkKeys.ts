// Shared by the two conversation panels (Conversation: the quick chat, Episode: "Chuyện ở thị trấn").

/** The camera needs a moment to reach the resident before they speak. */
export const SPEAK_DELAY_MS = 700;

/** A key pressed in a field, a popover or a dialog is not the panel's; `own`: a panel that sits in a dialog itself (an activity's sheet). */
export function ignoredKeyTarget(t: EventTarget | null, own: Element | null = null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  if (t.isContentEditable) return true;
  const tag = t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (t.closest('[data-popover]')) return true;
  const dialog = t.closest('[role="dialog"]');
  return !!dialog && !(own && dialog.contains(own));
}

/** What Enter needs to know of where the keyboard is (a field being typed in, a popover). */
export interface EnterTarget {
  tag: string;
  editable: boolean;
  inPopover: boolean;
}

/**
 * After an answer, Enter goes on to the next line wherever the keyboard is: a listen button clicked with the mouse keeps
 * the focus, and Enter played the line again (owner, 2026-11-29). Not in a field being typed in (Enter is the field's: a
 * typed line's check) or a popover. Space stays the focused button's own.
 */
export function enterGoesOnFor(t: EnterTarget | null): boolean {
  if (!t) return true;
  if (t.editable || t.inPopover) return false;
  return t.tag !== 'INPUT' && t.tag !== 'TEXTAREA' && t.tag !== 'SELECT';
}

/** enterGoesOnFor for a key event's target. */
export function enterGoesOn(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return true;
  return enterGoesOnFor({ tag: target.tagName, editable: target.isContentEditable, inPopover: !!target.closest('[data-popover]') });
}
