// "Xem thử: nhân vật mô hình thật" on the admin page (owner, 2026-11-26: "so sánh cũ mới rồi tao mới biết đường chọn
// chứ … làm 2,3 nhân vật thôi"). Three residents as they are now beside two candidates: Quaternius' Ultimate Modular
// Men / Women (2022, CC0) and pixiv's VRoid sample avatars (anime, VRM 0.0; their conditions of use allow commercial
// use and redistribution). The files sit in .assets-try and are read by the DEV server only: a TRIAL, nothing of it
// is in the game or in a build. A VRM is read with the plain GLTFLoader here (no three-vrm yet): its materials come
// out unlit and it stands with its arms lowered by hand, so the real thing would look a little better (toon shading,
// outline, expressions).

import { useEffect, useRef, useState } from 'react';
import { AnimationMixer, Box3, Color, Vector3, type Material, type Mesh, type MeshStandardMaterial, type Object3D } from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { tr } from '../../i18n/lang';
import { townPlace } from '../../data/town';
import { castLook } from '../town/three/chars/looks';
import { renderLook } from '../town/three/chars/lookPreview';
import { canvasOf, charStudio, paint } from '../town/three/offscreen';
import { createPerson } from '../town/three/chars/person';
import { wearVrm } from '../town/three/chars/vrmBody';
import { avatarCadence } from '../town/three/chars/vrmGait';
import { Umbrellas } from '../town/three/scene/umbrellas';
import type { CharAction } from '../town/three/contracts';
import type { WeddingRole } from '../town/three/chars/wedding';
import { OUTFIT_OF, type SceneOutfit } from '../town/three/chars/outfits';
import { FACES, VRM_IDS, vrmFor } from '../../data/townVrm';
// (Westbay's people, for the sheet of older faces: their looks register with the cast)
import '../town/city/cityLooks';
import { HAT_IDS, passerLook, profileLook } from '../town/three/chars/looks';
import type { CharacterLook } from '../town/three/contracts';

const BASE = '/.assets-try/';

/** Who is compared: a resident, the Modular body and the VRoid sample that come closest. */
const ROWS: readonly { id: string; modular: string; vroid: string }[] = [
  { id: 'cafe', modular: 'qmod/W_Casual.gltf', vroid: 'vroid/AvatarSample_A.vrm' },
  { id: 'school', modular: 'qmod/M_Suit.gltf', vroid: 'vroid/AvatarSample_C.vrm' },
  { id: 'cinema', modular: 'qmod/W_Formal.gltf', vroid: 'vroid/AvatarSample_B.vrm' },
];

const box = new Box3();
const at = new Vector3();
const loader = new GLTFLoader();
const files = new Map<string, Promise<GLTF>>();
const load = (path: string) => {
  let p = files.get(path);
  if (!p) files.set(path, (p = loader.loadAsync(BASE + path)));
  return p;
};

function eachMaterial(root: Object3D, fn: (m: MeshStandardMaterial) => void): void {
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    for (const m of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Material[]) fn(m as MeshStandardMaterial);
  });
}

interface VrmJson {
  extensions?: { VRM?: { humanoid?: { humanBones?: { bone: string; node: number }[] } } };
}

/** A VRM 0.x stands in a T and looks away from +z: turned round, its arms brought down. Returns its head's height. */
async function poseVrm(g: GLTF): Promise<number | null> {
  const bones = (g.parser.json as VrmJson).extensions?.VRM?.humanoid?.humanBones;
  if (!bones) return null;
  g.scene.rotation.y = Math.PI;
  const node = async (name: string) => {
    const b = bones.find((x) => x.bone === name);
    return b ? ((await g.parser.getDependency('node', b.node)) as Object3D) : null;
  };
  const [l, r, head] = await Promise.all([node('leftUpperArm'), node('rightUpperArm'), node('head')]);
  if (l) l.rotation.z = 1.2;
  if (r) r.rotation.z = -1.2;
  g.scene.updateMatrixWorld(true);
  return head ? head.getWorldPosition(at).y : null;
}

/** One picture: the whole body, or the face close. `tint`: the resident's own skin and hair on a Quaternius body. */
async function draw(path: string, c: HTMLCanvasElement, w: number, h: number, face: boolean, tint?: { skin: string; hair: string }): Promise<void> {
  const g = await load(path);
  const root = g.scene;
  const kept = new Map<MeshStandardMaterial, Color>();
  eachMaterial(root, (m) => {
    if ('roughness' in m) {
      m.roughness = 1;
      m.metalness = 0;
    }
    if (!tint) return;
    if (m.name === 'Skin' || m.name.startsWith('Hair')) {
      kept.set(m, m.color.clone());
      m.color.set(m.name === 'Skin' ? tint.skin : tint.hair);
    }
  });
  const mixer = new AnimationMixer(root);
  // (the pack's people hold a pistol in some poses: put away)
  root.traverse((o) => {
    if (o.name === 'Pistol') o.visible = false;
  });
  const idle = g.animations.find((a) => a.name === 'Idle_Neutral') ?? g.animations.find((a) => a.name === 'Idle');
  if (idle) {
    mixer.clipAction(idle).play();
    mixer.setTime(0.3);
  }
  const headY = path.endsWith('.vrm') ? await poseVrm(g) : null;
  const st = charStudio();
  st.scene.add(root);
  root.updateMatrixWorld(true);
  box.setFromObject(root);
  const tall = box.max.y - box.min.y;
  const cam = st.camera;
  cam.aspect = w / h;
  cam.fov = 24;
  // the face: about a fifth of the body's height round the head; the body: all of it
  const mid = face ? (headY !== null ? headY + tall * 0.035 : box.min.y + tall * 0.9) : (box.max.y + box.min.y) / 2;
  const span = face ? tall * 0.24 : tall;
  const dist = (span * 0.5) / Math.tan((cam.fov * Math.PI) / 360) / 0.86;
  const yaw = Math.PI / 2 - (face ? 0.25 : 0.35);
  cam.position.set(Math.cos(yaw) * dist, mid + dist * (face ? 0.03 : 0.1), Math.sin(yaw) * dist);
  cam.near = dist * 0.05;
  cam.far = dist * 6;
  cam.lookAt(0, mid, 0);
  cam.updateProjectionMatrix();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const out = canvasOf(w * dpr, h * dpr);
  const ok = paint(st, out);
  st.scene.remove(root);
  mixer.stopAllAction();
  mixer.uncacheRoot(root);
  for (const [m, col] of kept) m.color.copy(col);
  const ctx = c.getContext('2d');
  if (!ok || !ctx) return;
  c.width = out.width;
  c.height = out.height;
  ctx.drawImage(out, 0, 0);
}

/** The avatar in the game's own actions (the code body's Animator drives it: chars/vrmBody.ts). */
interface Act {
  name: string;
  action: CharAction;
  speed: number;
  seconds: number;
  /** Seated on a vehicle (scene/vehicles3d.ts): its kind and its seat's height in tiles. */
  ride?: string;
  seat?: number;
  /** A hat of the wardrobe (chars/hats.ts). */
  hat?: string;
  /** Who (a resident's or a sheet's id; default Daniel). */
  who?: string;
  /** Where in a cycle of two steps (0…1): the time is worked out from the avatar's own cadence (`?stride`). */
  phase?: number;
  /** In the rain, an umbrella up (`?umbrella`), the body turned this far from facing the camera, the code body. */
  rain?: boolean;
  turn?: number;
  classic?: boolean;
}

/** `…?gait` in the address: a stride and a turn of the pedals frame by frame, and each vehicle's seat. */
const GAIT = typeof window !== 'undefined' && window.location.hash.includes('gait');
const strip = (name: string, action: CharAction, speed: number, from: number, step: number, n: number, ride?: string, seat?: number): Act[] =>
  Array.from({ length: n }, (_, k) => ({ name: `${name} ${k + 1}`, action, speed, seconds: from + k * step, ride, seat }));

/**
 * `…?umbrella` in the address: an umbrella held up in the rain (scene/umbrellas.ts, chars/vrmBody.ts HOLD): the learner,
 * Grace (old, stooped), a child and the code body, each standing, walking and waving, turned four ways.
 */
const UMBRELLA_SHEET = typeof window !== 'undefined' && window.location.hash.includes('umbrella');
const UMBRELLA_WHO: readonly { name: string; who: string; classic?: boolean }[] = [
  { name: 'player', who: 'player' },
  { name: 'Grace', who: 'home' },
  { name: 'kid', who: 'kid1' },
  { name: 'classic', who: 'player', classic: true },
];
const UMBRELLA_DOING: readonly { name: string; action: CharAction; speed: number; seconds: number }[] = [
  { name: 'stand', action: 'idle', speed: 0, seconds: 1.6 },
  { name: 'walk', action: 'walk', speed: 1.6, seconds: 1.6 },
  { name: 'wave', action: 'wave', speed: 0, seconds: 0.85 },
];
const UMBRELLA_TURNS = [0, Math.PI / 2, Math.PI, -Math.PI / 2];

/** `…?worn` in the address: things held and hats of the wardrobe on an avatar. */
const WORN = typeof window !== 'undefined' && window.location.hash.includes('worn');

/**
 * `…?stride` in the address: one cycle of the legs (two steps) in eight phases, seen side on, at the town's three
 * paces: a stroll (0.7 tiles/s), the player's everyday pace (1.6), the run (2.8), then an old body (Grace) and a child
 * at the everyday pace. Each phase is the time at which the avatar's own step (chars/vrmGait.ts avatarCadence) has
 * gone that far round, after the gait has settled (and Kim, Emma and Ben for the clothes of chars/vrmGarments.ts): the legs as they are at that point, not a frame of an animation.
 */
const STRIDE_SHEET = typeof window !== 'undefined' && window.location.hash.includes('stride');
const STRIDE_ROWS: readonly { name: string; who: string; action: CharAction; speed: number }[] = [
  { name: 'Dạo 0,7', who: 'school', action: 'walk', speed: 0.7 },
  { name: 'Thường 1,6', who: 'school', action: 'walk', speed: 1.6 },
  { name: 'Chạy 2,8', who: 'school', action: 'run', speed: 2.8 },
  { name: 'Grace 0,7', who: 'home', action: 'walk', speed: 0.7 },
  { name: 'Grace 1,6', who: 'home', action: 'walk', speed: 1.6 },
  { name: 'Hal 0,7', who: 'hal', action: 'walk', speed: 0.7 },
  { name: 'Trẻ con 1,6', who: 'kid1', action: 'walk', speed: 1.6 },
  // the clothes built in code over the sample (chars/vrmGarments.ts): do the legs show through them in a stride?
  { name: 'Kim 1,6', who: 'clinic', action: 'walk', speed: 1.6 },
  { name: 'Emma 1,6', who: 'cafe', action: 'walk', speed: 1.6 },
  { name: 'Ben 1,6', who: 'shop', action: 'walk', speed: 1.6 },
];
const STRIDE_PHASES = 8;

/**
 * `…?wedding` in the address: the wedding's clothes (chars/vrmWedding.ts dressWedding, chars/wedding.ts for the code
 * body) on everybody who can marry: the learner of either sex, every suitor of the town and of Westbay (the brides,
 * then the grooms), the code bodies, then couples side by side. Each from the front, three-quarters, the back, and
 * mid-stride side on (the springs of the skirt and the veil have run: the stride's sway shows in the still).
 * `…?wedding=cafe,square` shows only those (and the couples they are in).
 */
const WEDDING_SHEET = typeof window !== 'undefined' && window.location.hash.includes('wedding');
const WEDDING_ONLY = typeof window !== 'undefined' ? (/wedding=([\w,-]+)/.exec(window.location.hash)?.[1] ?? '').split(',').filter(Boolean) : [];
interface WedWho {
  id: string;
  name: string;
  role: WeddingRole;
  classic?: boolean;
}
/** The views of one person: the camera's angle round them (π/2: in front), and whether they walk. */
const WEDDING_VIEWS: readonly { key: string; yaw: number; walk?: boolean }[] = [
  { key: 'front', yaw: Math.PI / 2 },
  { key: 'three-quarter', yaw: Math.PI / 2 - 0.7 },
  { key: 'back', yaw: -Math.PI / 2 + 0.4 },
  { key: 'walk', yaw: 0.15, walk: true },
];
const WEDDING_COUPLE_VIEWS: readonly { key: string; yaw: number; walk?: boolean }[] = [
  { key: 'front', yaw: Math.PI / 2 },
  { key: 'three-quarter', yaw: Math.PI / 2 - 0.6 },
  { key: 'back', yaw: -Math.PI / 2 },
  { key: 'walk', yaw: Math.PI / 2 - 0.9, walk: true },
];

/** Everybody who can marry, brides first (data/romance, data/city/romance: a suitor courted by a man is a bride). */
async function weddingPeople(): Promise<{ people: WedWho[]; couples: [WedWho, WedWho][] }> {
  const { SUITORS } = await import('../../data/romance');
  const { CITY_SUITORS } = await import('../../data/city/romance');
  const { cityPerson } = await import('../../core/town/cityPeople');
  const nameOf = (id: string) => townPlace(id)?.resident ?? cityPerson(id)?.name ?? id;
  const suitors: WedWho[] = [...SUITORS, ...CITY_SUITORS].map((s) => ({ id: s.placeId, name: nameOf(s.placeId), role: s.courtedBy === 'male' ? 'bride' : 'groom' }));
  const all: WedWho[] = [
    { id: 'player-f', name: 'Người chơi nữ', role: 'bride' },
    ...suitors.filter((w) => w.role === 'bride'),
    { id: 'player-m', name: 'Người chơi nam', role: 'groom' },
    ...suitors.filter((w) => w.role === 'groom'),
    { id: 'player-m', name: 'Kiểu cũ nam', role: 'groom', classic: true },
    { id: 'cafe', name: 'Kiểu cũ Emma', role: 'bride', classic: true },
  ];
  const by = (id: string) => all.find((w) => w.id === id && !w.classic);
  const couples = (
    [
      ['player-m', 'cafe'],
      ['square', 'player-f'],
      ['player-m', 'tess'],
      ['rico', 'player-f'],
    ] as const
  ).flatMap(([g, b]) => {
    const groom = by(g);
    const bride = by(b);
    return groom && bride ? [[groom, bride] as [WedWho, WedWho]] : [];
  });
  const keep = (w: WedWho) => !WEDDING_ONLY.length || WEDDING_ONLY.includes(w.id);
  return { people: all.filter(keep), couples: couples.filter(([g, b]) => keep(g) || keep(b)) };
}

/** One person or a couple in wedding clothes, drawn from each view (the same people for the views that stand). */
async function drawWedding(cells: readonly (HTMLCanvasElement | null)[], who: readonly WedWho[], views: readonly { yaw: number; walk?: boolean }[], w: number, h: number): Promise<void> {
  const make = async () => {
    const chars = [];
    for (const p of who) {
      const ch = OTHERS[p.id] ? createPerson(p.id, OTHERS[p.id]) : createPerson(p.id);
      const v = vrmFor(p.id, ch.look, import.meta.env.BASE_URL);
      if (!p.classic) await wearVrm(ch, v.url, v);
      chars.push(ch);
    }
    return chars;
  };
  for (const walk of [false, true]) {
    const mine = views.map((v, i) => ({ ...v, i })).filter((v) => !!v.walk === walk && cells[v.i]);
    if (!mine.length) continue;
    const chars = await make();
    // side by side, as near as the gown lets them (its hem is about a fifth of her height out): the groom on the
    // bride's right (her left as seen), turned a little towards each other. The studio's units are the town's, so
    // the spacing follows the height.
    const h0 = Math.max(0.2, chars[0].headTop(at.set(0, 0, 0)).y);
    const xs = chars.length > 1 ? [-0.21 * h0, 0.21 * h0] : [0];
    chars.forEach((ch, k) => {
      ch.setHeading(Math.PI / 2 + (chars.length > 1 && !walk ? (k === 0 ? 0.25 : -0.25) : 0), true);
      ch.setAction(walk ? 'walk' : 'idle');
    });
    let seconds = 1;
    const speed = walk ? 1.6 : 0;
    if (walk) {
      const top = chars[0].headTop(at.set(0, 0, 0)).y - chars[0].root.position.y;
      const cadence = avatarCadence(speed, top);
      const cycle = cadence > 0 ? 2 / cadence : 1;
      seconds = Math.ceil(1.6 / cycle) * cycle + 0.3 * cycle;
    }
    const dt = walk ? 1 / 240 : 1 / 60;
    for (let t = 0; t < seconds - 1e-9; t += dt)
      chars.forEach((ch, k) => {
        ch.root.position.x = xs[k];
        ch.root.position.z += speed * dt;
        if (t <= 0.25 && t + dt > 0.25) ch.setWedding(who[k].role);
        ch.update(dt, speed);
      });
    // (not mid-blink: a picture taken as the lids came down made a bride look half asleep)
    const blinking = () => chars.some((ch) => ch.animator.face.eyes === 'half' || ch.animator.face.eyes === 'closed');
    for (let n = 0; !walk && n < 60 && blinking(); n++) chars.forEach((ch) => ch.update(1 / 60, 0));
    const st = charStudio();
    chars.forEach((ch, k) => {
      if (!ch.wedding) ch.setWedding(who[k].role);
      ch.root.position.set(xs[k], 0, 0);
      st.scene.add(ch.root);
      ch.root.updateMatrixWorld(true);
    });
    const tall = Math.max(...chars.map((ch) => Math.max(0.2, ch.headTop(at.set(0, 0, 0)).y))) * 1.1;
    const cam = st.camera;
    cam.aspect = w / h;
    cam.fov = 24;
    const span = Math.max(chars.length > 1 ? tall * 1.08 : tall, chars.length > 1 ? (tall * 1.1 * h) / w : 0);
    const dist = (span * 0.5) / Math.tan((cam.fov * Math.PI) / 360) / 0.9;
    const mid = tall * 0.47;
    for (const v of mine) {
      cam.position.set(Math.cos(v.yaw) * dist, mid + 0.06 * tall + dist * 0.05, Math.sin(v.yaw) * dist);
      cam.near = 0.02;
      cam.far = 30;
      cam.lookAt(0, mid, 0);
      cam.updateProjectionMatrix();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const out = canvasOf(w * dpr, h * dpr);
      const ok = paint(st, out);
      const c = cells[v.i];
      const ctx = c?.getContext('2d');
      if (!ok || !c || !ctx) continue;
      c.width = out.width;
      c.height = out.height;
      ctx.drawImage(out, 0, 0);
    }
    for (const ch of chars) {
      st.scene.remove(ch.root);
      ch.dispose();
    }
  }
}

/**
 * `…?outfits` in the address: the date and home outfits (chars/vrmOutfits.ts, chars/outfits.ts) of everybody who has a
 * drawn date / home portrait, each beside that portrait: everyday clothes, the date's, the home's; each from the front,
 * three-quarters, the back and mid-stride side on. `…?outfits=park,cinema` shows only those; `&big` draws them larger.
 */
const OUTFITS_SHEET = typeof window !== 'undefined' && window.location.hash.includes('outfits');
const OUTFITS_ONLY = typeof window !== 'undefined' ? (/outfits=([\w,.-]+)/.exec(window.location.hash)?.[1] ?? '').split(',').filter(Boolean) : [];
interface OutfitRow {
  id: string;
  scene: SceneOutfit | null;
  name: string;
  /** The drawn portrait that goes beside it (public/portraits, no extension). */
  portrait: string;
}
const OUTFIT_VIEWS: readonly { key: string; yaw: number; walk?: boolean; near?: boolean }[] = [
  { key: 'bust-front', yaw: Math.PI / 2, near: true },
  { key: 'bust-three-quarter', yaw: Math.PI / 2 - 0.45, near: true },
  { key: 'front', yaw: Math.PI / 2 },
  { key: 'three-quarter', yaw: Math.PI / 2 - 0.7 },
  { key: 'back', yaw: -Math.PI / 2 + 0.4 },
  { key: 'walk', yaw: 0.15, walk: true },
];
/** The outfits whose drawn sheet also has a front-facing set (public/portraits/<place>-<scene>-front). */
const FRONT_PORTRAITS = new Set(['park-date', 'park-home', 'cinema-date', 'cinema-home', 'cafe-date', 'cafe-home', 'clinic-date']);
function outfitRows(): OutfitRow[] {
  return Object.keys(OUTFIT_OF).flatMap((id) => {
    const name = townPlace(id)?.resident ?? id;
    const rows: OutfitRow[] = [{ id, scene: null, name: `${name}: ${tr('Đồ thường')}`, portrait: id }];
    for (const scene of ['date', 'home'] as const) if (OUTFIT_OF[id]?.[scene]) rows.push({ id, scene, name: `${name}: ${scene === 'date' ? tr('Đồ hẹn hò') : tr('Đồ ở nhà')}`, portrait: FRONT_PORTRAITS.has(`${id}-${scene}`) ? `${id}-${scene}-front` : `${id}-${scene}` });
    // (`?outfits=park` all of one person's, `?outfits=park.date` one outfit, `park.everyday` none)
    return rows.filter((r) => !OUTFITS_ONLY.length || OUTFITS_ONLY.includes(r.id) || OUTFITS_ONLY.includes(`${r.id}.${r.scene ?? 'everyday'}`));
  });
}

/** One person in a date or home outfit (or none), drawn from each view. */
async function drawOutfit(cells: readonly (HTMLCanvasElement | null)[], id: string, scene: SceneOutfit | null, views: readonly { yaw: number; walk?: boolean; near?: boolean }[], w: number, h: number): Promise<void> {
  for (const walk of [false, true]) {
    const mine = views.map((v, i) => ({ ...v, i })).filter((v) => !!v.walk === walk && cells[v.i]);
    if (!mine.length) continue;
    const ch = OTHERS[id] ? createPerson(id, OTHERS[id]) : createPerson(id);
    const v0 = vrmFor(id, ch.look, import.meta.env.BASE_URL);
    await wearVrm(ch, v0.url, v0);
    ch.setHeading(Math.PI / 2, true);
    ch.setAction(walk ? 'walk' : 'idle');
    let seconds = 1;
    const speed = walk ? 1.6 : 0;
    if (walk) {
      const top = ch.headTop(at.set(0, 0, 0)).y - ch.root.position.y;
      const cadence = avatarCadence(speed, top);
      const cycle = cadence > 0 ? 2 / cadence : 1;
      seconds = Math.ceil(1.6 / cycle) * cycle + 0.3 * cycle;
    }
    const dt = walk ? 1 / 240 : 1 / 60;
    for (let t = 0; t < seconds - 1e-9; t += dt) {
      ch.root.position.x = 0;
      ch.root.position.z += speed * dt;
      if (t <= 0.25 && t + dt > 0.25) ch.setSceneOutfit(scene);
      ch.update(dt, speed);
    }
    const blinking = () => ch.animator.face.eyes === 'half' || ch.animator.face.eyes === 'closed';
    for (let n = 0; !walk && n < 60 && blinking(); n++) ch.update(1 / 60, 0);
    const st = charStudio();
    if (ch.sceneOutfit !== scene) ch.setSceneOutfit(scene);
    ch.root.position.set(0, 0, 0);
    st.scene.add(ch.root);
    ch.root.updateMatrixWorld(true);
    const tall = Math.max(0.2, ch.headTop(at.set(0, 0, 0)).y) * 1.1;
    const cam = st.camera;
    cam.aspect = w / h;
    cam.fov = 24;
    for (const v of mine) {
      // (a bust: the head and the chest, as the portrait beside it)
      const vw = v.near ? h : w;
      cam.aspect = vw / h;
      const span = v.near ? (tall / 1.1) * 0.47 : tall;
      const dist = (span * 0.5) / Math.tan((cam.fov * Math.PI) / 360) / 0.9;
      const mid = v.near ? (tall / 1.1) * 0.8 : tall * 0.47;
      cam.position.set(Math.cos(v.yaw) * dist, mid + (v.near ? 0.01 : 0.06) * tall + dist * 0.05, Math.sin(v.yaw) * dist);
      cam.near = 0.02;
      cam.far = 30;
      cam.lookAt(0, mid, 0);
      cam.updateProjectionMatrix();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const out = canvasOf(vw * dpr, h * dpr);
      const ok = paint(st, out);
      const c = cells[v.i];
      const ctx = c?.getContext('2d');
      if (!ok || !c || !ctx) continue;
      c.width = out.width;
      c.height = out.height;
      ctx.drawImage(out, 0, 0);
    }
    st.scene.remove(ch.root);
    ch.dispose();
  }
}

const ACTIONS: readonly Act[] = WEDDING_SHEET || OUTFITS_SHEET
  ? []
  : UMBRELLA_SHEET
  ? UMBRELLA_WHO.flatMap((w) =>
      UMBRELLA_DOING.flatMap((d) => UMBRELLA_TURNS.map((turn, k): Act => ({ name: `${w.name} ${d.name} ${k * 90}°`, action: d.action, speed: d.speed, seconds: d.seconds, who: w.who, classic: w.classic, rain: true, turn }))),
    )
  : STRIDE_SHEET
  ? STRIDE_ROWS.flatMap((r) => Array.from({ length: STRIDE_PHASES }, (_, k): Act => ({ name: `${r.name} · ${k + 1}/8`, action: r.action, speed: r.speed, seconds: 0, who: r.who, phase: k / STRIDE_PHASES })))
  : WORN
  ? [
      { name: 'cup', action: 'drink', speed: 0, seconds: 2.2 },
      { name: 'can', action: 'water', speed: 0, seconds: 2.2 },
      { name: 'rod', action: 'fish', speed: 0, seconds: 2.5 },
      { name: 'book', action: 'read', speed: 0, seconds: 2.2 },
      ...HAT_IDS.slice(0, 6).map((hat): Act => ({ name: hat, action: 'idle', speed: 0, seconds: 0.8, hat })),
    ]
  : GAIT
  ? [
      ...strip('Chạy', 'run', 2.8, 1.3, 0.055, 6),
      ...strip('Đi', 'walk', 1.6, 1.3, 0.09, 4),
      ...strip('Xe đạp', 'sit', 3.6, 1.0, 0.07, 6, 'bike', 0.62),
      { name: 'Xe máy', action: 'sit', speed: 0, seconds: 1, ride: 'scooter', seat: 0.56 },
      { name: 'Ngựa', action: 'sit', speed: 0, seconds: 1, ride: 'horse', seat: 0.96 },
      { name: 'Ô tô', action: 'sit', speed: 0, seconds: 1, ride: 'car', seat: 0.34 },
    ]
  : [
      { name: 'Đứng', action: 'idle', speed: 0, seconds: 1.2 },
      { name: 'Đi', action: 'walk', speed: 1.6, seconds: 1.3 },
      { name: 'Chạy', action: 'run', speed: 2.8, seconds: 1.3 },
      { name: 'Ngồi', action: 'sit', speed: 0, seconds: 1.5 },
      { name: 'Nói', action: 'talk', speed: 0, seconds: 1.1 },
      { name: 'Vẫy tay', action: 'wave', speed: 0, seconds: 0.8 },
      { name: 'Reo mừng', action: 'cheer', speed: 0, seconds: 0.7 },
    ];

async function drawAction(c: HTMLCanvasElement, a: Act, w: number, h: number, side: boolean): Promise<void> {
  let ch;
  if (a.who) {
    ch = OTHERS[a.who] ? createPerson(a.who, OTHERS[a.who]) : createPerson(a.who);
    const who = vrmFor(a.who, ch.look, import.meta.env.BASE_URL);
    if (!a.classic) await wearVrm(ch, who.url, who);
  } else {
    ch = createPerson('cafe');
    await wearVrm(ch, import.meta.env.BASE_URL + 'vrm/school.vrm?acts');
  }
  ch.setHeading(Math.PI / 2 + (a.turn ?? 0), true);
  if (a.rain) ch.animator.umbrellaWant = true;
  if (a.hat) ch.setHat(a.hat);
  if (a.ride) {
    ch.ride = a.ride;
    ch.setSeatHeight(a.seat ?? 0.18);
  }
  ch.setAction(a.action);
  // a phase of the cycle: settle the gait for 1.6 s, then on to that phase (a cycle is two steps, 2 / cadence s)
  let seconds = a.seconds;
  if (a.phase !== undefined) {
    const top = ch.headTop(at.set(0, 0, 0)).y - ch.root.position.y;
    const cadence = avatarCadence(a.speed, top);
    const cycle = cadence > 0 ? 2 / cadence : 1;
    seconds = Math.ceil(1.6 / cycle) * cycle + a.phase * cycle;
  }
  // (the Animator plants the feet in the world: a walk shows only when the body really moves)
  const dt = a.phase !== undefined ? 1 / 240 : 1 / 60;
  for (let t = 0; t < seconds - 1e-9; t += dt) {
    if (!a.ride) ch.root.position.z += a.speed * dt;
    ch.update(dt, a.speed);
  }
  ch.root.position.set(0, 0, 0);
  const st = charStudio();
  st.scene.add(ch.root);
  ch.root.updateMatrixWorld(true);
  // (the umbrella is drawn by the town's one instanced mesh: one made here for the picture)
  const brolly = a.rain ? new Umbrellas() : null;
  const held = ch.umbrella();
  if (brolly) {
    brolly.begin();
    if (held) brolly.add(held, a.who ?? 'cafe');
    brolly.end();
    st.scene.add(brolly.mesh);
  }
  const cam = st.camera;
  cam.aspect = w / h;
  cam.fov = 24;
  // (framed on the avatar's own height: a sheet of phases has to show the legs; the older sheets keep their frame)
  const tall = a.phase !== undefined ? Math.max(0.2, ch.headTop(at.set(0, 0, 0)).y) * 1.12 : a.rain ? Math.max(0.2, ch.headTop(at.set(0, 0, 0)).y) * 1.45 : 1.7;
  const dist = (tall * 0.5) / Math.tan((cam.fov * Math.PI) / 360) / 0.86;
  const yaw = side ? 0.12 : Math.PI / 2 - 0.5;
  const mid = a.phase !== undefined || a.rain ? tall * 0.46 : 0.72;
  cam.position.set(Math.cos(yaw) * dist, mid + 0.08 * tall + dist * 0.06, Math.sin(yaw) * dist);
  cam.near = 0.02;
  cam.far = 30;
  cam.lookAt(0, mid, 0);
  cam.updateProjectionMatrix();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const out = canvasOf(w * dpr, h * dpr);
  const ok = paint(st, out);
  st.scene.remove(ch.root);
  if (brolly) {
    st.scene.remove(brolly.mesh);
    brolly.dispose();
  }
  ch.dispose();
  const ctx = c.getContext('2d');
  if (!ok || !ctx) return;
  c.width = out.width;
  c.height = out.height;
  ctx.drawImage(out, 0, 0);
}

/** Every VRoid sample fetched (`…?bases` in the address shows them all, body and face). */
const BASES = ['AvatarSample_A', 'AvatarSample_B', 'AvatarSample_C', 'HairSample_Female', 'HairSample_Male', 'Sakurada_Fumiriya', 'Sendagaya_Shibu', 'Darkness_Shibu', 'Sendagaya_Shino', 'Victoria_Rubin', 'Vita', 'Vivi'] as const;
const SHOW_BASES = typeof window !== 'undefined' && window.location.hash.includes('bases');

/** People without a file of their own, for the sheet: the learner as made, passers-by, children. */
const OTHERS: Record<string, CharacterLook> = {
  player: castLook('player'),
  'player-f': profileLook({ gender: 'female', skin: '#b47a52', hair: 'long', hairColor: '#3b2a22' }),
  'player-m': profileLook({ gender: 'male', skin: '#f1cba9', hair: 'spiky', hairColor: '#d36f4c' }),
  passer1: passerLook(3),
  passer2: passerLook(10),
  passer3: passerLook(17),
  passer4: passerLook(24),
  passer5: passerLook(31),
  kid1: passerLook(5, true),
  kid2: passerLook(12, true),
};
/** `…?cast=cinema,park` shows only those, larger (to look at one face closely). */
const CAST_ONLY = typeof window !== 'undefined' ? (/cast=([\w,-]+)/.exec(window.location.hash)?.[1] ?? '').split(',').filter(Boolean) : [];
const CAST_IDS: readonly string[] = [...VRM_IDS, ...Object.keys(OTHERS)].filter((id) => CAST_ONLY.length === 0 || CAST_ONLY.includes(id));
const CAST_K = CAST_ONLY.length > 0 ? 2.6 : 1;

/** `…?cast` in the address: every resident in the avatar baked for them (public/vrm), body and face. */
const SHOW_CAST = typeof window !== 'undefined' && window.location.hash.includes('cast');

async function drawResident(id: string, c: HTMLCanvasElement, w: number, h: number, face: boolean | 'chest', aged = true, straight = false, turn?: number, bare = false): Promise<void> {
  const ch = OTHERS[id] ? createPerson(id, OTHERS[id]) : createPerson(id);
  const who = vrmFor(id, ch.look, import.meta.env.BASE_URL);
  await wearVrm(ch, who.url, aged ? who : { ...who, face: undefined });
  // (the sheet of clothes shows each one without what chars/vrmGarments.ts hangs on it, to compare)
  if (bare) ch.root.traverse((o) => void (o.userData.garment && (o.visible = false)));
  ch.setHeading(Math.PI / 2, true);
  for (let t = 0; t < 0.6; t += 1 / 60) ch.update(1 / 60, 0);
  const st = charStudio();
  st.scene.add(ch.root);
  ch.root.updateMatrixWorld(true);
  const top = ch.headTop(at.set(0, 0, 0)).y;
  const cam = st.camera;
  cam.aspect = w / h;
  cam.fov = 24;
  const span = face === 'chest' ? top * 0.4 : face ? top * 0.26 : top * 1.06;
  const mid = face === 'chest' ? top * 0.74 : face ? top * 0.9 : top * 0.5;
  const dist = (span * 0.5) / Math.tan((cam.fov * Math.PI) / 360) / 0.9;
  const yaw = turn ?? Math.PI / 2 - (straight ? 0 : face ? 0.3 : 0.4);
  cam.position.set(Math.cos(yaw) * dist, mid + dist * (face ? 0.04 : 0.1), Math.sin(yaw) * dist);
  cam.near = 0.02;
  cam.far = 30;
  cam.lookAt(0, mid, 0);
  cam.updateProjectionMatrix();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const out = canvasOf(w * dpr, h * dpr);
  const ok = paint(st, out);
  st.scene.remove(ch.root);
  ch.dispose();
  const ctx = c.getContext('2d');
  if (!ok || !ctx) return;
  c.width = out.width;
  c.height = out.height;
  ctx.drawImage(out, 0, 0);
}

/**
 * `…?elders` in the address: the older and bearded people (data/townVrm.ts: Grace and Ben, and Westbay's FACES), each
 * beside their drawn portrait: the face as the sample had it, the face aged, the body aged (chars/vrmAge.ts).
 */
const SHOW_ELDERS = typeof window !== 'undefined' && window.location.hash.includes('elders');
const ELDERS: readonly string[] = ['home', 'shop', ...Object.keys(FACES).filter((id) => FACES[id].age || FACES[id].beard)];

/**
 * `…?garments` in the address: the clothes built in code (chars/vrmGarments.ts: Kim's coat and stethoscope, Emma's and
 * Ben's aprons), each person beside their drawn portrait: without them, then with them from the front, half turned,
 * the side and the back.
 */
const SHOW_GARMENTS = typeof window !== 'undefined' && window.location.hash.includes('garments');
const GARMENT_IDS: readonly string[] = ['clinic', 'cafe', 'shop'];
const GARMENT_VIEWS: readonly { turn: number; bare: boolean; near?: boolean }[] = [
  { turn: Math.PI / 2 - 0.3, bare: false, near: true },
  { turn: Math.PI / 2, bare: true },
  { turn: Math.PI / 2, bare: false },
  { turn: Math.PI / 2 - 0.6, bare: false },
  { turn: 0, bare: false },
  { turn: -Math.PI / 2, bare: false },
];

/** `…?acts` in the address: only the action sheet (quicker to look at). */
const SKIP_ROWS = typeof window !== 'undefined' && /acts|bases|cast|gait|worn|elders|stride|garments|umbrella|wedding|outfits/.test(window.location.hash);

const W = 190;
const H = 300;
/** The wedding sheet's pictures: one person, a couple (`…&big`: twice the size, to look closely). */
const WED_K = typeof window !== 'undefined' && /[?&]big/.test(window.location.hash) ? 2.2 : 1;
const WED_W = Math.round(200 * WED_K);
const WED_CW = Math.round(280 * WED_K);
const WED_H = Math.round(300 * WED_K);
const F = 190;

type Cell = HTMLCanvasElement | null;

export default function ModelPreview() {
  // per row: [now body, now face, modular body, modular face, vroid body, vroid face]
  const cells = useRef<Cell[][]>(ROWS.map(() => []));
  const acts = useRef<Cell[]>([]);
  const bases = useRef<Cell[]>([]);
  const cast = useRef<Cell[]>([]);
  const elders = useRef<Cell[]>([]);
  const garments = useRef<Cell[]>([]);
  const wedCells = useRef<Cell[]>([]);
  const outCells = useRef<Cell[]>([]);
  const [outList] = useState<OutfitRow[]>(() => (OUTFITS_SHEET ? outfitRows() : []));
  const [wed, setWed] = useState<{ people: WedWho[]; couples: [WedWho, WedWho][] } | null>(null);
  const [note, setNote] = useState('');
  // the wedding sheet: who is on it (read from the romance data), then each drawn in turn
  useEffect(() => {
    if (!WEDDING_SHEET) return;
    let gone = false;
    void weddingPeople().then((w) => void (!gone && setWed(w)));
    return () => {
      gone = true;
    };
  }, []);
  // the outfits sheet: each row drawn in turn
  useEffect(() => {
    if (!OUTFITS_SHEET) return;
    const live = { gone: false };
    void (async () => {
      try {
        const rows = outList;
        for (let i = 0; i < rows.length && !live.gone; i++) {
          const n = OUTFIT_VIEWS.length;
          await drawOutfit(outCells.current.slice(i * n, i * n + n), rows[i].id, rows[i].scene, OUTFIT_VIEWS, WED_W, WED_H);
        }
        if (!live.gone) setNote('xong');
      } catch (e) {
        if (!live.gone) setNote(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      live.gone = true;
    };
  }, [outList]);
  useEffect(() => {
    if (!wed) return;
    const live = { gone: false };
    void (async () => {
      try {
        for (let i = 0; i < wed.people.length && !live.gone; i++) {
          const n = WEDDING_VIEWS.length;
          await drawWedding(wedCells.current.slice(i * n, i * n + n), [wed.people[i]], WEDDING_VIEWS, WED_W, WED_H);
        }
        const base = wed.people.length * WEDDING_VIEWS.length;
        for (let i = 0; i < wed.couples.length && !live.gone; i++) {
          const n = WEDDING_COUPLE_VIEWS.length;
          await drawWedding(wedCells.current.slice(base + i * n, base + i * n + n), wed.couples[i], WEDDING_COUPLE_VIEWS, WED_CW, WED_H);
        }
        if (!live.gone) setNote('xong');
      } catch (e) {
        if (!live.gone) setNote(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      live.gone = true;
    };
  }, [wed]);

  useEffect(() => {
    const live = { gone: false };
    const put = (c: Cell, pic: HTMLCanvasElement | null) => {
      const ctx = c?.getContext('2d');
      if (!c || !pic || !ctx) return;
      c.width = pic.width;
      c.height = pic.height;
      ctx.drawImage(pic, 0, 0);
    };
    void (async () => {
      try {
        for (let i = 0; i < (SKIP_ROWS ? 0 : ROWS.length) && !live.gone; i++) {
          const row = ROWS[i];
          const look = castLook(row.id);
          const c = cells.current[i];
          put(c[0], renderLook(look, W * 2, H * 2, true));
          put(c[1], renderLook(look, F * 2, F * 2, false));
          const tint = { skin: look.skin, hair: look.hair.color };
          if (c[2]) await draw(row.modular, c[2], W, H, false, tint);
          if (c[3]) await draw(row.modular, c[3], F, F, true, tint);
          if (c[4]) await draw(row.vroid, c[4], W, H, false);
          if (c[5]) await draw(row.vroid, c[5], F, F, true);
        }
        for (let i = 0; SHOW_CAST && i < CAST_IDS.length && !live.gone; i++) {
          const body = cast.current[i * 2];
          const face = cast.current[i * 2 + 1];
          if (body) await drawResident(CAST_IDS[i], body, 150 * CAST_K, 250 * CAST_K, false);
          if (face) await drawResident(CAST_IDS[i], face, 170 * CAST_K, 170 * CAST_K, true);
        }
        for (let i = 0; SHOW_ELDERS && i < ELDERS.length && !live.gone; i++) {
          const [before, after, front, body] = [0, 1, 2, 3].map((k) => elders.current[i * 4 + k]);
          if (before) await drawResident(ELDERS[i], before, 170, 170, true, false);
          if (after) await drawResident(ELDERS[i], after, 170, 170, true);
          if (front) await drawResident(ELDERS[i], front, 170, 170, true, true, true);
          if (body) await drawResident(ELDERS[i], body, 120, 200, false);
        }
        for (let i = 0; SHOW_GARMENTS && i < GARMENT_IDS.length && !live.gone; i++) {
          for (let k = 0; k < GARMENT_VIEWS.length && !live.gone; k++) {
            const c = garments.current[i * GARMENT_VIEWS.length + k];
            if (c) await drawResident(GARMENT_IDS[i], c, 160, GARMENT_VIEWS[k].near ? 160 : 280, GARMENT_VIEWS[k].near ? 'chest' : false, true, false, GARMENT_VIEWS[k].turn, GARMENT_VIEWS[k].bare);
          }
        }
        for (let i = 0; SHOW_BASES && i < BASES.length && !live.gone; i++) {
          const body = bases.current[i * 2];
          const face = bases.current[i * 2 + 1];
          if (body) await draw(`vroid/${BASES[i]}.vrm`, body, 150, 230, false);
          if (face) await draw(`vroid/${BASES[i]}.vrm`, face, 150, 150, true);
        }
        for (let i = 0; i < (SHOW_BASES || SHOW_CAST || SHOW_ELDERS || SHOW_GARMENTS ? 0 : ACTIONS.length) && !live.gone; i++) {
          const front = acts.current[i * 2];
          const side = acts.current[i * 2 + 1];
          if (front) await drawAction(front, ACTIONS[i], 150, 230, false);
          if (side) await drawAction(side, ACTIONS[i], 150, 230, true);
        }
        if (!live.gone && !WEDDING_SHEET && !OUTFITS_SHEET) setNote('xong');
      } catch (e) {
        if (!live.gone) setNote(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      live.gone = true;
    };
  }, []);

  if (!import.meta.env.DEV) return <p className="adm-scene">Bản thử này chỉ chạy trên máy dev (mô hình chưa nằm trong bản build).</p>;
  const cell = (i: number, k: number, w: number, h: number) => <canvas ref={(el) => void (cells.current[i][k] = el)} className="adm-pic" style={{ width: w, height: h }} />;
  return (
    <div className="stack-md" data-models={note}>
      <p className="adm-scene">Bản thử, chưa có gì vào game. Mỗi hàng một người: bây giờ, Quaternius Modular (2022, CC0), VRoid (anime, mẫu của pixiv).</p>
      {SHOW_CAST && (
        <ul className="adm-faces">
          {CAST_IDS.map((id, i) => (
            <li key={id} className="adm-model">
              <div className="adm-look-pair">
                <canvas ref={(el) => void (cast.current[i * 2] = el)} className="adm-pic" style={{ width: 150 * CAST_K, height: 250 * CAST_K }} />
                <canvas ref={(el) => void (cast.current[i * 2 + 1] = el)} className="adm-pic" style={{ width: 170 * CAST_K, height: 170 * CAST_K }} />
              </div>
              <span className="adm-scene">{townPlace(id)?.resident ?? id}</span>
            </li>
          ))}
        </ul>
      )}
      {SHOW_ELDERS && (
        <ul className="adm-faces">
          {ELDERS.map((id, i) => (
            <li key={id} className="adm-model">
              <div className="adm-look-pair">
                <div
                  className="adm-pic"
                  role="img"
                  aria-label={id}
                  style={{ width: 170, height: 170, backgroundImage: `url(${import.meta.env.BASE_URL}portraits/${id}.webp)`, backgroundSize: '300% 300%', backgroundPosition: '0 0' }}
                />
                {[0, 1, 2].map((k) => (
                  <canvas key={k} ref={(el) => void (elders.current[i * 4 + k] = el)} className="adm-pic" style={{ width: 170, height: 170 }} />
                ))}
                <canvas ref={(el) => void (elders.current[i * 4 + 3] = el)} className="adm-pic" style={{ width: 120, height: 200 }} />
              </div>
              <span className="adm-scene">{townPlace(id)?.resident ?? id}</span>
            </li>
          ))}
        </ul>
      )}
      {SHOW_GARMENTS && (
        <ul className="adm-faces">
          {GARMENT_IDS.map((id, i) => (
            <li key={id} className="adm-model">
              <div className="adm-look-pair">
                <div
                  className="adm-pic"
                  role="img"
                  aria-label={id}
                  style={{ width: 160, height: 160, backgroundImage: `url(${import.meta.env.BASE_URL}portraits/${id}.webp)`, backgroundSize: '300% 300%', backgroundPosition: '0 0' }}
                />
                {GARMENT_VIEWS.map((v, k) => (
                  <canvas key={k} ref={(el) => void (garments.current[i * GARMENT_VIEWS.length + k] = el)} className="adm-pic" style={{ width: 160, height: v.near ? 160 : 280 }} />
                ))}
              </div>
              <span className="adm-scene">{townPlace(id)?.resident ?? id}</span>
            </li>
          ))}
        </ul>
      )}
      {OUTFITS_SHEET && (
        <ul className="adm-faces">
          {outList.map((r, i) => {
            const near = OUTFIT_VIEWS.map((v, k) => ({ v, k })).filter((x) => x.v.near);
            const full = OUTFIT_VIEWS.map((v, k) => ({ v, k })).filter((x) => !x.v.near);
            const pic = (name: string) => (
              <div
                className="adm-pic"
                role="img"
                aria-label={name}
                style={{ width: WED_H, height: WED_H, backgroundImage: `url(${import.meta.env.BASE_URL}portraits/${name}.webp)`, backgroundSize: '300% 300%', backgroundPosition: '0 0' }}
              />
            );
            return (
              <li key={`${r.id}-${r.scene ?? 'everyday'}`} className="adm-model">
                <div className="adm-look-pair">
                  {pic(r.portrait)}
                  {near.map(({ v, k }) => (
                    <canvas key={v.key} ref={(el) => void (outCells.current[i * OUTFIT_VIEWS.length + k] = el)} className="adm-pic" style={{ width: WED_H, height: WED_H }} />
                  ))}
                </div>
                <div className="adm-look-pair">
                  {pic(r.scene ? r.portrait.replace('-front', '') : r.portrait)}
                  {full.map(({ v, k }) => (
                    <canvas key={v.key} ref={(el) => void (outCells.current[i * OUTFIT_VIEWS.length + k] = el)} className="adm-pic" style={{ width: WED_W, height: WED_H }} />
                  ))}
                </div>
                <span className="adm-scene">{r.name}</span>
              </li>
            );
          })}
        </ul>
      )}
      {wed && (
        <>
          {(['bride', 'groom'] as const).map((role) => !wed.people.some((p) => p.role === role) ? null : (
            <div key={role} className="stack-md">
              <h3 className="adm-sub">{role === 'bride' ? 'Cô dâu: trước, 3/4, sau lưng, đang đi' : 'Chú rể: trước, 3/4, sau lưng, đang đi'}</h3>
              <ul className="adm-faces">
                {wed.people.map((p, i) =>
                  p.role !== role ? null : (
                    <li key={`${p.id}-${p.classic ? 'c' : 'v'}`} className="adm-model">
                      <div className="adm-look-pair">
                        {WEDDING_VIEWS.map((v, k) => (
                          <canvas key={v.key} ref={(el) => void (wedCells.current[i * WEDDING_VIEWS.length + k] = el)} className="adm-pic" style={{ width: WED_W, height: WED_H }} />
                        ))}
                      </div>
                      <span className="adm-scene">{p.name}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
          {wed.couples.length > 0 && <h3 className="adm-sub">Cặp đôi</h3>}
          <ul className="adm-faces">
            {wed.couples.map(([g, b], i) => (
              <li key={`${g.id}-${b.id}`} className="adm-model">
                <div className="adm-look-pair">
                  {WEDDING_COUPLE_VIEWS.map((v, k) => (
                    <canvas key={v.key} ref={(el) => void (wedCells.current[wed.people.length * WEDDING_VIEWS.length + i * WEDDING_COUPLE_VIEWS.length + k] = el)} className="adm-pic" style={{ width: WED_CW, height: WED_H }} />
                  ))}
                </div>
                <span className="adm-scene">
                  {g.name} · {b.name}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {SHOW_BASES && (
        <ul className="adm-faces">
          {BASES.map((name, i) => (
            <li key={name} className="adm-model">
              <div className="adm-look-pair">
                <canvas ref={(el) => void (bases.current[i * 2] = el)} className="adm-pic" style={{ width: 150, height: 230 }} />
                <canvas ref={(el) => void (bases.current[i * 2 + 1] = el)} className="adm-pic" style={{ width: 150, height: 150 }} />
              </div>
              <span className="adm-pick-id">{name}</span>
            </li>
          ))}
        </ul>
      )}
      {!WEDDING_SHEET && !OUTFITS_SHEET && <h3 className="adm-sub">Thân VRoid với động tác của game (nhìn chéo và nhìn ngang)</h3>}
      <ul className="adm-faces">
        {ACTIONS.map((x, i) => (
          <li key={x.name} className="adm-model">
            <div className="adm-look-pair">
              <canvas ref={(el) => void (acts.current[i * 2] = el)} className="adm-pic" style={{ width: 150, height: 230 }} />
              <canvas ref={(el) => void (acts.current[i * 2 + 1] = el)} className="adm-pic" style={{ width: 150, height: 230 }} />
            </div>
            <span className="adm-scene">{x.name}</span>
          </li>
        ))}
      </ul>
      <div className="adm-cmp">
        <span className="adm-who">Bây giờ</span>
        <span className="adm-who">Quaternius Modular 2022</span>
        <span className="adm-who">VRoid (anime)</span>
        {ROWS.map((row, i) => (
          <div key={row.id} className="adm-cmp-row">
            {[0, 2, 4].map((k) => (
              <div key={k} className="adm-look-pair">
                {cell(i, k, W, H)}
                {cell(i, k + 1, F, F)}
              </div>
            ))}
            <span className="adm-scene">{townPlace(row.id)?.resident ?? row.id}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
