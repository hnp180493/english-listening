// The 2D canvases an avatar's dressing draws on and reads from (docs/town.md §52). The first use of a NEW canvas waits
// for the graphics process to answer, and while that is busy (somebody's shaders, a heavy frame) the whole page stands
// still with it. A canvas already read from once never waits, so there is one of each size, used again and again, and
// what must last is kept as plain pixels.

type Ctx = CanvasRenderingContext2D;
type Drawable = CanvasImageSource & { width: number; height: number };

const kept = new Map<string, Ctx>();

function canvas(key: string, w: number, h: number): Ctx | null {
  const had = kept.get(key);
  if (had) {
    // (as new: no clip, no alpha, no turn left by the last one)
    had.restore();
    had.save();
    had.clearRect(0, 0, w, h);
    return had;
  }
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  // (read from once: only that makes the canvas's memory; a drawing alone is put off)
  ctx.getImageData(0, 0, 1, 1);
  ctx.save();
  kept.set(key, ctx);
  return ctx;
}

/** A clear canvas of this size, good until the next call for the same size: copy out what must last. */
export function scratch(w: number, h: number): Ctx | null {
  return canvas(`${w}x${h}`, w, h);
}

/** Make the usual ones, behind the loading card. */
export function readyScratches(): void {
  for (const s of [1024, 512, 256, 128, 64, 1]) scratch(s, s);
  scratch(128, 96);
  scratch(2, 1);
  canvas('held:512x512', 512, 512);
}

/** A texture's picture as something a canvas can draw: plain pixels (an aged face, a bleached shirt) through a canvas. */
export function drawable(img: Drawable | ImageData): Drawable {
  if (!('data' in img)) return img;
  const ctx = canvas(`held:${img.width}x${img.height}`, img.width, img.height);
  if (!ctx) return img as unknown as Drawable;
  ctx.putImageData(img, 0, 0);
  return ctx.canvas;
}
