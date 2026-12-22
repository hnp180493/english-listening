// Nhắn tin on a phone: a long press on a message copies its text (owner, 2026-12-21: "cho chế độ điện thoại thì nhấn
// im là copy text ở chat đi"). One listener set on the message list; an element that can be copied carries its text in
// `data-copy` (their bubbles, the learner's, the fixed sentence in the dot's card). Touch and pen only: with a mouse the text is selected
// and copied the usual way. A press that moves (a scroll) or that the browser cancels copies nothing, and a press on a
// button inside a bubble (the dot) stays that button's. The tracker here is plain logic over pointer events (tested in
// longPress.test.ts); useLongPressCopy wires it to React and the clipboard.

import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react';
import { copyText } from '../../core/clipboard';

/** How long a finger rests on a message before its text is copied. */
export const HOLD_MS = 450;
/** Moving further than this (px) is a scroll, not a press. */
export const SLOP_PX = 10;
/** A click this soon after a held press is the press's own click: swallowed, so it does not also tap. */
const CLICK_AFTER_MS = 600;

/** Inside one of these the press belongs to the control, not to the message. */
const CONTROLS = 'button, a, input, textarea, select, summary, [role="button"]';
const COPYABLE = '[data-copy]';

/** The part of a DOM element the tracker uses (a fake in the tests). */
export interface PressNode {
  closest(selector: string): PressNode | null;
  getAttribute(name: string): string | null;
}

/** The part of a pointer event the tracker uses. */
export interface PressPointer {
  pointerType: string;
  pointerId: number;
  clientX: number;
  clientY: number;
  isPrimary?: boolean;
  target: unknown;
}

/** The message a press landed on and its text, or null (a control, empty text, outside any message). */
export function copySource(target: unknown): { el: PressNode; text: string } | null {
  const node = target as PressNode | null;
  if (!node || typeof node.closest !== 'function') return null;
  if (node.closest(CONTROLS)) return null;
  const el = node.closest(COPYABLE);
  const text = el?.getAttribute('data-copy')?.trim();
  return el && text ? { el, text } : null;
}

export interface LongPressOptions {
  /** The press was held: copy `text`. */
  onHold: (el: PressNode, text: string) => void;
  holdMs?: number;
  slop?: number;
  now?: () => number;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
}

export interface LongPress {
  down(e: PressPointer): void;
  move(e: PressPointer): void;
  /** The finger lifted: true when that press had been held (its text was copied). */
  up(e: PressPointer): boolean;
  cancel(): void;
  /** The browser's own long-press menu: kept away from a message, and taken as the hold when it comes first. */
  contextMenu(target: unknown): boolean;
  /** A click: true when it is the held press's own click and should be swallowed. */
  click(): boolean;
}

interface Press {
  id: number;
  x: number;
  y: number;
  el: PressNode;
  text: string;
  held: boolean;
  timer: unknown;
}

export function createLongPress(opts: LongPressOptions): LongPress {
  const holdMs = opts.holdMs ?? HOLD_MS;
  const slop = opts.slop ?? SLOP_PX;
  const now = opts.now ?? (() => Date.now());
  const setTimer = opts.setTimer ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
  const clearTimer = opts.clearTimer ?? ((h: unknown) => clearTimeout(h as ReturnType<typeof setTimeout>));
  let press: Press | null = null;
  /** Until when a click is the held press's own (0: none). */
  let swallowUntil = 0;

  const hold = (p: Press) => {
    if (p.held) return;
    p.held = true;
    opts.onHold(p.el, p.text);
  };
  const end = () => {
    if (press) clearTimer(press.timer);
    press = null;
  };

  return {
    down(e) {
      end();
      if (e.pointerType === 'mouse' || e.isPrimary === false) return;
      const src = copySource(e.target);
      if (!src) return;
      const p: Press = { id: e.pointerId, x: e.clientX, y: e.clientY, el: src.el, text: src.text, held: false, timer: null };
      p.timer = setTimer(() => {
        if (press === p) hold(p);
      }, holdMs);
      press = p;
    },
    move(e) {
      if (!press || e.pointerId !== press.id || press.held) return;
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > slop) end();
    },
    up(e) {
      if (!press || e.pointerId !== press.id) return false;
      const held = press.held;
      end();
      if (held) swallowUntil = now() + CLICK_AFTER_MS;
      return held;
    },
    cancel() {
      end();
    },
    contextMenu(target) {
      if (press) {
        hold(press);
        return true;
      }
      // the menu after a press that already ended (lifted, or cancelled by the browser) on a message
      return now() < swallowUntil && copySource(target) !== null;
    },
    click() {
      if (now() >= swallowUntil) return false;
      swallowUntil = 0;
      return true;
    },
  };
}

/** A copied message's bubble lights up this long. */
const LIT_MS = 700;

/** What one message list's long presses share: the tracker, and a copy that waits for the finger to lift. */
interface CopyKit {
  press: LongPress;
  /** Text whose copy failed during the press: tried again when the finger lifts. */
  retry: string | null;
  /** A finger is on the list. */
  touching: boolean;
}

function makeKit(report: { current: (ok: boolean) => void }): CopyKit {
  const kit: CopyKit = {
    retry: null,
    touching: false,
    press: createLongPress({
      onHold(el, text) {
        const node = el as unknown as HTMLElement;
        node.classList?.add('is-held');
        window.setTimeout(() => node.classList?.remove('is-held'), LIT_MS);
        try {
          navigator.vibrate?.(12);
        } catch {
          // no vibration: the note says it
        }
        kit.retry = null;
        void copyText(text).then((ok) => {
          if (ok) report.current(true);
          else if (kit.touching) kit.retry = text;
          else report.current(false);
        });
      },
    }),
  };
  return kit;
}

/**
 * The pointer handlers for the message list: a long press copies the message under the finger, then `onCopied(ok)`
 * (the "Đã chép" note). Chrome on Android lets a page write the clipboard during the press; a browser that only allows
 * it once the finger lifts (a user gesture) gets a second try then.
 */
export function useLongPressCopy(onCopied: (ok: boolean) => void) {
  const report = useRef(onCopied);
  useEffect(() => {
    report.current = onCopied;
  });
  const kitRef = useRef<CopyKit | null>(null);
  // made on the first press (in a handler, never while rendering)
  const kit = () => (kitRef.current ??= makeKit(report));
  useEffect(() => () => kitRef.current?.press.cancel(), []);
  return {
    onPointerDown: (e: PointerEvent) => {
      const k = kit();
      k.touching = e.pointerType !== 'mouse';
      k.press.down(e);
    },
    onPointerMove: (e: PointerEvent) => kitRef.current?.press.move(e),
    onPointerUp: (e: PointerEvent) => {
      const k = kitRef.current;
      if (!k) return;
      k.touching = false;
      if (!k.press.up(e) || k.retry === null) return;
      const text = k.retry;
      k.retry = null;
      void copyText(text).then((ok) => report.current(ok));
    },
    onPointerCancel: () => {
      const k = kitRef.current;
      if (!k) return;
      k.touching = false;
      k.press.cancel();
      // the browser took the press over before the copy could be tried again
      if (k.retry !== null) {
        k.retry = null;
        report.current(false);
      }
    },
    onContextMenu: (e: MouseEvent) => {
      if (kitRef.current?.press.contextMenu(e.target)) e.preventDefault();
    },
    onClickCapture: (e: MouseEvent) => {
      if (!kitRef.current?.press.click()) return;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}
