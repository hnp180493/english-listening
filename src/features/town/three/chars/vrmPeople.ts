// The light half of the VRoid people (./vrmBody.ts is the heavy one, loaded only when needed): who is shown as an
// avatar right now, and the lazy hand-over. Everybody has an avatar (data/townVrm.ts `vrmFor`), but a city full of
// them is too much to draw, so at most MAX wear theirs at once: the nearest to the middle of the view
// (`dressWhenNear`, asked every frame by the engine for everybody), the far ones go back to the body built in code.
//
// Nobody is seen in the code-built body first and then changed (owner, 2026-11-26: "mới vào sao vẫn còn model cũ vầy
// đợi 1 lúc nó mới thành model kia, mày làm UX tệ quá"): somebody whose avatar is on its way is not drawn until it
// is there, and the engine keeps the town's loading card up until the first ones are in (`avatarsSettled`). A few
// files are read at a time. A file that does not load brings the code-built body back, and is tried again a little
// later (a network that dropped for a moment: QA 2026-11-29, NEW-M5), at most `TRIES` times in all; meanwhile, and
// while a retry loads, that person stays in the code body (somebody once seen never vanishes for a retry).

import { vrmFor } from '../../../../data/townVrm';
import { quatFor } from '../../../../data/townQuat';
import { getTownUi } from '../../townUi';
import type { Character3D } from '../contracts';
import type { Character3DPlus } from './person';
import type { Worn } from './vrmBody';
import type { Object3D } from 'three';

/** Tiles from the middle of the view within which somebody gets their avatar (past what the usual view shows). */
const NEAR = 18;
/** How many avatars are worn at once (about 25,000 triangles and 23 draw calls each, twice with their shadows). */
const MAX = 22;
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
}

const people = new Map<Character3D, Entry>();
/** Avatars that did not load: how many times, and when last (performance.now()). */
const failed = new WeakMap<Character3D, { n: number; at: number }>();

/** Whether `ch`'s avatar is not to be asked for now: it failed and the wait is not over, or it failed `TRIES` times. */
function held(ch: Character3D, now = performance.now()): boolean {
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
const waiting: (() => Promise<void>)[] = [];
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

function pump(): void {
  while (running < AT_ONCE && waiting.length > 0) {
    const job = waiting.shift();
    if (!job) break;
    running++;
    void job().finally(() => {
      running--;
      pump();
    });
  }
}

const bodyOf = (ch: Character3D) => ch.root.getObjectByName('pivot');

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
export function avatarOf(id: Character3D['id'], look: NonNullable<Character3DPlus['look']>): { who: ReturnType<typeof vrmFor>; quat: ReturnType<typeof quatFor> } {
  const who = vrmFor(id, look, import.meta.env.BASE_URL);
  return { who, quat: id === 'player' ? null : quatFor(id, look, who.face, who.tall) };
}

function start(ch: Character3D, d2: number, keep: boolean, grow = 1): void {
  const plus = ch as Partial<Character3DPlus>;
  if (!plus.animator || !plus.look) return;
  const { who, quat } = avatarOf(ch.id, plus.look);
  const e: Entry = { worn: null, d2, keep, gone: false, shown: failed.has(ch) };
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
          e.worn = worn;
          // (taken off again while it was warming: whoever did it already showed the code body)
          if (e.gone) return takeOff(e);
          avatar.visible = true;
          if (stand) stand.visible = false;
        };
        void warmUp(avatar).then(on, on);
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
  if (keep || quat) waiting.unshift(job);
  else waiting.push(job);
  pump();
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
 * with MAX worn already, the farthest gives theirs up when this one is clearly nearer. Cheap to call every frame.
 */
export function dressWhenNear(ch: Character3D, dx: number, dz: number): void {
  const d2 = dx * dx + dz * dz;
  const mine = people.get(ch);
  if (mine) {
    mine.d2 = d2;
    return;
  }
  if (d2 > NEAR * NEAR || held(ch) || getTownUi().people !== 'anime') return;
  if (people.size >= MAX) {
    let far: Character3D | null = null;
    let farD = d2 * 1.6 + 4;
    for (const [other, e] of people) {
      if (!e.keep && e.d2 > farD) {
        far = other;
        farD = e.d2;
      }
    }
    if (!far) return;
    const e = people.get(far);
    if (e) {
      e.gone = true;
      takeOff(e);
      const body = bodyOf(far);
      if (body) body.visible = true;
      people.delete(far);
    }
  }
  start(ch, d2, false);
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
