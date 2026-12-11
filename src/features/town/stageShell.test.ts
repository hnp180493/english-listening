import { describe, expect, it } from 'vitest';
import { realFullScreenOk } from './stageShell';

// QA BUG-17: where the page cannot keep Esc (no Keyboard Lock: Firefox, Safari on a computer), the browser's real full
// screen is not asked for: the overlay covers the window and Esc stays the game's (it closes a talk, never leaves).
describe('realFullScreenOk', () => {
  it('asks for the real full screen only where Esc can be kept, or on a phone', () => {
    expect(realFullScreenOk(true, false)).toBe(true);
    expect(realFullScreenOk(false, true)).toBe(true);
    expect(realFullScreenOk(false, false)).toBe(false);
  });
});
