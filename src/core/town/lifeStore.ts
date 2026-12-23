// IO of "Hẹn hò, cưới, con" and the learner's own character (docs/town.md §15): KEYS.townLife (synced, ./life), its
// React hook, and the calls the town makes. Friendship points and the bouquet / ring in hand live in town-progress
// (./store commitTown), so a step writes both.

import { useSyncExternalStore } from 'react';
import { KEYS, loadJSON, onAppWrite, saveJSON, STORAGE_PREFIX } from '../storage';
import { addFriendPoints, friendDayId, friendHearts, giftGameDay, giftInHand, setFriendDays, setHeartCap } from './friendship';
import { emptyTownLife, mergeTownLife, parseTownLife, relationsOf, stampGameDays, talkedOn, withChoice, withEvent, withKid, withProfile, withSeen, withStep, withTalked, type Kid, type LifeEvent, type PlayerProfile, type TownLife } from './life';
import { anniversaryNote, considerTalkId, dayAfter, heartCap, homeAngerOf, kidTopicId } from './drama';
import { ANNIVERSARY_WHEN } from './anniversary';
import { dramaPackOf } from '../../data/romance/drama';
import { townPlace } from '../../data/town';
import { suitorOf } from '../../data/romance';
import { addGiftCount, type TownProgress } from './progress';
import { storyDay } from './storyClock';
// the story's clock (game days) is installed before anything here reads a day
import { onStoryDay } from './storyLedger';
import { parseTownCity } from './city';
import { untoldEpisode } from './episodes';
import { ACT_GATES, BOUQUET, CONFESS_HEARTS, homeQuarrelStep, marriedLife, RING, romanceSteps, STEP_POINTS, type RomanceStep, type RomanceWhere } from './romance';
import { BOND_LOW_FLAG, wentBadly, type PickMade } from './romanceBranch';
import { breakupResult } from './breakup';
import { buyTownItem, commitTown, loadTownProgress, townDevice, type TownCelebration } from './store';
import { isBuilt } from './economy';
import { loadTownJobs } from './jobsStore';
import { ADMIN } from '../admin';
import { saturdayGuest } from './westbayVisit';
import { ownsHome } from './home';
import { liveMaxClock, stampSeen } from './maxClock';
import { maxTick, maxShopNow, maxWrites, type MaxClock, type MaxPlayKey } from './maxDrama';
import { AFFECTION_POINTS, affectionTarget, firstToday, withAffection } from './affection';

let session: TownLife | null = null;
let cacheRaw: string | null | undefined;
let cacheSession: TownLife | null = null;
let cacheValue: TownLife = emptyTownLife();
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + KEYS.townLife);
  } catch {
    return null;
  }
}

function notify(): void {
  for (const fn of [...listeners]) {
    try {
      fn();
    } catch {
      // a listener must never break a write
    }
  }
}

/** The stored life (plus this session's unsaved change after a failed save). Stable while nothing changed. */
export function loadTownLife(): TownLife {
  const raw = readRaw();
  if (raw !== cacheRaw || session !== cacheSession) {
    let parsed: unknown = null;
    try {
      parsed = raw == null ? null : JSON.parse(raw);
    } catch {
      parsed = null;
    }
    const stored = parseTownLife(parsed);
    cacheValue = session ? mergeTownLife(session, stored) : stored;
    cacheRaw = raw;
    cacheSession = session;
  }
  return cacheValue;
}

function writeLife(next: TownLife): boolean {
  next = stampGameDays(loadTownLife(), next, giftGameDay);
  const saved = saveJSON(KEYS.townLife, next);
  session = saved ? null : next;
  notify();
  return saved;
}

let hooked = false;
function subscribe(fn: () => void): () => void {
  if (!hooked) {
    hooked = true;
    onAppWrite((key) => {
      if (key === KEYS.townLife || key === '*') {
        if (key === '*') {
          session = null;
          cacheRaw = undefined;
        }
        notify();
      }
    });
    try {
      window.addEventListener('storage', (e) => {
        if (e.key === null || e.key === STORAGE_PREFIX + KEYS.townLife) notify();
      });
    } catch {
      // no DOM (tests)
    }
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Live town life; re-renders on every change (this tab, another tab, account sync). */
export function useTownLife(): TownLife {
  return useSyncExternalStore(subscribe, loadTownLife, loadTownLife);
}

/** Save the learner's character (the creator). */
export function saveProfile(p: Omit<PlayerProfile, 'at'>, now: number = Date.now()): boolean {
  const before = loadTownLife();
  const next = withProfile(before, p, now);
  return next === before ? false : writeLife(next);
}

/**
 * What the learner can do next with this resident (or Westbay person) now, on the map `where` (./romance romanceSteps,
 * with the hearts and gifts in hand).
 */
/** The jobs of Westbay's story done (a route's scene may wait on one, core/town/romance ACT_GATES); the admin sandbox has them all. */
export function actsNow(): ReadonlySet<string> {
  const done = new Set(Object.keys(loadTownJobs().done));
  if (ADMIN) for (const a of ACT_GATES) done.add(a);
  return done;
}

/**
 * What of their story a confession still waits for (RomanceFacts.untold): a town resident's episodes (./episodes), and
 * for somebody of Westbay their first talk, `ct-<id>-1`. Presents can be given to anybody met in the street, so eight
 * hearts came without one word heard from them (docs/town-economy-sim.md, finding 1). Read from the stored key, not
 * through ./cityStore: that one brings Westbay's clues and jobs with it.
 */
function untoldOf(progress: TownProgress, placeId: string, hearts: number): number | 'first' | null {
  if (townPlace(placeId)) return untoldEpisode(progress, placeId, CONFESS_HEARTS);
  if (hearts < CONFESS_HEARTS) return null;
  return Object.hasOwn(parseTownCity(loadJSON<unknown>(KEYS.townCity, null)).heard, `ct-${placeId}-1`) ? null : 'first';
}

export function townRomanceSteps(placeId: string, now: number = Date.now(), where: RomanceWhere = 'town'): RomanceStep[] {
  const progress = loadTownProgress();
  const life = loadTownLife();
  const hearts = friendHearts(progress, placeId, now);
  return romanceSteps(life, placeId, { hearts, bouquets: giftInHand(progress, BOUQUET), rings: giftInHand(progress, RING), untold: untoldOf(progress, placeId, hearts), built: (id) => isBuilt(progress, id), where, present: where === 'town' && saturdayGuest(life, now) === placeId, homeOwned: ownsHome(progress.bought), acts: actsNow() }, now);
}

export interface RomanceDone {
  ok: boolean;
  /** Friendship points it added. */
  points: number;
  celebrations: TownCelebration[];
  /** A baby was born: their id. */
  kidId?: string;
  /** A date that went badly (./romanceBranch wentBadly): they are hurt over it (./mood). */
  bad?: boolean;
  /** The crisis ended it: they broke up with the learner (docs/romance-branching.md §3). */
  parted?: boolean;
}

/**
 * A step was played through: record it, pay its friendship points (and each choice's, the first time), use up the
 * bouquet or the ring. `choice`: the option picked in the scene, or (a branching scene, ./romanceBranch) every pick
 * made, each under its branch point's key. `baby`: the name and boy / girl of a new child. Refused (ok false) when the
 * step is not ready any more (another tab did it).
 * `begun`: when its scene started. One that ran past midnight counts for the day it started on (as finishDrama).
 */
export function finishRomanceStep(step: RomanceStep, choice: { id: string; points: number } | readonly Omit<PickMade, 'heard'>[] | null, baby?: { name: string; gender: Kid['gender'] }, ended: number = Date.now(), begun: number = ended): RomanceDone {
  const now = storyDay(begun) === storyDay(ended) ? ended : begun;
  const fresh = townRomanceSteps(step.placeId, now, step.where).find((s) => s.kind === step.kind && s.kidId === step.kidId && s.heard === step.heard);
  if (!fresh?.ready) return { ok: false, points: 0, celebrations: [] };
  let life = loadTownLife();
  // counted at the time it began, the step may have been played meanwhile in another tab whose scene began a little later,
  // or the two may have broken up there
  const later = now === ended ? [] : Object.values(life.events).filter((x) => x.at > now && x.at <= ended);
  const since = later.filter((x) => x.who === step.placeId);
  // or somebody else been promised there: a yes written before that would end at once (or end theirs: ./life relationsOf)
  const bars = step.records === 'dating' ? ['engaged', 'married'] : step.records === 'engaged' ? ['dating', 'engaged', 'married'] : [];
  if (later.some((x) => x.who !== step.placeId && bars.includes(x.kind))) return { ok: false, points: 0, celebrations: [] };
  if (since.some((x) => x.kind === step.records || x.kind === 'broke-up' || (x.kind === 'scene' && !!step.heard && x.o === step.heard))) return { ok: false, points: 0, celebrations: [] };
  const device = townDevice();
  let progress = loadTownProgress();
  let points = STEP_POINTS[step.kind];
  let kidId: string | undefined;
  const gd = giftGameDay(now);
  if (step.records) life = withStep(life, step.placeId, step.records, now, gd);
  // a date after the three, a chapter of married life's story: heard (./romance heardIn)
  const picks = !choice || !step.scene ? [] : 'id' in choice ? [{ key: step.scene.id, ...choice }] : choice;
  const bad = step.kind === 'date' && !!step.scene && wentBadly(step.scene, step.placeId, picks.map((p) => p.id));
  if (step.heard) life = withEvent(life, { kind: 'scene', who: step.placeId, at: now, o: step.heard, gd, ...(bad ? { ok: false } : {}) });
  const day = storyDay(now);
  if (step.kind === 'daily') life = withTalked(life, day, 'spouse');
  if (step.kind === 'kid' && step.kidId) life = withTalked(life, day, step.kidId);
  // a question about home asked today (./drama kidTopic asks it again only after a few days)
  if (step.kind === 'kid' && step.kidId && step.topic) life = withTalked(life, day, kidTopicId(step.kidId, step.topic));
  if (step.kind === 'baby') {
    const made = baby ? withKid(life, baby.name, baby.gender, now, relationsOf(life, now).current?.id) : null;
    if (!made) return { ok: false, points: 0, celebrations: [] };
    life = made.life;
    kidId = made.id;
  }
  // the crisis's second cold choice while the bond is low: they end it (a break-up by them, after the scene)
  const parted = picks.some((p) => p.ends === 'part') && !!fresh.memory?.flags.has(BOND_LOW_FLAG);
  if (parted) points = 0;
  for (const p of picks) {
    const c = withChoice(life, p.key, p.id, now);
    life = c.life;
    if (c.first) points += p.points;
  }
  if (parted) life = withEvent(life, { kind: 'broke-up', who: step.placeId, at: now + 1, o: 'them' });
  if (step.kind === 'confess') progress = addGiftCount(progress, 'given', BOUQUET, device);
  // a "not yet" (docs/romance-branching.md §3) gives the ring back: only a yes uses it up
  if (step.kind === 'proposal' && step.records === 'engaged') progress = addGiftCount(progress, 'given', RING, device);
  const w = addFriendPoints(progress, step.placeId, points, device);
  const saved = writeLife(life);
  const t = commitTown(w.progress, ended);
  return { ok: saved && t.saved, points: w.points, celebrations: t.celebrations, kidId, ...(parted ? { parted } : {}), ...(bad ? { bad } : {}) };
}

// ───────────────────────── Max's drama (./maxDrama) ─────────────────────────

/** Is this scene of Max's drama still due now (another tab played it, the book moved on)? */
export function maxSceneDue(key: MaxPlayKey, life: TownLife, now: number, clock: MaxClock): boolean {
  if (key === 's5' || key === 's5b' || key === 's6' || key === 's7') {
    const shop = maxShopNow(life, now, clock);
    return shop.kind === 'play' && shop.scene === key;
  }
  return maxTick(life, now, { ...clock, atDoor: key === 'door' ? true : clock.atDoor })?.scene === key;
}

/**
 * A scene of Max's drama played to its end: the picks into the book (each branch under its key, the first time paying their
 * points), the scene heard, and what the picks make happen (./maxDrama maxWrites: a quiet settling or Zoe leaving). Nothing is
 * written before the end. Refused (ok false) when it is not due any more.
 * `begunGame`: the game's time when its scene started. One begun while it was due counts however long it was read: the
 * window at the cinema door is about 36 real seconds after ten, and the clock runs on while the scene plays.
 */
export function finishMaxScene(step: RomanceStep, picks: readonly Omit<PickMade, 'heard'>[], now: number = Date.now(), begunGame?: number): RomanceDone {
  const none: RomanceDone = { ok: false, points: 0, celebrations: [] };
  const key = step.maxKey;
  if (step.kind !== 'max' || !key || !step.heard) return none;
  let life = loadTownLife();
  stampSeen(life, now);
  const due = maxSceneDue(key, life, now, liveMaxClock(now)) || (begunGame !== undefined && maxSceneDue(key, life, now, liveMaxClock(now, false, begunGame)));
  if (!due) return none;
  let points = 0;
  for (const p of picks) {
    const c = withChoice(life, p.key, p.id, now);
    life = c.life;
    if (c.first) points += p.points;
  }
  life = withEvent(life, { kind: 'scene', who: step.placeId, at: now, o: step.heard });
  const by: Record<string, string> = {};
  for (const p of picks) by[p.key] = p.id;
  maxWrites(step.heard, by, step.other ?? null).forEach((w, i) => {
    life = withEvent(life, { kind: w.kind, who: step.placeId, at: now + 1 + i, o: w.o, ...(w.other ? { other: w.other } : {}) });
  });
  const progress = loadTownProgress();
  const device = townDevice();
  const w = addFriendPoints(progress, step.placeId, points, device);
  const saved = writeLife(life);
  stampSeen(life, now);
  const t = commitTown(w.progress, now);
  return { ok: saved && t.saved, points: w.points, celebrations: t.celebrations };
}

/** Quiet settlings with no scene (./maxDrama MaxTick.silent): a promise ended by itself because the other one is no longer dated. */
export function writeMaxSilent(silent: readonly { o: string; other?: string }[], now: number = Date.now()): boolean {
  let life = loadTownLife();
  const before = life;
  silent.forEach((x, i) => {
    life = withEvent(life, { kind: 'scene', who: 'cinema', at: now + i, o: x.o, ...(x.other ? { other: x.other } : {}) });
  });
  return life === before ? false : writeLife(life);
}

// ───────────────────────── married life (docs/marriage-plan.md) ─────────────────────────

// an ex's hearts are capped for a while (./drama heartCap), counted from the book whenever points are read
setHeartCap((placeId, at) => heartCap(loadTownLife(), placeId, at));

// the friendship paid once a story day is marked in the book's day sets (./friendship FriendDays)
setFriendDays({
  has: (kind, placeId, now) => talkedOn(loadTownLife(), storyDay(now), friendDayId(kind, placeId)),
  add: (kind, placeId, now) => {
    const before = loadTownLife();
    const next = withTalked(before, storyDay(now), friendDayId(kind, placeId));
    if (next !== before) writeLife(next);
  },
});

/**
 * The learner is in the town or Westbay today (a story day): a day seen is a day neglect can count (a day away never
 * is). On opening, and again each time a game day begins while they are there (./storyLedger onStoryDay).
 */
export function markSeenToday(now: number = Date.now()): void {
  const before = loadTownLife();
  const next = withSeen(before, storyDay(now), now);
  if (next !== before) writeLife(next);
}
onStoryDay(() => markSeenToday());

/** What a drama scene came to (features/town/romance/DramaFlow): no check missed, the checks missed, what was noted. */
export interface DramaResult {
  ok: boolean;
  hits: string[];
  /** Per notebook key: the value noted and whether it was the right one. */
  notes: Record<string, { value: string; right: boolean }>;
}

/**
 * The break-up scene played to its end (./breakup, docs/town.md "Chia tay"): the break-up is written ONCE, now, with the
 * reason, the bond and how the learner left (the book's 'broke-up' event). Nothing is written before the end, so leaving
 * the scene or reloading the page midway changes nothing. Refused (ok false) when the step is not ready any more (already
 * ended, here or in another tab) or the picks do not make a whole scene. No points, no note.
 */
export function finishBreakUp(step: RomanceStep, picks: readonly { key: string; id: string }[], now: number = Date.now()): RomanceDone {
  const none: RomanceDone = { ok: false, points: 0, celebrations: [] };
  const fresh = townRomanceSteps(step.placeId, now, step.where).find((s) => s.kind === 'break-up');
  const result = breakupResult(step.placeId, picks);
  if (!fresh?.ready || !fresh.scene || !result) return none;
  const life = loadTownLife();
  const next = withEvent(life, { kind: 'broke-up', who: step.placeId, at: now, o: 'you', why: result.why, bond: fresh.memory?.flags.has(BOND_LOW_FLAG) ? 'low' : 'high', leave: result.leave });
  if (next === life) return none;
  return { ok: writeLife(next), points: 0, celebrations: [] };
}

/**
 * A married-life step played through (docs/marriage-plan.md §8): its events into the book, the day's talk marked, and
 * friendship points when it was heard right. Refused (ok false) when the step is not ready any more.
 * `begun`: when its scene started. One that ran past midnight counts for the day it started on (a meeting begun on its
 * day was kept, not missed).
 */
export function finishDrama(step: RomanceStep, result: DramaResult, ended: number = Date.now(), begun: number = ended): RomanceDone {
  const now = storyDay(begun) === storyDay(ended) ? ended : begun;
  const fresh = step.kind === 'quarrel' && step.cause === 'home' ? homeQuarrelStep(loadTownLife(), step.placeId, now) : townRomanceSteps(step.placeId, now, step.where).find((s) => s.kind === step.kind && s.cause === step.cause);
  if (!fresh?.ready) return { ok: false, points: 0, celebrations: [] };
  const who = step.placeId;
  let life = loadTownLife();
  const day = storyDay(now);
  // counted at the time it began, the step may have been played meanwhile in another tab whose scene began a little later
  // (one meeting is settled by either kind: kept here, the quarrel over missing it there)
  const settles = (k: LifeEvent['kind']) => (k === 'missed' ? 'kept' : k);
  let twice = false;
  const write = (e: LifeEvent) => {
    twice ||= now !== ended && Object.values(life.events).some((x) => settles(x.kind) === settles(e.kind) && x.who === e.who && x.at > e.at && x.at <= ended);
    life = withEvent(life, e);
  };
  const add = (e: Omit<LifeEvent, 'who' | 'at'> & { at?: number }) => write({ ...e, who, at: e.at ?? now });
  const u = relationsOf(life, now).current;
  switch (step.kind) {
    case 'promise': {
      const n = result.notes.place;
      add({ kind: 'promise', o: n?.value, ok: !!n?.right });
      life = withTalked(life, day, 'spouse');
      break;
    }
    case 'tell': {
      const n = result.notes.birthday;
      if (n) add({ kind: 'noted', o: `birthday:${n.value}` });
      life = withTalked(life, day, 'spouse');
      break;
    }
    case 'cool':
      life = withTalked(life, day, 'spouse');
      break;
    case 'meet':
      if (step.meetOk) add({ kind: 'kept' });
      else {
        add({ kind: 'missed' });
        add({ kind: 'quarrel', at: now + 1, o: 'missed', ok: result.ok });
      }
      break;
    case 'quarrel':
      if (step.cause === 'missed') add({ kind: 'missed' });
      add({ kind: 'quarrel', at: now + 1, o: step.cause, ok: result.ok });
      break;
    case 'cold':
      add({ kind: 'cold', o: step.cause, ok: result.ok });
      break;
    case 'apology':
      add({ kind: 'apology', o: step.cause, ok: result.ok });
      break;
    case 'birthday':
      add({ kind: 'birthday', ok: true });
      break;
    case 'separation':
      add({ kind: 'separated' });
      break;
    case 'mediation':
      add({ kind: 'mediation', ok: result.ok, other: dramaPackOf(who)?.mediator });
      break;
    case 'consider':
      if (u) life = withTalked(life, day, considerTalkId(u));
      if (result.ok) add({ kind: 'withdrawn' });
      break;
    case 'parting':
      if (u) life = withTalked(life, day, considerTalkId(u));
      add({ kind: 'parted' });
      break;
    case 'reconcile':
      add({ kind: 'reconcile', ok: result.ok });
      if (result.ok) life = withStep(life, who, 'dating', now + 1, giftGameDay(now));
      break;
    case 'break-up':
      add({ kind: 'broke-up', o: 'you' });
      break;
    case 'anniv-tell': {
      // what was heard goes into the book as the day noted (right or not: the day itself shows only when right)
      const n = result.notes.anniv;
      const when = ANNIVERSARY_WHEN.find((w) => w.value === n?.value);
      if (step.anniv && when) add({ kind: 'noted', o: anniversaryNote(step.anniv.n, dayAfter(day, when.days)) });
      life = withTalked(life, day, 'spouse');
      break;
    }
    case 'anniversary':
      if (step.anniv) add({ kind: 'anniversary', o: `kept-${step.anniv.n}`, ok: result.ok });
      break;
    case 'anniv-forgot':
      if (step.anniv) add({ kind: 'anniversary', o: `forgot-${step.anniv.n}`, ok: result.ok });
      break;
    case 'confront': {
      // one event for each of them (M5); each gets the step's points when it was heard right
      const group = step.group ?? [who];
      for (const g of group) write({ kind: 'confronted', who: g, at: now, ok: result.ok });
      if (twice) return { ok: false, points: 0, celebrations: [] };
      const saved = writeLife(life);
      if (!result.ok) return { ok: saved, points: 0, celebrations: [] };
      let progress = loadTownProgress();
      let points = 0;
      for (const g of group) {
        const w = addFriendPoints(progress, g, STEP_POINTS.confront, townDevice());
        progress = w.progress;
        points += w.points;
      }
      const t = commitTown(progress, ended);
      return { ok: saved && t.saved, points, celebrations: t.celebrations };
    }
    default:
      return { ok: false, points: 0, celebrations: [] };
  }
  if (twice) return { ok: false, points: 0, celebrations: [] };
  const points = result.ok || (step.kind === 'meet' && step.meetOk) ? STEP_POINTS[step.kind] : 0;
  const saved = writeLife(life);
  if (points <= 0) return { ok: saved, points: 0, celebrations: [] };
  const w = addFriendPoints(loadTownProgress(), who, points, townDevice());
  const t = commitTown(w.progress, ended);
  return { ok: saved && t.saved, points: w.points, celebrations: t.celebrations };
}

/**
 * Something that can make the partner jealous happened (docs/marriage-plan.md §5): a gift to, or a trip to Westbay
 * with, somebody they could be jealous of (another who can be courted by this character). Recorded in the book; the
 * jealousy itself is a scene the partner brings up (./drama marriedNow).
 */
export function noteJealousy(other: string, how: 'gift' | 'outing', now: number = Date.now()): boolean {
  const life = loadTownLife();
  const rel = relationsOf(life, now);
  const u = rel.current;
  // dating several at once (M5): a present for one of them is no jealousy of the others (the group scene is)
  if (rel.active.some((x) => x.who === other)) return false;
  if (!u || !life.profile || u.who === other || (u.stage !== 'married' && u.stage !== 'dating' && u.stage !== 'engaged')) return false;
  if (suitorOf(other)?.courtedBy !== life.profile.gender) return false;
  return writeLife(withEvent(life, { kind: 'jealous', who: u.who, other, o: how, at: now }));
}

/** The registry office's fee id for the learner's n-th filing (economy townItem 'divorce-<n>'). */
function divorceFeeId(life: TownLife): string {
  const n = Object.values(life.events).filter((e) => e.kind === 'filed' && e.o === 'you').length + 1;
  return `divorce-${Math.min(9999, n)}`;
}

export type FileDivorce = { ok: true } | { ok: false; reason: 'none' | 'filed' | 'poor'; missing?: number };

/** The learner files for a divorce at Westbay's registry office (docs/marriage-plan.md §6): the fee, then the book. */
export function fileDivorce(now: number = Date.now()): FileDivorce {
  const life = loadTownLife();
  const u = relationsOf(life, now).current;
  if (!u || (u.stage !== 'married' && u.stage !== 'separated')) return { ok: false, reason: 'none' };
  if (u.filed) return { ok: false, reason: 'filed' };
  const bought = buyTownItem(divorceFeeId(life));
  if (!bought.ok && bought.reason !== 'owned') return { ok: false, reason: 'poor', missing: bought.missing };
  writeLife(withEvent(loadTownLife(), { kind: 'filed', who: u.who, at: now, o: 'you' }));
  return { ok: true };
}

// ───────────────────────── "Thân mật" (./affection) ─────────────────────────

/**
 * A hug, a kiss, hands held with the partner (taken, not declined: ./affection declineOf). The first of the day is noted
 * in the book (that day the partner was not ignored: ./drama warmth) and adds AFFECTION_POINTS of friendship; later ones
 * the same day add nothing. A child's act adds nothing (the day's play is its own scene).
 */
export function recordAffection(who: string, now: number = Date.now()): { first: boolean; points: number } {
  const life = loadTownLife();
  const t = affectionTarget(life, who, now);
  if (!t || t.kind !== 'partner' || !firstToday(life, who, now)) return { first: false, points: 0 };
  writeLife(withAffection(life, who, now));
  const w = addFriendPoints(loadTownProgress(), who, AFFECTION_POINTS, townDevice());
  if (w.points > 0) commitTown(w.progress, now);
  return { first: true, points: w.points };
}

// ───────────────────────── made up in words (docs/mood.md) ─────────────────────────

/**
 * The learner said sorry in words that were enough (a text: core/chat/send; the card in the street), outside the scenes of
 * "Hẹn hò & gia đình": the open quarrel is written down as made up, with the events its scenes write (finishDrama), so the
 * two never disagree. Living apart, a filing and the days of distance after the group scene are not mended by words.
 * Returns the friendship points added (an apology's; 0 when the book had no quarrel open).
 */
export function mendByWords(who: string, now: number = Date.now()): number {
  let life = loadTownLife();
  const u = relationsOf(life, now).active.find((x) => x.who === who);
  if (!u || u.filed || u.stage === 'separated') return 0;
  const add = (kind: LifeEvent['kind'], o: string | undefined, at: number, ok = true) => {
    life = withEvent(life, { kind, who, at, ...(o ? { o } : {}), ...(kind === 'missed' ? {} : { ok }) });
  };
  const home = homeAngerOf(u, now);
  const m = marriedLife(life, now);
  const p = m?.union.who === who ? m.pending : null;
  const open = home ? 'home' : (p?.cold ?? p?.apology ?? null);
  if (open) {
    if (home ? home !== 'apology' : !!p?.cold) add('cold', open, now);
    add('apology', open, now + 1);
  } else if (p?.quarrel) {
    if (p.quarrel === 'missed') add('missed', undefined, now);
    add('quarrel', p.quarrel, now + 1);
  } else return 0;
  writeLife(life);
  const w = addFriendPoints(loadTownProgress(), who, STEP_POINTS.apology, townDevice());
  if (w.points > 0) commitTown(w.progress, now);
  return w.points;
}
