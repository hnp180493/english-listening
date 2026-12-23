// Portraits: head and shoulders, 3/4 front, drawn with the shared offscreen renderer (../offscreen.ts) onto a fresh
// 2D canvas (transparent background). Cached per (id, size, mood, hat, outfit): the conversation panel asks often.
// Every face of core/town/faceMood.ts is drawn (./feelFace.ts: a VRoid avatar's expressions, the code body's eyes and
// mouth).
//
// With the people look 'anime' (townUi.people) somebody's portrait is drawn from the avatar they wear in the world
// (./vrmPeople.ts avatarOf: their VRoid, or a Quaternius body for the old and the children), not from the body built in
// code (owner, 2026-12-05: "hình avatar vẫn hiện hình cũ trong khi setting chọn anime 3d"). Its file is read only when
// a portrait on screen asks (`ask`), one at a time; meanwhile the code portrait shows, and a listener
// (`subscribePortraits`) hears when the avatar's are drawn. At most DRESSED_MAX avatars stay parsed for more pictures.

import { Mesh, MeshBasicMaterial, Vector3, type Material } from 'three';
import type { CharacterId } from '../contracts';
import { canDraw3d, canvasOf, charStudio, compileStudio, paint } from '../offscreen';
import { getTownUi } from '../../townUi';
import { LEG_GROW } from './anim';
import { keepForStages } from './materials';
import { createPerson, TILE_SCALE, type Character3DPlus } from './person';
import { playerLookKey } from './looks';
import { avatarOf } from './vrmPeople';
import type { FaceMood } from '../../../../core/town/faceMood';
import { MOOD_EYES_MOUTH } from './feelFace';

type Mood = FaceMood;
/** The faces drawn ahead once an avatar arrives (the plain one and a right answer's); the others when asked. */
const MOODS: readonly Mood[] = ['neutral', 'happy'];

const cache = new Map<string, HTMLCanvasElement>();
let warmed: Promise<void> | null = null;

/** The portraits' shaders compiled in the background, once (portraitWarm.ts waits for it before the first portrait). */
export function warmPortraitShaders(): Promise<void> {
  if (warmed) return warmed;
  const st = charStudio();
  const person = createPerson('player', undefined, { mood: 'happy', detail: 1, studio: true });
  person.update(0.016, 0);
  st.scene.add(person.root);
  // only there to compile the shaders: offscreen paint() leaves it out of every picture (on a phone it stood in front
  // of the first portraits drawn)
  person.root.userData.warmOnly = true;
  warmed = compileStudio(st).finally(() => {
    st.scene.remove(person.root);
    person.dispose();
  });
  return warmed;
}
const CACHE_MAX = 64;

function remember(key: string, c: HTMLCanvasElement): void {
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string);
  cache.set(key, c);
}

function cached(key: string): HTMLCanvasElement | undefined {
  const hit = cache.get(key);
  if (hit) {
    // most recently used last
    cache.delete(key);
    cache.set(key, hit);
  }
  return hit;
}

export interface PortraitOptions {
  hat?: string | null;
  outfit?: string | null;
  /**
   * A portrait on screen: with the 'anime' look, read this person's avatar if it is not here yet (the code portrait
   * meanwhile; `subscribePortraits` tells when to ask again). Drawing ahead (portraitWarm.ts) does not ask.
   */
  ask?: boolean;
}

/**
 * Render a portrait to a new canvas of `size` × `size` px (device pixels: pass size × devicePixelRatio for crisp UI).
 * The canvas is the cached one: draw it, do not draw on it. Without WebGL it is a clear canvas.
 */
export function renderPortrait(id: CharacterId, size: number, mood: Mood = 'neutral', opts: PortraitOptions = {}): HTMLCanvasElement {
  if (getTownUi().people === 'anime') {
    const a = avatarPortrait(id, size, mood, opts);
    if (a) return a;
    // a portrait on screen whose avatar is on its way: nothing yet (art.tsx draws again when it is here), never the
    // code-built face first and the avatar's after (owner, 2026-12-11: "lâu lâu còn model cũ, anime3d lẫn lộn nữa?").
    // The code face only when the avatar cannot be drawn at all.
    if (opts.ask && canDraw3d() && !failed.has(personKey(id, opts))) return canvasOf(size, size);
  }
  return codePortrait(id, size, mood, opts);
}

/** The portrait of the body built in code (the classic look, and while an avatar loads or when it cannot). */
function codePortrait(id: CharacterId, size: number, mood: Mood, opts: PortraitOptions): HTMLCanvasElement {
  const key = `${id}|${size}|${mood}|${opts.hat ?? ''}|${opts.outfit ?? ''}|${id === 'player' ? playerLookKey() : ''}`;
  const hit = cached(key);
  if (hit) return hit;
  const out = canvasOf(size, size);
  const st = charStudio();
  const person = createPerson(id, undefined, { detail: 1, studio: true });
  person.animator.feel = mood === 'neutral' ? null : mood;
  if (opts.hat) person.setHat(opts.hat);
  if (opts.outfit) person.setOutfit(opts.outfit);
  // turned a little to the viewer's left (3/4), standing still with the expression set
  person.setHeading(Math.PI / 2 + 0.3, true);
  person.update(0.016, 0);
  st.scene.add(person.root);
  const scale = (person.look.scale ?? 1) * TILE_SCALE;
  const hat = opts.hat ? 0.12 : 0;
  const cam = st.camera;
  cam.aspect = 1;
  cam.position.set(0.04 * scale, (0.78 + LEG_GROW + hat * 0.4) * scale, 1.9 * scale);
  cam.lookAt(0, (0.7 + LEG_GROW + hat * 0.5) * scale, 0);
  cam.fov = 25 + hat * 32;
  cam.near = 0.05;
  cam.far = 20;
  cam.updateProjectionMatrix();
  const drawn = paint(st, out);
  cam.fov = 24;
  person.dispose();
  // a failed draw (no WebGL) is not kept: the caller shows its stand-in, and a later try may work
  if (!drawn) return out;
  remember(key, out);
  return out;
}

// ───────────── the avatar's portrait ─────────────

/** How many avatars stay parsed and dressed for more pictures (a VRM is 2 MB of file; each its own textures). */
const DRESSED_MAX = 2;
/** Dressed avatars by person (the least recently used first). */
const dressed = new Map<string, Character3DPlus>();
/** People whose avatar is being read: the sizes asked for meanwhile (drawn in both moods once it is there). */
const loading = new Map<string, Set<number>>();
/** People whose avatar did not load (the code portrait for this visit). */
const failed = new Set<string>();
const queue: (() => Promise<void>)[] = [];
let busy = false;
/** Bumped when the town is left: an avatar arriving after that is dropped. */
let epoch = 0;
let version = 0;
const listeners = new Set<() => void>();

/** Called when avatar portraits were drawn (ask for the portrait again: the avatar's is cached now). */
export function subscribePortraits(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
/** Changes whenever avatar portraits were drawn (for useSyncExternalStore). */
export function portraitsVersion(): number {
  return version;
}

/** The person as their avatar sees it: who, and what they have on. */
function personKey(id: CharacterId, opts: PortraitOptions): string {
  return `${id}|${opts.hat ?? ''}|${opts.outfit ?? ''}|${id === 'player' ? playerLookKey() : ''}`;
}

function avatarPortrait(id: CharacterId, size: number, mood: Mood, opts: PortraitOptions): HTMLCanvasElement | null {
  const who = personKey(id, opts);
  const key = `a|${who}|${size}|${mood}`;
  const hit = cached(key);
  if (hit) return hit;
  const person = dressed.get(who);
  if (person) {
    dressed.delete(who);
    dressed.set(who, person);
    const out = canvasOf(size, size);
    if (drawAvatar(person, out, mood, id === 'player')) {
      remember(key, out);
      return out;
    }
    return null;
  }
  if (opts.ask && !failed.has(who) && canDraw3d()) want(id, who, size, opts);
  // the avatar's picture at another size or mood, while this one is drawn: never back to the code-built face once the
  // avatar's was seen
  return otherAvatarPicture(who, size, mood);
}

function otherAvatarPicture(who: string, size: number, mood: Mood): HTMLCanvasElement | null {
  const prefix = `a|${who}|`;
  let best: HTMLCanvasElement | null = null;
  for (const [k, c] of cache) {
    if (!k.startsWith(prefix)) continue;
    if (!best || k.endsWith('|' + mood)) best = c;
  }
  if (!best) return null;
  if (best.width === size) return best;
  const out = canvasOf(size, size);
  const ctx = out.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(best, 0, 0, size, size);
  return out;
}

function want(id: CharacterId, who: string, size: number, opts: PortraitOptions): void {
  const sizes = loading.get(who);
  if (sizes) {
    sizes.add(size);
    return;
  }
  loading.set(who, new Set([size]));
  const ep = epoch;
  queue.push(async () => {
    if (ep !== epoch) return;
    // the learner's look moved on while this waited: dressed now they would be kept as a look they do not have on (it is
    // asked for again when chosen again)
    if (personKey(id, opts) !== who) {
      loading.delete(who);
      return;
    }
    let person: Character3DPlus | null = null;
    try {
      person = await dressAvatar(id, opts, () => ep !== epoch);
    } catch (err) {
      console.warn('[town] avatar portrait not drawn, the usual one stays:', id, err);
    }
    if (ep !== epoch) {
      person?.dispose();
      return;
    }
    const asked = loading.get(who) ?? new Set<number>();
    loading.delete(who);
    if (!person) {
      failed.add(who);
      // told as well: whoever shows them holds a clear picture until asked again (the code face now)
      version++;
      for (const fn of [...listeners]) fn();
      return;
    }
    while (dressed.size >= DRESSED_MAX) {
      const [oldest, gone] = dressed.entries().next().value as [string, Character3DPlus];
      dressed.delete(oldest);
      gone.dispose();
    }
    dressed.set(who, person);
    // every size asked for, both moods: a smile after a right answer never falls back to the code-built face
    for (const s of asked)
      for (const m of MOODS) {
        const out = canvasOf(s, s);
        if (drawAvatar(person, out, m, who.startsWith('player|'))) remember(`a|${who}|${s}|${m}`, out);
      }
    version++;
    for (const fn of [...listeners]) fn();
  });
  void pump();
}

async function pump(): Promise<void> {
  if (busy) return;
  busy = true;
  try {
    for (let job = queue.shift(); job; job = queue.shift()) await job();
  } finally {
    busy = false;
  }
}

/**
 * A person dressed in their avatar, standing for a picture, its shaders compiled (null when they are no longer
 * wanted). Also the wardrobe's and the egg shop's pictures of the learner (./lootAvatar.ts), smiling there.
 */
export async function dressAvatar(id: CharacterId, opts: PortraitOptions, gone: () => boolean, mood: 'neutral' | 'happy' = 'neutral'): Promise<Character3DPlus | null> {
  const person = createPerson(id, undefined, { mood, studio: true });
  if (opts.hat) person.setHat(opts.hat);
  if (opts.outfit) person.setOutfit(opts.outfit);
  person.setHeading(Math.PI / 2 + 0.3, true);
  // looking ahead, no glances aside
  person.animator.setLook(0, 0);
  person.update(0.016, 0);
  const { who, quat } = avatarOf(id, person.look);
  const worn = quat
    ? await (await import('./quatBody')).wearQuat(person, quat, 1, gone)
    : await (await import('./vrmBody')).wearVrm(person, who.url, who, gone);
  if (!worn || gone()) {
    person.dispose();
    return null;
  }
  // the avatar's own setOutfit is put on as it is worn: a colour set before that stayed on the hidden code body
  if (opts.hat) person.setHat(opts.hat);
  if (opts.outfit) person.setOutfit(opts.outfit);
  // (an avatar put on takes the town's hour: the studio has no night)
  person.setNight(0);
  // (a Quaternius body's head is a smaller share of it, and an old one's is bowed: framed with more room above)
  person.root.userData.quatPortrait = !!quat;
  // its shaders compiled in the background before the first picture (out of every picture meanwhile)
  const st = charStudio();
  person.update(0.05, 0);
  person.root.userData.warmOnly = true;
  st.scene.add(person.root);
  await compileStudio(st);
  st.scene.remove(person.root);
  person.root.userData.warmOnly = false;
  if (gone()) {
    person.dispose();
    return null;
  }
  return person;
}

const _top = new Vector3();
/** Where the eyes are in a drawn avatar portrait, in its pixels (left = the one on the picture's left). */
export interface FacePoints {
  left: { x: number; y: number };
  right: { x: number; y: number };
}
const faces = new WeakMap<HTMLCanvasElement, FacePoints>();
/** The eyes of a portrait this module drew from an avatar (null for any other picture): the bruise is placed from them. */
export function portraitFace(canvas: HTMLCanvasElement): FacePoints | null {
  return faces.get(canvas) ?? null;
}
const TAN_HALF = Math.tan((25 * Math.PI) / 360);


const IRIS = keepForStages(new MeshBasicMaterial({ color: 0xff00ff }));
const BLACK = keepForStages(new MeshBasicMaterial({ color: 0x000000 }));
const NONE = new MeshBasicMaterial({ visible: false });

/**
 * Where the two irises are in the picture just drawn (the learner's portrait, for the bruise): the same scene drawn once more
 * with the iris materials flat magenta, the hair flat black (it hides an eye as it does in the picture) and the rest not drawn, and the magenta found in the pixels. Exact for any avatar,
 * since it is the eyes as they are on this picture (what the hair hides is hidden here too). null when two eyes cannot be told.
 */
function probeEyes(st: ReturnType<typeof charStudio>, person: Character3DPlus, out: HTMLCanvasElement): FacePoints | null {
  const swapped: [Mesh, Material | Material[]][] = [];
  person.root.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    swapped.push([m, m.material]);
    const next = mats.map((x) => (/iris/i.test(x.name ?? '') ? IRIS : /hair/i.test(x.name ?? '') ? BLACK : NONE));
    m.material = Array.isArray(m.material) ? next : next[0];
  });
  const probe = canvasOf(out.width, out.height);
  let ok = false;
  try {
    ok = paint(st, probe);
  } finally {
    for (const [m, mat] of swapped) m.material = mat;
  }
  if (!ok) return null;
  const w = probe.width;
  const h = probe.height;
  let data: Uint8ClampedArray;
  try {
    data = probe.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data;
  } catch {
    return null;
  }
  const xs: number[] = [];
  const ys: number[] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (data[i + 3] > 128 && data[i] > 90 && data[i + 2] > 90 && data[i + 1] < 70) {
        xs.push(x);
        ys.push(y);
      }
    }
  if (xs.length < 6) return null;
  // two clusters: split at the widest gap between the columns that hold iris pixels
  const cols = [...new Set(xs)].sort((a, b) => a - b);
  let gapAt = -1;
  let gap = 0;
  for (let i = 1; i < cols.length; i++) {
    if (cols[i] - cols[i - 1] > gap) {
      gap = cols[i] - cols[i - 1];
      gapAt = cols[i];
    }
  }
  if (gap < Math.max(3, w * 0.02)) return null;
  const mean = (pick: (i: number) => boolean) => {
    let sx = 0;
    let sy = 0;
    let n = 0;
    for (let i = 0; i < xs.length; i++) {
      if (!pick(i)) continue;
      sx += xs[i];
      sy += ys[i];
      n++;
    }
    return n ? { x: sx / n, y: sy / n } : null;
  };
  const left = mean((i) => xs[i] < gapAt);
  const right = mean((i) => xs[i] >= gapAt);
  return left && right ? { left, right } : null;
}

/** Draw a dressed avatar head and shoulders into `out` with this expression. */
function drawAvatar(person: Character3DPlus, out: HTMLCanvasElement, mood: Mood, probe = false): boolean {
  const anim = person.animator;
  anim.mood = 'neutral';
  anim.feel = mood === 'neutral' ? null : mood;
  anim.setLook(0, 0);
  // the expression eased in, and never caught in a blink: the eyes as the mood wants them for the last few steps
  const eyes = MOOD_EYES_MOUTH[mood].eyes;
  for (let i = 0, steady = 0; i < 80 && steady < 6; i++) {
    person.update(0.05, 0);
    steady = anim.face.eyes === eyes ? steady + 1 : 0;
  }
  // (the studio has no night)
  person.setNight(0);
  const st = charStudio();
  st.scene.add(person.root);
  person.root.updateMatrixWorld(true);
  const top = person.headTop(_top).y;
  // the avatar's head is a smaller share of its height than the code body's; a child's a larger one
  const kid = (person.look.scale ?? 1) < 0.9;
  const view = top * (kid ? 0.5 : 0.36);
  // (a little room over the hair: an old body's bowed head reaches a little past its measured top)
  const midY = top - view * (person.root.userData.quatPortrait ? 0.26 : 0.36);
  const dist = view / 2 / TAN_HALF;
  const cam = st.camera;
  cam.aspect = 1;
  cam.fov = 25;
  cam.position.set(0.02 * dist, midY + dist * 0.06, dist);
  cam.lookAt(0, midY, 0);
  cam.near = Math.max(0.01, dist * 0.2);
  cam.far = dist * 4 + 5;
  cam.updateProjectionMatrix();
  const drawn = paint(st, out);
  cam.fov = 24;
  if (drawn && probe) {
    const f = probeEyes(st, person, out);
    if (f) faces.set(out, f);
  }
  st.scene.remove(person.root);
  return drawn;
}

/** Forget the cached portraits (leaving the town). */
export function disposePortraits(): void {
  cache.clear();
  warmed = null;
  epoch++;
  queue.length = 0;
  loading.clear();
  failed.clear();
  for (const p of dressed.values()) p.dispose();
  dressed.clear();
}
