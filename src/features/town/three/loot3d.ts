// What eggs hatch and what the wardrobe dresses, in 3D (the same people and pets as the town, chars/**), drawn with
// the shared offscreen renderer onto the panel's own 2D canvas (offscreen.ts): a pet standing, a hat on the player's
// head, the player in an outfit's colour, and the wardrobe's live preview (the player dressed, the pet beside him).
// A `LootView` keeps its models while a panel shows it and draws a frame on demand: idle life (breathing, blinking,
// the pet looking about) when the caller animates, one still frame under reduced motion.
//
// With the people look 'anime' (townUi.people) the learner is their VRoid avatar, as in the town: ONE avatar for every
// picture (./chars/lootAvatar.ts), dressed by each view just before it draws. A hat sits on its head as in the town
// (vrmBody putHat); an outfit is the colour of its top, as in the town (the player's avatar is a tintable base, its top
// baked white: vrmBody setOutfit). Until the avatar is there a view `waits` (nothing drawn: the caller's placeholder);
// a file that does not load gives the body built in code back. The pets are sized to the avatar as in the town
// (../characters.ts petScale).

import { Box3, Quaternion, Vector3, type Mesh, type Object3D } from 'three';
import { lootItem } from '../../../data/townGame';
import { getTownUi } from '../townUi';
import { createPerson, TILE_SCALE, type Character3DPlus } from './chars/person';
import { lootAvatar } from './chars/lootAvatar';
import { createPet } from './characters';
import type { Pet3D } from './contracts';
import { charStudio, frame, frameBox, paint } from './offscreen';

export type LootSpec =
  /** One pet, 3/4 front. */
  | { kind: 'pet'; pet: string }
  /** The player's head and shoulders wearing a hat (and an outfit). */
  | { kind: 'bust'; hat?: string | null; outfit?: string | null }
  /** The player whole, dressed, and the pet beside him. */
  | { kind: 'figure'; hat?: string | null; outfit?: string | null; pet?: string | null };

/** An outfit's colour: a loot id (data/townGame LOOT) or a hex colour as it is. */
export function outfitColor(outfit: string | null | undefined): string | null {
  if (!outfit) return null;
  return outfit.startsWith('#') ? outfit : (lootItem(outfit)?.color ?? null);
}

/** Whether pictures of the learner are drawn from their avatar (the people look 'anime'). */
export function lootUsesAvatar(spec: LootSpec): boolean {
  return spec.kind !== 'pet' && getTownUi().people === 'anime';
}

interface Pose {
  pos: Vector3;
  quat: Quaternion;
  fov: number;
  near: number;
  far: number;
}

/** The learner's body in a picture: the code-built one (the view's own), or the shared avatar (borrowed). */
interface Body {
  person: Character3DPlus;
  avatar: boolean;
}

const _box = new Box3();
const _mesh = new Box3();
const _v = new Vector3();
const TAN_HALF = Math.tan((25 * Math.PI) / 360);

/** The top of what the avatar has on its head (a hat; its hair, spring-boned, is measured by the head's top). */
export function wornTop(root: Object3D, head: number): number {
  let top = head;
  root.traverseVisible((o) => {
    const m = o as Mesh & { isSkinnedMesh?: boolean };
    if (!m.isMesh || m.isSkinnedMesh) return;
    // (exact, by the vertices: a hat's stored box can be stale, the flower crown's flowers are moved after it)
    _mesh.makeEmpty().expandByObject(m, true);
    // (nothing held high in a hand counts: only what is near the head)
    if (!_mesh.isEmpty() && _mesh.max.y > top && _mesh.max.y < head * 1.5) top = _mesh.max.y;
  });
  return top;
}

export class LootView {
  private code: Character3DPlus | null = null;
  private readonly pet: Pet3D | null = null;
  private pose: Pose | null = null;
  private aspect = 0;
  /** The avatar the pose was worked out for (a new one, after the look changed, is aimed again). */
  private aimedAt: Character3DPlus | null = null;
  private readonly spec: LootSpec;
  private readonly anime: boolean;

  constructor(spec: LootSpec) {
    this.spec = spec;
    this.anime = lootUsesAvatar(spec);
    if (spec.kind !== 'pet' && !this.anime) this.code = this.codeBody();
    const petId = spec.kind === 'pet' ? spec.pet : spec.kind === 'figure' ? spec.pet : null;
    if (petId) {
      const pet = createPet(petId);
      pet.setHeading(Math.PI / 2 - (spec.kind === 'pet' ? 0.62 : 0.3), true);
      pet.update(0.016, 0);
      // (beside the avatar, nearer: it stands smaller there, petScale)
      if (spec.kind === 'figure') pet.root.position.set(this.anime ? -0.14 : -0.3, 0, 0.18);
      this.pet = pet;
    }
  }

  private codeBody(): Character3DPlus {
    const spec = this.spec;
    const p = createPerson('player', undefined, { mood: 'happy', detail: 1 });
    if (spec.kind !== 'pet') {
      if (spec.hat) p.setHat(spec.hat);
      const color = outfitColor(spec.outfit);
      if (color) p.setOutfit(color);
    }
    // 3/4 front, turned a little towards the pet on his right (the viewer's left)
    p.setHeading(Math.PI / 2 + (spec.kind === 'bust' ? 0.3 : 0.38), true);
    p.update(0.016, 0);
    if (spec.kind === 'figure' && spec.pet) p.root.position.x = 0.16;
    return p;
  }

  /**
   * The body this view draws now: null while the avatar loads (`waiting`). The shared avatar is dressed in this view's
   * hat and outfit, turned and placed as the code body is.
   */
  private body(): Body | null {
    const spec = this.spec;
    if (spec.kind === 'pet') return null;
    if (!this.anime) return this.code ? { person: this.code, avatar: false } : null;
    const a = lootAvatar();
    if (a.state === 'failed') {
      this.code ??= this.codeBody();
      return { person: this.code, avatar: false };
    }
    const p = a.person;
    if (!p) return null;
    if (p.hatId !== (spec.hat ?? null)) p.setHat(spec.hat ?? null);
    p.setOutfit(outfitColor(spec.outfit));
    p.setHeading(Math.PI / 2 + (spec.kind === 'bust' ? 0.3 : 0.38), true);
    p.animator.setLook(0, 0);
    p.root.position.set(spec.kind === 'figure' && spec.pet ? 0.1 : 0, 0, 0);
    return { person: p, avatar: true };
  }

  /** Whether this picture waits for the learner's avatar (nothing to draw yet: show a placeholder). */
  waiting(): boolean {
    return this.anime && lootAvatar().state === 'loading';
  }

  /** Where the camera stands for a canvas of this shape (worked out once, on the rest pose). */
  private aim(aspect: number, body: Body | null): void {
    const st = charStudio();
    const cam = st.camera;
    const person = body?.person ?? null;
    if (body?.avatar && person) this.aimAvatar(aspect, person);
    else if (this.spec.kind === 'bust' && person) {
      const scale = (person.look.scale ?? 1) * TILE_SCALE;
      const hat = this.spec.hat ? 0.12 : 0;
      cam.aspect = aspect;
      cam.fov = 25 + hat * 32;
      cam.near = 0.05;
      cam.far = 20;
      cam.position.set(0.04 * scale, (0.78 + hat * 0.4) * scale, 1.9 * scale);
      cam.lookAt(0, (0.7 + hat * 0.5) * scale, 0);
      cam.updateProjectionMatrix();
    } else {
      cam.fov = 24;
      const parts = [person?.root, this.pet?.root].filter((o): o is Object3D => !!o);
      frame(st, parts, { aspect, yaw: Math.PI / 2, pitch: this.spec.kind === 'pet' ? 0.42 : 0.2, fill: this.spec.kind === 'pet' ? 0.84 : 0.9 });
    }
    this.pose = { pos: cam.position.clone(), quat: cam.quaternion.clone(), fov: cam.fov, near: cam.near, far: cam.far };
    this.aspect = aspect;
    this.aimedAt = body?.avatar ? person : null;
  }

  /**
   * The avatar is measured by its bones and what it has on (a skinned mesh's box is its bind pose's, arms out in a T):
   * head and shoulders as its portrait is (chars/portrait.ts drawAvatar) with the hat's height above, or the whole
   * figure.
   */
  private aimAvatar(aspect: number, person: Character3DPlus): void {
    const st = charStudio();
    const cam = st.camera;
    person.root.updateMatrixWorld(true);
    const head = person.headTop(_v).y;
    const top = wornTop(person.root, head);
    const x = person.root.position.x;
    if (this.spec.kind === 'bust') {
      const view0 = head * 0.36;
      const lo = head - view0 * 0.86;
      const hi = Math.max(head + view0 * 0.14, top + view0 * 0.08);
      const view = hi - lo;
      const midY = (hi + lo) / 2;
      const dist = view / 2 / TAN_HALF / Math.min(1, aspect);
      cam.aspect = aspect;
      cam.fov = 25;
      cam.position.set(x + 0.02 * dist, midY + dist * 0.06, dist);
      cam.lookAt(x, midY, 0);
      cam.near = Math.max(0.01, dist * 0.2);
      cam.far = dist * 4 + 5;
      cam.updateProjectionMatrix();
      return;
    }
    // the figure: a box as tall as the avatar with its hat, about as wide as its shoulders, and the pet beside it. An
    // outfit's square tile (no pet) from the hips up: the avatar is slim, and whole it left the top's colour small
    const tile = !this.pet && aspect < 1.3;
    _box.min.set(x - top * 0.14, tile ? top * 0.42 : 0, -top * 0.06);
    _box.max.set(x + top * 0.14, top, top * 0.06);
    if (this.pet) {
      this.pet.root.updateMatrixWorld(true);
      _box.expandByObject(this.pet.root, true);
    }
    cam.fov = 24;
    frameBox(st, _box, { aspect, yaw: Math.PI / 2, pitch: 0.16, fill: 0.96 });
  }

  /**
   * Draw a frame into `target` (its own pixel size), `dt` seconds after the last one (0 = as it stands). False when
   * nothing was drawn: no WebGL, or the avatar is still on its way (`waiting`).
   */
  draw(target: HTMLCanvasElement, dt = 0): boolean {
    const st = charStudio();
    const body = this.body();
    if (this.spec.kind !== 'pet' && !body) return false;
    const person = body?.person ?? null;
    // a still of the avatar: its hair settled after the turn (the springs swing for a moment)
    if (body?.avatar && dt === 0) for (let i = 0; i < 6; i++) body.person.update(0.05, 0);
    const aspect = target.width / Math.max(1, target.height);
    if (!this.pose || Math.abs(aspect - this.aspect) > 1e-3 || (body?.avatar && this.aimedAt !== person)) this.aim(aspect, body);
    const pose = this.pose!;
    if (dt > 0) {
      person?.update(dt, 0);
      this.pet?.update(dt, 0);
    }
    const cam = st.camera;
    cam.position.copy(pose.pos);
    cam.quaternion.copy(pose.quat);
    cam.fov = pose.fov;
    cam.near = pose.near;
    cam.far = pose.far;
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
    const parts = [person?.root, this.pet?.root].filter((o): o is Object3D => !!o);
    for (const o of parts) st.scene.add(o);
    const ok = paint(st, target);
    for (const o of parts) st.scene.remove(o);
    return ok;
  }

  dispose(): void {
    // (the avatar is shared: never this view's to free)
    this.code?.dispose();
    this.pet?.dispose();
  }
}
