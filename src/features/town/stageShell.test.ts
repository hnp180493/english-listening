import { describe, expect, it } from 'vitest';
import { clearFullOnBrowserExit, realFullScreenOk, townTakesKeys } from './stageShell';

// QA BUG-17: where the page cannot keep Esc (no Keyboard Lock: Firefox, Safari on a computer), the browser's real full
// screen is not asked for: the overlay covers the window and Esc stays the game's (it closes a talk, never leaves).
describe('realFullScreenOk', () => {
  it('asks for the real full screen only where Esc can be kept, or on a phone', () => {
    expect(realFullScreenOk(true, false)).toBe(true);
    expect(realFullScreenOk(false, true)).toBe(true);
    expect(realFullScreenOk(false, false)).toBe(false);
  });
});

// Bus no. 9 remounts TownPage → CityPage: the fullscreen element is removed, the browser fires fullscreenchange.
// Clearing the session choice there dropped "Toàn màn hình" on arrival in Westbay (owner, 2026-12-11).
describe('clearFullOnBrowserExit', () => {
  it('keeps the session choice when the stage was torn down', () => {
    expect(clearFullOnBrowserExit(null)).toBe(false);
    expect(clearFullOnBrowserExit(undefined)).toBe(false);
    expect(clearFullOnBrowserExit({ isConnected: false } as HTMLElement)).toBe(false);
  });

  it('keeps the overlay when the browser left full screen (Esc must not shrink it)', () => {
    expect(clearFullOnBrowserExit({ isConnected: true } as HTMLElement)).toBe(false);
  });
});

// Clicking "Toàn màn hình" left the keyboard on that button. Space then pressed it again and left full screen
// (owner, 2026-12-12: "bấm full màn hình thì lose focus… bấm space nó toàn thu nhỏ lại").
describe('townTakesKeys', () => {
  const on = (over: Partial<{ inside: boolean; canvas: boolean; field: boolean; panel: boolean; hud: boolean }>) => ({
    inside: true,
    canvas: false,
    field: false,
    panel: false,
    hud: false,
    ...over,
  });

  it('takes the keyboard back from the full-screen button, and from outside the stage', () => {
    expect(townTakesKeys(null)).toBe(true);
    expect(townTakesKeys(on({ inside: false }))).toBe(true);
    expect(townTakesKeys(on({ hud: true }))).toBe(true);
    expect(townTakesKeys(on({ canvas: true }))).toBe(false);
    expect(townTakesKeys(on({ field: true }))).toBe(false);
    expect(townTakesKeys(on({ panel: true, hud: true }))).toBe(false);
  });
});

describe('asking for real full screen again', () => {
  it('only a tap on the town itself asks, never one on a button or a panel', async () => {
    const { tapOnTown } = await import('./stageShell');
    expect(tapOnTown({ tagName: 'CANVAS' } as unknown as EventTarget)).toBe(true);
    expect(tapOnTown({ tagName: 'BUTTON' } as unknown as EventTarget)).toBe(false);
    expect(tapOnTown({ tagName: 'svg' } as unknown as EventTarget)).toBe(false);
    expect(tapOnTown(null)).toBe(false);
  });
});
