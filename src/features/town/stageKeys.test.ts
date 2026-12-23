// The keys the panels and the stage take (owner, 2026-11-29): Enter goes on after an answer wherever the keyboard is
// (talkKeys.ts), and walking works whenever no sheet is open and the keyboard is not in a field (stageKeys.ts).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import JobNotebook from './jobs/JobNotebook';
import { escClosesPanel } from './panelKeys';
import { BLOCKING, SIDE_PANEL, stageTakesKey, type StageKey } from './stageKeys';
import { enterGoesOnFor, ignoredKeyTarget } from './talkKeys';

const drawnNotebook = () =>
  renderToStaticMarkup(createElement(JobNotebook, { entries: [], options: () => [], picks: {}, onPick: () => undefined, heard: {}, playing: false, onReplay: () => undefined, onFact: () => undefined, onGo: () => undefined, onClose: () => undefined } as unknown as Parameters<typeof JobNotebook>[0]));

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

describe('Enter on a control that has the keyboard (talkKeys enterGoesOn)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });
  /** A page with one listen button, one scrolling box and the module that watches how the keyboard got there. */
  const page = async () => {
    class El {
      tagName = 'BUTTON';
      isContentEditable = false;
      own: string;
      constructor(own: string) {
        this.own = own;
      }
      closest(sel: string) {
        return sel.split(', ').includes(this.own) ? this : null;
      }
    }
    const heard: Record<string, ((e: unknown) => void)[]> = {};
    vi.stubGlobal('HTMLElement', El);
    vi.stubGlobal('window', { addEventListener: (type: string, f: (e: unknown) => void) => (heard[type] ??= []).push(f) });
    vi.resetModules();
    const { enterGoesOn } = await import('./talkKeys');
    const tell = (type: string, e: object) => heard[type]?.forEach((f) => f(e));
    return { listen: new El('button:not(:disabled)'), box: new El('.scroll'), key: (key: string) => tell('keydown', { key }), press: (target: unknown) => tell('pointerdown', { target }), focus: (target: unknown) => tell('focusin', { target }), goesOn: (t: unknown) => enterGoesOn(t as EventTarget) };
  };

  it('goes on from one clicked with the mouse or focused by the screen; one reached with Tab keeps its Enter', async () => {
    const p = await page();
    p.press(p.listen);
    p.focus(p.listen);
    expect(p.goesOn(p.listen)).toBe(true);
    p.key('Tab');
    p.focus(p.listen);
    expect(p.goesOn(p.listen)).toBe(false);
    p.key('Enter');
    expect(p.goesOn(p.listen), 'pressed again').toBe(false);
    p.focus(p.box);
    p.focus(p.listen);
    expect(p.goesOn(p.listen), 'put there by the screen').toBe(true);
  });

  it('an answer picked by its number, or a click on it, takes Enter back; so does a box that only scrolls', async () => {
    const p = await page();
    p.key('Tab');
    p.focus(p.listen);
    p.key('2');
    expect(p.goesOn(p.listen)).toBe(true);
    p.key('Tab');
    p.focus(p.listen);
    p.press(p.listen);
    expect(p.goesOn(p.listen)).toBe(true);
    p.key('Tab');
    p.focus(p.box);
    expect(p.goesOn(p.box)).toBe(true);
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
      matches(sel: string) {
        return sel in this.over;
      }
    }
    vi.stubGlobal('Element', El);
    vi.stubGlobal('HTMLElement', El);
    const panel = {} as Element;
    const sheet = { contains: (x: unknown) => x === panel };
    const inSheet = new El({ '[role="dialog"]': sheet }) as unknown as EventTarget;
    const inMap = new El({ '[role="dialog"]': { contains: () => false } }) as unknown as EventTarget;
    const inPopover = new El({ '[data-popover]': {}, '[role="dialog"]': sheet }) as unknown as EventTarget;
    expect([inSheet, inMap, inPopover].map((t) => ignoredKeyTarget(t))).toEqual([true, true, true]);
    expect([inSheet, inMap, inPopover].map((t) => ignoredKeyTarget(t, panel))).toEqual([false, true, true]);
    expect(ignoredKeyTarget(new El({}) as unknown as EventTarget, panel)).toBe(false);
    // the hearts opened from the keyboard and closed again: 1-3 and Esc are the talk's, as the list there says
    const closedButton = new El({ '[data-popover]': {}, '.popover-trigger[aria-expanded="false"]': {} }) as unknown as EventTarget;
    expect(ignoredKeyTarget(closedButton)).toBe(false);
    const own = { contains: (x: unknown) => x === closedButton || x === inPopover } as unknown as HTMLElement;
    expect([closedButton, inPopover].map((t) => escClosesPanel(t, own))).toEqual([true, false]);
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
  it("a job's notebook, a region that holds the city still, counts as a sheet (M, G and the place keys wait)", () => {
    const page = drawnNotebook();
    expect(page).toContain('role="region"');
    const mark = /data-[\w-]*holds[\w-]*/.exec(page)?.[0];
    expect(mark).toBeTruthy();
    expect(BLOCKING).toContain(`[${mark}]`);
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
