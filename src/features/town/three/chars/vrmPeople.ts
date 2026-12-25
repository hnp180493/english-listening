// The light half of the VRoid people (./vrmBody.ts is the heavy one, loaded only when needed): who is shown as an
// avatar right now, and the lazy hand-over. Everybody has an avatar (data/townVrm.ts `vrmFor`), but a city full of
// them is too much to draw, so a budget wear theirs at once (by "Đồ họa": setAvatarBudget): the nearest to the middle of
// the view (`dressWhenNear`, asked every frame by the engine for everybody, as far out as the view reaches plus a margin,
// so an avatar is on before its person walks into view).
//
// With the 'anime' look nobody walks about in the body built in code (owner, 2026-12-11: "lâu lâu còn model cũ, anime3d
// lẫn lộn nữa?"): somebody without an avatar (too far, over the budget, taken off for somebody nearer) is not drawn at
// all. Only a car's driver keeps the code body at the wheel when their own budget is spent (never an empty seat), and
// so does somebody whose avatar failed (a failed own file is tried again as a tintable base: data/townVrm.ts vrmBaseFor).
//
// Nobody is seen in the code-built body first and then changed (owner, 2026-11-26: "mới vào sao vẫn còn model cũ vầy
// đợi 1 lúc nó mới thành model kia, mày làm UX tệ quá"): somebody whose avatar is on its way is not drawn until it
// is there, and the engine keeps the town's loading card up until the first ones are in (`avatarsSettled`). A few
// files are read at a time. A file that does not load brings the code-built body back, and is tried again a little
// later (a network that dropped for a moment: QA 2026-11-29, NEW-M5), at most `TRIES` times in all; meanwhile, and
// while a retry loads, that person stays in the code body (somebody once seen never vanishes for a retry).

import { vrmBaseFor, vrmFor } from '../../../../data/townVrm';
import { quatFor } from '../../../../data/townQuat';
import { getTownUi } from '../../townUi';
import type { Character3D } from '../contracts';
import type { Character3DPlus } from './person';
import type { Worn } from './vrmBody';
import type { Object3D } from 'three';

/** Tiles from the middle of the view within which somebody gets their avatar, at the least (setAvatarReach widens it). */
const NEAR = 18;
/** How many avatars are worn at once (about 25,000 triangles and 23 draw calls each, twice with their shadows); the
 * cars' drivers have a budget of their own. Set by "Đồ họa" (setAvatarBudget, ../detail.ts). */
let near = NEAR;
/** Tiles from the view's middle that are on the stage. Somebody inside this keeps the avatar they already wear. */
let viewReach = Infinity;
let maxWalk = 22;
let maxDrive = 8;

/** The avatar budget of the level drawn (walkers, and drivers at the wheel). */
export function setAvatarBudget(walkers: number, drivers: number): void {
  maxWalk = Math.max(4, walkers);
  maxDrive = Math.max(0, drivers);
}

/** How far from the view's middle people are drawn (tiles): avatars go on a little further out than that. */
export function setAvatarReach(reach: number): void {
  near = Math.max(NEAR, Number.isFinite(reach) ? reach + 3 : NEAR);
}

/** How far the stage draws people. An avatar already on inside this is not taken off for somebody nearer. */
export function setAvatarView(reach: number): void {
  viewReach = Number.isFinite(reach) && reach > 0 ? reach : Infinity;
}
/** How many files are read at once. */
const AT_ONCE = 3;
/** How many times one person's avatar is tried before they keep the code body for the session. */
export const TRIES = 3;
/** The wait before the next try after a failure, times the failures so far (30 s, then 60 s). */
export const RETRY_MS = 30_000;

interface Entry {
  worn: Worn | null;
  /** Squared distance from the middle of the view, as last told. */
  d2: number;
  /** Always dressed (the learner, somebody in a room): never taken off for somebody nearer. */
  keep: boolean;
  gone: boolean;
  /** The code body shows while the file comes (a retry: this person was already seen in it). */
  shown: boolean;
  /** A car's driver (standInWhileBare): counted in the drivers' budget. */
  drive: boolean;
}

const people = new Map<Character3D, Entry>();
/** Avatars that did not load: how many times, and when last (performance.now()). */
const failed = new WeakMap<Character3D, { n: number; at: number }>();

/**
 * People whose avatar's shaders are being made (setAvatarWarmUp). One taken off meanwhile is undressed only when that
 * ends: a second avatar put on before would lose its own update and dispose to the first one's undress.
 */
const warming = new WeakSet<Character3D>();

/**
 * Whether `ch`'s avatar is not to be asked for now: an earlier one is still warming up, or it failed and the wait is not
 * over, or it failed `TRIES` times.
 */
function held(ch: Character3D, now = performance.now()): boolean {
  if (warming.has(ch)) return true;
  const f = failed.get(ch);
  return !!f && (f.n >= TRIES || now - f.at < RETRY_MS * f.n);
}
/**
 * Somebody whose code body stands in for them whenever their avatar is not on (while it loads, after it is taken off for
 * somebody nearer, when its file does not load): a car's driver. A car never drives with nobody at the wheel (QA
 * 2026-11-28, BUG-01, and the owner's picture of an empty yellow car: "xe không người lái chạy như đúng rồi?"); from
 * the distance a driver is not dressed at, nobody tells the two apart.
 */
const standIn = new WeakSet<Character3D>();
/** Who waits for a slot: `rank` 0 the learner and a room's people, 1 a Quaternius body, 2 everybody else. */
interface Waiting {
  e: Entry;
  rank: number;
  job: () => Promise<void>;
}
const waiting: Waiting[] = [];
let running = 0;

/**
 * Set by the engine (scene/engine3d.ts): an avatar's shaders compiled for the scene it stands in, in the background,
 * before it is first drawn. Its first draw would otherwise compile them on the spot, the main thread waiting on the
 * graphics driver (a hitch of tens to hundreds of ms when somebody walks into view, more in a room, whose lights make
 * other programs: docs/town.md §38). Never rejects; resolves at the latest after a short wait.
 */
let warmUp: ((avatar: Object3D) => Promise<void>) | null = null;
export function setAvatarWarmUp(fn: ((avatar: Object3D) => Promise<void>) | null): void {
  warmUp = fn;
}

/** The next to be read: the lowest rank, then the nearest to the view's middle as they stand now, then who asked first. */
function takeNext(): Waiting {
  let best = 0;
  for (let i = 1; i < waiting.length; i++) {
    const a = waiting[i];
    const b = waiting[best];
    if (a.rank < b.rank || (a.rank === b.rank && a.e.d2 < b.e.d2)) best = i;
  }
  return waiting.splice(best, 1)[0];
}

function pump(): void {
  while (running < AT_ONCE && waiting.length > 0) {
    running++;
    void takeNext()
      .job()
      .finally(() => {
        running--;
        pump();
      });
  }
}

/** One pump once everybody of this frame has asked: at the first call, the slots went to whoever is first in the list. */
let pumping = false;
function pumpSoon(): void {
  if (pumping) return;
  pumping = true;
  queueMicrotask(() => {
    pumping = false;
    pump();
  });
}

/** The body built in code (looked up once per character: bare asks every frame). */
const bodies = new WeakMap<Character3D, Object3D | undefined>();
const bodyOf = (ch: Character3D): Object3D | undefined => {
  if (!bodies.has(ch)) bodies.set(ch, ch.root.getObjectByName('pivot'));
  return bodies.get(ch);
};

/** Characters whose `dispose` already tells this module they left (wrapped once, whatever dresses and undresses follow). */
const watched = new WeakSet<Character3D>();

/**
 * Wrap `ch.dispose` ONCE per character, so that disposing marks whatever entry is current as gone. (Wrapping it at every
 * dressing grew a chain of closures by one per dress / undress, each holding its old entry and so its disposed avatar:
 * wearVrm / wearQuat save the wrapper as their `before.dispose` and put it back when undressed.)
 */
function watchDispose(ch: Character3D): void {
  if (watched.has(ch)) return;
  watched.add(ch);
  const dispose = ch.dispose.bind(ch);
  ch.dispose = () => {
    const e = people.get(ch);
    if (e) e.gone = true;
    people.delete(ch);
    dispose();
  };
}

/** Take the entry's avatar off and forget it (the Worn's closure holds the whole avatar). */
function takeOff(e: Entry): void {
  const worn = e.worn;
  e.worn = null;
  worn?.undress();
}

/**
 * Which avatar somebody wears with this look: their VRoid (`who`, data/townVrm.ts) or, for the old and the children, a
 * Quaternius body instead (`quat`, data/townQuat.ts, ./quatBody.ts); never the learner, who drives and rides every
 * vehicle in the VRoid body's poses (QA 2026-11-28, BUG-05: grey hair made the learner a Quaternius body without them,
 * hands off the wheel); grey hair still picks the VRoid's older body. The portraits ask the same (./portrait.ts).
 */
export function avatarOf(id: Character3D['id'], look: NonNullable<Character3DPlus['look']>, retry = false): { who: ReturnType<typeof vrmFor>; quat: ReturnType<typeof quatFor> } {
  // (a retry after a failed file: the tintable base, a file every base person shares, never the Quaternius body)
  if (retry) return { who: vrmBaseFor(id, look, import.meta.env.BASE_URL), quat: null };
  const who = vrmFor(id, look, import.meta.env.BASE_URL);
  return { who, quat: id === 'player' ? null : quatFor(id, look, who.face, who.tall) };
}

function start(ch: Character3D, d2: number, keep: boolean, grow = 1): void {
  const plus = ch as Partial<Character3DPlus>;
  if (!plus.animator || !plus.look) return;
  const { who, quat } = avatarOf(ch.id, plus.look, failed.has(ch));
  const e: Entry = { worn: null, d2, keep, gone: false, shown: failed.has(ch), drive: standIn.has(ch) };
  people.set(ch, e);
  // not drawn until the avatar is there (a stand-in is: a driver in the code body meanwhile; and so is somebody whose
  // first try failed: they were seen in the code body, so it stays until the retry is worn)
  const body = bodyOf(ch);
  if (body) body.visible = standIn.has(ch) || e.shown;
  watchDispose(ch);
  const job = async (): Promise<void> => {
    if (e.gone) return;
    try {
      if (quat) {
        const { wearQuat } = await import('./quatBody');
        e.worn = await wearQuat(ch as Character3DPlus, quat, grow, () => e.gone);
      } else {
        const { wearVrm } = await import('./vrmBody');
        e.worn = await wearVrm(ch as Character3DPlus, who.url, grow === 1 ? who : { ...who, tall: (who.tall ?? 1) * grow }, () => e.gone);
      }
      // its shaders made before it is drawn (hidden meanwhile: a stand-in's code body shows instead). Not in the queue's
      // slot: a slow driver's compile must not hold up the next person's download.
      const avatar = e.worn && !e.gone ? (ch.root.getObjectByName('vrm') ?? ch.root.getObjectByName('quat')) : undefined;
      if (avatar && warmUp) {
        const worn = e.worn;
        e.worn = null;
        avatar.visible = false;
        const stand = standIn.has(ch) || e.shown ? body : undefined;
        if (stand) stand.visible = true;
        const on = (): void => {
          warming.delete(ch);
          e.worn = worn;
          // (taken off again while it was warming: whoever did it already showed the code body)
          if (e.gone) return takeOff(e);
          avatar.visible = true;
          if (stand) stand.visible = false;
        };
        void warmUp(avatar).then(on, on);
        warming.add(ch);
        return;
      }
      // (taken off again while its file was coming)
      if (e.gone) takeOff(e);
    } catch (err) {
      if (people.get(ch) === e) people.delete(ch);
      failed.set(ch, { n: (failed.get(ch)?.n ?? 0) + 1, at: performance.now() });
      if (body && !e.gone) body.visible = true;
      console.warn('[town] avatar not loaded, the usual body stays:', ch.id, err);
    }
  };
  // the learner first, and a Quaternius body (two small files, read once) before the VRMs of 2 MB each
  waiting.push({ e, rank: keep ? 0 : quat ? 1 : 2, job });
  pumpSoon();
}

/**
 * Dress `ch` in its avatar now and keep it on (the learner, the people of a room). Never throws; never blocks. `grow`:
 * that much taller than out in the world (a room's furniture is built for the code body: scene/roomStage.ts).
 */
export function dressInVrm(ch: Character3D, grow = 1): void {
  if (people.has(ch) || held(ch) || getTownUi().people !== 'anime') return;
  start(ch, 0, true, grow);
}

/**
 * The same for somebody out in the world, once they are within sight of the middle of the view (dx, dz in tiles):
 * with the budget worn already, the farthest gives theirs up when this one is clearly nearer. Cheap to call every frame.
 * With the 'anime' look somebody it does not dress is not drawn (bare).
 */
export function dressWhenNear(ch: Character3D, dx: number, dz: number): void {
  const d2 = dx * dx + dz * dz;
  const mine = people.get(ch);
  if (mine) {
    mine.d2 = d2;
    return;
  }
  if (getTownUi().people !== 'anime') return;
  if (d2 > near * near || held(ch) || !roomFor(ch, d2)) {
    bare(ch);
    return;
  }
  start(ch, d2, false);
}

/**
 * Without an avatar now, with the 'anime' look: not drawn. Never the body built in code beside the avatars, except a
 * driver at the wheel (their budget spent: never an empty seat) and somebody whose avatar failed (seen in it, they
 * never vanish for a retry).
 */
function bare(ch: Character3D): void {
  const body = bodyOf(ch);
  if (body) body.visible = standIn.has(ch) || failed.has(ch);
}

/** A slot in `ch`'s budget (walkers or drivers): free, or made by taking the farthest one's off (they go bare). */
function roomFor(ch: Character3D, d2: number): boolean {
  const drive = standIn.has(ch);
  let n = 0;
  for (const e of people.values()) if (e.drive === drive) n++;
  if (n < (drive ? maxDrive : maxWalk)) return true;
  let far: Character3D | null = null;
  let farD = d2 * 1.6 + 4;
  for (const [other, e] of people) {
    // on the stage already: taking theirs off is the person vanishing, then popping back when a slot frees
    if (!e.keep && e.drive === drive && e.d2 > viewReach * viewReach && e.d2 > farD) {
      far = other;
      farD = e.d2;
    }
  }
  const e = far ? people.get(far) : undefined;
  if (!far || !e) return false;
  e.gone = true;
  takeOff(e);
  people.delete(far);
  bare(far);
  return true;
}

/**
 * A driver out of their car (the root hidden by the caller): their avatar kept for the next drive, first to give it up
 * when a nearer driver needs the slot. (Taking it off at every park dressed the same drivers again and again.)
 */
export function parkAvatar(ch: Character3D): void {
  const e = people.get(ch);
  if (e) e.d2 = Infinity;
}

/**
 * Take `ch`'s avatar off now (a traffic driver whose car left, the patrol after a chase, the classic look chosen): the
 * code body is back (hide the character's root to hide them altogether).
 */
export function undressNow(ch: Character3D): void {
  const e = people.get(ch);
  if (e) {
    e.gone = true;
    takeOff(e);
    people.delete(ch);
  }
  const body = bodyOf(ch);
  if (body) body.visible = true;
}

/** Mark `ch` as a stand-in (a car's driver): their code body shows whenever their avatar is not on. */
export function standInWhileBare(ch: Character3D): void {
  standIn.add(ch);
  const body = bodyOf(ch);
  if (body && !people.get(ch)?.worn) body.visible = true;
}

/**
 * Whether every avatar asked for so far is on (nobody is still waiting for a file): the town may show itself. A driver
 * whose avatar is coming does not hold it up (they are drawn meanwhile).
 */
export function avatarsSettled(): boolean {
  for (const [ch, e] of people) if (!e.worn && !e.gone && !e.shown && !standIn.has(ch)) return false;
  return true;
}

/** Their avatar was asked for and is not on yet. A person left bare (too far, over the budget) is not pending. */
export function avatarPending(ch: Character3D): boolean {
  const e = people.get(ch);
  return !!e && !e.worn && !e.gone;
}

/**
 * Whether somebody is drawn at all: false while their avatar is on its way (the code body is hidden until it comes),
 * true once it is worn, and for the code body when no avatar is asked for (classic look, failed, too far to dress).
 * A speech bubble belongs only over somebody drawn (engine3d.ts speakerPoint).
 */
export function bodyDrawn(ch: Character3D): boolean {
  const e = people.get(ch);
  if (e && !standIn.has(ch) && !e.shown) return !!e.worn && !e.gone;
  return !!e?.worn || bodyOf(ch)?.visible !== false;
}
