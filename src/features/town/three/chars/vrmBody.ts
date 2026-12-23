// A resident shown as a VRoid avatar (VRM, read with @pixiv/three-vrm: toon shading, outline, spring bones for hair
// and skirts, face expressions) in place of the body built in code (owner, 2026-11-26: "làm tiếp VRoid nhưng có
// setting cho chọn model trở lại như cũ"; the choice is townUi.people, the list of who has a model is
// data/townVrm.ts, the gate is ./vrmPeople.ts). This file is the heavy half: it is imported lazily, so three-vrm
// and the models cost nothing until somebody with a model is on the stage with the setting on.
//
// A VRM has no animations. Nothing is retargeted from files: the code-built body's own Animator (./anim.ts) keeps
// running on the hidden body and its pose is copied onto the VRM's humanoid bones every frame, so every action the
// game already has (walk, run, sit, talk, wave, yes / no, cheer, the head following who speaks) carries over, and so
// do the engine's place, turn and name tag. Things held in the hand (cup, watering can, rod, book) are the avatar's
// own, the wardrobe's hats sit on its head (putHat), and an outfit's colour goes on the top of a tintable avatar (the
// learner's is one: setOutfit below).
//
// The two rigs differ in three ways the copy has to bridge:
//  - the arms: the code body rests with its arms down, a VRM in a T. An upper arm takes the pose after a quarter turn
//    down (REST_L / REST_R); a forearm's own turn is re-expressed in the turned frame;
//  - the legs: a VRM's are far longer for its height, so the hips' rise and fall is scaled by the legs' ratio, and
//    sitting is posed for the VRM's own legs (hips on the seat, shins down to the ground) instead of copied;
//  - VRM 0.x looks down −z in its own space (three-vrm turns the scene half round): a rotation's x and z flip.

import { AnimationMixer, Box3, BoxGeometry, Color, CylinderGeometry, Euler, Group, MathUtils, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SkinnedMesh, SphereGeometry, TorusGeometry, Vector3, type AnimationAction, type AnimationClip, type BufferGeometry, type Material, type Object3D } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRMUtils, type VRM, type VRMHumanBoneName } from '@pixiv/three-vrm';
import { BODY, C, J, LEG_REACH, type EyeState, type MouthState } from './anim';
import { HEAD } from './body';
import { hatGeometry } from './hats';
import { materials, nightTint } from './materials';
import { PROP_PLACES, TILE_SCALE } from './person';
import { makeProp, type PropId, type PropRig } from './props';
import { RIDES } from '../scene/vehicles3d';
import type { Character3DPlus } from './person';
import { BASE_SKIN, type VrmWear } from '../../../../data/townVrm';
import type { VrmExtra } from '../../../../data/townVrm';
import { plainShirt, ageBody, ageFace, beardMesh, caneMesh, fringeMesh, scalpMesh } from './vrmAge';
import { updoMesh } from './vrmHair';
import { makeCurl, makeGrip } from './handGrip';
import { avatarArmSwing, avatarCadence, avatarRunFist, avatarRunShare, avatarWalkReach, type ArmSwing } from './vrmGait';
import { dressGarments, restRig, type Dressed } from './vrmGarments';
import { dressWedding } from './vrmWedding';
import { dressOutfit } from './vrmOutfits';
import type { SceneOutfit } from './outfits';
import type { WeddingRole } from './wedding';
import { breathe } from './dressPace';
import { readyScratches } from './scratch';
import { boxAtRest, restSpheres } from './restBounds';
import { hideBare, sleepBare } from './lean';
import { toonUpkeep } from './toonUpkeep';
import { vrmLoader } from './vrmLoader';
import { loadClips, retarget, type ClipName, type ClipRig } from './vrmClips';
import { getTownUi } from '../../townUi';
import { MOOD_EYES_MOUTH, MOOD_VRM } from './feelFace';

/**
 * The ready-made clips (public/anim/people.glb) are not worn. Their idle stands about 20° more bent than the
 * skeleton's bind, and carrying that bend over hunched every straight back here; the jog, which the everyday pace
 * picked, also twists the chest (owner, 2026-11-28: "thằng nào nhìn cũng gù lưng", "đi như quái thai"). The walk
 * made in code stays. The machinery below still runs only when a clip file was asked for, which nothing asks for
 * while `townUi.motion` stays 'code'.
 */
/** The expressions that are a feeling (they glide); the others are the blink, the mouth shapes and the wink. */
const FEELINGS: ReadonlySet<string> = new Set(['happy', 'angry', 'sad', 'relaxed', 'surprised']);

const LOCO: readonly ClipName[] = ['idle', 'walk', 'jog', 'sprint', 'sit'];
/** Tiles a second (a grown-up's) from which the clip is a jog, and a sprint. */
const JOG_FROM = 1.1;
const SPRINT_FROM = 2.2;
/** An old body walks even in a hurry, up to the player's everyday pace. */
const JOG_FROM_OLD = 1.7;
/** How far a clip is sped up or slowed to the ground speed (past it, the feet slide rather than a clip racing). */
const CLIP_RATE: readonly [number, number] = [0.8, 1.5];
/** Seconds a change of clip, or between the clips and the code's motion, takes. */
const CLIP_FADE = 0.2;
/** Clips carried over once per avatar file: an avatar of the same file gets a mixer of its own over the same clips. */
const clipCache = new Map<string, { clips: AnimationClip[]; native: Record<ClipName, number>; perUnit: number }>();

/**
 * The clips on an avatar, played onto `proxy` (stand-ins named as its raw bones, never drawn): three's mixer writes a
 * value only when it changed since it last wrote it, and the avatar's raw bones are rewritten every frame by
 * `vrm.update`, so a clip read back from them held still (reduced motion, a still stretch of a clip) gave last frame's
 * pose, and the hips sank a little more every frame into the ground (2026-11-28, a picture taken with motion reduced).
 */
function clipRigFor(src: GLTF, key: string, scene: Object3D, proxy: Object3D, perUnit: number): ClipRig | null {
  try {
    let cached = clipCache.get(key);
    if (!cached) {
      const rig = retarget(src, scene, perUnit);
      rig.mixer.stopAllAction();
      rig.mixer.uncacheRoot(scene);
      cached = { clips: Object.values(rig.actions).map((a) => a.getClip()), native: rig.native, perUnit };
      clipCache.set(key, cached);
    }
    const mixer = new AnimationMixer(proxy);
    const actions = {} as Record<ClipName, AnimationAction>;
    for (const c of cached.clips) actions[c.name as ClipName] = mixer.clipAction(c);
    const native = {} as Record<ClipName, number>;
    for (const n of Object.keys(cached.native) as ClipName[]) native[n] = (cached.native[n] * perUnit) / cached.perUnit;
    return { mixer, actions, native };
  } catch {
    return null;
  }
}

/**
 * An avatar's box at rest, by its file and build (`boxKey`): measured once (./restBounds.ts), and people are dressed
 * again and again as they come near (vrmPeople MAX): docs/town.md §38.
 */
const boxes = new Map<string, Box3>();
function restBox(scene: Object3D, key: string): Box3 {
  let b = boxes.get(key);
  if (!b) {
    b = boxAtRest(scene);
    boxes.set(key, b);
  }
  return b.clone();
}

/** The share of the code body's leg swing a VRM takes (its legs are about three times as long for the same pace). */
const STRIDE = 0.62;

/**
 * A VRM's height against the code-built body. The world (doors 0.64 of a tile, the bus 0.84, the cars) is built for
 * that round, big-headed body, 0.78 of a tile tall; a figure of real proportions that tall, or taller, is a giant
 * beside it (owner, 2026-11-27, at 1.45: "to hơn cả cái nhà cái xe bus"; 1.85 and 1.4 before that). At 0.8 it stands
 * just under a door. That it is not tiny on the screen is the camera's job (scene/engine3d.ts zoomUser), and a room's
 * furniture has its own factor (scene/roomStage.ts ROOM_GROW).
 */
const TALLER = 0.8;

/**
 * A child's build on a grown-up sample (owner, 2026-12-05: "con nít của game này nhìn ghê quá, như người lớn thu nhỏ").
 * Each a uniform scale of a bone and what hangs under it (raw and normalized alike, so what the code measures is what
 * is drawn): the legs, the arms, the upper chest (narrower shoulders, a smaller chest), the neck (shorter), the head
 * (larger against the body). The sample's head is already about half its trunk (an anime face), its legs nearly
 * twice it; a child of six has legs about 1.1 trunks long and a head a fifth of its height, a toddler of two legs about
 * one trunk and a head a quarter (measured on base-f-bob: chin to crown 0.24, hip joint to chin 0.46, legs 0.92). Then
 * the whole is scaled to the height the child is (vrmFor `tall`). `step` and `span`: a quicker, shorter step.
 */
const KID_BUILD = {
  child: { legs: 0.68, arms: 0.86, chest: 0.9, neck: 0.7, head: 1.3, limbs: 1.3, trunk: 1.1, step: 1.3, span: 0.85 },
  toddler: { legs: 0.57, arms: 0.78, chest: 0.86, neck: 0.55, head: 1.55, limbs: 1.45, trunk: 1.16, step: 1.45, span: 0.75 },
} as const;
type KidBuild = (typeof KID_BUILD)[keyof typeof KID_BUILD];
/**
 * Push the body's vertices out from the line of the bone they hang on, at rest: the arms' and legs' by `limbs`, the
 * trunk's (hips to neck) by `trunk`. Only the body's meshes (skin and clothes), not the face or the hair.
 */
function fill(vrm: VRM, limbs: number, trunk: number): void {
  const h = vrm.humanoid;
  const upper: VRMHumanBoneName = h.getRawBoneNode('upperChest') ? 'upperChest' : 'chest';
  const pairs: readonly (readonly [VRMHumanBoneName, VRMHumanBoneName, number])[] = [
    ['leftUpperLeg', 'leftLowerLeg', limbs],
    ['leftLowerLeg', 'leftFoot', limbs],
    ['rightUpperLeg', 'rightLowerLeg', limbs],
    ['rightLowerLeg', 'rightFoot', limbs],
    ['leftUpperArm', 'leftLowerArm', limbs],
    ['leftLowerArm', 'leftHand', limbs],
    ['rightUpperArm', 'rightLowerArm', limbs],
    ['rightLowerArm', 'rightHand', limbs],
    ['hips', 'spine', trunk],
    ['spine', 'chest', trunk],
    ...(upper === 'upperChest' ? ([['chest', 'upperChest', trunk]] as const) : []),
    [upper, 'neck', trunk],
  ];
  const v = new Vector3();
  const c = new Vector3();
  const add = new Vector3();
  const done = new Set<unknown>();
  vrm.scene.traverse((o) => {
    const m = o as SkinnedMesh;
    if (!m.isSkinnedMesh || done.has(m.geometry)) return;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]) as Material[];
    if (!mats.some((x) => /_(SKIN|CLOTH)/.test(x.name ?? '')) || mats.some((x) => /Face|HAIR|EYE/.test(x.name ?? ''))) return;
    done.add(m.geometry);
    const sk = m.skeleton;
    const at = (n: VRMHumanBoneName): { i: number; p: Vector3 } | null => {
      const b = h.getRawBoneNode(n);
      const i = b ? sk.bones.indexOf(b as never) : -1;
      return i < 0 ? null : { i, p: new Vector3().setFromMatrixPosition(sk.boneInverses[i].clone().invert()) };
    };
    const segs = new Map<number, { p0: Vector3; d: Vector3; len2: number; f: number }>();
    for (const [a, b, f] of pairs) {
      const A = at(a);
      const B = at(b);
      if (!A || !B || f === 1) continue;
      const d = B.p.clone().sub(A.p);
      segs.set(A.i, { p0: A.p, d, len2: Math.max(1e-8, d.lengthSq()), f });
    }
    if (segs.size === 0) return;
    const pos = m.geometry.getAttribute('position');
    const si = m.geometry.getAttribute('skinIndex');
    const sw = m.geometry.getAttribute('skinWeight');
    if (!si || !sw) return;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.bindMatrix);
      add.set(0, 0, 0);
      for (let k = 0; k < 4; k++) {
        const w = sw.getComponent(i, k);
        const s = w > 0 ? segs.get(si.getComponent(i, k)) : undefined;
        if (!s) continue;
        const t = MathUtils.clamp(c.copy(v).sub(s.p0).dot(s.d) / s.len2, 0, 1);
        c.copy(s.p0).addScaledVector(s.d, t);
        add.addScaledVector(c.subVectors(v, c), (s.f - 1) * w);
      }
      if (add.lengthSq() === 0) continue;
      v.add(add).applyMatrix4(m.bindMatrixInverse);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;
  });
}

/** A child's bust bones against a woman's sample's (flat). */
const KID_BUST = 0.3;
/** A child's steps a second at most (a grown-up's CADENCE_MAX is 3.3). */
const KID_CADENCE_MAX = 4.4;

/** A child by its look's scale (data/townQuat.ts: under 0.68 a toddler), or null. */
export function kidOf(scale: number | undefined): keyof typeof KID_BUILD | null {
  const k = scale ?? 1;
  return k >= 0.9 ? null : k < 0.68 ? 'toddler' : 'child';
}

/**
 * Give a grown-up sample a child's build (KID_BUILD), the feet back on the ground. Returns the head's own scale (its
 * world scale against the sample's).
 */
function kidBuild(vrm: VRM, b: KidBuild, key: string): number {
  const h = vrm.humanoid;
  // the limbs fuller and the trunk rounder (a uniform scale keeps a grown-up's slim limbs, only shorter): done to the
  // body's own vertices, at its rest, round each bone's line
  fill(vrm, b.limbs, b.trunk);
  const both = (name: VRMHumanBoneName): Object3D[] => [h.getRawBoneNode(name), h.getNormalizedBoneNode(name)].filter((n): n is Object3D => !!n);
  const set = (name: VRMHumanBoneName, k: number): void => both(name).forEach((n) => n.scale.setScalar(k));
  vrm.scene.updateMatrixWorld(true);
  const before = restBox(vrm.scene, key + '|before');
  const legTop = h.getNormalizedBoneNode('leftUpperLeg')?.getWorldPosition(new Vector3()).y ?? before.min.y;
  const chest: VRMHumanBoneName = h.getRawBoneNode('upperChest') ? 'upperChest' : 'chest';
  set(chest, b.chest);
  // (under the chest: the shoulders come in with it; the arms, the neck and the head get back their own sizes)
  for (const side of ['left', 'right'] as const) set(`${side}UpperArm`, b.arms / b.chest);
  set('neck', b.neck / b.chest);
  set('head', b.head / b.neck);
  set('leftUpperLeg', b.legs);
  set('rightUpperLeg', b.legs);
  // a child's chest is flat (the women's samples have a bust of springs: J_Sec_*_Bust1, shrunk toward its root)
  vrm.scene.traverse((o) => {
    if (/Bust1$/.test(o.name)) o.scale.setScalar(KID_BUST);
  });
  // the soles rose with the shorter legs: the body comes down by as much
  const drop = (legTop - before.min.y) * (1 - b.legs);
  for (const n of both('hips')) n.position.y -= drop;
  // (the skinned meshes' boxes were read at the grown-up's size)
  vrm.scene.traverse((o) => {
    if ((o as SkinnedMesh).isSkinnedMesh) (o as unknown as { boundingBox: Box3 | null }).boundingBox = null;
  });
  vrm.scene.updateMatrixWorld(true);
  return b.head;
}

/**
 * Things held, as large as a person's (chars/props.ts makes them for the code body's big hand): a cup about 10 cm
 * high, a book about 30 cm open, a rod about 2.5 m, a watering can (the admin sheet `?states`: at the code body's
 * size a cup was as big as the head, a rod three bodies long).
 */
const HELD_SIZE = { cup: 0.35, book: 0.45, rod: 0.55, can: 0.75 } as const;

/**
 * Where the right hand holds an umbrella, from the shoulder joint, in heights of the body: a little below it, in front
 * and out to the side, so the shaft stands clear of the face and the canopy is over the head.
 */
const HOLD = { down: 0.05, ahead: 0.12, out: 0.02 };
/** How much of the way from over the hand to over the head the canopy is leaned (the shaft still clear of the face). */
const CANOPY_OVER_HEAD = 0.7;
const UP = new Vector3(0, 1, 0);
const shaftDir = new Vector3();

/**
 * An avatar on any vehicle, against one on foot: every vehicle is built for the code body (1.25 × an avatar's height).
 * Cars first; since 2026-11-27 the bikes, scooters, motorbikes and the horse too: at 0.8 × the rider leaned to its limit
 * and still could not reach the bars (the arms stuck out straight, the hands short of the grips), and sat on the horse
 * like a child (.assets-try/previews/sweep-ride-*.png).
 */
const RIDE_GROW = 1.25;

const Z = new Vector3(0, 0, 1);
/** T pose → arms down (a little out from the body, so the hands clear the hips). */
const REST_L = new Quaternion().setFromAxisAngle(Z, -(Math.PI / 2 - 0.02));
const REST_R = new Quaternion().setFromAxisAngle(Z, Math.PI / 2 - 0.02);
const REST_L_INV = REST_L.clone().invert();
const REST_R_INV = REST_R.clone().invert();

/** Which bone takes which joint of the pose, and how. */
const JOINTS: readonly (readonly [number, VRMHumanBoneName, 'copy' | 'armL' | 'armR' | 'foreL' | 'foreR'])[] = [
  [J.hips, 'hips', 'copy'],
  [J.spine, 'spine', 'copy'],
  [J.head, 'head', 'copy'],
  [J.shL, 'leftUpperArm', 'armL'],
  [J.elL, 'leftLowerArm', 'foreL'],
  [J.shR, 'rightUpperArm', 'armR'],
  [J.elR, 'rightLowerArm', 'foreR'],
  [J.thL, 'leftUpperLeg', 'copy'],
  [J.knL, 'leftLowerLeg', 'copy'],
  [J.anL, 'leftFoot', 'copy'],
  [J.thR, 'rightUpperLeg', 'copy'],
  [J.knR, 'rightLowerLeg', 'copy'],
  [J.anR, 'rightFoot', 'copy'],
];

/** The face of the pose as expression weights. */
const EYES: Readonly<Record<EyeState, { blink: number; happy: number; surprised: number }>> = {
  open: { blink: 0, happy: 0, surprised: 0 },
  half: { blink: 0.45, happy: 0, surprised: 0 },
  closed: { blink: 1, happy: 0, surprised: 0 },
  happy: { blink: 0, happy: 0.9, surprised: 0 },
  wide: { blink: 0, happy: 0, surprised: 0.6 },
};
const MOUTH: Readonly<Record<MouthState, { aa: number; oh: number; relaxed: number; happy: number }>> = {
  smile: { aa: 0, oh: 0, relaxed: 0.5, happy: 0 },
  neutral: { aa: 0, oh: 0, relaxed: 0, happy: 0 },
  talkA: { aa: 0.7, oh: 0, relaxed: 0, happy: 0 },
  talkO: { aa: 0, oh: 0.7, relaxed: 0, happy: 0 },
  grin: { aa: 0.15, oh: 0, relaxed: 0, happy: 0.7 },
  o: { aa: 0, oh: 0.85, relaxed: 0, happy: 0 },
};

/** The night's colour on a VRM (its toon materials take little from the scene's dimmed lights). */
const NIGHT = new Color('#bcc2e4');

const _q = new Quaternion();
const _euler = new Euler();
const _c = new Color();
const _sit = new Quaternion();
const _gq = new Quaternion();
const PROPS: readonly PropId[] = ['cup', 'can', 'rod', 'book'];
const _v = new Vector3();
const _v2 = new Vector3();
/** The umbrella's hold, worked out every frame (no new vectors a frame). */
const _hc = new Vector3();
const _hm = new Matrix4();
const _sh = new Vector3();
const _wr = new Vector3();
const _pole = new Vector3();
const _palm = new Vector3();
const _holdV = new Vector3();

interface Tinted {
  m: Material & { color?: Color; shadeColorFactor?: Color };
  color: Color | null;
  shade: Color | null;
}

/**
 * three-vrm keeps a spring bone's hit radius, its colliders' radii, its stiffness and its gravity in the model's own
 * metres, whatever the model is scaled to in the world; only the positions follow the scale. An avatar here is drawn
 * at about 0.4 of its file's size, so the sphere round its head that the hair keeps out of was 2.5 × the head it can
 * see, and the hair stood out from it in tufts (owner, 2026-11-27: "tóc nhìn không tự nhiên … cứ chỉa chỉa", Sarah's
 * bob as two horns). Brought to the scale it is drawn at (`k`: the model's world scale), from the file's own values.
 */
function springScaler(vrm: VRM): (k: number) => void {
  const sb = vrm.springBoneManager;
  if (!sb) return () => {};
  // (each at its own bone's scale within the model: a child's head is drawn larger, its hair's colliders with it)
  vrm.scene.updateMatrixWorld(true);
  const own = (o: Object3D): number => o.getWorldScale(_v).x / Math.max(1e-6, vrm.scene.getWorldScale(_v2).x);
  const joints = [...sb.joints].map((j) => { const r = own(j.bone); return { j, hit: j.settings.hitRadius * r, stiff: j.settings.stiffness * r, grav: j.settings.gravityPower * r }; });
  const shapes = [...new Set([...sb.colliders].map((c) => ({ c, sh: c.shape as { radius?: number } })))].filter((x) => typeof x.sh.radius === 'number').map((x) => ({ sh: x.sh, r: (x.sh.radius as number) * own(x.c) }));
  let at = 0;
  return (k: number) => {
    if (!(k > 0) || Math.abs(k - at) <= at * 0.02) return;
    at = k;
    for (const x of joints) {
      x.j.settings.hitRadius = x.hit * k;
      x.j.settings.stiffness = x.stiff * k;
      x.j.settings.gravityPower = x.grav * k;
    }
    for (const x of shapes) x.sh.radius = x.r * k;
    restOutsideColliders(vrm);
  };
}

/**
 * The hair as drawn is where its springs come to rest: a joint's hit radius is never more than the room between its
 * resting tip and the nearest collider it keeps out of, and a joint whose resting tip is inside one keeps out of none.
 * Hair grafted from one VRoid sample onto another's body (data/townVrm.ts, scripts/vrm-bake.py) brings large hit
 * radii and rests against the new body's colliders: at the first step the springs pushed it out, Kim's and Emma's
 * ponytails stood out sideways, Zoe's buns spread (2026-11-27: tips moved up to 0.07 of a tile, a tenth of the body,
 * against 0.01–0.03 without collisions, which is the hair settling under gravity).
 */
function restOutsideColliders(vrm: VRM): void {
  const sb = vrm.springBoneManager;
  if (!sb) return;
  vrm.scene.updateWorldMatrix(true, true);
  for (const j of sb.joints) {
    if (j.colliderGroups.length === 0) continue;
    const rest = (j as unknown as { _initialLocalChildPosition?: Vector3 })._initialLocalChildPosition;
    const tip = rest ? j.bone.localToWorld(_v.copy(rest)) : j.child ? j.child.getWorldPosition(_v) : j.bone.getWorldPosition(_v);
    let room = Infinity;
    for (const g of j.colliderGroups) for (const c of g.colliders) room = Math.min(room, c.shape.calculateCollision(c.colliderMatrix, tip, 0, _v2));
    if (room <= 0) j.colliderGroups = [];
    else if (j.settings.hitRadius > room * 0.85) j.settings.hitRadius = room * 0.85;
  }
}

/**
 * The hair swings again after it was held still (somebody far off, or off the picture): from the shape it is seen in, at
 * rest, where the body is now. (The manager's own `reset` put it back in the file's shape first: a jump of the hair the
 * moment somebody came into the picture on a quick pan.)
 */
export function hairFromHere(vrm: Pick<VRM, 'scene' | 'springBoneManager'>): void {
  const sb = vrm.springBoneManager;
  if (!sb) return;
  vrm.scene.updateWorldMatrix(true, true);
  for (const j of sb.joints) {
    const t = j as unknown as { _currentTail: Vector3; _prevTail: Vector3; _getMatrixWorldToCenter(): Matrix4 };
    j.bone.localToWorld(t._currentTail.copy(j.initialLocalChildPosition)).applyMatrix4(t._getMatrixWorldToCenter());
    t._prevTail.copy(t._currentTail);
  }
}

/** What `wearVrm` hands back: take the avatar off again (the code-built body shows as before). */
export interface Worn {
  undress(): void;
}

/**
 * Show `ch` as the VRM at `url` from now on. Resolves once it stands there; rejects when the file cannot be read
 * (the code-built body simply stays).
 */
export async function wearVrm(ch: Character3DPlus, url: string, opts: Partial<VrmWear> = {}, gone: () => boolean = () => false): Promise<Worn | null> {
  // (the first one is the learner's own, behind the loading card)
  readyScratches();
  const loader = vrmLoader();
  // (the clips come with the first avatar, beside it; a file that does not load leaves the code's motion)
  const clipsAt = getTownUi().motion === 'code' ? null : loadClips(import.meta.env.BASE_URL + 'anim/people.glb').catch(() => null);
  const gltf = await loader.loadAsync(url);
  const clipSrc = clipsAt ? await clipsAt : null;
  const vrm = gltf.userData.vrm as VRM | undefined;
  if (!vrm) throw new Error('not a VRM: ' + url);
  // (the person left the stage while the file was coming)
  if (gone()) {
    VRMUtils.deepDispose(gltf.scene);
    return null;
  }
  // The work on the file, a step a frame (./dressPace.ts); true: they left meanwhile, and the file is let go.
  // (Nothing of `ch` is touched before the last step, so somebody who leaves half way is left as they were.)
  const left = async (): Promise<boolean> => {
    await breathe();
    if (!gone()) return false;
    VRMUtils.deepDispose(gltf.scene);
    return true;
  };
  if (await left()) return null;
  VRMUtils.removeUnnecessaryVertices(gltf.scene);
  if (await left()) return null;
  VRMUtils.combineSkeletons(gltf.scene);
  VRMUtils.rotateVRM0(vrm);
  const old = vrm.meta.metaVersion === '0';
  slim(vrm.scene);
  if (await left()) return null;
  const face = opts.face;
  const elder = face?.age === 'old';
  const tops = opts.tint ? paint(vrm.scene, opts.tint, elder) : [];
  if (opts.plainShirt) plainShirt(vrm.scene);
  // an older face, stubble: drawn on a copy of the face's texture (./vrmAge.ts; data/townVrm.ts VrmFace)
  if (face && (face.age || face.beard === 'stubble' || face.stubble)) ageFace(vrm.scene, face, seedOf(url), !!(opts.bald || opts.crop));
  // an older body and face: the eyes, the nose, the cheeks and the belly moved on the avatar's own vertices
  if (face?.age) {
    if (await left()) return null;
    ageBody(vrm.scene, (face.age === 'old' ? 1 : 0.6) * (face.weight ?? 1));
  }
  if (opts.bald || opts.crop)
    vrm.scene.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      // (one mesh with a material a piece: its hair pieces are switched off one by one, the rest drawn as before)
      if (Array.isArray(m.material)) for (const mat of m.material as Material[]) if (/_HAIR/.test(mat.name ?? '')) mat.visible = false;
      if (/_HAIR/.test((m.material as Material).name ?? '')) m.visible = false;
      // (the face mesh is open where the hair was: its outline would draw a dark arc round that rim through the crown)
      for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as (Material & { outlineWidthMode?: string })[]) if (/Face.*_SKIN$/.test(mat.name ?? '') && mat.outlineWidthMode) mat.outlineWidthMode = 'none';
    });
  // a child: the head larger for the body (the samples are grown-ups)
  if (opts.head) vrm.humanoid.getRawBoneNode('head')?.scale.setScalar(opts.head);
  const tinted: Tinted[] = [];
  vrm.scene.traverse((o) => {
    o.frustumCulled = false;
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    for (const m of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Tinted['m'][]) {
      if (tinted.some((t) => t.m === m)) continue;
      tinted.push({ m, color: m.color?.isColor ? m.color.clone() : null, shade: m.shadeColorFactor?.isColor ? m.shadeColorFactor.clone() : null });
    }
  });

  const bone = (name: VRMHumanBoneName): Object3D | null => vrm.humanoid.getNormalizedBoneNode(name);
  const bones = JOINTS.map(([j, name, how]) => ({ j, how, node: bone(name) }));
  const hips = bone('hips');
  const head = bone('head');
  // a child: a child's build on the grown-up sample (KID_BUILD), before anything is measured
  const kidKind = kidOf(ch.look.scale);
  // (the box at rest is the same for every avatar of this file and build: measured once, restBox)
  const boxKey = `${url}|${kidKind ?? ''}|${opts.head ?? 1}`;
  const headK = kidKind ? kidBuild(vrm, KID_BUILD[kidKind], boxKey) : 1;
  if (await left()) return null;
  // sizes, in the VRM's own units (before the holder's scale)
  vrm.scene.updateMatrixWorld(true);
  const box = restBox(vrm.scene, boxKey);
  restSpheres(vrm.scene, box);
  if (await left()) return null;
  const tall = Math.max(0.01, box.max.y - box.min.y);
  const yOf = (name: VRMHumanBoneName): number => bone(name)?.getWorldPosition(_v).y ?? 0;
  const hipsRest = hips ? hips.position.clone() : new Vector3();
  const hipsY = yOf('hips');
  const legTop = yOf('leftUpperLeg');
  const kneeY = yOf('leftLowerLeg');
  const ankleY = yOf('leftFoot');
  const thigh = Math.max(0.01, legTop - kneeY);
  const shin = Math.max(0.01, kneeY - ankleY);
  // the arms, for hands that reach a vehicle's bars: the shoulder joint, the lengths to the elbow and to the palm
  const shoulderAt = bone('leftUpperArm')?.getWorldPosition(new Vector3()) ?? new Vector3(0.1, hipsY + tall * 0.3, 0);
  const elbowAt = bone('leftLowerArm')?.getWorldPosition(new Vector3()) ?? shoulderAt;
  const wristAt = bone('leftHand')?.getWorldPosition(new Vector3()) ?? elbowAt;
  const upperArm = Math.max(0.01, shoulderAt.distanceTo(elbowAt));
  // (to the wrist: the hand then lies over the grip)
  const foreArm = Math.max(0.01, elbowAt.distanceTo(wristAt));
  const spineY = yOf('spine');
  const neckY = yOf('neck');
  const ground = box.min.y;
  // where the eyes and the head are, for what is worn on the head (read now: the holder below scales the world)
  const eyeL = bone('leftEye')?.getWorldPosition(new Vector3());
  const eyeR = bone('rightEye')?.getWorldPosition(new Vector3());
  const headAt = head?.getWorldPosition(new Vector3());
  /** Design units of the code body → this VRM's units, for lengths and for what the legs do. */
  const perDesign = tall / BODY.headTop;
  const legRatio = (thigh + shin) / LEG_REACH;

  // as tall as the body it replaces, and a bit more (a holder takes the size and the turn: rotateVRM0 turned the
  // scene itself)
  const anim = ch.animator;
  // A child: its avatar's height relative to a grown-up's comes whole in `opts.tall` (data/townVrm.ts vrmFor: its
  // look's scale × 0.84), so not × its look's scale again through `anim.tiles` too: that drew a schoolchild at 0.47 of
  // a grown-up and a toddler at a third, little dolls with grown-up bodies (owner, 2026-11-27: "thằng tí hon nào đây?").
  // Now a schoolchild 0.63, a toddler about 0.49, in a child's build (KID_BUILD, measured in that height).
  const kid = !!kidKind;
  const world = BODY.headTop * (kid ? TILE_SCALE : anim.tiles) * TALLER * (opts.tall ?? 1);
  const s = world / tall;
  const holder = new Group();
  holder.name = 'vrm';
  holder.scale.setScalar(s);
  holder.add(vrm.scene);
  /** A child's gait is reckoned against a grown-up's height (it WALKS beside one), in its own quicker, shorter step. */
  const gaitTall = kidKind ? world / Math.max(0.3, opts.tall ?? 1) : world;
  const kidStep = kidKind ? KID_BUILD[kidKind].step : 1;
  const kidSpan = kidKind ? KID_BUILD[kidKind].span : 1;
  // (the hair's springs at the size the avatar is drawn: springScaler)
  const springs = springScaler(vrm);
  springs(s);
  // the ready-made clips on this avatar's own bones, and which of its bones they move (see LOCO)
  // (the clips play onto stand-ins of the raw bones, at their rest, and are read from there: clipRigFor)
  const proxy = new Group();
  if (clipSrc) vrm.scene.traverse((o) => {
    if (!/^J_Bip_/.test(o.name)) return;
    const n = new Group();
    n.name = o.name;
    n.position.copy(o.position);
    n.quaternion.copy(o.quaternion);
    proxy.add(n);
  });
  const rig = clipSrc ? clipRigFor(clipSrc, url.split('?')[0], vrm.scene, proxy, s) : null;
  const clipW: Record<string, number> = { idle: 1, walk: 0, jog: 0, sprint: 0, sit: 0 };
  if (rig) for (const n of LOCO) rig.actions[n]?.play().setEffectiveWeight(clipW[n]);
  let clipOn = rig ? 1 : 0;
  type Part = 'legs' | 'back' | 'armL' | 'armR';
  const PARTS: readonly [VRMHumanBoneName, Part][] = [
    ['hips', 'legs'],
    ['leftUpperLeg', 'legs'],
    ['leftLowerLeg', 'legs'],
    ['leftFoot', 'legs'],
    ['leftToes', 'legs'],
    ['rightUpperLeg', 'legs'],
    ['rightLowerLeg', 'legs'],
    ['rightFoot', 'legs'],
    ['rightToes', 'legs'],
    ['spine', 'back'],
    ['chest', 'back'],
    ['upperChest', 'back'],
    ['neck', 'back'],
    ['leftShoulder', 'armL'],
    ['leftUpperArm', 'armL'],
    ['leftLowerArm', 'armL'],
    ['leftHand', 'armL'],
    ['rightShoulder', 'armR'],
    ['rightUpperArm', 'armR'],
    ['rightLowerArm', 'armR'],
    ['rightHand', 'armR'],
  ];
  const posed = new Set(JOINTS.map(([, name]) => bone(name)));
  const clipBones = rig
    ? PARTS.flatMap(([name, part]) => {
        const norm = bone(name);
        const rawName = vrm.humanoid.getRawBoneNode(name)?.name;
        const raw = rawName ? proxy.getObjectByName(rawName) : undefined;
        return norm && raw ? [{ norm, raw, part, code: posed.has(norm) }] : [];
      })
    : [];
  const rawHipsName = vrm.humanoid.getRawBoneNode('hips')?.name;
  const rawHips = rawHipsName ? proxy.getObjectByName(rawHipsName) : undefined;
  const rawHipsRest = rawHips ? rawHips.position.clone() : new Vector3();
  const spineNode = bone('spine');
  const pivot = ch.root.getObjectByName('pivot');
  if (pivot) pivot.visible = false;
  ch.root.add(holder);

  // The head's own frame (+z the way the face looks: a VRM 0.x looks down -z in its own space), for what is worn on
  // it: glasses, a cap built in code (the samples have none), and a hat from the wardrobe.
  const worn: Mesh[] = [];
  // clothes the sample has not and the drawn portrait has: Kim's coat and stethoscope, the aprons (./vrmGarments.ts)
  // (the bones at rest, read now before the first pose: the wedding's clothes are put on later, mid-stride)
  const rig0 = restRig(vrm, holder);
  const measures = { tall, hipsY, legTop, kneeY, shoulderY: shoulderAt.y, shoulderHalf: Math.abs(shoulderAt.x), neckY, ground };
  const garments = (() => {
    const g = dressGarments(ch.id, vrm, holder, measures, rig0);
    worn.push(...g.meshes);
    for (const m of g.materials) tinted.push({ m, color: m.color.clone(), shade: m.shadeColorFactor.clone() });
    return g;
  })();
  // the wedding's gown or suit (./vrmWedding.ts dressWedding; ./wedding.ts), over the everyday clothes while it lasts
  let weddingWear: { role: WeddingRole; d: Dressed } | null = null;
  const putWedding = (role: WeddingRole | null): void => {
    if ((weddingWear?.role ?? null) === role) return;
    // (the everyday pieces put away meanwhile: no doctor's coat or apron over a gown)
    for (const m of garments.meshes) m.visible = !role && !outfitWear;
    if (weddingWear) {
      const gone = new Set<unknown>(weddingWear.d.materials);
      for (let i = tinted.length - 1; i >= 0; i--) if (gone.has(tinted[i].m)) tinted.splice(i, 1);
      weddingWear.d.dispose();
      weddingWear = null;
    }
    if (!role) return;
    const d = dressWedding(role, vrm, holder, measures, rig0, ch.id);
    for (const m of d.materials) tinted.push({ m, color: m.color.clone(), shade: m.shadeColorFactor.clone() });
    weddingWear = { role, d };
    ch.setNight(night);
  };
  // the date or home clothes of the avatar's drawn portrait (./vrmOutfits.ts; ./outfits.ts): its own top put away while
  // they are on. A wedding's clothes win while they last (they hide the rest, as the everyday pieces).
  let outfitWear: { scene: SceneOutfit; d: Dressed } | null = null;
  const putOutfit = (scene: SceneOutfit | null): void => {
    const want = ch.wedding ? null : scene;
    if ((outfitWear?.scene ?? null) === want) return;
    if (outfitWear) {
      const gone = new Set<unknown>(outfitWear.d.materials);
      for (let i = tinted.length - 1; i >= 0; i--) if (gone.has(tinted[i].m)) tinted.splice(i, 1);
      outfitWear.d.dispose();
      outfitWear = null;
    }
    // (no apron or doctor's coat over a date's or a home's clothes)
    const syncGarments = (): void => {
      for (const m of garments.meshes) m.visible = !ch.wedding && !outfitWear;
    };
    if (!want) {
      syncGarments();
      return;
    }
    const d = dressOutfit(want, vrm, holder, measures, rig0, ch.id);
    if (!d) {
      // (none for this scene: their own clothes again, the apron with them)
      syncGarments();
      return;
    }
    for (const m of d.materials) tinted.push({ m, color: m.color.clone(), shade: m.shadeColorFactor.clone() });
    outfitWear = { scene: want, d };
    syncGarments();
    ch.setNight(night);
  };
  const headFrame = head && headAt ? new Group() : null;
  // between the eyes, and eye to eye (a sample without eye bones: where the samples have them)
  const mid = eyeL && eyeR && headAt ? eyeL.clone().add(eyeR).multiplyScalar(0.5).sub(headAt) : new Vector3(0, 0.063, 0.03);
  const gap = eyeL && eyeR ? Math.max(0.02, Math.abs(eyeL.x - eyeR.x)) : 0.041;
  if (head && headFrame && headAt) {
    headFrame.rotation.y = old ? Math.PI : 0;
    // (a child's head bone is scaled (kidBuild) and the eyes above were measured on it: the frame undoes that scale, so
    // what is worn is placed and sized as measured)
    if (headK !== 1) headFrame.scale.setScalar(1 / headK);
    head.add(headFrame);
    for (const e of opts.extras ?? []) {
      if (e !== 'updo') worn.push(...wear(headFrame, e, mid, gap, box.max.y - headAt.y, faceFront(vrm.scene, headAt)));
      else {
        // hair up in a bun on top, in the hair's own material (./vrmHair.ts)
        const b = updoMesh(vrm.scene, headFrame, mid, gap, box.max.y - headAt.y);
        if (b) {
          worn.push(b);
          const m = b.material as Tinted['m'];
          tinted.push({ m, color: m.color?.isColor ? m.color.clone() : null, shade: m.shadeColorFactor?.isColor ? m.shadeColorFactor.clone() : null });
        }
      }
    }
    // a bald head: the crown closed in skin (the face mesh is open where the hair was)
    if (opts.bald || opts.crop) {
      // (a crop: the hair's own colour over the crown, the forehead and the ears left bare; a bald crown: the skin's)
      const sc = scalpMesh(vrm.scene, headFrame, opts.crop ? (opts.tint?.hair ?? '#d4d0ca') : (opts.tint?.skin ?? '#e8b892'), mid.y, !!opts.crop);
      if (sc) {
        worn.push(sc);
        // an old man's bald crown: the hair left round the sides and the back, in his hair's colour
        const ring = elder && !opts.crop ? fringeMesh(sc, opts.tint?.hair ?? '#d4d0ca') : null;
        if (ring) worn.push(ring);
        // (at night they dim as the face does)
        for (const piece of [sc, ring]) {
          const pm = piece?.material as Tinted['m'] | undefined;
          if (pm) tinted.push({ m: pm, color: pm.color?.isColor ? pm.color.clone() : null, shade: pm.shadeColorFactor?.isColor ? pm.shadeColorFactor.clone() : null });
        }
      }
    }
    // a beard or a moustache grown from the face itself, in the beard's colour (one mesh)
    if (face?.beard) {
      const b = beardMesh(vrm.scene, head, face.beard, face.beardColor ?? opts.tint?.hair ?? '#3a2c26', gap);
      if (b) worn.push(b);
    }
  }
  /**
   * An old body (the bake gives it the shorter legs, the sloping shoulders and the wider hips): a stoop with the head a
   * little down with it, the upper arms carried a little forward, a shorter step with the feet lifted low, smaller
   * swings of the arms, and at a stroll a slower rhythm (the ground speed is the sim's, unchanged).
   */
  const stoop = elder ? 0.28 : 0;
  const stride = elder ? 0.7 : 1;
  const lift = elder ? 0.6 : 1;
  const ELDER_ARMS = 0.12;

  // A hat of the wardrobe (chars/hats.ts: modelled round the code body's big head, so brought down to this one's).
  let hat: Mesh | null = null;
  const putHat = (id: string | null): void => {
    if (hat) {
      hat.removeFromParent();
      hat = null;
    }
    const h = id ? hatGeometry(id) : null;
    // a bun built in code goes under the hat (it came up through a beanie, a cap, a chef's hat or a crown)
    headFrame?.traverse((o) => void (o.userData.bun && (o.visible = !h)));
    if (!h || !headFrame) return;
    hat = new Mesh(h.geometry, materials().body);
    hat.castShadow = true;
    // the skull with its hair is about 2.9 eye-gaps across; the hat sits on the head's middle as on the code body
    const k = (gap * 2.95) / HEAD.R;
    hat.scale.set(k * HEAD.stretch[0], k * HEAD.stretch[1], k * HEAD.stretch[2]);
    hat.position.set(0, mid.y + gap * 0.75, -gap * 0.25);
    hat.rotation.x = -0.05;
    headFrame.add(hat);
  };
  putHat(ch.hatId);

  // Things held (a cup, a watering can, a rod, a book): the avatar's own, in its right hand (the book in front of
  // the chest), shown by the same weights of the pose as the code body's, kept upright in the body's frame.
  const held = new Map<PropId, PropRig>();
  const hand = bone('rightHand');
  const knuckle = bone('rightMiddleProximal');
  const chest = bone('upperChest') ?? bone('chest') ?? bone('spine');
  // where the hand grips: between the wrist and the knuckles, in the hand's own frame
  const grip = new Vector3();
  if (hand) {
    const a = hand.getWorldPosition(new Vector3());
    const b = knuckle ? knuckle.getWorldPosition(new Vector3()) : a;
    grip.copy(hand.worldToLocal(a.clone().lerp(b, 0.7)));
  }
  // A cane in the right hand (VrmPerson.cane): planted on the ground under the hand, upright, whatever the arm does (the
  // arm itself does not swing while it is carried: the swing would wave the cane). Put away while the hand does
  // something else (a cup, a can, a rod, a book, an umbrella, a wave, a talk) and while seated or riding.
  const cane = opts.cane && hand ? caneMesh() : null;
  if (cane) {
    cane.root.visible = false;
    ch.root.add(cane.root);
    worn.push(...cane.meshes);
    const wood = cane.meshes[0].material as Tinted['m'];
    tinted.push({ m: wood, color: wood.color?.isColor ? wood.color.clone() : null, shade: null });
  }
  let caneBlend = 0;
  const _hp = new Vector3();
  const chestFrame = chest ? new Group() : null;
  if (chest && chestFrame) {
    chestFrame.rotation.y = old ? Math.PI : 0;
    chest.add(chestFrame);
  }
  let castPoint: Vector3 | null = null;
  // The umbrella (drawn by the scene's instanced mesh: scene/umbrellas.ts). The right arm is put where a person holds
  // one (`HOLD`: the hand a little below the shoulder, in front of it and out to the side, the elbow bent), and every
  // frame the grip is set in that hand's real palm, after the pose, upright, the canopy just over the top of the head
  // (it was a fixed spot by the shoulder, made for the round code body: the canopy floated off the hand, or its shaft
  // ran down in front of the face; owner, 2026-11-27, "lại lỗi hình ảnh, quá mệt").
  const umbrellaAt = new Group();
  umbrellaAt.name = 'umbrella';
  holder.add(umbrellaAt);
  let umbrellaOn = false;
  const handR = bone('rightHand');
  const upperR = bone('rightUpperArm');
  // the fist round the handle (./handGrip.ts): read from the bones at rest, now
  const chain = (f: string): Object3D[] => (['Proximal', 'Intermediate', 'Distal'] as const).map((j) => bone(`right${f}${j}` as VRMHumanBoneName)).filter((n): n is Object3D => !!n);
  const lowerR = bone('rightLowerArm');
  const fist = handR && upperR && lowerR ? makeGrip({ upper: upperR, lower: lowerR, hand: handR, fingers: ['Index', 'Middle', 'Ring', 'Little'].map(chain), thumb: (['rightThumbMetacarpal', 'rightThumbProximal', 'rightThumbDistal'] as const).map((n) => bone(n)).filter((n): n is Object3D => !!n) }) : null;
  let gripped = false;
  // the hands closing on what they hold in an act of two (./pairPose.ts pairHands), read at rest too
  const fingersOf = (side: 'left' | 'right'): Object3D[][] => ['Index', 'Middle', 'Ring', 'Little'].map((f) => (['Proximal', 'Intermediate', 'Distal'] as const).map((j) => bone(`${side}${f}${j}` as VRMHumanBoneName)).filter((n): n is Object3D => !!n));
  const thumbOf = (side: 'left' | 'right'): Object3D[] => (['ThumbMetacarpal', 'ThumbProximal', 'ThumbDistal'] as const).map((n) => bone(`${side}${n}` as VRMHumanBoneName)).filter((n): n is Object3D => !!n);
  const handL = bone('leftHand');
  const curlL = handL ? makeCurl(handL, fingersOf('left'), thumbOf('left'), true) : null;
  const curlR = handR ? makeCurl(handR, fingersOf('right'), thumbOf('right'), false) : null;
  const hold = armTo(-tall * HOLD.down, tall * HOLD.ahead, upperArm, foreArm, { thigh: 0, knee: 0, ankle: 0 });
  // (the legs' and arms' angles worked out every frame, kept here: no new objects a frame)
  const legLNow: Leg = { thigh: 0, knee: 0, ankle: 0 };
  const legRNow: Leg = { thigh: 0, knee: 0, ankle: 0 };
  const reachNow: Leg = { thigh: 0, knee: 0, ankle: 0 };
  const pedalLNow: Leg = { thigh: 0, knee: 0, ankle: 0 };
  const pedalRNow: Leg = { thigh: 0, knee: 0, ankle: 0 };
  const armLNow: ArmSwing = { x: 0, y: 0, z: 0, elbow: 0 };
  const armRNow: ArmSwing = { x: 0, y: 0, z: 0, elbow: 0 };
  const holdOut = Math.atan2(tall * HOLD.out, Math.hypot(tall * HOLD.down, tall * HOLD.ahead));

  const weights: Record<string, number> = { blink: 0, happy: 0, surprised: 0, aa: 0, oh: 0, relaxed: 0, angry: 0, sad: 0, blinkRight: 0 };
  const setJoint = (node: Object3D, q: Quaternion): void => {
    if (old) node.quaternion.set(-q.x, q.y, -q.z, q.w);
    else node.quaternion.copy(q);
  };

  /** The avatar's own step (radians: a step every pi), at a person's own rhythm (./vrmGait.ts). */
  let gait = 0;
  /** How much of a run the gait is, eased (the pace's own share, or the animator's when somebody is set running). */
  let runNow = 0;
  /** The bike's cranks (radians). */
  let pedal = 0;
  /** The spring bones were held last frame (ch.springs false). */
  let springsHeld = false;
  const boundToons = new Set<unknown>((vrm.expressionManager?.expressions ?? []).flatMap((e) => e.binds.map((b) => (b as { material?: unknown }).material)));
  const keepToon = toonUpkeep(vrm.materials ?? [], boundToons);
  const before = { rideHolds: ch.rideHolds, update: ch.update, headTop: ch.headTop, setNight: ch.setNight, setOutfit: ch.setOutfit, dispose: ch.dispose, setHat: ch.setHat, castLine: ch.castLine, umbrella: ch.umbrella, setWedding: ch.setWedding, setSceneOutfit: ch.setSceneOutfit };
  const update = ch.update.bind(ch);
  ch.update = (dt: number, speed: number) => {
    update(dt, speed);
    if (pivot) holder.rotation.y = pivot.rotation.y;
    const p = anim.pose;
    const seat = anim.seatBlend;
    const ride = seat > 0.001 ? ((ch as { ride?: string | null }).ride ?? null) : null;
    if (cane) caneBlend += ((anim.armsBusy[1] < 0.05 && seat < 0.05 ? 1 : 0) - caneBlend) * (dt > 0 ? 1 - Math.exp(-dt / 0.12) : 1);

    // seated on this VRM's own legs: the hip joints a little over the seat, the shins straight down to the ground
    // (on a vehicle a little larger: they are built for the round code body, and at the height that suits the doors
    // and the bus an avatar is lost in their seats and short of their bars; the size comes and goes with the sitting
    // down)
    const sg = s * (ride ? 1 + (RIDE_GROW - 1) * seat : 1);
    holder.scale.setScalar(sg);
    springs(sg);
    const seatY = (anim.seat * anim.tiles) / sg + ground;
    const sitHips = seatY + tall * 0.055;
    const sitLegTop = sitHips - (hipsY - legTop);
    const a = Math.acos(MathUtils.clamp((sitLegTop - ankleY - shin) / thigh, -0.85, 1));

    // The walk and the run are the avatar's OWN (owner, 2026-11-26, on the code body's gait copied over: "đi chẳng
    // tự nhiên gì cả, mày đánh tay để làm gì vậy?"; then on the first cycle written here, two straight legs swinging
    // like a pair of compasses: "chạy bộ nhìn vẫn gớm vậy"). `legCycle` is a leg through one stride: it folds at the
    // knee from toe-off through the swing, straightens to land and gives a little under the weight; running, the
    // body is in the air when the legs are furthest apart, not at its lowest.
    // The legs keep a person's rhythm whatever the ground speed (owner, 2026-11-27: "chân nó chuyển động nhiều quá",
    // on legs turned as fast as the ground went by: six steps a second walking, seven running). Every pace up to the
    // player's everyday one is a walk, with a longer step the quicker it is, and only a real run is a run (./vrmGait.ts:
    // the everyday pace was an easy jog until "chạy mới vung tay nhiều chứ").
    const walk = anim.move * (1 - seat);
    const runWant = Math.max(anim.runShare, avatarRunShare(speed, gaitTall));
    runNow += (runWant - runNow) * (dt > 0 ? 1 - Math.exp(-6 * dt) : 1);
    const run = runNow;
    // (a quicker walk takes a longer step, not quicker legs: ./vrmGait.ts; a run keeps its own span)
    const span = stride * kidSpan * MathUtils.lerp(avatarWalkReach(speed, gaitTall), 1, run);
    const swing = MathUtils.lerp(0.36, 0.56, run) * span;
    // (an old body at a stroll: a slower rhythm, back to the usual one at the everyday pace)
    const slow = elder ? MathUtils.lerp(0.88, 1, MathUtils.clamp((speed - 0.7) / 0.9, 0, 1)) : 1;
    // (a child: quicker, shorter steps: KID_BUILD)
    gait += Math.min(KID_CADENCE_MAX, avatarCadence(speed, gaitTall) * kidStep) * slow * Math.PI * dt;
    const sn = Math.sin(gait);
    const legL = legCycle(gait, run, span, lift, legLNow);
    const legR = legCycle(gait + Math.PI, run, span, lift, legRNow);
    // (the arms answer the legs, not more: owner, 2026-11-26, "mày đánh tay để làm gì vậy?"; walking they hang nearly
    // straight and swing a little, a little more the quicker the walk: 2026-11-27, "chạy mới vung tay nhiều chứ";
    // running, a runner's arms, elbows bent, swinging mostly behind: ./vrmGait.ts avatarArmSwing)
    const walkReach = avatarWalkReach(speed, gaitTall);
    avatarArmSwing(sn, 1, run, walkReach, elder, armLNow);
    avatarArmSwing(sn, -1, run, walkReach, elder, armRNow);
    const lean = MathUtils.lerp(0.03, 0.14, run);
    const twist = MathUtils.lerp(0.07, 0.14, run);

    // On a vehicle (engine3d tells which through `ride`): a bike is pedalled, the feet going round with the ground
    // covered (owner: "đạp xe đạp thì nhìn như dị tật chân còn không có animation đạp xe?", on legs hung either side
    // of it); a scooter and a motorbike are ridden knees forward, a horse astride, a car with the legs out in front.
    // Hands on the bars (owner, 2026-11-26, on arms held out in the air: "lái xe kiểu gì đây, tay còn không cầm tay
    // lái?"): where the vehicle's bars are (scene/vehicles3d.ts, in its own units, scaled as the engine scales it),
    // reached by the two bones of the arm from where the shoulder is once seated and leaning.
    let reach: Leg | null = null;
    let reachOut = 0;
    const bars = ride ? BARS[ride] : undefined;
    const spec = ride && Object.hasOwn(RIDES, ride) ? RIDES[ride as keyof typeof RIDES] : undefined;
    if (bars && spec) {
      // (the engine gives the seat's height already scaled: that tells how large the vehicle is drawn)
      const u = ((anim.seat * anim.tiles) / (spec.seatSlim ?? spec.seat)) / sg;
      const torso = shoulderAt.y - spineY;
      // the rider leans as far as it takes for the hands to get there with the elbows still a little bent (these toy
      // vehicles' bars are a long way from the seat), from the vehicle's own lean up to a racing crouch
      let lean = bars.lean;
      let dy = 0;
      let dz = 0;
      for (; ; lean += 0.04) {
        dy = ground + bars.y * u - (sitHips + (spineY - hipsY) + torso * Math.cos(lean));
        dz = (bars.x - (spec.seatAt - (spec.seatBack ?? 0))) * u - torso * Math.sin(lean);
        if (Math.hypot(dy, dz) <= (upperArm + foreArm) * 0.94 || lean >= (bars.max ?? 0.7)) break;
      }
      reach = armTo(dy, dz, upperArm, foreArm, reachNow);
      // (in the leaning chest's own frame; the lean itself rides along for the spine and the head)
      reach.thigh -= lean;
      reach.ankle = lean;
      reachOut = Math.atan2(bars.z * u - Math.abs(shoulderAt.x), Math.hypot(dy, dz));
    }
    let pedalL: Leg | null = null;
    let pedalR: Leg | null = null;
    if (ride === 'bike') {
      // (the angle runs down: over the top a foot goes FORWARD. Counting up, the rider pedalled backwards: owner,
      // 2026-11-26, "đạp xe mà sao chân lại đạp ngược?")
      pedal -= (Math.abs(speed) / PEDAL_TILES) * Math.PI * 2 * dt;
      const reach = thigh + shin;
      const r = reach * 0.17;
      // the cranks' axle: as far under the hips as the legs like, but never so low that a pedal goes into the ground
      const axleY = Math.max(sitLegTop - reach * 0.84, ground + (ankleY - ground) + r + tall * 0.03);
      const axleZ = reach * 0.16;
      pedalL = legTo(axleY + r * Math.sin(pedal) - sitLegTop, axleZ + r * Math.cos(pedal), thigh, shin, pedalLNow);
      pedalR = legTo(axleY + r * Math.sin(pedal + Math.PI) - sitLegTop, axleZ + r * Math.cos(pedal + Math.PI), thigh, shin, pedalRNow);
    }

    const holding = MathUtils.clamp(p[C.umbrella], 0, 1) * (1 - seat);
    for (const b of bones) {
      if (!b.node) continue;
      const i = b.j * 3;
      // (the pose is Euler XYZ, as the code body applies it; the code body's own leg swing is for its stubby legs)
      const own = b.j >= J.thL && b.j <= J.knR && b.j !== J.anL ? STRIDE : 1;
      _q.setFromEuler(_euler.set(p[i] * own, p[i + 1], p[i + 2], 'XYZ'));
      const left = b.j === J.thL || b.j === J.knL || b.j === J.anL || b.j === J.shL || b.j === J.elL;
      const side = left ? 1 : -1;
      if (walk > 0.001) {
        // (in the code body's frame: arms and legs hang down, +x turns a limb back, -x forward)
        const leg = left ? legL : legR;
        let gx: number | null = null;
        let gy = 0;
        let gz = 0;
        switch (b.j) {
          case J.thL:
          case J.thR:
            gx = leg.thigh;
            break;
          case J.knL:
          case J.knR:
            gx = leg.knee;
            break;
          case J.anL:
          case J.anR:
            gx = leg.ankle;
            break;
          case J.shL:
          case J.shR: {
            // an arm goes back as its own leg comes forward
            const arm = left ? armLNow : armRNow;
            gx = arm.x;
            gy = arm.y;
            gz = arm.z;
            break;
          }
          case J.elL:
          case J.elR:
            gx = (left ? armLNow : armRNow).elbow;
            break;
          case J.spine:
            gx = lean;
            gy = twist * sn;
            break;
          case J.hips:
            gx = 0;
            gy = -0.5 * twist * sn;
            break;
          default:
            break;
        }
        // (an umbrella held up keeps the right arm where the pose has it: no swing)
        // (and an arm in an act of two, a hand held: ./pairPose.ts)
        const swingW = b.j === J.shR || b.j === J.elR ? walk * (1 - Math.max(p[C.umbrella], p[C.holdR], caneBlend)) : b.j === J.shL || b.j === J.elL ? walk * (1 - p[C.holdL]) : walk;
        if (gx !== null) _q.slerp(_gq.setFromEuler(_euler.set(gx, gy, gz, 'XYZ')), swingW);
      }
      if (seat > 0.001) {
        // (still in the code body's frame)
        const j = b.j;
        const pose = ridePose(ride, j, side, left ? pedalL : pedalR, a, reach, reachOut);
        if (pose) _q.slerp(_sit.setFromEuler(_euler.set(pose[0], pose[1], pose[2], 'XYZ')), seat);
      }
      // the right arm holding an umbrella up: this body's own reach to the hold, not the code body's angles copied
      if (holding > 0.001 && (b.j === J.shR || b.j === J.elR)) {
        const pose = b.j === J.shR ? _euler.set(hold.thigh, 0, side * holdOut, 'XYZ') : _euler.set(hold.knee, 0, 0, 'XYZ');
        _q.slerp(_sit.setFromEuler(pose), holding);
      }
      // an old body's stoop, standing and walking, the head held up a quarter against it (so it reads a little bowed)
      // and the upper arms a little forward
      // (seated and riding: the seat's pose as it is)
      if (stoop > 0) {
        const bend = b.j === J.spine ? stoop : b.j === J.head ? -0.25 * stoop : b.j === J.shL ? -ELDER_ARMS : b.j === J.shR ? -ELDER_ARMS * (1 - holding) : 0;
        if (bend !== 0) _q.multiply(_gq.setFromEuler(_euler.set(bend * (1 - seat), 0, 0, 'XYZ')));
      }
      if (b.how === 'armL') _q.multiply(REST_L);
      else if (b.how === 'armR') _q.multiply(REST_R);
      else if (b.how === 'foreL') _q.premultiply(REST_L_INV).multiply(REST_L);
      else if (b.how === 'foreR') _q.premultiply(REST_R_INV).multiply(REST_R);
      setJoint(b.node, _q);
    }
    if (hips) {
      const dx = p[C.hipX] * perDesign;
      const dz = p[C.hipZ] * perDesign;
      // (how far bent legs lower the hips goes with their length and with the square of the swing)
      const stand = hipsRest.y + p[C.hipY] * legRatio * STRIDE * STRIDE;
      // walking, the hips dip as the legs spread; running, the body is up in the air then and down on the foot between
      const dip = MathUtils.lerp((thigh + shin) * (1 - Math.cos(swing)) * sn * sn * 0.7, tall * (0.03 - 0.045 * sn * sn), run);
      const up = MathUtils.lerp(stand, hipsRest.y - dip, walk);
      const y = MathUtils.lerp(up, hipsRest.y + (sitHips - hipsY), seat);
      hips.position.set(hipsRest.x + (old ? -dx : dx), y, hipsRest.z + (old ? -dz : dz));
    }

    // The ready-made clips (LOCO), over the code's pose: the clip of the pace, faded in CLIP_FADE; on the avatar's raw
    // bones, which rest unturned as its normalized ones do, so a clip's turn is taken over as it is.
    if (rig) {
      const fade = dt > 0 ? 1 - Math.exp(-dt / (CLIP_FADE / 3)) : 1;
      clipOn += ((ride ? 0 : 1) - clipOn) * fade;
      const sitting = seat > 0.5;
      // (with motion reduced no time passes: whoever moves glides, standing up straight, on the idle's first frame)
      const want: ClipName = sitting ? 'sit' : walk < 0.5 || dt <= 0 ? 'idle' : speed < (elder ? JOG_FROM_OLD : JOG_FROM) ? 'walk' : speed < SPRINT_FROM ? 'jog' : 'sprint';
      let sum = 0;
      for (const n of LOCO) {
        clipW[n] += ((n === want ? 1 : 0) - clipW[n]) * fade;
        sum += clipW[n];
      }
      for (const n of LOCO) {
        const a = rig.actions[n];
        if (!a) continue;
        a.setEffectiveWeight(clipW[n] / Math.max(1e-6, sum));
        const native = rig.native[n];
        a.timeScale = native > 0 ? MathUtils.clamp(Math.abs(speed) / native, CLIP_RATE[0], CLIP_RATE[1]) : 1;
      }
      rig.mixer.update(dt);
      if (clipOn > 0.001) {
        const busyL = anim.armsBusy[0];
        const busyR = anim.armsBusy[1];
        for (const b of clipBones) {
          // (a bone the code does not pose is at rest under the clip, not left where the last frame had it)
          if (!b.code) b.norm.quaternion.identity();
          const w = clipOn * (b.part === 'armL' ? 1 - busyL : b.part === 'armR' ? 1 - Math.max(busyR, caneBlend) : b.part === 'legs' && sitting ? 0 : 1);
          if (w > 0.001) b.norm.quaternion.slerp(b.raw.quaternion, w);
        }
        // an old body's stoop on the clip's back (the code's own went with its pose)
        if (stoop > 0 && spineNode) spineNode.quaternion.multiply(_gq.setFromEuler(_euler.set((old ? -1 : 1) * stoop * (1 - seat) * clipOn, 0, 0, 'XYZ')));
        // the clip's hips rise and fall walking; seated they stay on the seat as the code puts them
        if (hips && rawHips) hips.position.addScaledVector(_v.copy(rawHips.position).sub(rawHipsRest), clipOn * (1 - seat));
      }
    }

    // the face
    const ex = vrm.expressionManager;
    if (ex) {
      const eyes = EYES[anim.face.eyes];
      const mouth = MOUTH[anim.face.mouth];
      const goal: Record<string, number> = { blink: eyes.blink, happy: Math.max(eyes.happy, mouth.happy), surprised: eyes.surprised, aa: mouth.aa, oh: mouth.oh, relaxed: mouth.relaxed, angry: 0, sad: 0, blinkRight: 0 };
      // a face of a line (./feelFace.ts): its preset mix in place of the eyes' and the mouth's own; the blinking and a
      // talking mouth (softer: the presets move the mouth too) go on over it
      // (a sulk's own mix of presets, stronger than a line's: ./pairPose.ts SULK_MIX)
      const sulkMix = anim.pair && anim.pair.w > 0.45 ? anim.pair.face?.mix : undefined;
      const feel = sulkMix ? { ...MOOD_VRM.neutral, ...sulkMix } : anim.feelNow ? MOOD_VRM[anim.feelNow] : null;
      // a lively face at rest (VrmFace.bright): a small smile, the eyes a little wider, under a blink or a talking mouth
      if (!feel && face?.bright) {
        goal.relaxed = Math.max(goal.relaxed, 0.3 * (1 - goal.blink));
        goal.surprised = Math.max(goal.surprised, 0.15 * (1 - goal.blink));
      }
      if (feel) {
        // (the eyes the code body would show for it, or a blink / a sip on top: only the latter closes these)
        const blinking = anim.face.eyes !== MOOD_EYES_MOUTH[anim.feelNow!].eyes ? EYES[anim.face.eyes].blink * (1 - feel.happy) : 0;
        goal.blink = Math.max(feel.blink, blinking);
        goal.happy = feel.happy;
        goal.angry = feel.angry;
        goal.sad = feel.sad;
        goal.relaxed = feel.relaxed;
        goal.surprised = feel.surprised;
        goal.blinkRight = feel.wink;
        goal.aa *= 0.6;
        goal.oh *= 0.6;
      }
      // (eased in; at once when no time passes: with motion reduced a face still changes, it only does not glide)
      // (a feeling takes about half a second to change; the blink, the mouth and the wink stay quick)
      const k = dt > 0 ? 1 - Math.exp(-22 * dt) : 1;
      const kFeel = dt > 0 ? 1 - Math.exp(-7 * dt) : 1;
      for (const name of Object.keys(goal)) {
        weights[name] += (goal[name] - weights[name]) * (FEELINGS.has(name) ? kFeel : k);
        ex.setValue(name, weights[name]);
      }
    }
    // the cane, planted under the hand
    if (cane && hand) {
      const on = caneBlend > 0.5;
      cane.root.visible = on;
      if (on) {
        ch.root.updateWorldMatrix(true, false);
        holder.updateMatrixWorld(true);
        ch.root.worldToLocal(hand.getWorldPosition(_hp));
        cane.root.position.set(_hp.x, 0, _hp.z);
        cane.root.scale.y = Math.max(0.15, _hp.y + 0.025);
        cane.shaft.scale.y = 1 / cane.root.scale.y;
      }
    }
    // what is in the hand
    for (const pid of PROPS) {
      const place = PROP_PLACES[pid];
      const w = p[place.channel];
      let r = held.get(pid);
      if (w < 0.02) {
        if (r) r.root.visible = false;
        continue;
      }
      const parent = pid === 'book' ? chestFrame : hand;
      if (!parent) continue;
      if (!r) {
        r = makeProp(pid, materials().body);
        parent.add(r.root);
        held.set(pid, r);
      }
      r.root.visible = true;
      const k = MathUtils.clamp(w, 0, 1);
      // (pops in with a small overshoot, as on the code body; a little larger: this hand is)
      const size = ((anim.tiles * 1.5) / s) * HELD_SIZE[pid] * Math.max(0.001, 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2));
      r.root.scale.setScalar(size);
      if (pid === 'book') {
        r.root.position.set(0, tall * 0.02, tall * 0.16);
        // (held up a little more than on the code body: this reader looks down at it from higher)
        r.root.rotation.set(-1.0, place.rot[1], place.rot[2]);
      } else {
        r.root.position.copy(grip);
        // upright in the body's frame whatever the arm does: undo the hand's turn, then the thing's own angle
        const tilt = pid === 'cup' ? -1.0 * p[C.sip] : pid === 'can' ? p[C.canTilt] : -0.35 * p[C.tug];
        parent.getWorldQuaternion(_q);
        holder.getWorldQuaternion(_gq);
        r.root.quaternion.copy(_q.invert()).multiply(_gq).multiply(_sit.setFromEuler(_euler.set(place.rot[0] + tilt, place.rot[1], place.rot[2], 'XYZ')));
      }
      if (pid === 'can') r.tick(dt, p[C.canTilt] * k);
      else if (pid === 'rod') {
        r.aim?.(castPoint);
        r.tick(dt, p[C.tug]);
      }
    }
    const uw = p[C.umbrella];
    umbrellaOn = uw > 0.02 && !!handR;
    if (umbrellaOn && handR) {
      const k = MathUtils.clamp(uw, 0, 1);
      // (only the holder's own matrix: the grip brings the arm's bones up to date itself)
      holder.updateWorldMatrix(true, false);
      // the rim just over the top of the head (hair and all), whatever the body's height, stoop or head
      // (into the holder's space by one matrix, worked out once: worldToLocal makes it anew for each point, and brings
      // everything above up to date again)
      const inv = _hm.copy(holder.matrixWorld).invert();
      const top = ch.headTop(_v2).applyMatrix4(inv).y;
      // (the head's own place, brought up to date by headTop)
      const hc = head ? _hc.setFromMatrixPosition(head.matrixWorld).applyMatrix4(inv) : _hc.set(0, top, 0);
      let palm: Vector3;
      if (fist && upperR) {
        // the wrist where a person holds one (HOLD, from the shoulder), the elbow bent down and back at the side
        const sh = upperR.getWorldPosition(_sh).applyMatrix4(inv);
        const wrist = _wr.copy(sh).add(_v.set(-tall * HOLD.out, -tall * HOLD.down, tall * HOLD.ahead));
        const pole = _pole.copy(sh).add(_v.set(-tall * 0.12, -tall * 0.5, -tall * 0.12));
        const size0 = Math.max(tall * 0.6, (top + tall * 0.07 - wrist.y) / 0.505);
        // the shaft leaned in, so the canopy is over the head and not over the hand
        shaftDir.set((hc.x - wrist.x) * CANOPY_OVER_HEAD, 0.6 * size0, (hc.z - wrist.z) * CANOPY_OVER_HEAD).normalize();
        const shaftW = _v.copy(shaftDir).transformDirection(holder.matrixWorld);
        palm = fist.hold(k, wrist.applyMatrix4(holder.matrixWorld), pole.applyMatrix4(holder.matrixWorld), shaftW, _palm).applyMatrix4(inv);
        gripped = true;
      } else {
        // (a sample without finger bones: the grip in the palm as before)
        palm = handR.getWorldPosition(_palm).applyMatrix4(inv);
        shaftDir.set((hc.x - palm.x) * CANOPY_OVER_HEAD, 0.6 * tall, (hc.z - palm.z) * CANOPY_OVER_HEAD).normalize();
      }
      umbrellaAt.position.copy(palm);
      // (scene/umbrellas.ts: the rim at 0.505 above the grip, in its units)
      const size = MathUtils.clamp((top + tall * 0.07 - palm.y) / 0.505, tall * 0.6, tall * 1.6);
      umbrellaAt.quaternion.setFromUnitVectors(UP, shaftDir);
      umbrellaAt.scale.setScalar(size * Math.max(0.001, 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)));
    } else if (gripped) {
      // the hand open again (the pose never sets the hand or the fingers: they stay as the grip left them)
      fist?.release();
      gripped = false;
    }
    // the hands of an act of two closed on what they hold (the right one only when no umbrella has it); running, both
    // loosely closed (they hung open, fingers out: owner, 2026-12-07)
    const pair = anim.pair;
    const pairW = pair ? MathUtils.clamp(pair.w, 0, 1) : 0;
    // on a horse, both closed on the reins
    const reins = ride === 'horse' ? 0.85 * seat : 0;
    curlL?.set(Math.max(reins, pairW * (pair?.hands[0] ?? 0), avatarRunFist(run, walk, anim.armsBusy[0])));
    if (!gripped) curlR?.set(Math.max(reins, pairW * (pair?.hands[1] ?? 0), avatarRunFist(run, walk, anim.armsBusy[1])));
    garments.update();
    weddingWear?.d.update(dt);
    outfitWear?.d.update(dt);
    // Far away, or on a light detail tier: everything but the spring bones; they swing again from the shape they were held in
    // (hairFromHere), never from where the body has walked to meanwhile. (The lines below are `vrm.update`, in its order; the materials
    // only when they change: ./toonUpkeep.ts)
    const hairFree = ch.springs !== false;
    if (hairFree && springsHeld) hairFromHere(vrm);
    springsHeld = !hairFree;
    vrm.humanoid.update();
    vrm.lookAt?.update(dt);
    vrm.expressionManager?.update();
    vrm.nodeConstraintManager?.update();
    if (hairFree) vrm.springBoneManager?.update(dt);
    keepToon(dt);
  };
  ch.umbrella = () => (umbrellaOn ? umbrellaAt : null);

  const headTop = ch.headTop.bind(ch);
  ch.headTop = (target: Vector3) => {
    if (!head) return headTop(target);
    head.getWorldPosition(target);
    target.y += tall * 0.14 * s * (opts.head ?? 1) * headK;
    return target;
  };

  // (the scene's night as it is now: setOutfit below tints with it, and the tint is shared by everybody)
  let night = nightTint();
  const setNight = ch.setNight.bind(ch);
  ch.setNight = (amount: number) => {
    setNight(amount);
    const k = MathUtils.clamp(amount, 0, 1);
    night = k;
    for (const t of tinted) {
      if (t.color && t.m.color) t.m.color.copy(t.color).lerp(_c.copy(t.color).multiply(NIGHT), k);
      if (t.shade && t.m.shadeColorFactor) t.m.shadeColorFactor.copy(t.shade).lerp(_c.copy(t.shade).multiply(NIGHT), k);
    }
  };

  // an outfit colour picked in the wardrobe: the top takes it (a tintable avatar only)
  const setOutfit = ch.setOutfit.bind(ch);
  ch.setOutfit = (color: string | null) => {
    setOutfit(color);
    if (!opts.tint || tops.length === 0) return;
    _c.set(color ?? opts.tint.top);
    for (const top of tops) {
      const entry = tinted.find((x) => x.m === top.m);
      if (!entry) continue;
      if (entry.color) entry.color.copy(top.color).multiply(_c);
      if (entry.shade && top.shade) entry.shade.copy(top.shade).multiply(_c);
    }
    ch.setNight(night);
  };
  // (the wardrobe's colour set while the file was coming went on the code body only: on the avatar's top now. Else the
  // learner came back from a reload in the avatar's own cream shirt until the page's next change dressed them again)
  if (ch.outfitColor) ch.setOutfit(ch.outfitColor);

  // the wardrobe's hat goes on this head too; the fishing line needs its float
  const setHat = ch.setHat.bind(ch);
  ch.setHat = (id: string | null) => {
    setHat(id);
    putHat(id);
  };
  // riding: the reins in the closed hands (a point in the palm, between the wrist and the knuckles), the stirrups
  // under the balls of the feet (between the ankle and the toes, a little lower)
  const gripAt = (handB: Object3D | null, knuckle: Object3D | null, out: Vector3) => {
    if (!handB) return false;
    handB.getWorldPosition(out);
    if (knuckle) out.lerp(knuckle.getWorldPosition(_holdV), 0.65);
    return true;
  };
  const footAt = (foot: Object3D | null, toes: Object3D | null, out: Vector3): Vector3 | null => {
    if (!foot) return null;
    foot.getWorldPosition(out);
    if (toes) out.lerp(toes.getWorldPosition(_holdV), 0.6);
    out.y -= 0.012;
    return out;
  };
  const holdFootL = new Vector3();
  const holdFootR = new Vector3();
  ch.rideHolds = (out) => {
    if (!gripAt(bone('leftHand'), bone('leftMiddleProximal'), out.handL) || !gripAt(bone('rightHand'), bone('rightMiddleProximal'), out.handR)) {
      before.rideHolds.call(ch, out);
      return;
    }
    out.footL = footAt(bone('leftFoot'), bone('leftToes'), holdFootL);
    out.footR = footAt(bone('rightFoot'), bone('rightToes'), holdFootR);
  };
  const castLine = ch.castLine.bind(ch);
  ch.castLine = (point: Vector3 | null) => {
    castLine(point);
    castPoint = point;
  };
  const setWedding = ch.setWedding.bind(ch);
  ch.setWedding = (role: WeddingRole | null) => {
    setWedding(role);
    // (the wedding's clothes go over the date's and the home's: put those away first, and back after)
    if (role) putOutfit(null);
    putWedding(role);
    if (!role) putOutfit(ch.sceneOutfit);
  };
  const setSceneOutfit = ch.setSceneOutfit.bind(ch);
  ch.setSceneOutfit = (o: SceneOutfit | null) => {
    setSceneOutfit(o);
    putOutfit(o);
  };

  let off = false;
  const strip = (): void => {
    if (off) return;
    off = true;
    ch.root.remove(holder);
    // (out of the tree first: the hat's geometry and the toon material are shared, deepDispose must not free them)
    hat?.removeFromParent();
    for (const r of held.values()) r.root.removeFromParent();
    umbrellaAt.removeFromParent();
    cane?.root.removeFromParent();
    umbrellaOn = false;
    weddingWear?.d.dispose();
    weddingWear = null;
    outfitWear?.d.dispose();
    outfitWear = null;
    rig?.mixer.stopAllAction();
    rig?.mixer.uncacheRoot(proxy);
    for (const m of worn) {
      m.geometry.dispose();
      (m.material as Material).dispose();
    }
    VRMUtils.deepDispose(vrm.scene);
  };
  const dispose = ch.dispose.bind(ch);
  ch.dispose = () => {
    strip();
    dispose();
  };
  // (dressed for a wedding already when the avatar arrived: put on now)
  putWedding(ch.wedding);
  putOutfit(ch.sceneOutfit);
  // (the scene's night as it is now)
  ch.setNight(nightTint());
  // (three passes over the bones and the poses' rig wherever nothing is drawn from them: ./lean.ts. The clothes of a
  // wedding, a date or home are skinned to that rig)
  hideBare(vrm.scene);
  sleepBare(vrm.humanoid.normalizedHumanBonesRoot, () => !!weddingWear || !!outfitWear);
  for (const e of vrm.expressionManager?.expressions ?? []) sleepBare(e, () => false);
  return {
    undress() {
      if (off) return;
      strip();
      ch.update = before.update;
      ch.headTop = before.headTop;
      ch.setNight = before.setNight;
      ch.setOutfit = before.setOutfit;
      ch.dispose = before.dispose;
      ch.setHat = before.setHat;
      ch.castLine = before.castLine;
      ch.rideHolds = before.rideHolds;
      ch.umbrella = before.umbrella;
      ch.setWedding = before.setWedding;
      ch.setSceneOutfit = before.setSceneOutfit;
      if (pivot) pivot.visible = true;
    },
  };
}

interface TopPaint {
  m: Tinted['m'];
  color: Color;
  shade: Color | null;
}

/**
 * A tintable avatar (scripts/vrm-bake.py bakes its hair and clothes white and its skin to BASE_SKIN) in somebody's
 * own colours: each material's colour is multiplied by the look's. Returns the top's materials as they were before
 * their colour (the wardrobe repaints them).
 */
function paint(scene: Object3D, tint: NonNullable<VrmWear['tint']>, oldBrows = false): TopPaint[] {
  const seen = new Set<Material>();
  const tops: TopPaint[] = [];
  const skin = new Color(tint.skin);
  const ref = new Color(BASE_SKIN);
  skin.setRGB(Math.min(1.15, skin.r / ref.r), Math.min(1.15, skin.g / ref.g), Math.min(1.15, skin.b / ref.b));
  const hair = new Color(tint.hair);
  // (an old face: the brows as pale as the hair, a little paler)
  const brow = oldBrows ? hair.clone().lerp(new Color('#ffffff'), 0.25) : hair.clone().multiplyScalar(0.75);
  const top = new Color(tint.top);
  const bottom = new Color(tint.bottom);
  scene.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    for (const m of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Tinted['m'][]) {
      if (seen.has(m)) continue;
      seen.add(m);
      const n = m.name ?? '';
      const isTop = /Tops|Onepiece/i.test(n);
      const c = n.endsWith('_SKIN') ? skin : /_HAIR/.test(n) ? hair : /FaceBrow/.test(n) ? brow : isTop ? top : /Bottoms|AccessoryNeck/i.test(n) ? bottom : null;
      if (!c) continue;
      if (isTop && m.color?.isColor) tops.push({ m, color: m.color.clone(), shade: m.shadeColorFactor?.isColor ? m.shadeColorFactor.clone() : null });
      m.color?.multiply(c);
      m.shadeColorFactor?.multiply(c);
    }
  });
  return tops;
}

/**
 * Fewer draw calls: a VRoid export draws every lock of hair and every piece of clothing on its own (some 90 calls a
 * person). The outline pass is dropped (too thin to see from the town's camera, and it doubles every call), then
 * skinned meshes that share a material and have no morph targets are merged into one.
 */
function slim(scene: Object3D): void {
  const groups = new Map<string, SkinnedMesh[]>();
  scene.traverse((o) => {
    const m = o as SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    if (Array.isArray(m.material)) {
      // [surface, outline]: the surface alone
      const [surface, ...rest] = m.material as Material[];
      for (const r of rest) r.dispose();
      m.material = surface;
      m.geometry.clearGroups();
    }
    const g = m.geometry;
    if (Object.keys(g.morphAttributes).length > 0 || !g.index) return;
    const key = `${(m.material as Material).uuid}|${m.skeleton.uuid}|${Object.keys(g.attributes).sort().join(',')}`;
    const list = groups.get(key);
    if (list) list.push(m);
    else groups.set(key, [m]);
  });
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    let merged: BufferGeometry | null = null;
    try {
      merged = mergeGeometries(
        list.map((m) => m.geometry),
        false,
      );
    } catch {
      merged = null;
    }
    if (!merged) continue;
    const first = list[0];
    const one = new SkinnedMesh(merged, first.material);
    one.name = first.name;
    one.bind(first.skeleton, first.bindMatrix);
    one.renderOrder = first.renderOrder;
    first.parent?.add(one);
    for (const m of list) {
      m.removeFromParent();
      m.geometry.dispose();
    }
  }
}

/** A stable number for an avatar's file (the stubble's dots fall the same way every time). */
function seedOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const FRAME = '#4a3328';
const DARK = '#1d1b22';

/** One thing on the head, in the head's frame (+z = the way the face looks). `mid` = between the eyes, `gap` = eye to eye. */
/**
 * How far in front of the head bone the face reaches (its nose), in the VRM's units: from the face mesh's own box.
 * Null when there is no mesh called a face.
 */
function faceFront(scene: Object3D, headAt: Vector3): number | null {
  let far = 0;
  scene.traverse((o) => {
    const m = o as SkinnedMesh;
    if (!m.isSkinnedMesh || !/face/i.test(m.name)) return;
    const g = m.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox;
    // (the mesh's own space looks down -z or +z; the face is the far side from the head bone either way)
    if (b) far = Math.max(far, Math.abs(b.min.z), Math.abs(b.max.z));
  });
  return far > 0 ? far - Math.abs(headAt.z) : null;
}

function wear(frame: Group, extra: VrmExtra, mid: Vector3, gap: number, crown: number, nose: number | null): Mesh[] {
  const out: Mesh[] = [];
  const add = (geo: BufferGeometry, color: string, x: number, y: number, z: number, o: { rx?: number; sy?: number; sz?: number; glass?: boolean } = {}): void => {
    const mat = new MeshStandardMaterial({ color, roughness: o.glass ? 0.25 : 0.9, metalness: 0, transparent: !!o.glass, opacity: o.glass ? 0.82 : 1 });
    const m = new Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.x = o.rx ?? 0;
    m.scale.set(1, o.sy ?? 1, o.sz ?? 1);
    m.castShadow = true;
    frame.add(m);
    out.push(m);
  };
  // measured on the samples (their eye bones sit 0.04 apart, deep in the head): the face's surface is about 2.3 gaps
  // in front of the head bone, the eyes as drawn about 0.8 of a gap either side, the skull about 2.4 gaps across
  // glasses rest on the nose: a little behind its tip
  const front = nose !== null ? nose - gap * 0.2 : Math.abs(mid.z) + gap * 1.9;
  const y = mid.y + gap * 0.05;
  if (extra === 'glasses' || extra === 'sunglasses') {
    const r = gap * 0.66;
    const col = extra === 'sunglasses' ? DARK : FRAME;
    for (const k of [-1, 1]) {
      add(new TorusGeometry(r, r * 0.1, 6, 22), col, k * gap * 0.82, y, front);
      if (extra === 'sunglasses') add(new CylinderGeometry(r, r, r * 0.08, 22), '#16151b', k * gap * 0.82, y, front, { rx: Math.PI / 2, glass: true });
      // the arms, back to the ears
      add(new BoxGeometry(r * 0.1, r * 0.1, gap * 2.2), col, k * gap * 1.62, y, front - gap * 1.1);
    }
    add(new BoxGeometry(gap * 0.36, r * 0.1, r * 0.1), col, 0, y + r * 0.15, front);
  } else if (extra === 'shades-up') {
    // sunglasses pushed up into the hair
    const r = gap * 0.6;
    const yy = crown * 0.93;
    const zz = front * 0.5;
    for (const k of [-1, 1]) {
      add(new CylinderGeometry(r, r, r * 0.1, 20), '#16151b', k * gap * 0.8, yy, zz, { rx: Math.PI / 2 - 0.75, glass: true });
      add(new TorusGeometry(r, r * 0.12, 6, 20), DARK, k * gap * 0.8, yy, zz, { rx: -0.75 });
    }
    add(new BoxGeometry(gap * 0.4, r * 0.12, r * 0.12), DARK, 0, yy + r * 0.1, zz);
  } else if (extra === 'flowers') {
    // a crown of little flowers round the hair
    const ring = gap * 2.9;
    const yy = crown * 0.62;
    const cols = ['#f7a8c0', '#fbd3df', '#f48fb1', '#fff1f5'];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      // (the front half only: the back is under the hair)
      if (Math.cos(a) < -0.35) continue;
      add(new SphereGeometry(gap * 0.5, 8, 6), cols[i % cols.length], Math.sin(a) * ring, yy + Math.cos(a) * gap * 0.25, Math.cos(a) * ring * 0.92 - gap * 0.35);
    }
  } else if (extra.startsWith('bun:')) {
    // hair done up in a bun, behind the crown
    const color = extra.slice(4);
    add(new SphereGeometry(gap * 1.6, 14, 10), color, 0, crown * 1.04, -gap * 1.1, { sy: 0.88 });
    add(new TorusGeometry(gap * 1.0, gap * 0.24, 6, 14), color, 0, crown * 0.86, -gap * 1.05, { rx: Math.PI / 2 - 0.35 });
    // (under a hat of the wardrobe the bun is not drawn: it came up through it; putHat)
    for (const m of out.slice(-2)) m.userData.bun = true;
  } else if (extra.startsWith('peaked:')) {
    // a uniform's peaked cap: a band round the head, a crown wider than the band, a visor, a badge
    const color = extra.slice(7);
    const r = gap * 2.85;
    const base = crown * 0.52;
    add(new CylinderGeometry(r, r, r * 0.36, 24), color, 0, base + r * 0.18, -gap * 0.3);
    add(new CylinderGeometry(r * 1.22, r * 1.02, r * 0.42, 24), color, 0, base + r * 0.56, -gap * 0.3);
    add(new CylinderGeometry(r * 1.02, r * 1.02, r * 0.07, 24), '#d6a740', 0, base + r * 0.34, -gap * 0.3);
    add(new CylinderGeometry(r * 0.86, r * 0.86, r * 0.05, 24, 1, false, -Math.PI / 2, Math.PI), '#15171f', 0, base + r * 0.04, r * 0.55, { sz: 1.25 });
    add(new SphereGeometry(r * 0.16, 10, 8), '#e2b743', 0, base + r * 0.56, r * 0.98, { sz: 0.5 });
  } else if (extra.startsWith('cap:')) {
    const color = extra.slice(4);
    const r = gap * 2.55;
    const base = crown * 0.56;
    add(new SphereGeometry(r, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), color, 0, base, -gap * 0.3, { sy: 0.8 });
    // the peak, out over the brow
    add(new CylinderGeometry(r * 0.72, r * 0.72, r * 0.06, 22, 1, false, -Math.PI / 2, Math.PI), color, 0, base + r * 0.05, r * 0.6, { sz: 1.2 });
    add(new SphereGeometry(r * 0.1, 8, 6), '#e2b743', 0, base + r * 0.32, r * 0.9);
  }
  return out;
}

/** A leg's turn at the hip, the knee and the ankle (radians about x in the code body's frame: - forward, + back). */
interface Leg {
  thigh: number;
  knee: number;
  ankle: number;
}

/**
 * A leg at `phi` of a stride (the left leg at the gait's own phase, the right half a turn on), walking (run 0) to
 * running (run 1). From -pi/2 to pi/2 the leg swings forward: it leaves the ground bent, folds further as it comes
 * through and opens out to land; from pi/2 to 3pi/2 it is on the ground going back, giving a little under the weight.
 */
function legCycle(phi: number, run: number, stride: number, lift: number, out: Leg): Leg {
  const TWO = Math.PI * 2;
  const u = ((((phi + Math.PI / 2) % TWO) + TWO) % TWO) / Math.PI;
  const mix = (a: number, b: number): number => a + (b - a) * run;
  // (a person's thigh swings about ±0.35 rad walking, ±0.55 running: wider and every step read as a lunge; the
  // ground speed is the rhythm's and the flight's job, not the legs' span: ./vrmGait.ts)
  const amp = mix(0.36, 0.56) * stride;
  // (the knee is lifted further forward than the leg is left behind)
  const thigh = -amp * Math.sin(phi) - mix(0.03, 0.12);
  const off = mix(0.3, 0.75);
  const land = mix(0.04, 0.2);
  let knee: number;
  let ankle: number;
  if (u < 1) {
    // (`lift` < 1: the foot carried low through, an old person's step)
    knee = off + (land - off) * u + mix(0.5, 0.85) * lift * Math.pow(Math.sin(Math.PI * u), 1.2);
    // the toes point down as the foot leaves, the foot comes level (walking: heel first) to land
    ankle = (0.45 + (-0.16 - 0.45) * Math.min(1, u * 1.5)) * mix(0.7, 1);
  } else {
    const v = u - 1;
    knee = land + (off - land) * v * v + mix(0.1, 0.3) * Math.sin(Math.PI * v);
    ankle = (-0.16 + (0.45 + 0.16) * v * v * v) * mix(0.7, 1);
  }
  out.thigh = thigh;
  out.knee = knee;
  out.ankle = ankle;
  return out;
}

/**
 * The leg that puts its ankle `dy` below and `dz` in front of its hip joint (thigh and shin lengths `t`, `s`): the
 * knee forward, the foot kept level. For a pedal.
 */
function legTo(dy: number, dz: number, t: number, s: number, out: Leg): Leg {
  const d = MathUtils.clamp(Math.hypot(dy, dz), Math.abs(t - s) + 0.01, t + s - 0.004);
  const knee = Math.PI - Math.acos(MathUtils.clamp((t * t + s * s - d * d) / (2 * t * s), -1, 1));
  const lift = Math.atan2(dz, -dy) + Math.acos(MathUtils.clamp((t * t + d * d - s * s) / (2 * t * d), -1, 1));
  out.thigh = -lift;
  out.knee = knee;
  out.ankle = lift - knee;
  return out;
}

/**
 * The arm that puts its palm `dy` below and `dz` in front of its shoulder (upper arm and forearm lengths `u`, `f`):
 * the elbow down and back, the forearm bent forward. Angles as a Leg's: `thigh` the upper arm, `knee` the forearm.
 */
function armTo(dy: number, dz: number, u: number, f: number, out: Leg): Leg {
  const d = MathUtils.clamp(Math.hypot(dy, dz), Math.abs(u - f) + 0.01, u + f - 0.004);
  const bend = Math.PI - Math.acos(MathUtils.clamp((u * u + f * f - d * d) / (2 * u * f), -1, 1));
  const raise = Math.atan2(dz, -dy) - Math.acos(MathUtils.clamp((u * u + d * d - f * f) / (2 * u * d), -1, 1));
  out.thigh = -raise;
  out.knee = -bend;
  out.ankle = 0;
  return out;
}

/**
 * Where the grips of a vehicle's bars are in its own model (scene/vehicles3d.ts: x forward, y up, z half the bars'
 * width; read off its code on 2026-11-26), and how far the rider leans to them.
 */
const BARS: Readonly<Record<string, { x: number; y: number; z: number; lean: number; max?: number }>> = {
  // a horse's reins, held low over the withers in front of the saddle (scene/horse3d.ts REST_HANDS), the elbows bent
  // at the sides (owner 2026-12-19: the hands were up in the air, short of the reins: "lỗi à?")
  horse: { x: 0.13, y: 0.755, z: 0.06, lean: 0.06, max: 0.24 },
  bike: { x: 0.17, y: 0.47, z: 0.16, lean: 0.3 },
  scooter: { x: 0.23, y: 0.49, z: 0.13, lean: 0.12 },
  motorbike: { x: 0.24, y: 0.56, z: 0.17, lean: 0.28 },
  // a car's steering wheel, in front of the driver's seat (z: half the wheel's width, from the seat's own middle); the
  // driver sits back in the seat and hardly leans to it (`max`), the arms out to the wheel
  car: { x: 0.07, y: 0.46, z: 0.05, lean: -0.1, max: 0.06 },
  sportscar: { x: 0.01, y: 0.37, z: 0.05, lean: -0.22, max: -0.06 },
};

/** One turn of a bike's cranks for this many tiles of ground. */
const PEDAL_TILES = 2.3;

/**
 * Somebody seated: the turn of joint `j` (Euler XYZ in the code body's frame), or null to leave what the code body's
 * own sit pose gives. `side` is 1 on the left, -1 on the right; `a` the angle that puts the feet flat on the ground
 * from an ordinary seat.
 */
/** ridePose's answer, filled in place (read at once by the caller: no new array a bone a frame). */
const _ride: [number, number, number] = [0, 0, 0];
const put = (x: number, y: number, z: number): [number, number, number] => {
  _ride[0] = x;
  _ride[1] = y;
  _ride[2] = z;
  return _ride;
};

function ridePose(ride: string | null, j: number, side: number, pedal: Leg | null, a: number, reach: Leg | null, out: number): [number, number, number] | null {
  const thigh = j === J.thL || j === J.thR;
  const knee = j === J.knL || j === J.knR;
  const ankle = j === J.anL || j === J.anR;
  const upper = j === J.shL || j === J.shR;
  const fore = j === J.elL || j === J.elR;
  switch (ride) {
    case 'bike':
      if (thigh && pedal) return put(pedal.thigh, 0, side * 0.05);
      if (knee && pedal) return put(pedal.knee, 0, 0);
      if (ankle && pedal) return put(pedal.ankle, 0, 0);
      // leaning onto the handlebars
      if (upper) return reach ? [reach.thigh, 0, side * out] : [-1.0, 0, side * 0.1];
      if (fore) return reach ? [reach.knee, 0, 0] : [-0.3, 0, 0];
      if (j === J.spine) return put(reach ? reach.ankle : BARS.bike.lean, 0, 0);
      if (j === J.head) return put(reach ? -0.75 * reach.ankle : -0.22, 0, 0);
      return null;
    case 'scooter':
    case 'motorbike':
      // knees forward, the feet on the boards
      if (thigh) return put(-1.2, 0, side * 0.16);
      if (knee) return put(1.25, 0, 0);
      if (ankle) return put(-0.05, 0, 0);
      if (upper) return reach ? [reach.thigh, 0, side * out] : [-0.95, 0, side * 0.14];
      if (fore) return reach ? [reach.knee, 0, 0] : [-0.35, 0, 0];
      if (j === J.spine) return put(reach ? reach.ankle : BARS[ride].lean, 0, 0);
      if (j === J.head) return put(reach ? -0.75 * reach.ankle : -0.1, 0, 0);
      return null;
    case 'horse':
      // astride, the legs round its sides, the hands low on the reins
      // (the thighs out over its barrel, the shins turned back in down its flanks to the stirrups: straight on from the
      // thighs, the feet stuck out wide in the air, owner 2026-12-19)
      if (thigh) return put(-0.62, 0, side * 0.52);
      if (knee) return put(0.85, 0, -side * 0.38);
      if (ankle) return put(-0.25, 0, 0);
      if (upper) return reach ? [reach.thigh, 0, side * out] : [-0.5, 0, side * 0.06];
      if (fore) return reach ? [reach.knee, 0, 0] : [-0.75, 0, 0];
      if (j === J.spine && reach) return put(reach.ankle, 0, 0);
      if (j === J.head && reach) return put(-0.75 * reach.ankle, 0, 0);
      return null;
    case 'car':
    case 'sportscar':
      // down in the seat, the legs out in front, the hands on the wheel
      if (thigh) return put(-1.42, 0, side * 0.06);
      if (knee) return put(0.75, 0, 0);
      if (ankle) return put(-0.2, 0, 0);
      if (upper) return reach ? [reach.thigh, 0, side * out] : [-0.85, 0, side * 0.05];
      if (fore) return reach ? [reach.knee, 0, 0] : [-0.5, 0, 0];
      if (j === J.spine && reach) return put(reach.ankle, 0, 0);
      return null;
    default:
      // a bench, a chair, a stool
      if (thigh) return put(-a, 0, 0);
      if (knee) return put(a, 0, 0);
      if (ankle) return put(0, 0, 0);
      return null;
  }
}
