import { describe, expect, it } from 'vitest';
import { clearFullOnBrowserExit, realFullScreenOk } from './stageShell';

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

  it('clears when the stage is still on screen (browser left full screen)', () => {
    expect(clearFullOnBrowserExit({ isConnected: true } as HTMLElement)).toBe(true);
  });
});
