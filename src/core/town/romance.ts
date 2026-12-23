// The rules of "Hẹn hò, cưới, con" (docs/town.md §15) and of married life (docs/marriage-plan.md), pure: what the learner
// can do next with a resident, and what finishing it changes. Friendship is the way in ("phải liên quan với nhau để
// chiếm tình cảm npc"): 8 hearts and a bouquet to confess, three dates (one a day), 10 hearts and a ring to propose,
// the wedding the day after, then one exchange a day with the spouse and with each child. Since version 2 of town-life
// the courtship is read from the book (./life relationsOf), so it can end: a breakup, a divorce, an ex courted again
// (one date, not three), somebody new after a week; married life brings meetings, quarrels, a cold day, an apology,
// jealousy, a separation and a filing's three days (./drama marriedNow), each a scene played by DramaFlow.

import { KID_LINES, suitorOf } from '../../data/romance';
import { dramaPackOf, packBirthday } from '../../data/romance/drama';
import { townPlace } from '../../data/town';
import { cityPerson } from './cityPeople';
import { sceneSpot, type SceneSpot } from '../../data/romance/places';
import { CITY_PHONE_DAILY, citySceneSpot } from '../../data/city/romance';
import { notedSpot, ownSpot } from '../../data/romance/dramaPlaces';
import { HOME_ID } from '../../data/townHome';
import { storyDay, storyIndex } from './storyClock';
import { datesDone, daysOld, kidAge, kidsOf, lastStep, MAX_KIDS, relationsOf, talkedOn, type CourtStep, type Kid, type TownLife, type Union } from './life';
import { anniversaryNow, coldShoulderDaysToGo, confrontNow, CONFRONT_MAX, courtAgainIn, custodyToday, exesOf, homeAngerOf, kidTopic, marriedNow, promiseWhen, reconciledWith, type KidTopic, type MeetWhen } from './drama';
import { anniversaryDayScene, anniversaryForgotScene, anniversaryLabel, anniversaryTellScene } from './anniversary';
import { KID_TOPIC_SCENES } from '../../data/romance/kidTopics';
import { confrontScene } from './confront';
import { breakupMemory, breakupSceneOf } from './breakup';
import { date3IsCold, exposedOther, leftOverExposure, maxAgainWait, maxFlags, maxSceneOf, maxZoeHold, MAX_HOST, realClock, ZOE, SCENE as MAX_SCENE, type MaxClock, type MaxPlayKey } from './maxDrama';
import { DATE_3_COLD } from '../../data/romance/cinema';
import { isMakeUpDate, remembered, type RomanceScene, type StoryChapter, type Suitor } from './romanceTypes';
import { BOND_LOW_FLAG, BOND_PART, heardRight, proposalEnding, routeBond, sceneOpen, setFlags, type SceneMemory } from './romanceBranch';
import type { DramaScene, QuarrelCause } from './dramaTypes';
import { asIs, getLang, tl, tr } from '../../i18n';

/** Hearts to confess, hearts to propose. */
export const CONFESS_HEARTS = 8;
export const PROPOSE_HEARTS = 10;
/** Days married before the spouse talks about a baby; days the youngest must be before another one. */
export const BABY_AFTER_DAYS = 3;
export const NEXT_BABY_DAYS = 14;

export const BOUQUET = 'bouquet';
export const RING = 'ring';

/** Friendship points each step adds (on top of a choice's own). A drama scene adds its points only when heard right. */
export const STEP_POINTS = {
  confess: 50,
  date: 40,
  proposal: 60,
  wedding: 60,
  daily: 10,
  kid: 5,
  baby: 20,
  // married life (docs/marriage-plan.md §4): only a scene heard right pays (./lifeStore finishDrama)
  promise: 10,
  tell: 10,
  cool: 5,
  meet: 15,
  quarrel: 5,
  cold: 0,
  apology: 10,
  birthday: 20,
  separation: 0,
  mediation: 20,
  consider: 0,
  parting: 0,
  reconcile: 30,
  // M5: the ones dated at the same time, together: each of them, when what they said was heard
  confront: 10,
  // the wedding anniversary (./drama anniversaryNow): told and noted, kept, the day after one forgotten
  'anniv-tell': 10,
  anniversary: 20,
  'anniv-forgot': 5,
  'break-up': 0,
  // Max's drama on Zoe's route (./maxDrama): the scene's own choices pay, the step itself nothing
  max: 0,
} as const;

export type RomanceKind = keyof typeof STEP_POINTS;

export interface RomanceStep {
  kind: RomanceKind;
  /** The one courted / the spouse (place id). */
  placeId: string;
  /** The text scene played (null for 'baby', a drama step and a break-up). */
  scene: RomanceScene | null;
  /** A drama scene (docs/marriage-plan.md §8), played by DramaFlow. */
  drama?: DramaScene;
  /** A drama step's cause (a quarrel, a cold day, an apology). */
  cause?: QuarrelCause;
  /** A meeting: was the place noted right (then `drama` is the kept meeting, else the quarrel it leads to). */
  meetOk?: boolean;
  /** A child's step: their id. */
  kidId?: string;
  /** The group scene (M5): everybody in it (place / Westbay ids, oldest courtship first). */
  group?: string[];
  /** An anniversary's step: which (days after the wedding), its day, and for the telling how many days ahead. */
  anniv?: { n: number; day: string; offset?: number };
  /** A child's play that asks about home (./drama kidTopic). */
  topic?: KidTopic;
  /** Vietnamese button text ("Tỏ tình", "Hẹn hò lần 2", "Chơi với Bin"). */
  label: string;
  /** Can be done now. */
  ready: boolean;
  /** Why not yet (Vietnamese), when not ready. */
  need: string | null;
  /** The court step it records when done. */
  records?: CourtStep;
  /** Where the scene happens in the town (data/romance/places), or in Westbay (data/city/romance citySceneSpot). */
  spot?: SceneSpot | null;
  /** Where it was worked out for (RomanceFacts.where): finishing it checks again there. */
  where?: RomanceWhere;
  /** The day's talk with a Westbay spouse while the learner is in the town: a phone call (CITY_PHONE_DAILY). */
  phone?: boolean;
  /** Played only on the other map: 'city' = meet them in Westbay, 'town' = in the town. */
  away?: RomanceWhere;
  /** A date after the three or a chapter of married life's story (Suitor.moreDates / story): its id, written down as heard when done. */
  heard?: string;
  /** What the scene remembers (docs/romance-branching.md §3): the route's flags and whether there is an ex. */
  memory?: SceneMemory;
  /** Max's drama (kind 'max'): which scene of ./maxDrama SCENE, and whose face the page shows (the scene's `them` stays Zoe). */
  maxKey?: MaxPlayKey;
  host?: string;
  /** Max's drama: who {other} is in the scene (place / Westbay id). */
  other?: string;
}

/**
 * A scene of Max's drama as a step (never in the lists: ./maxDrama decides when one is due, the page begins it). The scene is
 * kept to what the route remembers; S8 for the hour (`late`: tomorrow night) and for who {other} is.
 */
export function maxStep(life: TownLife, key: MaxPlayKey, now: number, other: string | null, late = false): RomanceStep {
  const memory = sceneMemory(life, ZOE, now);
  const scene = maxSceneOf(key, late, other);
  return { kind: 'max', placeId: ZOE, maxKey: key, host: MAX_HOST[key], ...(other ? { other } : {}), scene: remembered(scene, memory.flags, memory), memory, label: townPlace(MAX_HOST[key])?.resident ?? 'Max', ready: true, need: null, heard: scene.id };
}

/** The map the learner is on: the town or Westbay (docs/marriage-plan.md §7 "Sống ở đâu"). */
export type RomanceWhere = 'town' | 'city';

/** Married-life steps that are only words, so a Westbay spouse says them on the phone too. */
const BY_PHONE: ReadonlySet<RomanceKind> = new Set(['daily', 'promise', 'tell', 'cool', 'kid', 'baby', 'break-up']);

/**
 * Where a step with somebody of the other map can be played (docs/marriage-plan.md §7): with a Westbay person, in
 * Westbay at their spots (data/city/romance), or from the town the day's talk by phone; everything else waits for a
 * trip up. A town resident's steps are played in the town.
 */
function mapped(step: RomanceStep, where: RomanceWhere, now: number, present = false): RomanceStep {
  // the group comes to the learner, wherever they are
  if (step.kind === 'confront') return { ...step, where, spot: null };
  const westbay = !townPlace(step.placeId) && !!cityPerson(step.placeId);
  const name = townPlace(step.placeId)?.resident ?? cityPerson(step.placeId)?.name ?? '';
  if (westbay && where === 'city') return { ...step, where, spot: step.scene ? citySceneSpot(step.scene.id) : null };
  // a Westbay spouse down in the town on a Saturday (./westbayVisit): everything in person, here
  if (westbay && present) return { ...step, where, spot: null };
  if (westbay) {
    if (step.kind === 'daily') {
      // the call replaces the day's scene: a chapter of married life's story (`heard`) waits for an in-person day
      const call = rotate(CITY_PHONE_DAILY[step.placeId] ?? [], dayIndex(now));
      const { heard: _chapter, ...rest } = step;
      return call ? { ...rest, where, spot: null, phone: true, scene: call, label: tl`Gọi điện cho ${name}` } : { ...step, where, spot: null, phone: true, label: tl`Gọi điện cho ${name}` };
    }
    if (BY_PHONE.has(step.kind)) return { ...step, where, spot: null };
    return { ...step, where, spot: null, away: 'city', ready: false, need: step.ready ? tl`Gặp ${name} ở Westbay` : step.need };
  }
  if (where === 'city') return { ...step, where, spot: null, away: 'town', ready: false, need: step.ready ? tl`Gặp ${name} ở thị trấn` : step.need };
  return { ...step, where };
}

/** A step whose scene happens at a place still an empty lot waits for it ("Cần xây Rạp phim trước"). */
function placed(step: RomanceStep, facts: RomanceFacts): RomanceStep {
  // a break-up is played at the partner's own place; one not built yet gives way to where the player is (nothing waits for it)
  if (step.kind === 'break-up') {
    const own = ownSpot(step.placeId, 'town', () => false);
    return { ...step, spot: own && (!facts.built || facts.built(step.placeId)) ? own : null };
  }
  const spot = step.scene ? sceneSpot(step.scene.id) : null;
  const out = { ...step, spot };
  if (spot?.kind === 'place' && facts.built && !facts.built(spot.id) && step.ready) {
    return { ...out, ready: false, need: tl`Cần xây ${townPlace(spot.id)?.name ?? 'nơi hẹn'} trước` };
  }
  return out;
}

/** Whether this fact of their story stopped being true when the learner and they got together (Suitor.past). */
export function pastFact(life: TownLife, fact: string, now: number = Date.now()): boolean {
  const who = fact.split(':')[0];
  return !!suitorOf(who)?.past?.includes(fact) && relationsOf(life, now).unions.some((u) => u.who === who);
}

export interface RomanceFacts {
  hearts: number;
  /** Bouquets / rings in hand (town-progress gifts). */
  bouquets: number;
  rings: number;
  /**
   * The first episode of theirs (its number) not heard yet among those open by CONFESS_HEARTS, null when all were heard.
   * A confession leans on their story, so it waits for it (owner 2026-12-16: Max walked into Zoe's confession and the
   * learner had never heard of him, the episode about him opening at the same 8 hearts). Omitted: all were heard.
   * 'first': somebody of Westbay whose first talk was never heard (a chat or an episode, so it is not called "tập").
   */
  untold?: number | 'first' | null;
  /** A place stands (a date at the cinema needs the cinema). Omitted: every place stands. */
  built?: (placeId: string) => boolean;
  /** The map the learner is on (omitted: the town). */
  where?: RomanceWhere;
  /** A Westbay person is in the town now (a spouse's Saturday, ./westbayVisit): steps with them are in person. */
  present?: boolean;
  /** The learner owns their house in the town (./home): the wedding anniversary is kept there. */
  homeOwned?: boolean;
  /** Max's drama waits on the game's clock (./maxClock liveMaxClock); omitted: the real time (tests). */
  maxClock?: MaxClock;
  /**
   * Westbay's story as it stands (core/town/jobsStore `actFlags`): the ids of the jobs done. A scene or line of a route may
   * wait on one (`if: 'job-m2'`: Rico's office exists), so a route never speaks of a place the story has not built yet.
   */
  acts?: ReadonlySet<string>;
}

/** The jobs a route's scenes may wait on (`if` / `unless` name the job's id): the content test lets exactly these through. */
export const ACT_GATES: readonly string[] = ['job-m2'];

/** Married life's scenes that are played somewhere (data/romance/dramaPlaces); the daily talks stay where the player is. */
const STAGED: ReadonlySet<RomanceKind> = new Set(['meet', 'quarrel', 'cold', 'apology', 'birthday', 'mediation', 'separation', 'consider', 'parting', 'reconcile']);

/**
 * Where a married-life scene is played on this map (data/romance/dramaPlaces): the meeting at the place noted, a scene
 * at its own spot, a mediation at the mediator's, else the partner's place, else where the player is (null). Nothing
 * waits to be built (the scene is the day's): a noted place still a lot is played in front of the lot, the partner's or
 * the mediator's own unbuilt place gives way.
 */
function staged(step: RomanceStep, map: RomanceWhere, noted: string, facts: RomanceFacts): RomanceStep {
  // the wedding anniversary at home, when there is one (docs/town.md "Nhà riêng")
  if (step.kind === 'anniversary' && !step.away && map === 'town' && facts.homeOwned) return { ...step, spot: { kind: 'place', id: HOME_ID } };
  if (!step.drama || !STAGED.has(step.kind) || step.away) return step;
  const isCity = (id: string) => !!cityPerson(id);
  const own = ownSpot(step.placeId, map, isCity);
  let spot: SceneSpot | null = null;
  // a meeting kept: at the place noted (its scene says "you came to the right place"); one missed is the quarrel the
  // morning after, written at the partner's own place (every pack's arcs.missed.quarrel), so it is played there
  if (step.kind === 'meet' && step.meetOk) spot = notedSpot(step.placeId, noted, map, isCity);
  else if (step.drama.spot) spot = step.drama.spot;
  else if (step.kind === 'mediation') {
    const mediator = dramaPackOf(step.placeId)?.mediator;
    spot = mediator ? ownSpot(mediator, map, isCity) : null;
  }
  const unbuilt = (x: SceneSpot | null) => map === 'town' && x?.kind === 'place' && !!facts.built && !facts.built(x.id);
  if (step.kind === 'mediation' && unbuilt(spot)) spot = null;
  spot ??= unbuilt(own) ? null : own;
  return { ...step, spot };
}

const rotate = <T>(list: readonly T[], n: number): T | null => (list.length ? list[((n % list.length) + list.length) % list.length] : null);
/** The story day's number (./storyClock: a game day, the same on every machine): the day's lines rotate with it. */
const dayIndex = (now: number) => storyIndex(now);

/**
 * The promise scene a partner's daily talk sets a meeting with on the day of `at` (one rotation for the step offered
 * and for when its meeting falls: ./drama promiseWhen).
 */
export function promiseSceneOn(who: string, at: number): DramaScene | null {
  return rotate(dramaPackOf(who)?.promises ?? [], dayIndex(at));
}

/** When the meeting set with `who` at `at` falls, by the day its scene names (./drama promiseWhen). */
export const meetWhenOf = (who: string, at: number): MeetWhen => {
  const scene = promiseSceneOn(who, at);
  return scene ? promiseWhen(scene) : 'tomorrow';
};

/** The married-life state with this game's packs (./drama marriedNow). */
export function marriedLife(life: TownLife, now: number) {
  return marriedNow(life, now, packBirthday, (who) => !!dramaPackOf(who), meetWhenOf);
}

/**
 * What the learner can do next with the resident of `placeId` (an empty list: nothing, e.g. somebody this character
 * cannot court, or no character made yet). Steps that wait say why.
 */
export function romanceSteps(life: TownLife, placeId: string, facts: RomanceFacts, now: number): RomanceStep[] {
  const where = facts.where ?? 'town';
  // a line that remembers an earlier choice or a flag (ChatLine.if / unless) or an ex (ifEx / unlessEx) is kept or left
  // out here; a flag the scene's own choices set waits for them (./romanceBranch scenePath)
  const memory = sceneMemory(life, placeId, now, facts.acts);
  const steps = stepsOf(life, placeId, facts, now, memory.flags)
    .map((s) => (s.scene ? (s.kind === 'break-up' ? { ...s, memory: breakupMemory(life, placeId) } : { ...s, scene: remembered(s.scene, memory.flags, memory), memory }) : s))
    .map((s) => (townPlace(placeId) ? placed(s, facts) : s))
    .map((s) => mapped(s, where, now, !!facts.present));
  // the place noted for today's meeting (./drama marriedNow), for staging it there
  const noted = steps.some((s) => s.kind === 'meet') ? (marriedLife(life, now)?.pending.meet?.noted ?? '') : '';
  return steps.map((s) => staged(s, where, noted, facts));
}

/**
 * What a scene of this route remembers (docs/romance-branching.md §3), worked out from what is stored already: every
 * option ever chosen, the flags those options set, the route's 'scene' events (a later date, an ending), and on a route
 * with endings BOND_LOW_FLAG while its bond is low; and whether the learner has an ex.
 */
export function sceneMemory(life: TownLife, placeId: string, now: number, acts?: ReadonlySet<string>): SceneMemory & { flags: Set<string> } {
  const flags = new Set(Object.values(life.choices).map((c) => c.o));
  for (const a of ACT_GATES) if (acts?.has(a)) flags.add(a);
  const suitor = suitorOf(placeId);
  if (suitor) {
    for (const f of setFlags(life.choices, suitor)) flags.add(f);
    for (const e of Object.values(life.events)) if (e.kind === 'scene' && e.who === placeId && e.o) flags.add(e.o);
    if (suitor.endings && routeBond(life.choices, suitor).share < BOND_PART) flags.add(BOND_LOW_FLAG);
    if (placeId === ZOE) for (const f of maxFlags(life)) flags.add(f);
  }
  return { flags, hasEx: exesOf(life, now).length > 0 };
}

/**
 * This union's last step (a court step or a heard scene, at `last`) fell on today's story day (./storyClock: one step
 * a GAME day; the machine's own game day stamped on the event, `gd`, is no longer read: two machines' differ).
 */
function steppedOn(last: number, today: string): boolean {
  return !!last && storyDay(last) === today;
}

/** The scenes of a longer courtship and of married life's story heard in this union ('scene' events), in order. */
function heardIn(u: Union): { ids: Set<string>; last: number; at: Map<string, number> } {
  const ids = new Set<string>();
  const at = new Map<string, number>();
  let last = 0;
  for (const e of u.log) {
    if (e.kind !== 'scene' || !e.o) continue;
    ids.add(e.o);
    if (!at.has(e.o)) at.set(e.o, e.at);
    last = Math.max(last, e.at);
  }
  return { ids, last, at };
}

/**
 * The dates a courtship asks for before the proposal: one for a second courtship of the same person, else three and the
 * suitor's more (a later date with a scene-level `if` / `unless` only when its flag says so).
 */
function courtDates(suitor: Suitor, again: boolean, flags: ReadonlySet<string> = new Set()): readonly RomanceScene[] {
  return again ? [courtAgainDate(suitor, flags)] : [...suitor.dates, ...(suitor.moreDates ?? []).filter((d) => sceneOpen(d, flags))];
}

/**
 * A date not heard that is passed over because one after it was: a make-up date (on a machine that did not know it), or
 * one that waited on the story's job (ACT_GATES), done only later: the dates follow each other, none is told out of turn.
 */
function passedOver(dates: readonly RomanceScene[], i: number, heard: ReadonlySet<string>): boolean {
  const d = dates[i];
  return !heard.has(d.id) && (isMakeUpDate(d) || (!!d.if && ACT_GATES.includes(d.if))) && dates.slice(i + 1).some((x) => heard.has(x.id));
}

/** The one date of a second courtship of the same person: the suitor's own for it that opens (Suitor.again), else the first date. */
export function courtAgainDate(suitor: Suitor, flags: ReadonlySet<string>): RomanceScene {
  return (suitor.again ?? []).find((d) => sceneOpen(d, flags)) ?? suitor.dates[0];
}

/** Days after a "not yet" (or after the last make-up date, when none was heard right) before the ring may be offered again. */
export const PROPOSE_AGAIN_DAYS = 3;

/** The ending's ids, as 'scene' events (docs/romance-branching.md §3). */
export const endingEvent = (placeId: string, ending: 'good' | 'normal') => `${placeId}-end-${ending}`;

/**
 * The proposal on a route with endings (docs/romance-branching.md §3): by the route's bond, the good one, the usual
 * one, or the gentle "not yet"; after a "not yet", the make-up dates (one a day; one heard right is enough), then the
 * usual proposal (a yes) PROPOSE_AGAIN_DAYS after the "not yet", or after the last make-up date when none was heard
 * right. Never closed for good.
 */
function proposalOf(suitor: Suitor, life: TownLife, heard: ReturnType<typeof heardIn>, today: string): { scene: RomanceScene; heard: string; records: boolean; mend?: RomanceScene; wait?: number } {
  const endings = suitor.endings!;
  const laterAt = heard.at.get(endings.later.id);
  const normal = { scene: suitor.proposal, heard: endingEvent(suitor.placeId, 'normal'), records: true };
  if (laterAt === undefined) {
    const end = proposalEnding(routeBond(life.choices, suitor).share);
    if (end === 'later') return { scene: endings.later, heard: endings.later.id, records: false };
    if (end === 'good') return { scene: endings.good ?? suitor.proposal, heard: endingEvent(suitor.placeId, 'good'), records: true };
    return normal;
  }
  const mends = suitor.mends ?? [];
  const right = mends.some((m) => heard.ids.has(m.id) && heardRight(life.choices, m));
  if (!right) {
    const next = mends.find((m) => !heard.ids.has(m.id));
    if (next) return { ...normal, mend: next };
  }
  const from = right ? laterAt : Math.max(laterAt, ...mends.map((m) => heard.at.get(m.id) ?? 0));
  const days = dayDiff(storyDay(from), today);
  return days < PROPOSE_AGAIN_DAYS ? { ...normal, wait: PROPOSE_AGAIN_DAYS - days } : normal;
}

/** Whole days from one town day ('yyyy-mm-dd') to another. */
function dayDiff(from: string, to: string): number {
  const d = (s: string) => Date.UTC(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
  return Math.round((d(to) - d(from)) / 86400000);
}

/**
 * The chapter of married life's story the day's talk tells (Suitor.story): the first one not heard yet that can be
 * told now (a 'none' chapter only while the two have no child, a 'some' one only once they have), else null.
 */
export function nextChapter(story: readonly StoryChapter[] | undefined, heard: ReadonlySet<string>, hasKid: boolean): StoryChapter | null {
  for (const c of story ?? []) {
    if (heard.has(c.id)) continue;
    if (c.kid === 'none' && hasKid) continue;
    if (c.kid === 'some' && !hasKid) continue;
    return c;
  }
  return null;
}

/** The children of the learner and `who`, an earlier marriage of the two included (a child of version 1 has no union: the first one's). */
const kidsWith = (life: TownLife, unions: readonly Union[], who: string): { id: string; kid: Kid }[] => kidsOf(life).filter(({ kid }) => !kid.union || unions.some((x) => x.id === kid.union && x.who === who));

function stepsOf(life: TownLife, placeId: string, facts: RomanceFacts, now: number, flags: ReadonlySet<string>): RomanceStep[] {
  const profile = life.profile;
  const suitor = suitorOf(placeId);
  const name = townPlace(placeId)?.resident ?? cityPerson(placeId)?.name ?? '';
  if (!profile || !suitor || suitor.courtedBy !== profile.gender) return [];
  const rel = relationsOf(life, now);
  const u = rel.active.find((x) => x.who === placeId) ?? null;
  const today = storyDay(now);
  const pack = dramaPackOf(placeId);
  if (!u) {
    // engaged or married to somebody else: nothing with anybody new
    if (rel.current && rel.current.stage !== 'dating') return [];
    // dating others already (docs/marriage-plan.md M5): somebody new is fine, up to three at once
    if (rel.active.length >= CONFRONT_MAX) return [{ kind: 'confess', placeId, scene: suitor.confess, label: 'Tỏ tình', ready: false, need: tl`Đang hẹn hò ${rel.active.length} người cùng lúc rồi`, records: 'dating' }];
    // single: after a breakup or a divorce, a week before anybody
    // (she left over the public scene: the way back is ./maxDrama's, counted in game days, not the week of any break-up)
    const again = rel.active.length || (placeId === ZOE && leftOverExposure(life)) ? 0 : courtAgainIn(life, now);
    if (again > 0) return [{ kind: 'confess', placeId, scene: suitor.confess, label: 'Tỏ tình', ready: false, need: tl`Còn ${again} ngày nữa mới mở lòng lại được`, records: 'dating' }];
    const ex = exesOf(life, now).find((e) => e.who === placeId);
    // she left over the public scene (Max's drama): the way back opens later, and only for somebody who dates nobody else
    const wait = placeId === ZOE ? maxAgainWait(life, now, facts.maxClock ?? realClock(now)) : null;
    if (wait) return [{ kind: 'confess', placeId, scene: suitor.confess, label: 'Tỏ tình', ready: false, need: wait, records: 'dating' }];
    // an ex with a pack: the way back is a talk heard right ("Nói chuyện lại"), then they are together again
    if (ex && pack) {
      if (!reconciledWith(life, placeId, now)) {
        const ready = facts.hearts >= CONFESS_HEARTS;
        return [{ kind: 'reconcile', placeId, scene: null, drama: pack.ex.reconcile, label: 'Nói chuyện lại', ready, need: ready ? null : tl`Cần ${CONFESS_HEARTS} tim (đang ${facts.hearts})` }];
      }
    }
    const untold = ex ? null : (facts.untold ?? null);
    const ready = facts.hearts >= CONFESS_HEARTS && facts.bouquets > 0 && untold === null;
    const need = facts.hearts < CONFESS_HEARTS ? tl`Cần ${CONFESS_HEARTS} tim (đang ${facts.hearts})` : untold === 'first' ? tl`Nghe ${name} nói chuyện lần đầu ở Westbay trước đã` : untold !== null ? tl`Nghe hết tập ${untold} của ${name} trước đã` : facts.bouquets === 0 ? 'Cần một bó hoa (Tiệm quà)' : null;
    return [{ kind: 'confess', placeId, scene: suitor.confess, label: ex ? 'Tỏ tình lại' : 'Tỏ tình', ready, need, records: 'dating' }];
  }
  const c = u.steps;
  const heard = heardIn(u);
  const steppedToday = steppedOn(Math.max(lastStep(c), heard.last), today);
  const tomorrow = 'Mai hẵng tiếp: mỗi ngày một bước';
  // a second courtship of the same person: one date is enough
  const again = rel.unions.some((x) => x.who === placeId && x !== u);
  const datesNeeded = again ? 1 : 3;
  if (u.stage === 'dating' || u.stage === 'engaged') {
    // dating a resident who has a break-up scene (data/romance/breakup): it is played; engaged, Westbay: only the question
    const breakUp: RomanceStep = { kind: 'break-up', placeId, scene: u.stage === 'dating' ? breakupSceneOf(placeId) : null, label: 'Chia tay', ready: true, need: null };
    if (u.stage === 'dating') {
      // the ones dated at the same time have it out together first (M5)
      const group = confrontNow(life, now);
      const drama = group?.includes(placeId) ? confrontScene(group) : null;
      if (group && drama) return [{ kind: 'confront', placeId, scene: null, drama, group, label: 'Mọi người đã biết chuyện', ready: true, need: null }, breakUp];
      // they walked out of the learner's house: no date until it is mended (the cold day, then the apology)
      const angry = pack?.home ? homeAngerOf(u, now) : null;
      if (angry && pack?.home) {
        const sorry = angry === 'apology';
        const step: RomanceStep = { kind: sorry ? 'apology' : 'cold', placeId, scene: null, drama: sorry ? pack.home.apology : pack.home.cold, cause: 'home', label: sorry ? 'Xin lỗi' : tl`${name} đang giận`, ready: angry !== 'wait', need: angry === 'wait' ? tl`Để ${name} nguôi đã, mai hãy tìm` : null };
        return [step, breakUp];
      }
      // after it, they keep their distance a few days
      // (the days to go as the HUD counts them: 0 on the day it ends, still cold till then)
      const toGo = coldShoulderDaysToGo(life, placeId, now);
      const cold = toGo !== null;
      const coldNeed = toGo === null ? null : toGo === 0 ? tl`${name} cần nghĩ nốt hôm nay` : tl`${name} cần thêm ${toGo} ngày để nghĩ`;
      const n = datesDone(c);
      if (n < datesNeeded) {
        const step = (['date1', 'date2', 'date3'] as const)[n];
        // Max's drama: Zoe's third date is the cold one while he is cold; the three days after she was told, no date; the second go at her is heard once
        const zoeHold = placeId === ZOE ? maxZoeHold(life, facts.maxClock ?? realClock(now)) : null;
        const scene = again ? courtAgainDate(suitor, flags) : placeId === ZOE && n === 2 && date3IsCold(life) ? DATE_3_COLD : suitor.dates[n];
        // (its lines name the one she was left for: {other})
        const once = again && scene.id === MAX_SCENE.again2 ? { heard: scene.id, other: exposedOther(life) ?? undefined } : {};
        return [{ kind: 'date', placeId, scene, label: tl`Hẹn hò lần ${n + 1}`, ready: !steppedToday && !cold && !zoeHold, need: coldNeed ?? zoeHold ?? (steppedToday ? tomorrow : null), records: step, ...once }, breakUp];
      }
      // a longer courtship: the suitor's more dates, in order, one a day (written down as heard)
      const more = courtDates(suitor, again, flags).slice(3);
      const k = more.findIndex((d, i) => !heard.ids.has(d.id) && !passedOver(more, i, heard.ids));
      if (k >= 0) {
        const hold = placeId === ZOE ? maxZoeHold(life, facts.maxClock ?? realClock(now)) : null;
        // (a make-up date has no number, nor one passed over: the ones after it keep theirs)
        const label = isMakeUpDate(more[k]) ? tl`Hẹn hò với ${name}` : tl`Hẹn hò lần ${4 + more.slice(0, k).filter((d, i) => !isMakeUpDate(d) && !passedOver(more, i, heard.ids)).length}`;
        return [{ kind: 'date', placeId, scene: more[k], label, ready: !steppedToday && !cold && !hold, need: coldNeed ?? hold ?? (steppedToday ? tomorrow : null), heard: more[k].id }, breakUp];
      }
      // nobody is ever engaged while still seeing somebody else
      const others = rel.active.length > 1;
      // a route with endings (docs/romance-branching.md §3): after a "not yet", the make-up dates and a wait first
      const ending = suitor.endings ? proposalOf(suitor, life, heard, today) : null;
      if (ending?.mend) {
        return [{ kind: 'date', placeId, scene: ending.mend, label: tl`Hẹn hò với ${name}`, ready: !steppedToday && !cold, need: coldNeed ?? (steppedToday ? tomorrow : null), heard: ending.mend.id }, breakUp];
      }
      const waiting = ending?.wait ? tl`${name} cần thêm ${ending.wait} ngày` : null;
      const ready = !steppedToday && !cold && !others && !waiting && facts.hearts >= PROPOSE_HEARTS && facts.rings > 0;
      const need = coldNeed ?? (others ? 'Chia tay những người kia trước đã' : null) ?? waiting ?? (steppedToday ? tomorrow : facts.hearts < PROPOSE_HEARTS ? tl`Cần ${PROPOSE_HEARTS} tim (đang ${facts.hearts})` : facts.rings === 0 ? 'Cần một chiếc nhẫn (Tiệm quà)' : null);
      if (ending) {
        // "not yet": nothing recorded but the scene (the ring goes back to the learner)
        return [{ kind: 'proposal', placeId, scene: ending.scene, label: 'Cầu hôn', ready, need, ...(ending.records ? { records: 'engaged' as const } : {}), heard: ending.heard }, breakUp];
      }
      return [{ kind: 'proposal', placeId, scene: suitor.proposal, label: 'Cầu hôn', ready, need, records: 'engaged' }, breakUp];
    }
    return [{ kind: 'wedding', placeId, scene: suitor.vows, label: 'Đám cưới', ready: !steppedToday, need: steppedToday ? 'Đám cưới vào ngày mai' : null, records: 'married' }, breakUp];
  }
  // married (or separated, or a filing waiting): married life's steps first, then the day's talk and the children
  const m = marriedLife(life, now);
  const steps: RomanceStep[] = [];
  const day = dayIndex(now);
  const p = m?.pending;
  if (pack && p) {
    if (p.filing) {
      const n = p.filing.day - 1;
      if (!p.filing.considered) {
        steps.push({ kind: 'consider', placeId, scene: null, drama: pack.consider[n], label: p.filing.by === 'you' ? tl`Ngày cân nhắc ${p.filing.day}/3` : tl`Níu kéo ${name} (ngày ${p.filing.day}/3)`, ready: true, need: null });
        steps.push({ kind: 'parting', placeId, scene: null, drama: pack.parting, label: 'Chia tay cho tử tế', ready: true, need: null });
      } else steps.push({ kind: 'consider', placeId, scene: null, drama: pack.consider[n], label: tl`Ngày cân nhắc ${p.filing.day}/3`, ready: false, need: 'Hôm nay đã nói chuyện rồi' });
      return steps;
    }
    if (u.stage === 'separated') {
      if (p.mediation) steps.push({ kind: 'mediation', placeId, scene: null, drama: pack.mediation, label: 'Ngồi nói chuyện có người ở giữa', ready: true, need: null });
      else steps.push({ kind: 'mediation', placeId, scene: null, drama: pack.mediation, label: tl`${name} đang ở riêng`, ready: false, need: 'Đã nói chuyện rồi: chờ xem sao' });
      // (the children are still played with while the two live apart: below)
    }
    if (p.separation) steps.push({ kind: 'separation', placeId, scene: null, drama: pack.separation, label: tl`${name} muốn nói chuyện nghiêm túc`, ready: true, need: null });
    if (p.cold) steps.push({ kind: 'cold', placeId, scene: null, drama: pack.arcs[p.cold].cold, cause: p.cold, label: tl`${name} đang giận`, ready: true, need: null });
    if (p.apology) steps.push({ kind: 'apology', placeId, scene: null, drama: pack.arcs[p.apology].apology, cause: p.apology, label: 'Xin lỗi', ready: true, need: null });
    if (p.quarrel) steps.push({ kind: 'quarrel', placeId, scene: null, drama: pack.arcs[p.quarrel].quarrel, cause: p.quarrel, label: p.quarrel === 'gift' || p.quarrel === 'outing' ? tl`${name} có vẻ ghen` : tl`${name} có chuyện muốn nói`, ready: true, need: null });
    if (p.meet) {
      // (the kept scene is written for its promise: the one of the day it was set, not of the day it falls on)
      const kept = rotate(pack.kept, dayIndex(p.meet.set));
      const drama = p.meet.ok ? kept : pack.arcs.missed.quarrel;
      if (drama) steps.push({ kind: 'meet', placeId, scene: null, drama, meetOk: p.meet.ok, label: 'Tới chỗ hẹn', ready: true, need: null });
    }
    if (p.birthdayToday) steps.push({ kind: 'birthday', placeId, scene: null, drama: pack.birthday.day, label: tl`Sinh nhật ${name}`, ready: true, need: null });
  }
  // the wedding anniversary: the day noted right, or the day after one forgotten
  const anniv = pack && u.stage === 'married' ? anniversaryNow(life, now) : null;
  const annivDay = anniv?.today ? anniversaryDayScene(placeId, anniv.today.n) : null;
  if (anniv?.today && annivDay) steps.push({ kind: 'anniversary', placeId, scene: null, drama: annivDay, anniv: anniv.today, label: anniversaryLabel(anniv.today.n), ready: true, need: null });
  const annivForgot = anniv?.forgot ? anniversaryForgotScene(placeId) : null;
  if (anniv?.forgot && annivForgot) steps.push({ kind: 'anniv-forgot', placeId, scene: null, drama: annivForgot, anniv: anniv.forgot, label: tl`${name} có vẻ buồn`, ready: true, need: null });
  // the day's talk: a meeting set, the birthday told, a cool day's few words, the story's next chapter, or the usual
  const talked = talkedOn(life, storyDay(now), 'spouse');
  const ours = kidsWith(life, rel.unions, placeId);
  if (u.stage === 'married') {
    const daily = (kind: RomanceKind, drama: DramaScene | null, scene: RomanceScene | null): RomanceStep => ({ kind, placeId, scene, drama: drama ?? undefined, label: tl`Trò chuyện với ${name}`, ready: !talked, need: talked ? 'Hôm nay đã trò chuyện rồi' : null });
    const annivTell = anniv?.tell ? anniversaryTellScene(placeId, anniv.tell.n, anniv.tell.offset) : null;
    if (anniv?.tell && annivTell && !talked) steps.push({ ...daily('anniv-tell', annivTell, null), anniv: anniv.tell });
    else if (pack && p?.tellBirthday && !talked) steps.push(daily('tell', pack.birthday.tell, null));
    else if (pack && p?.promiseToday && !talked) steps.push(daily('promise', promiseSceneOn(placeId, now), null));
    else if (pack && m?.cool && !talked) steps.push(daily('cool', rotate(pack.cool, day), null));
    else {
      // married life's story first (Suitor.story), chapter by chapter; a chapter about the child names the youngest
      const chapter = nextChapter(suitor.story, heard.ids, ours.length > 0);
      const youngest = ours.length ? ours[ours.length - 1].id : undefined;
      if (chapter) steps.push({ ...daily('daily', null, chapter), heard: chapter.id, ...(chapter.kid === 'some' && youngest ? { kidId: youngest } : {}) });
      else steps.push(daily('daily', null, rotate(suitor.daily, day)));
    }
  }
  const kids = kidsOf(life);
  kids.forEach(({ id, kid }, i) => {
    const age = kidAge(kid.born, now);
    const list = KID_LINES[age];
    const done = talkedOn(life, today, id);
    const away = custodyToday(life, id, now) === 'with-ex';
    // a child of school age asks about home when the book says something is so (otherwise the usual play)
    const topic = !done && !away ? kidTopic(life, id, now, p ?? null) : null;
    steps.push({ kind: 'kid', placeId, kidId: id, scene: topic ? KID_TOPIC_SCENES[topic] : rotate(list, day + i * 3), topic: topic ?? undefined, label: tl`Chơi với ${asIs(kid.name)}`, ready: !done && !away, need: away ? tl`Hôm nay ${asIs(kid.name)} ở với bố/mẹ bên kia` : done ? tl`Hôm nay đã chơi với ${asIs(kid.name)} rồi` : null });
  });
  if (u.stage === 'married' && u.married) {
    const youngest = kids.length ? kids[kids.length - 1].kid.born : 0;
    const canBaby = kids.length < MAX_KIDS && daysOld(u.married, now) >= BABY_AFTER_DAYS && (!youngest || daysOld(youngest, now) >= NEXT_BABY_DAYS);
    // the first child of the two: the spouse's own scene when they have one (Suitor.baby)
    const scene = (!ours.length ? suitor.baby : undefined) ?? KID_LINES.baby[0] ?? null;
    if (canBaby) steps.push({ kind: 'baby', placeId, scene, label: kids.length ? 'Thêm một em bé' : 'Có em bé', ready: true, need: null });
  }
  return steps;
}

/**
 * The quarrel of being led by the hand into the learner's house, unasked (owner, 2026-12-16; 2026-12-18: "chưa là vợ
 * thì dắt vào nhà là drama"): every time until they are married, for somebody who has it written (DramaPack.home) — but
 * not twice the same town day, and not while the last one is still unmended (she is cold already: those days speak
 * instead). Null: they simply come in. Not in romanceSteps: it starts at the house's door (features/town/home).
 */
export function homeQuarrelStep(life: TownLife, placeId: string, now: number): RomanceStep | null {
  const drama = dramaPackOf(placeId)?.home?.quarrel;
  const u = relationsOf(life, now).active.find((x) => x.who === placeId && (x.stage === 'dating' || x.stage === 'engaged'));
  if (!drama || !u) return null;
  const last = [...u.log].reverse().find((e) => e.kind === 'quarrel' && e.o === 'home');
  if (last && storyDay(last.at) === storyDay(now)) return null;
  // (mended as the dates see it: ./drama homeAngerOf)
  if (homeAngerOf(u, now)) return null;
  return { kind: 'quarrel', placeId, scene: null, drama, cause: 'home', label: tl`${townPlace(placeId)?.resident ?? cityPerson(placeId)?.name ?? ''} có chuyện muốn nói`, ready: true, need: null };
}

/**
 * Replace {name} / {kid} in a line. The line is looked up in the dictionary first (English interface: the filled
 * line is no dictionary key any more; an English line has no entry and stays as it is).
 */
export function fillLine(text: string, name: string, kid = '', other = ''): string {
  const fallback = getLang() === 'en' ? 'the baby' : 'con';
  return tr(text).replace(/\{name\}/g, name).replace(/\{kid\}/g, kid || fallback).replace(/\{other\}/g, other);
}

/** The relationship in a few words for the Sổ tay and the panel ("Đang hẹn hò · 2/3 buổi hẹn"). */
/**
 * Who "Hẹn hò & gia đình" opens on (docs/marriage-plan.md §18; QA NEW-C1: it once always opened on the first one dated,
 * so a second confession could never be made): engaged, married or separated, the partner, as before; otherwise the
 * one the learner opened it beside (`focus`) when this character can court them; else, dating only one, that one;
 * else the list (single, or dating several: the learner picks).
 */
export function loveOpensOn(life: TownLife, focus: string | null, courtable: (id: string) => boolean, now: number): string | null {
  const rel = relationsOf(life, now);
  if (rel.current && rel.current.stage !== 'dating') return rel.current.who;
  if (focus && courtable(focus)) return focus;
  return rel.active.length === 1 ? rel.active[0].who : null;
}

/** The panel may go back to the whole list: nobody engaged, married or separated (while dating, one or several). */
export function loveListOpen(life: TownLife, now: number): boolean {
  const cur = relationsOf(life, now).current;
  return !cur || cur.stage === 'dating';
}

export function romanceStatus(life: TownLife, placeId: string, now: number = Date.now(), acts?: ReadonlySet<string>): string | null {
  const rel = relationsOf(life, now);
  const u = rel.active.find((x) => x.who === placeId);
  if (!u) {
    const ex = exesOf(life, now).find((e) => e.who === placeId);
    if (!ex) return null;
    return ex.union.ended?.how === 'divorced' ? 'Vợ / chồng cũ' : 'Người yêu cũ';
  }
  const g = life.profile?.gender === 'male' ? 'Vợ của bạn' : 'Chồng của bạn';
  if (u.filed) return tl`${g} · đang chờ ly dị`;
  if (u.stage === 'separated') return tl`${g} · đang ly thân`;
  if (u.stage === 'married') return g;
  if (u.stage === 'engaged') return 'Đã đính hôn';
  const again = rel.unions.some((x) => x.who === placeId && x !== u);
  const suitor = suitorOf(placeId);
  const heard = heardIn(u).ids;
  const all = suitor ? courtDates(suitor, again, sceneMemory(life, placeId, now, acts).flags) : [];
  const dates = all.filter((d, i) => !isMakeUpDate(d) && !passedOver(all, i, heard));
  const done = Math.min(datesDone(u.steps), again ? 1 : 3) + dates.slice(3).filter((d) => heard.has(d.id)).length;
  return tl`Đang hẹn hò · ${done}/${dates.length || (again ? 1 : 3)} buổi hẹn`;
}
