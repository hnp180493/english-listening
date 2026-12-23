/** Keys that are not the card's: held or with a modifier, typed into a field, or pressed inside a menu, a dialog or the nav. */
export function ignoreKey(e: KeyboardEvent): boolean {
  const t = e.target;
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return true;
  if (t instanceof HTMLElement && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return true;
  if (t instanceof Element && t.closest('[data-popover], nav, [role="dialog"], [role="menu"]')) return true;
  return !!document.querySelector('[aria-modal="true"]');
}
