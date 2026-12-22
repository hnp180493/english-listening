// The watcher and the single writer of Hôm nay's real-speech suggestion, on a small stand-in page: `load()` is a fresh
// load of the app (new modules, the same localStorage).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RealListenInput, RealListenState, RowContext } from '../../core/realListen';

const MIN = 60_000;
const T0 = new Date(2026, 11, 22, 9).getTime();
const KEY = 'nghe-noi-am:real-listen';
const CTX: RowContext = { goal: 30, minutesToday: 0, hasTimer: false, loggedAt: [] };
const INPUT: RealListenInput = {
  attempts: Array.from({ length: 12 }, (_, i) => ({ at: T0 - 86_400_000, module: 'dictation', itemId: `s${i}`, correct: false, seen: ['elision'], missed: ['elision'] })),
  lessons: [],
  lessonProgress: {},
  media: () => [],
  youtubeInApp: true,
};
const PICKED: RealListenState = { day: '2026-12-22', pick: { key: 'yg:last night', source: 'youglish', phenomenon: 'elision', why: 'missed', phrase: 'last night' }, past: [] };

let data: Map<string, string>;
let page: { visible: boolean; focused: boolean; doc: EventTarget; win: EventTarget };

async function load() {
  vi.resetModules();
  const doc = new EventTarget();
  const win = new EventTarget();
  page = { visible: true, focused: true, doc, win };
  const p = page;
  vi.stubGlobal('document', Object.assign(doc, { hasFocus: () => p.focused }));
  Object.defineProperty(doc, 'visibilityState', { get: () => (p.visible ? 'visible' : 'hidden') });
  vi.stubGlobal('window', Object.assign(win, { localStorage: { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) } }));
  const rules = await import('../../core/realListen');
  const store = await import('./realListenStore');
  return { ...rules, ...store };
}

const after = (ms: number) => vi.advanceTimersByTime(ms);
function hide() {
  page.focused = page.visible = false;
  page.win.dispatchEvent(new Event('blur'));
  page.doc.dispatchEvent(new Event('visibilitychange'));
}
function show() {
  page.focused = page.visible = true;
  page.doc.dispatchEvent(new Event('visibilitychange'));
  page.win.dispatchEvent(new Event('focus'));
}

beforeEach(() => {
  vi.useFakeTimers({ now: T0 });
  data = new Map([[KEY, JSON.stringify(PICKED)]]);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('the return to the app', () => {
  it('a phone dropped the tab: the return is known before anything renders, and survives the first render', async () => {
    const a = await load();
    a.updateRealListen((s) => a.opened(s, Date.now()));
    hide();
    after(5 * MIN);

    const b = await load();
    const seen = b.getRealListen(); // the row's first snapshot
    expect(b.rowMode(seen, Date.now(), CTX)).toMatchObject({ kind: 'offer', minutes: 5 });
    b.updateRealListen((s) => (s === seen ? b.stateFor(seen, Date.now(), INPUT) : s));
    expect(b.rowMode(b.getRealListen(), Date.now(), CTX)).toMatchObject({ kind: 'offer', minutes: 5 });

    after(8 * MIN); // practises on, then a glance at another app
    hide();
    after(5_000);
    show();
    expect(b.rowMode(b.getRealListen(), Date.now(), CTX)).toMatchObject({ kind: 'offer', minutes: 5 });
  });

  it('what was rendered before a change never replaces the change', async () => {
    const m = await load();
    m.updateRealListen((s) => m.opened(s, Date.now()));
    const rendered = m.getRealListen();
    hide();
    after(5 * MIN);
    show();
    const newest = m.getRealListen();
    expect(newest).not.toBe(rendered);
    m.updateRealListen((s) => m.stateFor(s, Date.now(), INPUT)); // the row's effect, late
    expect(m.getRealListen()).toBe(newest);
    expect(JSON.parse(data.get(KEY)!)).toMatchObject({ leftAt: T0, backAt: T0 + 5 * MIN });
  });

  it('opened in a tab behind the app: practising on is not time away', async () => {
    const m = await load();
    m.updateRealListen((s) => m.opened(s, Date.now()));
    after(12 * MIN);
    hide();
    after(5_000);
    show();
    expect(m.rowMode(m.getRealListen(), Date.now(), CTX).kind).toBe('suggest');
  });

  it('… and the offer is the time from leaving, not from the click', async () => {
    const m = await load();
    m.updateRealListen((s) => m.opened(s, Date.now()));
    after(12 * MIN);
    hide();
    after(3 * MIN);
    show();
    expect(m.rowMode(m.getRealListen(), Date.now(), CTX)).toMatchObject({ kind: 'offer', minutes: 3 });
  });

  it('another window in front counts as leaving; a click into a player inside the app does not', async () => {
    const m = await load();
    m.updateRealListen((s) => m.opened(s, Date.now()));
    page.win.dispatchEvent(new Event('blur')); // the iframe took the focus: the page still has it
    after(4 * MIN);
    page.win.dispatchEvent(new Event('focus'));
    expect(m.getRealListen()).not.toHaveProperty('leftAt');

    page.focused = false;
    page.win.dispatchEvent(new Event('blur'));
    after(2 * MIN);
    page.focused = true;
    page.win.dispatchEvent(new Event('focus'));
    expect(m.rowMode(m.getRealListen(), Date.now(), CTX)).toMatchObject({ kind: 'offer', minutes: 2 });
  });

  it('nothing opened: leaving and coming back writes nothing', async () => {
    const m = await load();
    const before = data.get(KEY);
    hide();
    after(5 * MIN);
    show();
    expect(data.get(KEY)).toBe(before);
    expect(m.getRealListen()).toBe(m.getRealListen());
  });
});
