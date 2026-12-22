import { afterEach, describe, expect, it, vi } from 'vitest';
import { drawable, scratch } from './scratch';

describe("the dressing's canvases", () => {
  afterEach(() => vi.unstubAllGlobals());

  it('are made once a size, and never the one a held picture is on', () => {
    let made = 0;
    vi.stubGlobal('document', {
      createElement: () => {
        made++;
        const canvas = { width: 0, height: 0, getContext: () => ctx };
        const ctx = { canvas, getImageData: vi.fn(), putImageData: vi.fn(), save: vi.fn(), restore: vi.fn(), clearRect: vi.fn() };
        return canvas;
      },
    });
    const a = scratch(32, 32)!;
    expect(scratch(32, 32)).toBe(a);
    expect(a.clearRect).toHaveBeenCalledOnce();
    expect(scratch(16, 16)).not.toBe(a);
    const face = { data: new Uint8ClampedArray(4), width: 32, height: 32 } as unknown as ImageData;
    expect(drawable(face)).not.toBe(a.canvas);
    drawable(face);
    expect(made).toBe(3);
    const bitmap = { width: 32, height: 32 } as HTMLCanvasElement;
    expect(drawable(bitmap)).toBe(bitmap);
  });
});
