// The shared practice keys on a dictation exercise ("Cả câu", "Điền từ", Ôn tập's dictation cards): they work while
// the cursor is in the answer box (core/shortcuts.ts). "Rõ từng từ" only after the check (before, it would give the
// sentence away); "Bỏ qua" before the check, "câu tiếp" after it (with the same guard as Enter).
//
// Enter after the check is a window capture listener (not only the answer box): a click on a coloured annotation or
// "Nghe" moved focus off the input, and Enter then did nothing — the owner hit that on Ôn tập (2026-12-01).

import { useEffect, useRef, type RefObject } from 'react';
import { useShortcuts } from '../../components/useShortcuts';
import { tooSoonAfterCheck } from './constants';
import type { Player } from './usePlayer';

/** True when Enter should not mean "câu tiếp" (dialog, composing, a real type-in field that is not read-only). */
export function enterBlocked(e: Pick<KeyboardEvent, 'repeat' | 'isComposing' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey' | 'target'>): boolean {
  if (e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return true;
  const t = e.target;
  if (!(t instanceof Element)) return false;
  if (t.closest('[data-popover], [role="dialog"], [role="alertdialog"], [role="menu"], [data-no-shortcuts], .app-settings, .dict-mgr')) {
    return true;
  }
  if (t instanceof HTMLTextAreaElement) return !t.readOnly && !t.disabled;
  if (t instanceof HTMLInputElement) {
    // the checked answer box is read-only: Enter still means "câu tiếp"
    if (t.readOnly || t.disabled) return false;
    const type = (t.type || 'text').toLowerCase();
    if (type === 'button' || type === 'submit' || type === 'checkbox' || type === 'radio' || type === 'file') return false;
    return true;
  }
  if (t instanceof HTMLElement && t.isContentEditable) return true;
  return !!document.querySelector('[aria-modal="true"]');
}

/** A control that keeps its own Enter: a link, a fold, the grade the learner moved to with Tab, ×. */
const OWN_ENTER = 'a, summary, .link-btn, .sess-grades, .sess-exit';

// A control that was clicked keeps the focus but not Enter: after a click on "Hỏi AI" or a fold, Enter is still
// "Câu tiếp" (the owner's habit, 2026-12-01). Only one reached with Tab owns it.
let clicked: Element | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => (clicked = e.target instanceof Element ? e.target.closest(OWN_ENTER) : null), true);
  window.addEventListener('focusin', (e) => (clicked = clicked && e.target instanceof Node && clicked.contains(e.target) ? clicked : null), true);
}

/** True when Enter must do what the focused control says, not "câu tiếp". */
export function ownsEnter(target: EventTarget | null): boolean {
  const own = target instanceof Element ? target.closest(OWN_ENTER) : null;
  return !!own && own !== clicked;
}

export function useDictationKeys(o: {
  player: Player;
  rootRef: RefObject<HTMLElement | null>;
  /** The answer has been checked (time of the check in `checkedAtRef`). */
  checked: boolean;
  checkedAtRef: RefObject<number>;
  /** Show the hint; undefined when it is already shown (the key then does nothing). */
  hint?: () => void;
  onSkip: () => void;
  onNext: () => void;
}): void {
  const { player, checked } = o;
  useShortcuts(
    {
      replay: () => void player.play('normal', false),
      slow: () => void player.play('slow', false),
      chunks: () => void player.play('chunks', false),
      careful: () => (checked ? void player.play('careful', false) : false),
      hint: () => (!checked && o.hint ? o.hint() : false),
      skip: () => {
        if (!checked) return o.onSkip();
        if (tooSoonAfterCheck(o.checkedAtRef.current ?? 0, Date.now())) return;
        o.onNext();
      },
    },
    { root: o.rootRef },
  );

  // After the check: Enter anywhere (capture) → câu tiếp. The answer box alone used to own Enter; a click on a
  // coloured block stole focus and Enter stopped working.
  const nextRef = useRef(o.onNext);
  const atRef = useRef(o.checkedAtRef);
  useEffect(() => {
    nextRef.current = o.onNext;
    atRef.current = o.checkedAtRef;
  });
  useEffect(() => {
    if (!checked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || enterBlocked(e) || ownsEnter(e.target)) return;
      if (tooSoonAfterCheck(atRef.current.current ?? 0, Date.now())) return;
      e.preventDefault();
      e.stopPropagation();
      nextRef.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [checked]);
}
