// A learner who plays "Thị trấn" and Westbay for N days, minute by minute, through the REAL store functions
// (docs/town.md §53): what is written, paid, unlocked and refused is the game's own; only the person is made up. Dev
// only: scripts/town-sim.mjs and ./sim.test.ts run it inside ./world.ts, nothing of the app imports it.
//
// What is a GUESS here, all of it about the person, never about a rule:
//  - `HEARD`: a line is understood with the profile's chance `p`; an understood one was the first listen again with `p`;
//  - `MIN`: the minutes a thing takes (the ones of ../economyModel SOURCES where it has them);
//  - what they pick next (`LIKES`, `decide`): the guide's story and the courted person first, else by taste;
//  - what they buy next (`shop`);
//  - an order spoken at a harder tier or speech level is a little harder to hear (LEVEL_STEP).
//
// Rules that live only in a React component and are therefore copied here, each marked `COMPONENT:` with where from.

import { CITY_JOBS } from '../../../data/city/jobs';
import { CITY_EVENTS, CITY_EVENT_SCENES, CITY_OUTINGS, CITY_OVERHEARD, CITY_SCENES, CITY_SEASONS } from '../../../data/city';
import { CITY_SHIFTS } from '../../../data/city/shifts';
import { DISPATCH_CALLS } from '../../../data/city/dispatch/calls';
import { HIDEOUT_COST } from '../../../data/city/hideout';
import { openAt } from '../../../data/city/hours';
import { CAFE_ALL_ORDERS } from '../../../data/townCafe';
import { residentArc } from '../../../data/stories';
import { TOWN_CASES } from '../../../data/cases';
import { EVENT_SCENES, OVERHEARD_SCENES, RADIO_SCENES } from '../../../data/scenes';
import { RIDE_SCENES } from '../../../data/scenes/rides';
import { TOWN_DECORATIONS, TOWN_PLACES, townPlace } from '../../../data/town';
import { GARAGE } from '../../../data/townGarage';
import { TOWN_GIFTS } from '../../../data/townGifts';
import { HOME_COST, HOME_ITEMS } from '../../../data/townHome';
import { suitorsFor } from '../../../data/romance';
import { liveMaxClock, stampSeen } from '../maxClock';
import { episodeBlock } from '../episodeBlock';
import { declineUntil } from '../affection';
import { maxShopNow, maxTick, otherOf, tenIsTomorrow, ZOE, type MaxPlayKey } from '../maxDrama';
import { ASSETS } from '../assets';
import { assetsNow, buyAsset, fameNow, jobNeedsNow, payDeposit, payReport, returnDeposit } from '../assetsStore';
import { availableOrders, cafeXuLeft, nextOrder, patienceMs, serve, shiftOver, startShift as startCafe, tierFor } from '../cafe';
import { finishShift as finishCafe, loadTownCafe } from '../cafeStore';
import { orderTier } from '../cafeTypes';
import { loadTownCases, finishChapter } from '../casesStore';
import { caseNow, chapterStars } from '../cases';
import { loadTownCg } from '../cgStore';
import { chaptersToday, cityEventsOn, CITY_INVITE_HEARTS, nextToMeet, outingToday, sceneNow, scenesWith, seasonsOpen, visitorsNow, type CityResult } from '../city';
import { cityPerson } from '../cityPeople';
import type { CityScene } from '../cityTypes';
import { arriveInCity, finishCityScene, finishOuting, loadTownCity, outingsToday } from '../cityStore';
import { dailyTasks, eligibleTasks } from '../daily';
import { deliveriesLeftNow, dropDelivery, handDelivery, noteDeliveryPlay, startDeliveryClock, takeDelivery } from '../deliveryStore';
import { deliverySeconds } from '../delivery';
import { callResult, DISPATCH_SHIFTS_A_DAY, pickShiftCalls, shiftPaidId, type DispatchCall, type ShiftCall, type ShiftSummary } from '../dispatch';
import { dispatchOpen, dispatchToday, endShift, shiftsPaidToday } from '../dispatchStore';
import { balance, spentTotal, townLevel } from '../economy';
import { dueRelisten, untoldEpisode } from '../episodes';
import { applyHarvest, FARM_DAILY_CARDS } from '../farm';
import { friendHearts, friendPoints, giftedToday, giftInHand, metToday, paidToday } from '../friendship';
import { beatGameClock, gameDay, holdGameClock, leaveAwayHold, releaseGameClock, resumeAwayHold, setTownHold, sleepUntil } from '../gameClock';
import { gradeHits, type JobDoc } from '../jobDoc';
import { JOBS_PAID_A_DAY } from '../job';
import { jobDone, jobScenesOpen, jobUnlocked } from '../jobProgress';
import { jobPaidToday, payJob } from '../jobStore';
import { finishJobRun, loadTownJobs, recordSpeechRun, speechLevelNow } from '../jobsStore';
import { countWestbay } from '../westbayDay';
import { westbayXp } from '../westbayXp';
import { relationsOf } from '../life';
import { finishDrama, finishMaxScene, finishRomanceStep, loadTownLife, markSeenToday, mendByWords, noteJealousy, recordAffection, saveProfile, townRomanceSteps, writeMaxSilent } from '../lifeStore';
import { cardMends, giftPoints, isUpset } from '../moodEffects';
import { moodNow, noteGift } from '../moodStore';
import { gameDayOf, OFFICE_UPGRADES, shiftSetup, wordDue } from '../office';
import { payWord } from '../officeStore';
import { buyHideout } from '../hideoutStore';
import { buyHome, buyHomeItem, homeOwned } from '../homeStore';
import { townOverview, type TownOverview } from '../overview';
import { blockOverview } from '../episodeBlock';
import { playFacts, playOpenNow, PLAY_RULES } from '../playMenu';
import { addEarned, earnedTotal, knowsFact, townDay } from '../progress';
import { openRequests } from '../requests';
import { settleRequest } from '../requestStore';
import { scenePath } from '../romanceBranch';
import { BOUQUET, maxStep, RING, type RomanceStep } from '../romance';
import { answer as serveOrder, currentOrder, drawShift, missedLast, runOver, seededRng, shiftXuLeft, startRun } from '../shift';
import { finishShift as finishWork, loadTownShifts } from '../shiftStore';
import { gameHour } from '../sky';
import { buyTownEgg, finishCast, hatchTownEgg, startCast, townGameView } from '../gameStore';
import {
  buyTownGift, buyTownItem, commitTown, finishTownEpisode, giveTownGift, loadTownProgress, recordEpisodeChoice, recordEpisodeGist, recordEpisodeLine, recordTownAnswer,
  startTownConversation, startTownEpisode, townDevice,
} from '../store';
import { storyDay } from '../storyClock';
import { installStoryClock, tickStoryDays } from '../storyLedger';
import { arriveTaxi, chooseTaxi, dropTaxi, noteTaxiPlay, takeFare, taxiPaidToday } from '../taxiStore';
import { TAXI_PAID_A_DAY } from '../taxi';
import type { LineOutcome } from '../types';
import { eventScene, overheardAt, radioNow, rideNow, SCENE_PAID_A_DAY, sceneKindOf } from '../world';
import type { ListenScene } from '../sceneTypes';
import { finishScene, scenesHeard, townToday } from '../worldStore';
import { suggestedPlace } from '../../../features/town/shellModel';

export type SimStyle = 'court' | 'all' | 'jobs';

export interface SimProfile {
  /** Minutes a day. */
  minutes: number;
  /** The share of what they hear that they understand. */
  understood: number;
  /** 'court': one woman, everything else only to pay for her; 'all': a bit of everything; 'jobs': Westbay's story and work. */
  style: SimStyle;
  /** Who they court (a place id or a Westbay person's); 'jobs' courts nobody. */
  target?: string;
  /** Once a day's step is done and nothing of hers is left, sleep on to the next game day when there is a bed (house, hideout). */
  sleeper?: boolean;
  /** Starts with the whole town and the house bought (somebody who has played for weeks, courting the next person). */
  settled?: boolean;
}

/** Where xu came from or went. */
export type Ledger = Record<string, number>;

export interface SimDay {
  day: number;
  earned: Ledger;
  spent: Ledger;
  /** Xu in hand when the day ends, xp, speech level, the café's skill tier. */
  balance: number;
  xp: number;
  speech: number;
  cafeTier: number;
  /** Game days that began during the session. */
  gameDays: number;
  /** Minutes by thing done. */
  minutes: Ledger;
  /** Minutes with no action open at all (the session ends early). */
  idle: number;
  /** The courted person's hearts, and minutes played while her next step waited, by why. */
  hearts: number;
  waits: Ledger;
}

export interface SimResult {
  profile: SimProfile;
  seed: number;
  days: SimDay[];
  /** The first real day (1-based) something happened, and the game day: 'build:cafe', 'tile:gifts', 'step:date1', 'job:job-m2', 'out:cases' (nothing left)… */
  firsts: Record<string, { day: number; game: number }>;
  /** Café: customers, and how many of them ran out of patience by the model's reaction time. */
  cafe: { served: number; late: number };
  /** What the learner had when it ended. */
  end: { balance: number; earned: number; spent: number; hearts: Record<string, number>; episodes: number; jobs: number; fame: number; built: number; level: string };
  /** A daily task shown that nobody could have done that day: how many (task, day) pairs, of how many shown. */
  deadTasks: Record<string, number>;
  tasksShown: number;
  tasksDone: number;
}

const ME = { gender: 'male', name: 'Sim', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' } as const;
const MINUTE = 60_000;
const DAY = 86_400_000;

/** Minutes a thing takes (../economyModel SOURCES where it has it; the rest: a guess in the same measure). */
const MIN = {
  walk: 0.4, chat: 2.6, episode: 6.6, relisten: 2.6, romance: 3.5, drama: 3, kid: 1.5, gift: 0.6, hug: 0.2, fish: 5, farm: 6, cafe: 4, delivery: 2, case: 6, overheard: 0.7, radio: 1.2, event: 4, ride: 1.5, bus: 0.5,
  request: 1.5, cityScene: 3, chapter: 3, outing: 3, taxi: 2.5, workShift: 5, job: 12, dispatch: 5, word: 0.5, report: 0.5, sleep: 0.3, mend: 0.3,
} as const;

/** How much harder a line is to hear a speech level (or two café tiers) up, easier a level down. */
const LEVEL_STEP = 0.05;

/** What each style likes when nothing calls (weights); absent = never. */
const LIKES: Record<SimStyle, Partial<Record<string, number>>> = {
  court: { chat: 3, episode: 3, fish: 2, cafe: 2, request: 1, radio: 1, overheard: 1, delivery: 1, city: 2, taxi: 1 },
  all: { chat: 3, episode: 3, relisten: 2, fish: 2, farm: 2, cafe: 2, delivery: 2, case: 3, request: 2, overheard: 1, radio: 1, event: 2, city: 4, taxi: 1, workShift: 2, job: 4, dispatch: 2, word: 6, report: 6 },
  jobs: { chat: 3, episode: 2, fish: 1, cafe: 1, city: 4, taxi: 3, workShift: 3, job: 12, dispatch: 5, word: 6, report: 6 },
};

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Act {
  id: string;
  kind: keyof typeof MIN;
  /** Its minutes (default MIN[kind]). */
  minutes?: number;
  where: 'town' | 'city' | 'any';
  /** The game's clock runs at half speed during it (a quick chat or an episode in the town: TownPage `talk`). */
  held?: boolean;
  run: () => void;
}

/** Play `days` real days from `start` (local time of the first session). Call inside ./world.ts, on freshly loaded modules. */
export function simulate(profile: SimProfile, seed: number, days: number, start: number, setClock: (at: number) => void): SimResult {
  const rand = rng(seed);
  const p = profile.understood;
  let now = start;
  const at = (t: number) => {
    now = t;
    setClock(now);
  };
  at(start);
  installStoryClock();
  const target = profile.style === 'jobs' ? null : (profile.target ?? null);
  const cityTarget = !!target && !townPlace(target);
  const courtable = suitorsFor('male').map((s) => s.placeId);

  const result: SimResult = { profile, seed, days: [], firsts: {}, cafe: { served: 0, late: 0 }, end: { balance: 0, earned: 0, spent: 0, hearts: {}, episodes: 0, jobs: 0, fame: 0, built: 0, level: '' }, deadTasks: {}, tasksShown: 0, tasksDone: 0 };
  let today: SimDay;
  let where: 'town' | 'city' = 'town';
  const taste = new Map<string, Map<string, string>>();
  const add = (l: Ledger, k: string, n: number) => {
    if (n) l[k] = (l[k] ?? 0) + n;
  };
  const first = (id: string) => {
    result.firsts[id] ??= { day: today.day, game: gameDay(now) };
  };
  const prog = () => loadTownProgress();
  const xu = () => balance(prog());

  // ───────────────────────── hearing ─────────────────────────
  const hears = (chance = p) => rand() < chance;
  const outcome = (): LineOutcome => (hears() ? (hears() ? 'first' : 'replayed') : 'wrong');
  const pAt = (steps: number) => Math.max(0.05, Math.min(0.98, p - LEVEL_STEP * steps));
  const asked = (scene: { questions?: readonly unknown[]; gist?: unknown; detail?: unknown }) => scene.questions?.length ?? (scene.detail ? 2 : 1);
  const listen = (n: number) => {
    let right = 0;
    for (let i = 0; i < n; i++) if (hears()) right++;
    return { right, asked: n, plays: hears() ? 1 : 2 };
  };

  // ───────────────────────── the town ─────────────────────────
  const chat = (who: string) => {
    // (half the time they are met out walking: the street's own ten points)
    const s = startTownConversation(who, rand() < 0.5);
    if (!s.ok) return;
    for (const t of s.turns) {
      const o = outcome();
      recordTownAnswer(t.line, o, now, t.typing ? (o === 'wrong' ? 'miss' : 'ok') : null, { normal: o === 'first' ? 1 : 2, slow: 0, chunks: 0 });
    }
  };
  const episode = (who: string, relisten: boolean) => {
    const s = startTownEpisode(who, now, relisten);
    if (!s.ok) return;
    recordEpisodeGist(hears(), 1, now);
    if (s.mode === 'relisten') return;
    let turns = s.turns;
    for (let i = 0; i < turns.length; i++) {
      const t = turns[i];
      if (t.narration) continue;
      if (t.pick) {
        const r = t.pick.chosen ? null : recordEpisodeChoice(t.base, t.pick.options[Math.floor(rand() * t.pick.options.length)].id, now);
        if (r) turns = r.turns;
      } else recordEpisodeLine(t.line, outcome(), now, null, null);
    }
    const r = finishTownEpisode(now);
    if (r?.firstFinish) first(`episode:${r.episodeId}`);
  };
  const fish = () => {
    for (let i = 0; i < 12; i++) {
      const c = startCast(now);
      const once = hears();
      finishCast(c, { correct: hears(), plays: once ? 1 : Math.min(2, c.maxPlays), ms: c.timeLimitMs * 0.5 }, now);
    }
  };
  const farm = () => {
    // the review itself is Ôn tập's: the learner is taken to have answered the day's cards (the rule paid is claimHarvest's own)
    const h = applyHarvest(prog(), { reviewedToday: FARM_DAILY_CARDS, dueToday: 0 }, now, townDevice());
    commitTown(h.progress, now);
  };
  const cafe = () => {
    let s = startCafe(loadTownCafe().skill?.v ?? 0, Math.floor(rand() * 1e9));
    while (!shiftOver(s)) {
      const o = nextOrder(s, availableOrders(CAFE_ALL_ORDERS, loadTownCafe()), (id) => loadTownCafe().orders[id]?.ok ?? 0);
      if (!o) break;
      const tier = orderTier(o);
      const once = hears();
      const right = hears(pAt((tier - 2) / 2));
      // the patience against a learner who needs 2 s to think and 1.3 s a tile, and hears it again (its length) when not once
      const say = o.text.split(/\s+/).length / 2.7 + (o.then ? 3 : 0);
      const tiles = Object.values(o.items).reduce((n: number, q) => n + (q ?? 0), 0);
      const left = 1 - (2000 + 1300 * tiles + (once ? 0 : say * 1000 + 800)) / patienceMs(o, s.skill);
      result.cafe.served++;
      if (left <= 0) {
        result.cafe.late++;
        s = serve(s, o, null, once ? 1 : 2, 0);
        continue;
      }
      s = serve(s, o, right ? o.items : { ...o.items, water: (o.items.water ?? 0) + 1 }, once ? 1 : 2, left);
    }
    finishCafe(s, now);
  };
  const delivery = () => {
    const o = takeDelivery(now);
    if (!o) return;
    noteDeliveryPlay();
    if (!hears()) noteDeliveryPlay();
    startDeliveryClock(deliverySeconds(20), now);
    if (!hears()) handDelivery(o.to === 'square' ? 'park' : 'square', now);
    if (hears()) handDelivery(o.to, now);
    dropDelivery();
  };
  const caseChapter = () => {
    const c = caseNow(TOWN_CASES, loadTownCases(), now);
    if (c.kind !== 'open') return;
    finishChapter(c.case, c.chapter, chapterStars(hears() ? 0 : hears() ? 1 : 2, [1, hears() ? 1 : 2, hears() ? 1 : 2]), now);
  };
  const heardKind = (kind: ListenScene['kind']) => scenesHeard(prog(), townDay(now)).filter((id) => sceneKindOf(id) === kind).length;
  const listenScene = (scene: ListenScene | null, host: string | null = null) => {
    if (scene) finishScene(scene, host, listen(asked(scene)), now);
  };

  // ───────────────────────── gifts and courting ─────────────────────────
  /** The present to give: the best one known (said in a talk that was understood: the Sổ tay's facts; or given before), else the cheapest never tried. */
  const giftFor = (who: string): { id: string; cost: number } | null => {
    if (!taste.has(who)) taste.set(who, new Map());
    const known = taste.get(who)!;
    const pr = prog();
    for (const f of residentArc(who)?.facts ?? []) if (f.gift && knowsFact(pr, f.id)) known.set(f.gift.id, f.gift.taste);
    const day = TOWN_GIFTS.filter((g) => !g.romance);
    const by = (t: string) => day.filter((g) => known.get(g.id) === t).sort((a, b) => a.cost - b.cost)[0];
    return by('loves') ?? [...day].filter((g) => !known.has(g.id)).sort((a, b) => a.cost - b.cost)[0] ?? by('likes') ?? null;
  };
  const give = (who: string) => {
    const g = giftFor(who);
    if (!g || xu() < g.cost) return;
    if (giftInHand(prog(), g.id) === 0 && !buyTownGift(g.id, now).ok) return;
    // COMPONENT: features/town/friends/GiftGive.tsx (the mood's half, the note of the mood, the partner's jealousy)
    const mood = moodNow(who, now);
    const r = giveTownGift(who, g.id, now, (t, n) => giftPoints(mood, t, n));
    if (!r.ok) return;
    noteGift(who, r.taste, now);
    noteJealousy(who, 'gift', now);
    taste.get(who)!.set(g.id, r.taste);
  };
  /** One way through a scene: at each choice the option of somebody who heard it (chance `p`), else another. */
  const picksOf = (step: RomanceStep) => {
    if (!step.scene) return [];
    let picks: Record<string, string> = {};
    for (let i = 0; i < 20; i++) {
      const path = scenePath(step.scene, picks, step.memory);
      if (!path.ask) return path.picks.map(({ heard: _h, read: _r, ...x }) => x);
      const best = [...path.ask.choice.options].sort((a, b) => b.points - a.points);
      picks = { ...picks, [path.ask.key]: (hears() ? best[0] : best[Math.floor(rand() * best.length)]).id };
    }
    return [];
  };
  const stepsOfTarget = (): RomanceStep[] => (target ? townRomanceSteps(target, now, where) : []);
  const playStep = (s: RomanceStep) => {
    if (s.drama) {
      const right = hears(Math.sqrt(p));
      const notes: Record<string, { value: string; right: boolean }> = s.kind === 'promise' ? { place: { value: 'park', right } } : s.kind === 'tell' ? { birthday: { value: '06-15', right } } : {};
      finishDrama(s, { ok: right, hits: [], notes }, now);
    } else {
      const r = finishRomanceStep(s, picksOf(s), s.kind === 'baby' ? { name: 'Bin', gender: 'boy' } : undefined, now);
      if (!r.ok) return;
      if (r.parted) first('step:parted');
    }
    const label = s.kind === 'date' ? (s.records ?? `date${/(\d+)\D*$/.exec(s.label)?.[1] ?? '+'}`) : s.kind === 'proposal' && !s.records ? 'proposal-later' : s.kind;
    first(`step:${label}`);
    if (s.kind === 'confess' && cityTarget && !Object.hasOwn(loadTownCity().heard, `ct-${target}-1`)) first('step:confess-unmet');
  };
  /** Max's drama round Zoe (COMPONENT: features/town/romance/useMaxDrama asks maxTick every second in free play; the shop on arrival). */
  const maxDue = (): MaxPlayKey | null => {
    if (target !== ZOE) return null;
    stampSeen(loadTownLife(), now);
    const clock = liveMaxClock(now, rand() < 0.3);
    const tick = maxTick(loadTownLife(), now, clock);
    if (tick?.silent) {
      writeMaxSilent(tick.silent, now);
      return null;
    }
    if (tick?.scene) return tick.scene;
    const shop = maxShopNow(loadTownLife(), now, clock);
    return shop.kind === 'play' ? shop.scene : null;
  };
  const playMax = (key: MaxPlayKey) => {
    const life = loadTownLife();
    const other = key === 's8' || key === 's8v2' ? otherOf(life, now) : null;
    const step = maxStep(life, key, now, other, key === 's8' && tenIsTomorrow(liveMaxClock(now).game));
    finishMaxScene(step, picksOf(step), now);
    first(`max:${key}`);
  };

  // ───────────────────────── Westbay ─────────────────────────
  const TOWN_IDS = new Set(TOWN_PLACES.map((x) => x.id));
  const partner = () => relationsOf(loadTownLife(), now).active[0]?.who ?? null;
  const shutNow = (id: string) => !openAt(id, gameHour(now));
  // COMPONENT: features/town/city/CityPage.tsx (who is up, whose scene is offered, today's chapters)
  const cityState = () => {
    const city = loadTownCity();
    const jobs = loadTownJobs();
    const came = new Set([partner(), target].filter((x): x is string => !!x && TOWN_IDS.has(x) && friendHearts(prog(), x) >= CITY_INVITE_HEARTS));
    const scenes = scenesWith(CITY_SCENES, came);
    const chapters = chaptersToday(seasonsOpen(CITY_SEASONS, (id) => jobDone(jobs, id)), city, now);
    const guests = new Set([...visitorsNow([...scenes, ...chapters.map((c) => c.chapter)], city, townToday(now).weekday, TOWN_IDS), ...came]);
    const here = (id: string) => !!cityPerson(id) || guests.has(id);
    return { city, scenes, chapters, here };
  };
  /** Who to talk to next on the way to a Westbay person's first talk (`needs`, the guide's "Làm quen"); null: met. */
  const introOf = (who: string): CityScene | null => {
    const heard = loadTownCity().heard;
    let id = `ct-${who}-1`;
    let next: CityScene | null = null;
    while (id && !Object.hasOwn(heard, id)) {
      next = CITY_SCENES.find((s) => s.id === id) ?? null;
      id = (next?.needs ?? []).find((n) => !Object.hasOwn(heard, n)) ?? '';
    }
    return next;
  };
  const playScene = (scene: CityScene) => {
    finishCityScene(scene, listen(asked(scene)) as CityResult, now);
    first(`city:${scene.id}`);
  };
  const jobMinutes = (d: JobDoc) => (d.level === 1 ? 8 : d.level === 2 ? 12 : 15);
  const jobsOpen = () => {
    const city = loadTownCity();
    const state = loadTownJobs();
    return CITY_JOBS.filter((d) => jobScenesOpen(d, (s) => Object.hasOwn(city.heard, s), state) && jobUnlocked(d, state));
  };
  /** The next job: one never done first (the story's before a side one), else one done before with a grade to better. */
  const nextJob = (): JobDoc | null => {
    if (scenesHeard(prog(), townDay(now)).filter((id) => id.startsWith('job-')).length >= JOBS_PAID_A_DAY) return null;
    const open = jobsOpen().filter((d) => !jobPaidToday(d.id, now));
    const state = loadTownJobs();
    const fresh = open.filter((d) => !jobDone(state, d.id));
    for (const d of [...fresh].sort((a, b) => Number(!!a.side) - Number(!!b.side) || a.order - b.order)) {
      const missing = jobNeedsNow(d.id, d.needs);
      if (!missing) return d;
      if (missing.fame > 0) first(`wait-fame:${d.id}`);
      else if (xu() >= missing.deposit && payDeposit(d.id).ok) return d;
      else first(`wait-deposit:${d.id}`);
    }
    const again = open.filter((d) => jobDone(state, d.id));
    return again.length ? again[Math.floor(rand() * again.length)] : null;
  };
  const playJob = (d: JobDoc) => {
    // COMPONENT: features/town/jobs/useCityJob.tsx `finish` (which facts were said, the grade, pay, deposit back, the run written,
    // the speech level). A fact misheard hits its consequence, as if every wrong note were acted on.
    const level = speechLevelNow();
    const chance = pAt(level - 3);
    const facts = d.facts.map((f) => ({ f, right: hears(chance) }));
    const hits = new Set(facts.filter((x) => !x.right).map((x) => x.f.consequence));
    const grade = gradeHits(hits, d);
    payJob(d.id, grade, now, 0, level);
    returnDeposit(d.id, grade, !jobDone(loadTownJobs(), d.id), now);
    finishJobRun(d.id, grade, [...hits].map((h) => `hit:${h}`), now);
    recordSpeechRun(facts.map((x) => x.right), now);
    const heard = facts.filter((x) => x.right).map(() => hears());
    countWestbay({ asked: facts.length, lines: heard.length, first: heard.filter(Boolean).length }, now);
    first(`job:${d.id}`);
  };
  const dispatch = () => {
    // COMPONENT-free: the calls as ../dispatch callResult reads them (the shift's own clock and cars are not driven)
    const level = speechLevelNow();
    const chance = pAt(level - 3);
    const setup = shiftSetup(prog().bought);
    const calls = pickShiftCalls(DISPATCH_CALLS, new Set(dispatchToday(now)), Math.floor(rand() * 1e9), setup.calls);
    const results = calls.map((call: DispatchCall) => {
      const from = hears(chance);
      const to = hears(chance);
      return callResult({ call, state: 'done', asks: hears() ? 0 : 1, firstFrom: from ? call.from : call.fromNear, firstTo: to ? call.to : call.toNear, near: rand() < 0.7, cross: false } as unknown as ShiftCall);
    });
    const sum: ShiftSummary = {
      results,
      right: results.filter((r) => !r.fromWrong && !r.toWrong).length,
      once: results.filter((r) => r.once).length,
      repeated: results.filter((r) => r.asks > 0).length,
      wrong: results.filter((r) => r.fromWrong || r.toWrong).length,
      stolen: 0,
      xu: results.reduce((n, r) => n + r.xu, 0),
    };
    endShift(sum, [], now, level);
    if (scenesHeard(prog(), townDay(now)).includes(shiftPaidId(1))) first('dispatch');
  };
  const workShift = (id: string) => {
    const def = CITY_SHIFTS.find((s) => s.id === id)!;
    const state = loadTownShifts();
    let r = startRun(def.id, drawShift(def, seededRng(Math.floor(rand() * 1e9)), missedLast(state, def.id), (o) => state.orders[o]?.ok ?? 0));
    while (!runOver(r)) {
      const o = currentOrder(r, def);
      if (!o) break;
      const right = hears(pAt((o.level - 2) / 2));
      const wrong = { ...o.answer, [def.slots[0].id]: def.slots[0].options.find((x) => x.id !== o.answer[def.slots[0].id])?.id ?? '' };
      r = serveOrder(r, def, o, right ? o.answer : wrong, hears() ? 1 : 2, 0.4);
    }
    finishWork(r, now);
  };
  const taxi = () => {
    const ride = takeFare(now);
    noteTaxiPlay();
    if (!hears()) noteTaxiPlay();
    if (hears()) {
      chooseTaxi(ride.fare.to, 30, now);
      arriveTaxi(now);
    }
    dropTaxi();
  };

  // ───────────────────────── what can be done now ─────────────────────────
  const overview = (): TownOverview => {
    const life = loadTownLife();
    // COMPONENT: features/town/blockFor.ts
    return blockOverview(townOverview(prog(), now, townDevice()), (id) => {
      const why = moodNow(id, now).decline;
      return episodeBlock(life, id, now, liveMaxClock(now), why, why === 'distance' ? Number(declineUntil(life, id, why, now)) : null);
    });
  };
  const tiles = () => playOpenNow(playFacts({ progress: prog(), cafe: loadTownCafe(), cases: loadTownCases(), cg: loadTownCg(), life: loadTownLife(), cards: 1, balance: xu(), now }));
  /** The tiles open now: read again only while one is still shut (they never shut again). */
  let openTiles: readonly string[] = [];
  const tilesNow = () => (openTiles.length >= PLAY_RULES.length - 1 ? openTiles : (openTiles = tiles()));
  const cityBuilt = () => prog().bought.includes('station');

  /** Why the courted woman's next step is not open now (null: it is, or nobody is courted). */
  const waitReason = (): string | null => {
    if (!target) return null;
    if (cityTarget && !cityBuilt()) return 'station';
    const steps = townRomanceSteps(target, now, cityTarget ? 'city' : 'town').filter((s) => s.kind !== 'break-up' && s.kind !== 'kid');
    if (steps.some((s) => s.ready)) return null;
    const s = steps[0];
    if (!s) return null;
    const pr = prog();
    if (isUpset(moodNow(target, now))) return 'mood';
    if (s.kind === 'confess' || s.kind === 'proposal') {
      const hearts = friendHearts(pr, target);
      if (hearts < (s.kind === 'confess' ? 8 : 10)) return 'hearts';
      if (s.kind === 'confess' && untoldEpisode(pr, target, 8) !== null) return pr.bought.includes(target) || !townPlace(target)?.cost ? 'episodes' : 'home';
      if (giftInHand(pr, s.kind === 'confess' ? BOUQUET : RING) === 0) return s.kind === 'confess' ? 'bouquet' : 'ring';
    }
    if (target === ZOE && s.need && /Zoe/.test(s.need)) return 'zoe-days';
    if (s.need && /xây|dựng/i.test(s.need)) return 'place';
    return 'story-day';
  };

  const options = (tilesOpen: readonly string[], view: TownOverview): Act[] => {
    const out: Act[] = [];
    const pr = prog();
    const day = townDay(now);
    const push = (a: Act) => void out.push(a);
    // the town
    const sug = suggestedPlace(view.places);
    if (sug?.episode) push({ id: 'episode', kind: 'episode', where: 'town', held: true, run: () => episode(sug.place.id, false) });
    const fewest = [...TOWN_PLACES].filter((x) => !metToday(pr, x.id, now)).sort((a, b) => friendPoints(pr, b.id) - friendPoints(pr, a.id) || (a.id < b.id ? -1 : 1));
    const talkTo = fewest[Math.floor(rand() * Math.min(4, fewest.length))] ?? TOWN_PLACES[Math.floor(rand() * TOWN_PLACES.length)];
    push({ id: 'chat', kind: 'chat', where: 'town', held: true, run: () => chat(talkTo.id) });
    const due = TOWN_PLACES.find((x) => dueRelisten(pr, x.id, now));
    if (due) push({ id: 'relisten', kind: 'relisten', where: 'town', held: true, run: () => episode(due.id, true) });
    if (tilesOpen.includes('fish') && townGameView(pr, now, townDevice()).fishXuLeft > 0) push({ id: 'fish', kind: 'fish', where: 'town', run: fish });
    if (tilesOpen.includes('farm') && !pr.farmDays.includes(day)) push({ id: 'farm', kind: 'farm', where: 'town', run: farm });
    if (cafeXuLeft(loadTownCafe(), day) > 0) push({ id: 'cafe', kind: 'cafe', where: 'town', run: cafe });
    if (tilesOpen.includes('delivery') && deliveriesLeftNow(now) > 0) push({ id: 'delivery', kind: 'delivery', where: 'town', run: delivery });
    if (tilesOpen.includes('case') && caseNow(TOWN_CASES, loadTownCases(), now).kind === 'open') push({ id: 'case', kind: 'case', where: 'town', run: caseChapter });
    const req = openRequests(pr, now)[0];
    if (req) push({ id: 'request', kind: 'request', where: 'town', run: () => void settleRequest(req.placeId, { score: hears() ? 1 : 0.7 }, now) });
    const t = townToday(now);
    const recent = new Set(scenesHeard(pr));
    if (heardKind('overheard') < SCENE_PAID_A_DAY.overheard) {
      const list = where === 'city' ? CITY_OVERHEARD : OVERHEARD_SCENES;
      push({ id: 'overheard', kind: 'overheard', where: 'any', run: () => listenScene(overheardAt(list, Math.floor(rand() * 4), day, recent)) });
    }
    if (heardKind('radio') < SCENE_PAID_A_DAY.radio) push({ id: 'radio', kind: 'radio', where: 'any', run: () => listenScene(radioNow(RADIO_SCENES, day, t.weekday, t.weather, heardKind('radio'), recent)) });
    if (t.event && heardKind('event') < SCENE_PAID_A_DAY.event) {
      const e = t.event;
      push({ id: 'event', kind: 'event', where: 'town', run: () => listenScene(eventScene(EVENT_SCENES, e.id, day), e.host) });
    }
    if (!cityBuilt()) return out;
    // Westbay
    const c = cityState();
    // (a chapter told in the town is played there: features/town/city/SeasonPanel.tsx)
    const inTown = (x: (typeof c.chapters)[number]) => x.chapter.where === 'town';
    const chapter = c.chapters.find((x) => inTown(x) || !shutNow(x.chapter.at));
    if (chapter) push({ id: 'chapter', kind: 'chapter', where: inTown(chapter) ? 'town' : 'city', run: () => playScene(chapter.chapter) });
    const meet = nextToMeet(c.scenes, c.city, (id) => c.here(id) && !shutNow(id));
    if (meet) push({ id: 'city', kind: 'cityScene', where: 'city', run: () => playScene(meet) });
    const met = (id: string) => Object.hasOwn(c.city.heard, `ct-${id}-1`);
    const again = c.scenes.map((s) => s.at).filter((id, i, all) => all.indexOf(id) === i && c.here(id) && !shutNow(id)).map((id) => sceneNow(c.scenes, id, c.city, now)).find((s) => s?.kind === 'again');
    if (again) push({ id: 'cityAgain', kind: 'cityScene', where: 'city', run: () => playScene(again.scene) });
    if (met('rico') && taxiPaidToday(now).size < TAXI_PAID_A_DAY) push({ id: 'taxi', kind: 'taxi', where: 'city', run: taxi });
    const work = CITY_SHIFTS.find((s) => met(s.at) && !shutNow(s.at) && shiftXuLeft(loadTownShifts(), s.id, day) > 0);
    if (work) push({ id: 'workShift', kind: 'workShift', where: 'city', run: () => workShift(work.id) });
    const job = nextJob();
    if (job) push({ id: 'job', kind: 'job', minutes: jobMinutes(job), where: 'city', run: () => playJob(job) });
    if (dispatchOpen(c.city)) {
      if (shiftsPaidToday(now) < DISPATCH_SHIFTS_A_DAY) push({ id: 'dispatch', kind: 'dispatch', where: 'city', run: dispatch });
      if (wordDue(scenesHeard(pr, day), now)) push({ id: 'word', kind: 'word', where: 'city', run: () => void payWord(gameDayOf(now), hears(), now) });
      const rep = assetsNow(now).find((a) => a.report);
      if (rep) push({ id: 'report', kind: 'report', where: 'any', run: () => void payReport(rep.id, gameDayOf(now), Number(!hears()) + Number(!hears()), now) });
    }
    for (const e of cityEventsOn(CITY_EVENTS, t.weekday, new Date(now).getMonth() + 1)) {
      const s = eventScene(CITY_EVENT_SCENES, e.id, day);
      if (s && !shutNow(e.host) && heardKind('event') < SCENE_PAID_A_DAY.event) push({ id: 'event', kind: 'event', where: 'city', run: () => listenScene(s, e.host) });
    }
    return out;
  };

  /** What the courted woman has for the learner now, most wanted first. */
  const courting = (tilesOpen: readonly string[], view: TownOverview): Act | null => {
    if (!target) return null;
    const max = maxDue();
    if (max) return { id: 'max', kind: 'drama', where: 'any', run: () => playMax(max) };
    const pr = prog();
    const home = cityTarget ? 'city' : 'town';
    if (cityTarget && !cityBuilt()) return null;
    const mood = moodNow(target, now);
    if (mood.decline && cardMends(mood)) return { id: 'mend', kind: 'mend', where: home, run: () => void mendByWords(target, now) };
    const intro = cityTarget ? introOf(target) : null;
    if (intro && !shutNow(intro.at)) return { id: 'city', kind: 'cityScene', where: 'city', run: () => playScene(intro) };
    const steps = townRomanceSteps(target, now, where === home ? home : where).filter((s) => s.kind !== 'break-up');
    // (a child is played with now and then, not every one every game day)
    // (and the married talk of the day about every other game day: it is the home life, nothing waits behind it)
    const ready = steps.find((s) => s.ready && s.kind !== 'kid' && (s.kind !== 'daily' || rand() < 0.1)) ?? (rand() < 0.05 ? steps.find((s) => s.ready) : undefined);
    if (ready) return { id: 'romance', kind: ready.kind === 'kid' ? 'kid' : ready.drama ? 'drama' : 'romance', where: ready.where ?? home, run: () => playStep(townRomanceSteps(target, now, where).find((s) => s.kind === ready.kind && s.kidId === ready.kidId && s.ready) ?? ready) };
    const g = giftFor(target);
    // (nobody goes on giving presents to somebody whose friendship is full)
    if (tilesOpen.includes('gifts') && g && xu() >= g.cost && !giftedToday(pr, target, now) && friendPoints(pr, target) < 1000) return { id: 'gift', kind: 'gift', where: home, run: () => give(target) };
    if (!cityTarget) {
      const e = view.places.find((x) => x.place.id === target);
      if (e?.episode) return { id: 'episode', kind: 'episode', where: 'town', held: true, run: () => episode(target, false) };
      if (!metToday(pr, target, now) && !e?.blocked) return { id: 'chat', kind: 'chat', where: 'town', held: true, run: () => chat(target) };
    } else if (!shutNow(target)) {
      const c = cityState();
      const s = sceneNow(c.scenes, target, c.city, now);
      // (an old scene heard again before it is due pays friendship only: nobody goes on with it once the ten hearts are full)
      if (s && (s.kind === 'new' || s.kind === 'again' || (s.kind === 'idle' && friendPoints(pr, target) < 1000 && !paidToday(pr, 'bond', target, now)))) return { id: 'city', kind: 'cityScene', where: 'city', run: () => playScene(s.scene) };
    }
    const u = relationsOf(loadTownLife(), now).active.find((x) => x.who === target);
    if (u && !hugged.has(storyDay(now))) {
      hugged.add(storyDay(now));
      return { id: 'hug', kind: 'hug', where: 'any', run: () => void recordAffection(target, now) };
    }
    const date = partner();
    const host = date && where === 'city' ? CITY_OUTINGS.map((s) => s.at).find((id) => id !== date && !shutNow(id) && (() => {
      const o = outingToday(CITY_OUTINGS, id, false, Math.floor(now / DAY));
      return !!o && !outingsToday(now).includes(o.id);
    })()) : null;
    // (an outing about every third game day)
    if (host && !outed.has(storyDay(now)) && (outed.add(storyDay(now)), rand() < 0.35)) {
      const o = outingToday(CITY_OUTINGS, host, false, Math.floor(now / DAY))!;
      return { id: 'outing', kind: 'outing', where: 'city', run: () => void finishOuting(o, listen(asked(o)) as CityResult, date!, now) };
    }
    return null;
  };
  const hugged = new Set<string>();
  const outed = new Set<string>();

  // ───────────────────────── the shop ─────────────────────────
  /** What the learner buys next, or null (nothing left): the courted woman's needs, the town, the house, then the dear things. */
  const nextBuy = (): { id: string; cost: number; kind: string; buy: () => boolean } | null => {
    const pr = prog();
    const has = (id: string) => pr.bought.includes(id);
    const item = (id: string, cost: number, kind: string, buy = () => buyTownItem(id).ok) => ({ id, cost, kind, buy });
    if (target) {
      const lot = TOWN_PLACES.find((x) => x.id === (cityTarget ? 'station' : target));
      if (lot && lot.cost > 0 && !has(lot.id)) return item(lot.id, lot.cost, 'lots');
      const steps = stepsOfTarget();
      const hearts = friendHearts(pr, target);
      const want = steps.some((s) => s.kind === 'confess') && hearts >= 7 ? BOUQUET : steps.some((s) => s.kind === 'proposal') && hearts >= 9 ? RING : null;
      const g = want ? TOWN_GIFTS.find((x) => x.id === want) : null;
      if (g && giftInHand(pr, g.id) === 0) return item(g.id, g.cost, 'courting', () => buyTownGift(g.id, now).ok);
    }
    const station = TOWN_PLACES.find((x) => x.id === 'station')!;
    if (profile.style === 'jobs' && !has('station')) return item('station', station.cost, 'lots');
    for (const x of [...TOWN_PLACES].filter((q) => q.cost > 0).sort((a, b) => a.cost - b.cost)) if (!has(x.id)) return item(x.id, x.cost, 'lots');
    for (const d of TOWN_DECORATIONS) if (!has(d.id)) return item(d.id, d.cost, 'decorations');
    if (!homeOwned() && profile.style !== 'jobs') return item('home', HOME_COST, 'home', () => buyHome().ok);
    if (dispatchOpen(loadTownCity())) {
      if (!has('hideout')) return item('hideout', HIDEOUT_COST, 'hideout', () => buyHideout(now).ok);
      const next = [...OFFICE_UPGRADES.map((u) => ({ id: u.id, cost: u.cost, kind: 'office' })), ...ASSETS.map((a) => ({ id: a.id, cost: a.cost, kind: 'assets' }))].filter((x) => !has(x.id)).sort((a, b) => a.cost - b.cost)[0];
      if (next) return next.kind === 'assets' ? item(next.id, next.cost, 'assets', () => buyAsset(next.id as (typeof ASSETS)[number]['id']).ok) : item(next.id, next.cost, 'office');
    }
    for (const g of GARAGE) if (!has(g.id)) return item(g.id, g.cost, 'garage');
    if (!homeOwned()) return item('home', HOME_COST, 'home', () => buyHome().ok);
    const thing = [...HOME_ITEMS].filter((x) => !has(x.id)).sort((a, b) => a.cost - b.cost)[0];
    if (thing) return item(thing.id, thing.cost, 'homeItems', () => buyHomeItem(thing.id).ok);
    return null;
  };
  const shop = () => {
    for (let i = 0; i < 40; i++) {
      const n = nextBuy();
      if (!n) {
        first('out:shop');
        // nothing left that stands or rolls: eggs, one a day (their drawing never runs out of paying)
        if (xu() >= 40 && !today.spent.eggs) {
          const before = spentTotal(prog());
          if (buyTownEgg(now).ok) hatchTownEgg(now);
          add(today.spent, 'eggs', spentTotal(prog()) - before);
        }
        return;
      }
      if (xu() < n.cost || !n.buy()) return;
      add(today.spent, n.kind, n.cost);
      first(`${n.kind === 'lots' ? 'build' : 'buy'}:${n.id}`);
    }
  };

  // ───────────────────────── time ─────────────────────────
  const pass = (minutes: number, held: boolean) => {
    if (held) holdGameClock(now, 'talk');
    let left = minutes * MINUTE;
    // (the app looks every five seconds; a game day is fourteen minutes: half a minute is near enough)
    while (left > 0) {
      const step = Math.min(left, 30_000);
      at(now + step);
      left -= step;
      beatGameClock(now);
      if (tickStoryDays(now)) today.gameDays++;
    }
    if (held) releaseGameClock(now, 'talk');
  };
  const does = (a: Act, end: number) => {
    if (a.where !== 'any' && a.where !== where) {
      // bus no. 9 (a scene on the way, when it still pays)
      const to = a.where;
      const pays = heardKind('ride') < SCENE_PAID_A_DAY.ride;
      const t0 = now;
      const e0 = earnedTotal(prog());
      pass(pays ? MIN.ride : MIN.bus, false);
      if (pays) listenScene(rideNow(RIDE_SCENES, to, townDay(now), new Set(scenesHeard(prog()))));
      add(today.earned, 'ride', earnedTotal(prog()) - e0);
      add(today.minutes, 'ride', (now - t0) / MINUTE);
      where = to;
      if (to === 'city') {
        arriveInCity(now);
        first('city');
      }
      markSeenToday(now);
      if (now >= end) return;
    }
    const wait = waitReason();
    const t0 = now;
    pass(MIN.walk, false);
    pass(a.minutes ?? MIN[a.kind], !!a.held);
    const before = prog();
    const e0 = earnedTotal(before);
    const s0 = spentTotal(before);
    const paidBefore = dailyTasks(before, townDay(now), townDevice()).filter((t) => t.paid).reduce((n, t) => n + t.reward, 0);
    a.run();
    const after = prog();
    const tasks = dailyTasks(after, townDay(now), townDevice()).filter((t) => t.paid).reduce((n, t) => n + t.reward, 0) - paidBefore;
    add(today.earned, a.id, earnedTotal(after) - e0 - tasks);
    add(today.earned, 'tasks', tasks);
    add(today.spent, a.id === 'gift' ? 'gifts' : 'other', spentTotal(after) - s0);
    const took = (now - t0) / MINUTE;
    add(today.minutes, a.id, took);
    if (wait) add(today.waits, wait, took);
    first(`do:${a.id}`);
  };

  // ───────────────────────── the days ─────────────────────────
  for (let d = 0; d < days; d++) {
    const open = new Date(start);
    open.setDate(open.getDate() + d);
    at(open.getTime());
    today = { day: d + 1, earned: {}, spent: {}, balance: 0, xp: 0, speech: 3, cafeTier: 1, gameDays: 0, minutes: {}, idle: 0, hearts: 0, waits: {} };
    // COMPONENT: src/App.tsx (the clock stands still while the app is shut)
    if (d === 0) saveProfile(ME, now);
    if (d === 0 && profile.settled) {
      const lots = [...TOWN_PLACES, ...TOWN_DECORATIONS].filter((x) => x.cost > 0);
      commitTown(addEarned(prog(), townDevice(), lots.reduce((n, x) => n + x.cost, HOME_COST + 300)), now);
      for (const x of lots) buyTownItem(x.id);
      buyHome();
    }
    resumeAwayHold(now, false);
    setTownHold(true, now);
    if (tickStoryDays(now)) today.gameDays++;
    markSeenToday(now);
    where = 'town';
    const shown = dailyTasks(prog(), townDay(now), townDevice());
    result.tasksShown += shown.length;
    // a task on show that cannot be done: an episode while every one left waits for hearts or a house
    if (shown.some((t) => t.id === 'episode') && eligibleTasks(prog(), townDay(now)).has('episode') && !overview().places.some((x) => x.episode) && !TOWN_PLACES.some((x) => dueRelisten(prog(), x.id, now))) add(result.deadTasks, 'episode', 1);
    const end = now + profile.minutes * MINUTE;
    let guard = 0;
    while (now < end && guard++ < 400) {
      shop();
      const tilesOpen = tilesNow();
      for (const t of tilesOpen) first(`tile:${t}`);
      const view = overview();
      const hers = courting(tilesOpen, view);
      if (hers) {
        does(hers, end);
        continue;
      }
      // nothing of hers left today: to bed, the next game day begins (features/town/hideout/useGameSleep `sleepTomorrow`)
      if (profile.sleeper && target && (homeOwned() || prog().bought.includes('hideout')) && /^(story-day|hearts)$/.test(waitReason() ?? '')) {
        pass(MIN.sleep, false);
        sleepUntil('morning', now, true);
        if (tickStoryDays(now)) today.gameDays++;
        first('sleep');
        continue;
      }
      const all = options(tilesOpen, view);
      const story = all.find((a) => a.id === 'chapter');
      // (who courts somebody of Westbay is there anyway, and earns there what the presents, the ring and the town cost)
      const likes = cityTarget ? { ...LIKES[profile.style], workShift: 3, job: 3, taxi: 2 } : LIKES[profile.style];
      // the guide's first quest is today's chapter of the main story (features/town/quests.ts rank)
      if (story && (profile.style === 'jobs' || rand() < (profile.style === 'all' ? 0.5 : 0.2))) {
        does(story, end);
        continue;
      }
      const pool = all.filter((a) => (likes[a.id] ?? 0) > 0).map((a) => ({ a, w: likes[a.id]! * (a.where !== 'any' && a.where !== where ? 0.35 : 1) }));
      const sum = pool.reduce((n, x) => n + x.w, 0);
      if (sum <= 0) {
        today.idle += (end - now) / MINUTE;
        pass((end - now) / MINUTE, false);
        break;
      }
      let r = rand() * sum;
      const pickd = pool.find((x) => (r -= x.w) < 0) ?? pool[0];
      does(pickd.a, end);
    }
    shop();
    const pr = prog();
    today.balance = balance(pr);
    today.xp = townLevel(pr, westbayXp()).index + 1;
    today.speech = speechLevelNow();
    today.cafeTier = tierFor(loadTownCafe().skill?.v ?? 0, 0.5);
    today.hearts = target ? friendHearts(pr, target) : 0;
    // (paid, not `done`: that one is the count so far)
    result.tasksDone += dailyTasks(pr, townDay(now), townDevice()).filter((t) => t.paid).length;
    first(`level:${today.xp}`);
    if (caseNow(TOWN_CASES, loadTownCases(), now).kind === 'finished') first('out:cases');
    if (CITY_SCENES.every((s) => s.kind === 'visit' || Object.hasOwn(loadTownCity().heard, s.id))) first('out:city-scenes');
    if (CITY_SEASONS.every((s) => s.chapters.every((c) => Object.hasOwn(loadTownCity().heard, c.id)))) first('out:seasons');
    if (CITY_JOBS.every((j) => jobDone(loadTownJobs(), j.id))) first('out:jobs');
    if (!overview().places.some((x) => x.episode || x.homeEpisode)) first('out:episodes-open');
    result.days.push(today);
    leaveAwayHold(now, false);
  }
  const pr = prog();
  const life = loadTownLife();
  result.end = {
    balance: balance(pr),
    earned: earnedTotal(pr),
    spent: spentTotal(pr),
    hearts: Object.fromEntries([...new Set([...TOWN_PLACES.map((x) => x.id), ...courtable])].map((id) => [id, friendHearts(pr, id)])),
    episodes: Object.values(pr.episodes).filter((e) => e.stage >= 1).length,
    jobs: Object.keys(loadTownJobs().done).length,
    fame: fameNow().total,
    built: TOWN_PLACES.filter((x) => x.cost <= 0 || pr.bought.includes(x.id)).length,
    level: `${townLevel(pr, westbayXp()).index + 1}${relationsOf(life, now).active.map((u) => ` ${u.who}:${u.stage}`).join('')}`,
  };
  return result;
}
