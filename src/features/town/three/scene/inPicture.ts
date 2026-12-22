// Who the camera can see at all (docs/town.md §52). The engine keeps everybody within a circle round the middle of the
// view; the picture is a wedge of that circle, and a good half of those people stand beside or behind it. An avatar is
// some two hundred bones and a dozen meshes, and three goes through all of them every frame to find that none is in the
// picture. Told here in one step, body and shadow together, they are left out of the frame and posed less often.

import { Frustum, Matrix4, type Camera } from 'three';

/** How far from the middle of a body anything of it is, in tiles: arms up, an umbrella over the head, a horse under it, and room to walk in. */
export const BODY_ROOM = 2.4;
/** The middle of a body over its feet (tiles). */
const MIDDLE = 0.8;
/**
 * How far down light goes past somebody before the ground stops it: from the top of the umbrella over their head to the
 * lowest ground beside them (a slope, a quay).
 */
const FALL = 5;

export class InPicture {
  private readonly frustum = new Frustum();
  private readonly m = new Matrix4();
  /** Where the light goes from a body (away from the sun, per tile down), or null: no shadows drawn. */
  private fall: { x: number; z: number } | null = null;
  private set = false;

  /** This frame's camera (its matrices up to date) and the direction TOWARDS the light, null when nothing casts a shadow. */
  look(camera: Camera, light: { x: number; y: number; z: number } | null): void {
    this.m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.m, camera.coordinateSystem, camera.reversedDepth);
    this.fall = light && light.y > 0.01 ? { x: -light.x / light.y, z: -light.z / light.y } : null;
    // (a light along the ground: its shadows have no end, so nobody is left out)
    this.set = !light || light.y > 0.01;
  }

  /**
   * Nothing of somebody whose feet are at (x, y, z), nor of the shadow they throw, can be in the picture: the body and
   * where its shadow ends are both outside the same side of it, and so is all between them.
   */
  misses(x: number, y: number, z: number): boolean {
    if (!this.set) return false;
    const my = y + MIDDLE;
    const down = this.fall ? FALL : 0;
    const sx = x + (this.fall?.x ?? 0) * down;
    const sz = z + (this.fall?.z ?? 0) * down;
    for (const p of this.frustum.planes) {
      const n = p.normal;
      if (n.x * x + n.y * my + n.z * z + p.constant < -BODY_ROOM && n.x * sx + n.y * (my - down) + n.z * sz + p.constant < -BODY_ROOM) return true;
    }
    return false;
  }
}
