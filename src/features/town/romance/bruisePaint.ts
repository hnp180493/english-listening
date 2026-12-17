// The learner's bruise on their portrait (docs/town.md §43): a small mark on ONE cheekbone just under the eye and a smaller one at
// the corner of the mouth. Placed from where the avatar's irises are in THIS picture (three/chars/portrait portraitFace: the picture
// drawn once more with the irises flat magenta and the rest black, the magenta found), so it follows the head in every framing, male and female; painted onto the
// portrait's 2D canvas with `source-atop`, so it stays on the figure (never on the background). The face model and its textures
// are not touched. A picture without eye points (the code-built body, a plain initial, a drawn sheet) gets none.

import type { FacePoints } from '../three/chars/portrait';

/**
 * Paint the bruise on a portrait canvas that has the figure drawn on it. `strength` 1 = the first day, fading to 0.
 * `size` = the picture's size on screen (css px): a small one gets a light mark and no mouth mark, a tiny one none.
 */
export function paintBruise(canvas: HTMLCanvasElement, strength: number, size: number, face: FacePoints | null): void {
  if (!face || strength <= 0 || size < 44) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const e = Math.hypot(face.right.x - face.left.x, face.right.y - face.left.y);
  if (e < 4) return;
  const small = size < 80;
  const k = Math.min(1, strength) * (small ? 0.6 : 1);
  const mid = { x: (face.left.x + face.right.x) / 2, y: (face.left.y + face.right.y) / 2 };
  const blob = (x: number, y: number, r: number, core: string, rim: string, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, core);
    g.addColorStop(0.6, rim);
    g.addColorStop(1, 'rgba(120, 60, 110, 0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.75, -0.25, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  // the cheekbone under the picture's left eye, a little outwards
  const cx = face.left.x - e * 0.05;
  const cy = face.left.y + e * 0.55;
  blob(cx, cy, e * 0.3, 'rgba(120, 60, 130, 0.8)', 'rgba(150, 80, 120, 0.4)', k);
  blob(cx, cy, e * 0.15, 'rgba(70, 30, 90, 0.75)', 'rgba(110, 50, 100, 0.25)', k * 0.8);
  if (!small) blob(mid.x - e * 0.22, mid.y + e * 0.95, e * 0.09, 'rgba(150, 40, 50, 0.85)', 'rgba(150, 70, 80, 0.35)', k);
  ctx.restore();
}
