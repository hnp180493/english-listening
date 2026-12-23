import { describe, expect, it } from 'vitest';
import {
  actionOf,
  bindingsOf,
  comboKeys,
  comboOf,
  comboProblem,
  comboText,
  DEFAULT_PREFS,
  DEFAULT_SHORTCUTS,
  isModifierOnly,
  normalizeCombo,
  parsePrefs,
  SHORTCUT_ACTIONS,
  withKey,
  type KeyLike,
} from './shortcuts';
import { DEVICE_LOCAL_KEYS, KEYS } from './storage';
import { dispatchKey, keepHeld, keptBack, swallowUnused, type Registration, type TargetInfo } from '../components/useShortcuts';

function key(code: string, mods: Partial<Pick<KeyLike, 'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey'>> = {}, extra: Partial<KeyLike> = {}): KeyLike {
  return { code, key: '', ctrlKey: false, altKey: false, shiftKey: false, metaKey: false, ...mods, ...extra };
}

const defaults = bindingsOf(DEFAULT_PREFS);

describe('shortcuts: combos', () => {
  it('reads a key press as modifiers in a fixed order and the physical key', () => {
    expect(comboOf(key('Space', { ctrlKey: true }))).toBe('Ctrl+Space');
    expect(comboOf(key('Space', { shiftKey: true, ctrlKey: true }))).toBe('Ctrl+Shift+Space');
    expect(comboOf(key('Period', { metaKey: true, altKey: true }))).toBe('Alt+Meta+Period');
    expect(comboOf(key('ControlLeft', { ctrlKey: true }, { key: 'Control' }))).toBeNull();
    expect(comboOf(key('', { ctrlKey: true }))).toBeNull();
    // no `code` (a virtual keyboard, a remote tool): guessed from `key`
    expect(comboOf(key('', { ctrlKey: true }, { key: ']' }))).toBe('Ctrl+BracketRight');
    expect(comboOf(key('', { altKey: true }, { key: 'r' }))).toBe('Alt+KeyR');
    expect(comboOf(key('', { ctrlKey: true }, { key: 'ơ' }))).toBeNull();
    expect(isModifierOnly({ code: 'ShiftRight', key: 'Shift' })).toBe(true);
  });

  it('normalizes stored text and refuses junk', () => {
    expect(normalizeCombo('Shift+Ctrl+Space')).toBe('Ctrl+Shift+Space');
    expect(normalizeCombo('Ctrl+Ctrl+KeyK')).toBe('Ctrl+KeyK');
    expect(normalizeCombo('Hyper+Space')).toBeNull();
    expect(normalizeCombo('Ctrl+')).toBeNull();
    expect(normalizeCombo('Ctrl+ShiftLeft')).toBeNull();
    expect(normalizeCombo(42)).toBeNull();
    expect(normalizeCombo('Ctrl+' + 'x'.repeat(60))).toBeNull();
  });

  it('prints keys as they are on the keyboard', () => {
    expect(comboKeys('Ctrl+Period')).toEqual(['Ctrl', '.']);
    expect(comboKeys('Ctrl+Shift+Space')).toEqual(['Ctrl', 'Shift', 'Space']);
    expect(comboKeys('Meta+KeyB', true)).toEqual(['Cmd', 'B']);
    expect(comboKeys('Alt+Digit7', true)).toEqual(['Option', '7']);
    expect(comboKeys('Escape')).toEqual(['Esc']);
    expect(comboText('Ctrl+BracketRight')).toBe('Ctrl + ]');
  });
});

describe('shortcuts: what may be recorded', () => {
  it('accepts every default', () => {
    for (const a of SHORTCUT_ACTIONS) expect(comboProblem(DEFAULT_SHORTCUTS[a], a, defaults), a).toBeNull();
  });

  it('needs Ctrl / Alt / Cmd so typing never fires one (free F keys aside)', () => {
    expect(comboProblem('KeyR', 'replay', defaults)).toEqual({ kind: 'needs-mod' });
    expect(comboProblem('Shift+KeyR', 'replay', defaults)).toEqual({ kind: 'needs-mod' });
    expect(comboProblem('F9', 'replay', defaults)).toBeNull();
    expect(comboProblem('F5', 'replay', defaults)).toEqual({ kind: 'reserved' });
  });

  it('refuses browser, editing, system and input-method keys', () => {
    for (const c of ['Ctrl+KeyT', 'Ctrl+KeyW', 'Ctrl+KeyC', 'Ctrl+KeyH', 'Ctrl+Digit1', 'Ctrl+ArrowLeft', 'Ctrl+Shift+KeyT', 'Alt+KeyZ', 'Alt+ArrowLeft', 'Meta+KeyQ', 'Meta+Space', 'Ctrl+Enter', 'Enter', 'Shift+Enter', 'Escape'])
      expect(comboProblem(c, 'replay', defaults), c).toEqual({ kind: 'reserved' });
    expect(comboProblem('Ctrl+Alt+KeyQ', 'replay', defaults)).toEqual({ kind: 'altgr' });
    expect(comboProblem('Alt+Shift+KeyQ', 'replay', defaults)).toEqual({ kind: 'lang-switch' });
  });

  it('refuses a key another action has, but not the action\'s own', () => {
    expect(comboProblem('Ctrl+Shift+Space', 'replay', defaults)).toEqual({ kind: 'taken', by: 'slow' });
    expect(comboProblem('Ctrl+Space', 'replay', defaults)).toBeNull();
    expect(comboProblem('Alt+KeyR', 'replay', defaults)).toBeNull();
  });
});

describe('shortcuts: prefs', () => {
  it('reads anything stored as well-formed prefs', () => {
    expect(parsePrefs(null)).toEqual({ on: true, keys: {} });
    expect(parsePrefs([1])).toEqual({ on: true, keys: {} });
    expect(parsePrefs({ on: false })).toEqual({ on: false, keys: {} });
    expect(parsePrefs({ on: 'no', keys: { replay: 'Alt+KeyR', bogus: 'Ctrl+KeyK', slow: null, hint: 'Ctrl+KeyT', chunks: 7 } })).toEqual({
      on: true,
      keys: { replay: 'Alt+KeyR', slow: null },
    });
    // two changed actions on one key: the first keeps it
    expect(parsePrefs({ keys: { replay: 'Alt+KeyR', slow: 'Alt+KeyR' } }).keys).toEqual({ replay: 'Alt+KeyR' });
    // idempotent
    const p = parsePrefs({ keys: { replay: 'Shift+Ctrl+KeyB', careful: null } });
    expect(parsePrefs(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });

  it('a changed key takes a default from the action that had it', () => {
    const p = withKey(DEFAULT_PREFS, 'replay', 'Ctrl+Period');
    const b = bindingsOf(p);
    expect(b.replay).toBe('Ctrl+Period');
    expect(b.chunks).toBeNull();
    expect(withKey(p, 'replay', undefined).keys).toEqual({});
    expect(withKey(DEFAULT_PREFS, 'hint', DEFAULT_SHORTCUTS.hint).keys).toEqual({});
    expect(bindingsOf(withKey(DEFAULT_PREFS, 'hint', null)).hint).toBeNull();
  });

  it('is device-local: never synced or backed up', () => {
    expect(KEYS.shortcuts).toBe('shortcuts');
    expect(DEVICE_LOCAL_KEYS.has(KEYS.shortcuts)).toBe(true);
  });
});

describe('shortcuts: key press → action', () => {
  it('maps the defaults and the fixed Esc', () => {
    expect(actionOf(key('Space', { ctrlKey: true }), DEFAULT_PREFS)).toBe('replay');
    expect(actionOf(key('Space', { ctrlKey: true, shiftKey: true }), DEFAULT_PREFS)).toBe('slow');
    expect(actionOf(key('Period', { ctrlKey: true }, { key: 'ơ' }), DEFAULT_PREFS)).toBe('chunks');
    expect(actionOf(key('Slash', { ctrlKey: true }), DEFAULT_PREFS)).toBe('hint');
    expect(actionOf(key('BracketRight', { ctrlKey: true }), DEFAULT_PREFS)).toBe('skip');
    expect(actionOf(key('Comma', { ctrlKey: true }), DEFAULT_PREFS)).toBe('careful');
    expect(actionOf(key('Escape'), DEFAULT_PREFS)).toBe('replay');
    expect(actionOf(key('Space'), DEFAULT_PREFS)).toBeNull();
    expect(actionOf(key('KeyR'), DEFAULT_PREFS)).toBeNull();
  });

  it('ignores repeats, IME composition and everything when turned off', () => {
    expect(actionOf(key('Space', { ctrlKey: true }, { repeat: true }), DEFAULT_PREFS)).toBeNull();
    expect(actionOf(key('Space', { ctrlKey: true }, { isComposing: true }), DEFAULT_PREFS)).toBeNull();
    expect(actionOf(key('Space', { ctrlKey: true }, { keyCode: 229 }), DEFAULT_PREFS)).toBeNull();
    const off = { ...DEFAULT_PREFS, on: false };
    expect(actionOf(key('Space', { ctrlKey: true }), off)).toBeNull();
    expect(actionOf(key('Escape'), off)).toBeNull();
  });

  it('follows a changed key', () => {
    const p = withKey(DEFAULT_PREFS, 'replay', 'Alt+KeyR');
    expect(actionOf(key('KeyR', { altKey: true }), p)).toBe('replay');
    expect(actionOf(key('Space', { ctrlKey: true }), p)).toBeNull();
    expect(actionOf(key('Escape'), p)).toBe('replay');
  });
});

describe('shortcuts: dispatch', () => {
  const root = {} as Element;
  const outside: TargetInfo = { excluded: false, field: false, inside: () => false };
  const ownField: TargetInfo = { excluded: false, field: true, inside: (r) => r === root };
  const otherField: TargetInfo = { excluded: false, field: true, inside: () => false };
  let id = 0;
  function reg(handlers: Registration['handlers'] extends () => infer H ? H : never, o: Partial<Registration> = {}): Registration {
    return { id: ++id, priority: 0, handlers: () => handlers, ...o };
  }

  it('works while typing in any field with Ctrl, and Esc only in the page\'s own field', () => {
    const calls: string[] = [];
    const r = reg({ replay: () => void calls.push('replay') }, { root: () => root });
    expect(dispatchKey(key('Space', { ctrlKey: true }), [r], otherField, DEFAULT_PREFS)).toBe('replay');
    expect(dispatchKey(key('Escape'), [r], ownField, DEFAULT_PREFS)).toBe('replay');
    expect(dispatchKey(key('Escape'), [r], otherField, DEFAULT_PREFS)).toBeNull();
    expect(dispatchKey(key('Escape'), [r], outside, DEFAULT_PREFS)).toBe('replay');
    expect(calls).toHaveLength(3);
  });

  it('never acts in popovers / dialogs or on a key already handled', () => {
    const r = reg({ replay: () => {} });
    expect(dispatchKey(key('Space', { ctrlKey: true }), [r], { ...outside, excluded: true }, DEFAULT_PREFS)).toBeNull();
    expect(dispatchKey({ ...key('Space', { ctrlKey: true }), defaultPrevented: true }, [r], outside, DEFAULT_PREFS)).toBeNull();
  });

  it('Ctrl+Space replays inside the sheet that owns the practice keys; Esc stays the sheet\'s', () => {
    const sheet = { contains: (el: Element) => el === root } as unknown as Element;
    const calls: string[] = [];
    const r = reg({ replay: () => void calls.push('replay') }, { root: () => root });
    const inside: TargetInfo = { ...outside, sheet };
    expect(dispatchKey(key('Space', { ctrlKey: true }), [r], inside, DEFAULT_PREFS)).toBe('replay');
    expect(dispatchKey(key('Escape'), [r], inside, DEFAULT_PREFS)).toBeNull();
    const other = reg({ replay: () => void calls.push('other') }, { root: () => ({}) as Element });
    expect(dispatchKey(key('Space', { ctrlKey: true }), [other], inside, DEFAULT_PREFS)).toBeNull();
    expect(calls).toEqual(['replay']);
  });

  it('an F key recorded for an action works in a sheet and in any field, like a Ctrl combo: it types nothing', () => {
    const f2 = parsePrefs({ on: true, keys: { replay: 'F2' } });
    const sheet = { contains: (el: Element) => el === root } as unknown as Element;
    const r = reg({ replay: () => {} }, { root: () => root });
    expect(dispatchKey(key('F2'), [r], { ...outside, sheet }, f2)).toBe('replay');
    expect(dispatchKey(key('F2'), [reg({ replay: () => {} })], otherField, f2)).toBe('replay');
    expect(dispatchKey(key('Escape'), [r], { ...outside, sheet }, f2)).toBeNull();
  });

  it('Esc that ends the word of an input method does not replay', () => {
    const r = reg({ replay: () => {} }, { root: () => root });
    expect(dispatchKey({ ...key('Escape'), isComposing: true }, [r], ownField, DEFAULT_PREFS)).toBeNull();
    expect(dispatchKey({ ...key('Escape'), keyCode: 229 }, [r], ownField, DEFAULT_PREFS)).toBeNull();
  });

  it('every page with an answer box gives its keys a root, or the listed Esc is dead while typing', () => {
    const files = import.meta.glob<string>('../features/{checkup,decoder,dictation,drill,lessons,media,review}/**/*.tsx', { eager: true, query: '?raw', import: 'default' });
    const missing = Object.entries(files)
      .filter(([, src]) => /<AnswerField|<textarea/.test(src) && /\buseShortcuts\(/.test(src))
      .filter(([, src]) => !/\{ root: \w+/.test(src))
      .map(([f]) => f);
    expect(missing).toEqual([]);
  });

  it("in a sheet, a panel's keys with no root work too (the café counter), after the sheet's own rooted ones", () => {
    const sheet = { contains: (el: Element) => el === root } as unknown as Element;
    const calls: string[] = [];
    const cafe = reg({ replay: () => void calls.push('cafe') });
    const inside: TargetInfo = { ...outside, sheet };
    expect(dispatchKey(key('Space', { ctrlKey: true }), [cafe], inside, DEFAULT_PREFS)).toBe('replay');
    const own = reg({ replay: () => void calls.push('own') }, { root: () => root });
    expect(dispatchKey(key('Space', { ctrlKey: true }), [own, cafe], inside, DEFAULT_PREFS)).toBe('replay');
    expect(calls).toEqual(['cafe', 'own']);
  });

  it('asks the higher priority first, then the newest, and passes a key on when a handler returns false', () => {
    const calls: string[] = [];
    const player = reg({ replay: () => void calls.push('player'), skip: () => void calls.push('player-skip') });
    const panel = reg({ replay: () => void calls.push('panel'), skip: () => false }, { priority: 1 });
    const later = reg({ hint: () => void calls.push('later') });
    const regs = [panel, player, later];
    expect(dispatchKey(key('Space', { ctrlKey: true }), regs, outside, DEFAULT_PREFS)).toBe('replay');
    expect(dispatchKey(key('BracketRight', { ctrlKey: true }), regs, outside, DEFAULT_PREFS)).toBe('skip');
    expect(dispatchKey(key('Comma', { ctrlKey: true }), regs, outside, DEFAULT_PREFS)).toBeNull();
    expect(calls).toEqual(['panel', 'player-skip']);
  });
});

describe('a combo nothing takes never presses the focused control', () => {
  it('Ctrl+Space with nothing to replay is still kept from the focused "Câu tiếp" (owner, 2026-12-06)', () => {
    expect(swallowUnused(key('Space', { ctrlKey: true }), { excluded: false }, DEFAULT_PREFS)).toBe(true);
    expect(swallowUnused(key('Comma', { ctrlKey: true }), { excluded: false }, DEFAULT_PREFS)).toBe(true);
  });
  it('held down it is kept back too: letting go of Space pressed "Câu tiếp"', () => {
    const held = { ...key('Space', { ctrlKey: true }), repeat: true };
    expect(swallowUnused(held, { excluded: false }, DEFAULT_PREFS)).toBe(true);
  });
  it('Ctrl let go before Space: the repeats left are a plain Space, still not the button\'s nor a space in the answer', () => {
    const repeat = { ...key('Space'), repeat: true };
    expect(keptBack(key('Space', { ctrlKey: true }), true)).toBe(true);
    expect(keptBack(repeat, false)).toBe(true);
    expect(keptBack({ ...key('KeyA'), repeat: true }, false), 'another key').toBe(false);
    expect(keptBack(key('Space'), false), 'pressed again').toBe(false);
    expect(keptBack(repeat, false), 'and held').toBe(false);
  });
  it('the digit that graded a card, still held when the next answer box has the cursor, types nothing there', () => {
    const digit = { ...key('Digit1'), defaultPrevented: true };
    const repeat = { ...key('Digit1'), repeat: true };
    // whichever listener hears the press first
    keepHeld(digit);
    expect(keptBack(digit, false)).toBe(false);
    expect(keptBack(repeat, false)).toBe(true);
    keptBack(key('Digit1'), false);
    expect(keptBack(repeat, false), 'typed there, and held').toBe(false);
  });
  it('plain keys, other combos, popovers and keys already handled go on as usual', () => {
    expect(swallowUnused(key('Escape'), { excluded: false }, DEFAULT_PREFS)).toBe(false);
    expect(swallowUnused(key('Space'), { excluded: false }, DEFAULT_PREFS)).toBe(false);
    expect(swallowUnused(key('KeyC', { ctrlKey: true }), { excluded: false }, DEFAULT_PREFS)).toBe(false);
    expect(swallowUnused(key('Space', { ctrlKey: true }), { excluded: true }, DEFAULT_PREFS)).toBe(false);
    expect(swallowUnused({ ...key('Space', { ctrlKey: true }), defaultPrevented: true }, { excluded: false }, DEFAULT_PREFS)).toBe(false);
  });
});

describe('the town\'s "Chơi" menu key', () => {
  it('is F by default, can change to a free letter or digit, or be none', async () => {
    const s = await import('./shortcuts');
    expect(s.townPlayKeyOf(s.DEFAULT_PREFS)).toBe('f');
    expect(s.townPlayKeyOf(s.withPlayKey(s.DEFAULT_PREFS, 'c'))).toBe('c');
    expect(s.townPlayKeyOf(s.withPlayKey(s.DEFAULT_PREFS, null))).toBeNull();
    // back to the default leaves no stored value
    expect(s.withPlayKey(s.withPlayKey(s.DEFAULT_PREFS, 'c'), undefined)).toEqual(s.DEFAULT_PREFS);
    expect(s.withPlayKey(s.DEFAULT_PREFS, 'f')).toEqual(s.DEFAULT_PREFS);
  });

  it('stored values are checked: a town key, a long key or junk falls back to F', async () => {
    const s = await import('./shortcuts');
    expect(s.parsePrefs({ on: true, keys: {}, playKey: 'C' }).playKey).toBe('c');
    expect(s.parsePrefs({ on: true, keys: {}, playKey: null }).playKey).toBeNull();
    for (const bad of ['e', 'g', 'w', 'q', 'Enter', '', 5, {}]) expect(s.townPlayKeyOf(s.parsePrefs({ on: true, keys: {}, playKey: bad }))).toBe('f');
    expect(s.parsePrefs({ on: true, keys: {} })).toEqual({ on: true, keys: {} });
  });

  it('a pressed key becomes the menu key only as one letter or digit', async () => {
    const s = await import('./shortcuts');
    expect(s.townKeyOf('F')).toBe('f');
    expect(s.townKeyOf('7')).toBe('7');
    for (const k of ['Enter', ' ', 'ă', '-', 'F1']) expect(s.townKeyOf(k)).toBeNull();
    expect(Object.keys(s.TOWN_RESERVED_KEYS)).not.toContain(s.TOWN_PLAY_KEY_DEFAULT);
  });
});
