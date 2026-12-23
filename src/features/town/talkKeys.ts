// Shared by the two conversation panels (Conversation: the quick chat, Episode: "Chuyện ở thị trấn").

import { inOpenPopover } from '../../components/popoverFocus';
import { escInField } from './panelKeys';

/** The camera needs a moment to reach the resident before they speak. */
export const SPEAK_DELAY_MS = 700;

/** A key pressed in a field, an open popover or a dialog is not the panel's; `own`: a panel that sits in a dialog itself (an activity's sheet). */
export function ignoredKeyTarget(t: EventTarget | null, own: Element | null = null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  if (t.isContentEditable) return true;
  const tag = t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (inOpenPopover(t)) return true;
  const dialog = t.closest('[role="dialog"]');
  return !!dialog && !(own && dialog.contains(own));
}

/** Esc leaves the talk; in the typed line's field, where the screen put the cursor by itself, as panelKeys escInField says. */
export function escLeavesTalk(e: KeyboardEvent, leave: () => void): void {
  if (e.key !== 'Escape') return;
  const panel = e.target instanceof HTMLElement ? e.target.closest<HTMLElement>('.town-talk') : null;
  const field = escInField(e, panel);
  if (!field && ignoredKeyTarget(e.target)) return;
  e.preventDefault();
  if (field === 'box') panel?.focus({ preventScroll: true });
  else leave();
}

/** What Enter needs to know of where the keyboard is (a field being typed in, a popover). */
export interface EnterTarget {
  tag: string;
  editable: boolean;
  inPopover: boolean;
  /** Tab went to this control: its Enter is its own. */
  tabbed?: boolean;
}

// The control Tab went to, while it has the keyboard. One clicked with the mouse or focused by the screen is not it, nor
// is it any more once an answer is picked by its number.
let byTab = false;
let tabbed: EventTarget | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    byTab = e.key === 'Tab';
    if (/^[1-9]$/.test(e.key)) tabbed = null;
  }, true);
  window.addEventListener('pointerdown', () => {
    byTab = false;
    tabbed = null;
  }, true);
  window.addEventListener('focusin', (e) => {
    tabbed = byTab || e.target === tabbed ? e.target : null;
    byTab = false;
  }, true);
}

/**
 * After an answer, Enter goes on to the next line wherever the keyboard is: a listen button clicked with the mouse keeps
 * the focus, and Enter played the line again (owner, 2026-11-29). Not in a field being typed in (Enter is the field's: a
 * typed line's check), a popover, or on a control reached with Tab (pressing it is what Enter is for there). Space stays
 * the focused button's own.
 */
export function enterGoesOnFor(t: EnterTarget | null): boolean {
  if (!t) return true;
  if (t.editable || t.inPopover || t.tabbed) return false;
  return t.tag !== 'INPUT' && t.tag !== 'TEXTAREA' && t.tag !== 'SELECT';
}

/** enterGoesOnFor for a key event's target. */
export function enterGoesOn(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return true;
  return enterGoesOnFor({ tag: target.tagName, editable: target.isContentEditable, inPopover: !!target.closest('[data-popover]'), tabbed: target === tabbed && !!target.closest('button:not(:disabled), a, summary') });
}
