// The keys the panels and the stage take (owner, 2026-11-29): Enter goes on after an answer wherever the keyboard is
// (talkKeys.ts), and walking works whenever no sheet is open and the keyboard is not in a field (stageKeys.ts).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BLOCKING, SIDE_PANEL, stageTakesKey, type StageKey } from './stageKeys';
import { enterGoesOnFor, ignoredKeyTarget } from './talkKeys';

describe('Enter after an answer (talkKeys enterGoesOnFor)', () => {
  it('goes on from a listen button that kept the focus, the page, a link; not from a field being typed in', () => {
    expect(enterGoesOnFor({ tag: 'BUTTON', editable: false, inPopover: false })).toBe(true);
    expect(enterGoesOnFor({ tag: 'A', editable: false, inPopover: false })).toBe(true);
    expect(enterGoesOnFor(null)).toBe(true);
    expect(enterGoesOnFor({ tag: 'INPUT', editable: false, inPopover: false })).toBe(false);
    expect(enterGoesOnFor({ tag: 'TEXTAREA', editable: false, inPopover: false })).toBe(false);
    expect(enterGoesOnFor({ tag: 'DIV', editable: true, inPopover: false })).toBe(false);
    expect(enterGoesOnFor({ tag: 'BUTTON', editable: false, inPopover: true })).toBe(false);
  });
});

describe('a key that is not the panel’s (talkKeys ignoredKeyTarget)', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('is one in a dialog, except the sheet the panel itself sits in', () => {
    class El {
      tagName = 'BUTTON';
      isContentEditable = false;
      over: Record<string, unknown>;
      constructor(over: Record<string, unknown>) {
        this.over = over;
      }
      closest(sel: string) {
        return this.over[sel] ?? null;
      }
    }
    vi.stubGlobal('HTMLElement', El);
    const panel = {} as Element;
    const sheet = { contains: (x: unknown) => x === panel };
    const inSheet = new El({ '[role="dialog"]': sheet }) as unknown as EventTarget;
    const inMap = new El({ '[role="dialog"]': { contains: () => false } }) as unknown as EventTarget;
    const inPopover = new El({ '[data-popover]': {}, '[role="dialog"]': sheet }) as unknown as EventTarget;
    expect([inSheet, inMap, inPopover].map((t) => ignoredKeyTarget(t))).toEqual([true, true, true]);
    expect([inSheet, inMap, inPopover].map((t) => ignoredKeyTarget(t, panel))).toEqual([false, true, true]);
    expect(ignoredKeyTarget(new El({}) as unknown as EventTarget, panel)).toBe(false);
  });
});

describe('the stage’s keys (stageKeys stageTakesKey)', () => {
  const k = (over: Partial<StageKey>): StageKey => ({ code: 'ArrowUp', down: true, mod: false, typing: false, sheet: false, onControl: false, ...over });
  it('walks with the keyboard on a HUD button (after a click on it), on the page, on the stage', () => {
    expect(stageTakesKey(k({ onControl: true }))).toBe(true);
    expect(stageTakesKey(k({ code: 'KeyW', onControl: true }))).toBe(true);
    expect(stageTakesKey(k({ code: 'KeyE' }))).toBe(true);
  });
  it('Enter and Space on a control are that control’s; elsewhere the stage’s', () => {
    expect(stageTakesKey(k({ code: 'Space', onControl: true }))).toBe(false);
    expect(stageTakesKey(k({ code: 'Enter', onControl: true }))).toBe(false);
    expect(stageTakesKey(k({ code: 'Space' }))).toBe(true);
  });
  it('not while typing, with a sheet open or with Ctrl / Alt / ⌘; a key let go always reaches it', () => {
    expect(stageTakesKey(k({ typing: true }))).toBe(false);
    expect(stageTakesKey(k({ sheet: true }))).toBe(false);
    expect(stageTakesKey(k({ mod: true }))).toBe(false);
    expect(stageTakesKey(k({ down: false, sheet: true, typing: true }))).toBe(true);
  });
  it('a floating bubble, card or HUD popover (data-floating) is never counted as a sheet', () => {
    expect(BLOCKING).toContain(':not([data-floating])');
  });
  it('the vehicle radio beside the moving town (a side panel): the town keeps the driving keys, the panel Enter / Space', () => {
    // (the radio's frame is floating: no sheet, no typing; scenes/rideRadio.ts)
    for (const code of ['ArrowUp', 'ArrowLeft', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'KeyE']) {
      expect(stageTakesKey(k({ code, sidePanel: true }))).toBe(true);
      expect(stageTakesKey(k({ code, sidePanel: true, onControl: true }))).toBe(true);
    }
    // Enter goes on after an answer even with the keyboard on the town: never "get off" under the radio
    expect(stageTakesKey(k({ code: 'Enter', sidePanel: true }))).toBe(false);
    expect(stageTakesKey(k({ code: 'Space', sidePanel: true }))).toBe(false);
    expect(stageTakesKey(k({ code: 'Enter', down: false, sidePanel: true }))).toBe(true);
    expect(SIDE_PANEL).toContain('[data-floating]');
  });
});
