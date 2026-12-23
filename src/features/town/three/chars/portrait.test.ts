// A portrait on screen whose avatar file does not load: whoever shows it is told, and the code-built face is drawn.
import { PerspectiveCamera, Scene } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { portraitsVersion, renderPortrait, subscribePortraits } from './portrait';

const studio = vi.hoisted(() => ({ st: null as unknown, painted: 0 }));
vi.mock('../offscreen', () => ({
  canDraw3d: () => true,
  canvasOf: (width: number, height: number) => ({ width, height }),
  charStudio: () => (studio.st ??= { scene: new Scene(), camera: new PerspectiveCamera() }),
  compileStudio: async () => undefined,
  paint: () => (studio.painted++, true),
}));
const noFile = async () => {
  throw new Error('offline');
};
vi.mock('./vrmBody', () => ({ wearVrm: noFile }));
vi.mock('./quatBody', () => ({ wearQuat: noFile }));

describe('a portrait whose avatar cannot be drawn', () => {
  it('asks to be drawn again and falls back to the code-built face, without asking for the file once more', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const told = vi.fn();
    const off = subscribePortraits(told);
    const before = portraitsVersion();
    renderPortrait('player', 64, 'neutral', { ask: true });
    // (nothing drawn while the avatar is on its way)
    expect(studio.painted).toBe(0);
    await vi.waitFor(() => expect(told).toHaveBeenCalled());
    expect(portraitsVersion()).toBeGreaterThan(before);
    renderPortrait('player', 64, 'neutral', { ask: true });
    expect(studio.painted).toBe(1);
    await new Promise((r) => setTimeout(r, 20));
    expect(told).toHaveBeenCalledTimes(1);
    off();
    warn.mockRestore();
  });
});
