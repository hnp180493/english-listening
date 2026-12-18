// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFileSync } = await nodeModule('node:fs');
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ambientSpeechAllowed, listeningSceneOpen, onListeningSceneOpen, setListeningScene } from './ambientSpeech';

afterEach(() => setListeningScene(false));

describe('ambientSpeechAllowed', () => {
  it('holds back only ambient speech, only while a scene is open', () => {
    expect(ambientSpeechAllowed(false, true)).toBe(true);
    expect(ambientSpeechAllowed(true, true)).toBe(false);
    // the scene's own lines (and every other playback) always play
    expect(ambientSpeechAllowed(true, false)).toBe(true);
    expect(ambientSpeechAllowed(false, false)).toBe(true);
  });
});

describe('the listening-scene flag', () => {
  it('tells the listeners once per opening, not on repeats or on closing', () => {
    const f = vi.fn();
    const off = onListeningSceneOpen(f);
    setListeningScene(true);
    setListeningScene(true);
    expect(f).toHaveBeenCalledTimes(1);
    expect(listeningSceneOpen()).toBe(true);
    setListeningScene(false);
    expect(f).toHaveBeenCalledTimes(1);
    setListeningScene(true);
    expect(f).toHaveBeenCalledTimes(2);
    off();
    setListeningScene(false);
    setListeningScene(true);
    expect(f).toHaveBeenCalledTimes(2);
  });
});

describe('the phone card fills the stage (town.css)', () => {
  const css: string = readFileSync('src/features/town/town.css', 'utf8');
  /** The body of the last @media (max-width: 720px) block that holds `selector {`. */
  const phoneRule = (selector: string): string => {
    const re = new RegExp('^  ' + selector.replace(/[.\\]/g, '\\$&') + ' \\{([^}]*)\\}', 'gm');
    const media = css.split('@media (max-width: 720px)').slice(1);
    const hits = media.flatMap((m) => [...m.matchAll(re)].map((x) => x[1]));
    return hits[hits.length - 1] ?? '';
  };
  it('the talk card has no height cap on a phone and starts at the top', () => {
    const r = phoneRule('.town-talk');
    expect(r).toMatch(/max-height:\s*none/);
    expect(r).toMatch(/top:\s*var\(--space-2\)/);
  });
  it("Westbay's scene sheet fills it too", () => {
    const r = phoneRule('.town-build.town-activity-sheet.city-scene-sheet');
    expect(r).toMatch(/max-height:\s*none/);
    expect(r).toMatch(/top:\s*var\(--space-2\)/);
  });
  it('the phone stage is sized with svh minus the bottom safe area, with a vh fallback before it', () => {
    expect(css).toMatch(/is-building:not\(\.is-full\) \{\s*height:[^;]*100vh[^;]*;\s*height:[^;]*100svh[^;]*env\(safe-area-inset-bottom/);
  });
});
