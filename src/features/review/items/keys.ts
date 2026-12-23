import { inOpenPopover } from '../../../components/popoverFocus';
import { keepHeld } from '../../../components/useShortcuts';

/**
 * Keys that are not the card's: held or with a modifier, typed into a field, or pressed inside a menu, a dialog or the
 * nav. Nor one that was already used: the digit that graded the card before mounts this one while it is still on its way.
 */
export function ignoreKey(e: KeyboardEvent): boolean {
  const t = e.target;
  if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return true;
  if (t instanceof HTMLElement && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return true;
  if (t instanceof Element && (inOpenPopover(t) || t.closest('nav, [role="dialog"], [role="menu"]'))) return true;
  return !!document.querySelector('[aria-modal="true"]');
}

/** The grade a digit gives (0 to 3), its press used up; -1 for any other key. */
export function gradeKey(e: KeyboardEvent): number {
  const i = ['1', '2', '3', '4'].indexOf(e.key);
  if (i >= 0) {
    e.preventDefault();
    keepHeld(e);
  }
  return i;
}
