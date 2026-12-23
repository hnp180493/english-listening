// Small shared constants for the dictation UI.

import { TAP_GUARD_MS } from '../../components/session/tapGuard';

/**
 * After a check (or an answer picked), Enter / "câu tiếp" is ignored for this long, so one stray double-hit does not
 * skip the result. A HELD key never gets through anyway: every caller drops `e.repeat`. Short on purpose: it was
 * 450 ms, and a quick Enter right after the check (the owner's, 2026-12-06: "enter không có tác dụng, phải enter lần
 * nữa") fell inside it and did nothing.
 */
export const NEXT_GUARD_MS = 150;

/** True when "câu tiếp" asked at `now` comes too soon after the check at `checkedAt` (0 = not checked: never). */
export function tooSoonAfterCheck(checkedAt: number, now: number): boolean {
  return checkedAt > 0 && now - checkedAt < NEXT_GUARD_MS;
}

/**
 * The dock puts "Câu tiếp" where "Kiểm tra" was: the second tap of a double tap would skip the result unread. Only a
 * tap or a click waits this long (`detail` > 0: a real pointer); a key keeps the short guard above.
 */
export { TAP_GUARD_MS };

/** For the onClick of "Câu tiếp": true when this click comes too soon after the check. */
export function clickTooSoon(checkedAt: number, now: number, detail: number): boolean {
  return checkedAt > 0 && now - checkedAt < (detail > 0 ? TAP_GUARD_MS : NEXT_GUARD_MS);
}

export const LEVEL_LABEL: Record<number, string> = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' };

/** Topic filter value meaning "my own sentences". */
export const MINE_TOPIC = '__mine__';
