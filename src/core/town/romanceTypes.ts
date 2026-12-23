// The shapes of "Hẹn hò, cưới, con" (docs/town.md §15): who can be courted, the text scenes of a courtship, the
// married life and the children. Text dialogue only (owner, 2026-11-22: "không nhất thiết là cứ phải dùng hội thoại
// gemini, nhiều cái cứ trò chuyện bình thường là được"): every English line shows with its Vietnamese meaning and its ▶
// speaks it with the browser voice (no shipped clip, no paid request).

import type { FaceMood } from './faceMood';
import type { Outfit, Pose } from './outfit';

/** The learner's character (the creator, docs/town.md §15): who they court follows from it. */
export type PlayerGender = 'male' | 'female';

/**
 * One line of a text scene. 'them': the one courted (or the spouse); 'you': the learner's character; 'kid': a child of
 * the two; 'other': somebody else who is there (`as`); 'narr': narration (Vietnamese only, no `en`). `{name}` in a
 * line is the learner's character's name, `{kid}` the child's name.
 */
export interface ChatLine {
  who: 'them' | 'you' | 'kid' | 'narr' | 'other';
  /**
   * Who 'other' is (docs/romance-branching.md §12): a town resident's place id (Sarah: 'office') or a Westbay person's
   * id ('hana'), said with their own name and voice. Their lines never change the portrait's face.
   */
  as?: string;
  /** The English said (absent for narration). Short, everyday, B1 at most. */
  en?: string;
  /** Vietnamese: the meaning of `en`, or the narration itself. */
  vi: string;
  /**
   * A memory: the line is said only when this flag is set: a ChatOption id chosen, a name an option `sets`, a 'scene'
   * event of the route (an ending), or BOND_LOW_FLAG (docs/romance-branching.md §3). A flag set by an option of the SAME
   * scene works at once: the lines after that choice follow it (./romanceBranch scenePath)…
   */
  if?: string;
  /** …or only when it is not set. */
  unless?: string;
  /**
   * She says it again, slowly and clearly, after the learner misheard a key line: played in careful mode ("Rõ từng từ",
   * its own `careful` clip). Only in an option's reply, after the choice (docs/romance-branching.md §2.4).
   */
  careful?: boolean;
  /**
   * Town memory (docs/marriage-plan.md M2): only when the learner already has an ex (`exesOf` — any past union,
   * not the person being courted now). Pair with `unlessEx` so one of the two always plays.
   */
  ifEx?: boolean;
  /** Only when the learner has never had an ex yet. */
  unlessEx?: boolean;
  /** The speaker's face while this line is shown: a face of core/town/faceMood.ts (docs/portrait-prompts.md). */
  mood?: FaceMood;
  /** Break-up direction (data/romance/breakup/directions.ts): the line lands, the 3D camera eases in on the speaker's face and back. */
  close?: boolean;
  /** Break-up direction: the speaker looks away while saying it (the 3D pair turns a little aside). */
  away?: boolean;
  /**
   * What the speaker wears in the portrait from this line to the end of the scene (until a line names another): an
   * outfit of core/town/outfit.ts (docs/portrait-prompts.md "Trang phục theo cảnh").
   */
  outfit?: Outfit;
  /** Which way the speaker faces in the portrait from this line on ('side' / 'front', core/town/outfit.ts Pose). */
  pose?: Pose;
  /** A blow staged in the 3D town when this line comes (Max's drama): 'punch' = the scene's host hits the learner, 'wall' = the host's fist goes into the shutter beside them. Nothing in the portrait. */
  shot?: 'punch' | 'wall';
  /** An event CG (data/cg.ts id) shown above this line when it comes, if its picture is drawn (docs/portraits/cg.md). */
  cg?: string;
}

/**
 * A choice inside a scene (a branch point, docs/romance-branching.md §4): what the learner's character answers or does.
 * Its pick is kept in town-life `choices` under the scene id (the first branch point, no `id`) or `<sceneId>:<id>`.
 */
export interface ChatChoice {
  /** Index in `lines` after which the choice is asked (in an option's `then`: index in that option's `reply`). */
  after: number;
  /** Vietnamese question shown over the options ("Bạn trả lời sao?"). */
  q: string;
  options: readonly ChatOption[];
  /** The branch point's id in the scene ('b', 'again'…): every branch point but the scene's first has one. */
  id?: string;
  /**
   * Key lines (indices in `lines`; in a `then`, in the parent option's `reply`): their Vietnamese meaning is hidden
   * until the choice is made, so the right option is the one of a learner who HEARD them (docs/romance-branching.md §2).
   */
  hear?: readonly number[];
}

/** An action instead of words (no English: narration, so no clip): its icon in the scene. */
export type ChatAct = 'touch' | 'quiet' | 'joke' | 'gift' | 'stay' | 'leave';

export interface ChatOption {
  id: string;
  /** The English the learner's character says; absent for a silent action (`act`). */
  en?: string;
  /** The meaning of `en`, or (an action) what the learner's character does ("Ngồi xuống cạnh Zoe"). */
  vi: string;
  /** Friendship points: a warm answer +10…+20, a clumsy one 0…−10. */
  points: number;
  /** Their answer to this option (1–2 lines; in a branching scene up to 4), played before the scene goes on. */
  reply: readonly ChatLine[];
  /** An action (its icon); with `en` it is something done while saying it. */
  act?: ChatAct;
  /** At a choice with key lines (`hear`): true = fits what was said, false = goes against it (a nice-sounding trap). */
  heard?: boolean;
  /** One choice inside this option's reply (after reply line `then.after`): one level only, never nested deeper. */
  then?: ChatChoice;
  /** 'end': the scene stops after this option's reply (the learner left); otherwise it goes back to the lines. */
  rejoin?: 'end';
  /** Named flags this option sets besides its own id (ChatLine.if / unless, RomanceScene.if / unless). */
  sets?: readonly string[];
  /**
   * The crisis only (an option of a `then`): picked while the route's bond is low (BOND_LOW_FLAG), she ends it: a
   * break-up by them, and the scene stops here. Otherwise the scene stops here too, the two still together.
   */
  ends?: 'part';
}

/** A text scene (a confession, a date, the proposal, a day of married life…). */
export interface RomanceScene {
  /** Stable id `<placeId>-<kind>[-n]`, e.g. 'cafe-date-2'. Never change it. */
  id: string;
  /** Short Vietnamese title ("Hẹn hò lần đầu: dạo công viên"). */
  title: string;
  /** One Vietnamese sentence setting the scene (where, when), shown at the top. */
  scene: string;
  /** 5 to 9 lines. */
  lines: readonly ChatLine[];
  /** The scene's first choice (most scenes have at most this one). */
  choice?: ChatChoice;
  /** More branch points on the lines, each with an `id` (two at most in a scene, `choice` counted). */
  choices?: readonly ChatChoice[];
  /** A later date that is played only when this flag is set (Suitor.moreDates)… */
  if?: string;
  /** …or only when it is not (two versions of one date); a list: when none of them is. */
  unless?: string | readonly string[];
  /**
   * Wedding-day photo reel (docs/portraits/cg.md): CG ids shown as a short cinema slideshow after the lines,
   * then kept in "Kỷ niệm". Same scene may list several CGs; the dialogue's own `cg:` (if any) stays separate.
   */
  cinema?: readonly string[];
}

/** Everything one courtable resident says along the way (data/romance/<placeId>.ts). */
export interface Suitor {
  placeId: string;
  /** Who can court them: the learner's character's gender. */
  courtedBy: PlayerGender;
  /** 8 hearts and a bouquet: the learner says how they feel; they say yes. Starts "đang hẹn hò". */
  confess: RomanceScene;
  /**
   * Facts of their own story that stop being true once the two are together (Zoe's: she is seeing Max): told before as
   * news, no greeting and no street moment says them again.
   */
  past?: readonly string[];
  /** Three dates, one a day at most, each in a place of the town. */
  dates: readonly [RomanceScene, RomanceScene, RomanceScene];
  /** 10 hearts, the three dates and a ring: the proposal. They say yes. */
  proposal: RomanceScene;
  /** The wedding day at the plaza: their vows (3–5 lines, the learner's lines too). */
  vows: RomanceScene;
  /** Married: one short exchange a day (rotating), 8 of them. */
  daily: readonly RomanceScene[];
  /**
   * A longer courtship (optional, Lily's): dates after the three, one a day in order, all before the proposal (a second
   * courtship of the same person still needs one date only). Ids `<placeId>-date-<n>`, n from 4. A make-up date
   * (isMakeUpDate) stands right after the date that can go badly: `<placeId>-date-<n>b`, opened by its flag alone.
   */
  moreDates?: readonly RomanceScene[];
  /**
   * A second courtship of the same person (optional, Zoe's): its one date is the first of these whose scene-level `if` /
   * `unless` opens (say, after the crisis's break-up), in place of the first date again; none open, the first date.
   */
  again?: readonly RomanceScene[];
  /**
   * Married life as a story (optional, Lily's): the day's talk tells the next chapter not heard yet, in order, and the
   * rotating `daily` only once every chapter that can be told is heard. Ids `<placeId>-story-<n>`.
   */
  story?: readonly StoryChapter[];
  /** Their own scene for the arrival of the first child of the two (the 'baby' step); may say `{kid}`. */
  baby?: RomanceScene;
  /**
   * Endings by the route's bond (docs/romance-branching.md §3, the pilot: Zoe's): the proposal as it goes when the
   * bond is high (`good`, else `proposal`), and their gentle "not yet" when it is low (`later`). A route without it:
   * the proposal is always a yes, as before.
   */
  endings?: { good?: RomanceScene; later: RomanceScene };
  /** After a "not yet": dates to make up, one a day, each with a key line; one heard right opens the proposal again. */
  mends?: readonly RomanceScene[];
  /**
   * Scenes of the route that are not dates (Zoe's: Max's drama in the street and in the shop, data/romance/maxDrama): they
   * are scenes of the route, so their picks, flags, bond and clips work as every other scene's, but the date steps never
   * list them (core/town/maxDrama decides when each is played).
   */
  extra?: readonly RomanceScene[];
  /** Flags the rules add to this route's scene memory besides the choices' own (core/town/maxDrama maxFlags): what a line may name. */
  extraFlags?: readonly string[];
}

/**
 * The flag of a date that went badly (docs/romance-branching.md §16): the option that ends date `n` badly has it in its
 * `sets`, and the make-up date or a later date names it (`if`). Its 'scene' event is kept with `ok: false` (./lifeStore
 * finishRomanceStep), and ./mood has her hurt over it (./drama badDateOf).
 */
export const badDateFlag = (placeId: string, n: number | ''): string => `${placeId}-bad-${n}`;

/** A make-up date (`<placeId>-date-<n>b`): between two of the numbered dates, only after date n went badly; not one of the ten. */
export const isMakeUpDate = (scene: Pick<RomanceScene, 'id'>): boolean => /-date-\d+b$/.test(scene.id);

/** A chapter of married life's story (Suitor.story). */
export interface StoryChapter extends RomanceScene {
  /**
   * 'none': told only while the two have no child (passed over for good once one is born); 'some': waits until there
   * is one, and may say `{kid}` (the youngest).
   */
  kid?: 'none' | 'some';
}

/** Extra town facts when filtering remembered lines (`ifEx` / `unlessEx`). */
export type RememberedLife = { hasEx?: boolean };

/**
 * The scene as it is played after the choices already made (`chosen`: option ids) and town facts (`hasEx`): lines with
 * `if` / `unless` / `ifEx` / `unlessEx` kept or left out, the choice moved to the same line it followed.
 */
export function remembered(scene: RomanceScene, chosen: ReadonlySet<string>, life: RememberedLife = {}): RomanceScene {
  const hasEx = !!life.hasEx;
  if (!scene.lines.some((l) => l.if || l.unless || l.ifEx || l.unlessEx)) return scene;
  // a flag this scene's own choices set is not known yet: its lines stay, ./romanceBranch scenePath decides as it plays
  const own = flagsSetIn(scene);
  const keep = (l: ChatLine) =>
    (!l.if || own.has(l.if) || chosen.has(l.if)) &&
    (!l.unless || own.has(l.unless) || !chosen.has(l.unless)) &&
    (!l.ifEx || hasEx) &&
    (!l.unlessEx || !hasEx);
  const lines = scene.lines.filter(keep);
  // every reference to a line by its index follows it (the choices' `after` and `hear`)
  const kept = (n: number) => scene.lines.slice(0, n).filter(keep).length;
  const move = (c: ChatChoice): ChatChoice => {
    const out: ChatChoice = { ...c, after: Math.max(0, kept(c.after + 1) - 1) };
    if (c.hear) out.hear = c.hear.filter((i) => scene.lines[i] && keep(scene.lines[i])).map(kept);
    return out;
  };
  const out: RomanceScene = { ...scene, lines };
  if (scene.choice) out.choice = move(scene.choice);
  if (scene.choices) out.choices = scene.choices.map(move);
  return out;
}

/** Every flag a choice of this scene sets: its options' ids and `sets`, the options of a choice inside one too. */
export function flagsSetIn(scene: RomanceScene): Set<string> {
  const out = new Set<string>();
  const add = (c: ChatChoice | undefined) => {
    for (const o of c?.options ?? []) {
      out.add(o.id);
      for (const f of o.sets ?? []) out.add(f);
      add(o.then);
    }
  };
  add(scene.choice);
  for (const c of scene.choices ?? []) add(c);
  return out;
}

/** Every text scene of a suitor, in play order (the clip inventory, the admin page, the tests). */
export function suitorScenes(s: Suitor): RomanceScene[] {
  const endings = s.endings ? [...(s.endings.good ? [s.endings.good] : []), s.endings.later, ...(s.mends ?? [])] : (s.mends ?? []);
  return [s.confess, ...s.dates, ...(s.moreDates ?? []), ...(s.again ?? []), s.proposal, ...endings, s.vows, ...s.daily, ...(s.story ?? []), ...(s.baby ? [s.baby] : []), ...(s.extra ?? [])];
}

/** Children: what a child says at each age (data/romance/kids.ts). The child's name is `{kid}`. */
export interface KidLines {
  /** 0–6 days: the baby (narration about the baby; the spouse may speak). 6+ scenes. */
  baby: readonly RomanceScene[];
  /** 7–20 days: a toddler, two- or three-word English. 8+ scenes. */
  toddler: readonly RomanceScene[];
  /** 21+ days: a schoolchild, short simple sentences. 10+ scenes. */
  child: readonly RomanceScene[];
}
