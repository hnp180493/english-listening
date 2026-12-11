import { afterEach, describe, expect, it } from 'vitest';
import { peekFullChosenForTests, realFullScreenOk, rememberFullChosen, resetFullChosenForTests, resolveFullOnEntry } from './stageShell';

// QA BUG-17: where the page cannot keep Esc (no Keyboard Lock: Firefox, Safari on a computer), the browser's real full
// screen is not asked for: the overlay covers the window and Esc stays the game's (it closes a talk, never leaves).
describe('realFullScreenOk', () => {
  it('asks for the real full screen only where Esc can be kept, or on a phone', () => {
    expect(realFullScreenOk(true, false)).toBe(true);
    expect(realFullScreenOk(false, true)).toBe(true);
    expect(realFullScreenOk(false, false)).toBe(false);
  });
});

describe('fullChosen per place (Westbay)', () => {
  afterEach(() => resetFullChosenForTests());

  it('starts unset for town and city separately', () => {
    expect(peekFullChosenForTests('town')).toBe(null);
    expect(peekFullChosenForTests('city')).toBe(null);
  });

  it('city defaults on until the learner turns it off this session', () => {
    expect(resolveFullOnEntry('city', true)).toBe(true);
    rememberFullChosen('city', false);
    expect(resolveFullOnEntry('city', true)).toBe(false);
  });

  it('city stays full on a later visit when they never turned it off', () => {
    expect(resolveFullOnEntry('city', true)).toBe(true);
    rememberFullChosen('city', true);
    expect(resolveFullOnEntry('city', true)).toBe(true);
  });

  it('turning city off does not change the town choice', () => {
    rememberFullChosen('city', false);
    expect(peekFullChosenForTests('town')).toBe(null);
    expect(resolveFullOnEntry('town')).toBe(false); // jsdom: not a phone
  });
});
