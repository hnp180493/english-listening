// The data behind scripts/perf-seed.mjs: a SYNTHETIC heavy learner (14 months, 2 browsers) as a localStorage dump,
// built with the app's own shapes and functions, then read back through the app's own parsers and counted.
// Needs a `window.localStorage` on globalThis before it is imported (the .mjs gives it a fake one).

import { KEYS, STORAGE_PREFIX, DEVICE_LOCAL_KEYS } from '../src/core/storage';
import { PHENOMENA, type Phenomenon } from '../src/core/types';
import { loadStats, localDay, type Attempt, type ModuleId } from '../src/core/stats';
import { emptyHistory, parseHistory, type DayAgg } from '../src/core/history';
import { emptyReviewStore, parseReviewStore } from '../src/core/review/store';
import { parseCardId } from '../src/core/review/ids';
import { buildCatalog, staticContentIds, provideTalkIds } from '../src/core/review/catalog';
import { wordIndex } from '../src/core/review/words';
import { parseDrillStore } from '../src/features/drill/drillStore';
import { sanitizeProgress as sanitizeDictation } from '../src/core/dictation/progress';
import { sanitizeCustom, makeCustomId } from '../src/core/dictation/custom';
import { loadLessonProgress } from '../src/core/lessons';
import { sanitizeProgress as sanitizePairs, applyAnswer, applySetResult, emptyProgress } from '../src/features/pairs/game';
import { sanitizeState as sanitizeShadowing, withAttempt, type ShadowState } from '../src/features/shadowing/store';
import { createItem, sanitizeLibrary } from '../src/features/media/library';
import { makeEntry, parseListeningLog } from '../src/core/listening';
import { buildCheckupResult, drawCheckup, parseCheckups, itemsLastHeard, safeDecode, type CheckupResult } from '../src/core/benchmark';
import { CHECKUP_POOL } from '../src/data/benchmarkPool';
import { emptyWeekly, parseWeekly, weekOf, withRun as withWeek } from '../src/core/weekly';
import { getSettings, reloadSettings } from '../src/core/settings';
import { SENTENCES } from '../src/data/sentences';
import { CHUNKS } from '../src/data/chunks';
import { PAIR_SETS } from '../src/data/pairs';
import { LESSONS } from '../src/data/lessons';
// the town
import { addEarned, emptyTownProgress, parseTownProgress, type TownProgress } from '../src/core/town/progress';
import { addFriendPoints } from '../src/core/town/friendship';
import { allStoryLines } from '../src/core/town/storyLines';
import { allChatLineIds } from '../src/core/town/chatLines';
import { TOWN_STORIES } from '../src/data/townStories';
import { TOWN_PLACES, TOWN_DECORATIONS } from '../src/data/town';
import { HOME_ID, HOME_ITEMS, HOME_WALLS, HOME_FLOORS } from '../src/data/townHome';
import { FISH_SPECIES, LOOT, ACHIEVEMENTS, TOWN_PROJECTS } from '../src/data/townGame';
import { TOWN_GIFTS } from '../src/data/townGifts';
import { CAFE_ALL_ORDERS } from '../src/data/townCafe';
import { TOWN_CASES } from '../src/data/cases';
import { CITY_SCENES, CITY_CHAPTERS } from '../src/data/city';
import { CITY_JOBS } from '../src/data/city/jobs';
import { CITY_SHIFTS } from '../src/data/city/shifts';
import { SITUATIONS } from '../src/data/city/situations';
import { CGS } from '../src/data/cg';
import { emptyTownLife, parseTownLife, withChoice, withKid, withProfile, withSeen, withStep, withTalked, PLAYER_HAIR, PLAYER_SKINS, PLAYER_HAIR_COLORS } from '../src/core/town/life';
import { emptyTownJobs, parseTownJobs, recordJob } from '../src/core/town/jobProgress';
import { parseTownShifts } from '../src/core/town/shift';
import { parseTownCafe } from '../src/core/town/cafe';
import { parseTownCases } from '../src/core/town/cases';
import { parseTownCity } from '../src/core/town/city';
import { emptyStoryLedger, parseStoryLedger, withGameDay } from '../src/core/town/storyClock';
import { GAME_DAY_MS } from '../src/core/town/clockMath';
import { emptyMoodNotes, parseMoodNotes, withMoodNote } from '../src/core/town/moodNotes';
import { parseTownHideout } from '../src/core/town/hideout';
import { parseTownHome } from '../src/core/town/homeLook';
import { parseGameEar } from '../src/core/town/gameEar';
import { parseTownCg } from '../src/core/town/cgSeen';
// the chats
import { MISTAKE_CATS } from '../src/core/chat/types';
import { PERSONAS } from '../src/features/chat/personas';
import { parseThreads, withMessages } from '../src/core/chat/threads';
import { parseMemory, withTurnMemory, withNoteForgotten } from '../src/core/chat/memory';
import { parseNotes, withNote, cardWorthy } from '../src/core/chat/notes';
import { parseProduced, withTurn, withVerdict } from '../src/core/chat/produced';
import { parseSituations, withFinished } from '../src/core/chat/situations';

const DAY = 86_400_000;
const DEVICES = ['d-perfpc01', 'd-perflap2'] as const;
const SPAN_DAYS = 425;

export interface Row {
  key: string;
  kB: number;
  made: number;
  kept: number;
  what: string;
}

export function build(now: number): { dump: Record<string, string>; rows: Row[]; problems: string[] } {
  // mulberry32
  let seed = 20261225;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const ri = (n: number) => Math.floor(rnd() * n);
  const between = (a: number, b: number) => a + ri(b - a + 1);
  const pick = <T,>(xs: readonly T[]): T => xs[ri(xs.length)];
  const chance = (p: number) => rnd() < p;
  const sample = <T,>(xs: readonly T[], n: number): T[] => {
    const a = [...xs];
    for (let i = a.length - 1; i > 0; i--) {
      const j = ri(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, n);
  };
  const start = now - SPAN_DAYS * DAY;
  /** A time somewhere in the 14 months. */
  const past = () => Math.round(start + rnd() * (now - start - 3_600_000));
  const times = (n: number) => Array.from({ length: n }, past).sort((a, b) => a - b);
  const dev = () => (chance(0.65) ? DEVICES[0] : DEVICES[1]);
  /** The days practised (a few missed), oldest first, as noon-ish times. */
  const allDays = Array.from({ length: SPAN_DAYS }, (_, i) => now - (SPAN_DAYS - 1 - i) * DAY - 3_600_000);
  const missedDays = new Set(sample(allDays.slice(0, -10), SPAN_DAYS - 400));
  const days = allDays.filter((t) => !missedDays.has(t));
  const dayKeys = days.map(localDay);
  const words = SENTENCES.flatMap((s) => s.text.replace(/[^\p{L}' ]/gu, '').split(' ')).filter(Boolean);
  const phrase = (min: number, max: number) => {
    const s = Array.from({ length: between(min, max) }, () => pick(words).toLowerCase()).join(' ');
    return s.charAt(0).toUpperCase() + s.slice(1) + pick(['.', '.', '?', '!']);
  };

  const data: Record<string, unknown> = {};
  const made: Record<string, { n: number; what: string }> = {};
  const put = (key: string, value: unknown, n: number, what: string) => {
    data[key] = value;
    made[key] = { n, what };
  };

  // ── settings ──
  put(KEYS.settings, { ...getSettings(), theme: 'dark', lang: 'vi', voiceEngine: 'clips', voiceChosen: true, changedAt: now - 30 * DAY }, 1, 'object');
  put(KEYS.onboarding, { done: true, at: start }, 1, 'object');
  data[KEYS.deviceId] = DEVICES[0];
  made[KEYS.deviceId] = { n: 1, what: 'id (device-local)' };

  // ── the learner's own sentences ──
  const customIds = new Set<string>();
  const custom = times(150).map((at, i) => {
    const id = makeCustomId(at, customIds);
    customIds.add(id);
    return { id, text: `${phrase(6, 12).slice(0, -1)} ${i}.`, vi: 'Câu tự thêm để luyện nghe số ' + i, level: between(1, 3) as 1 | 2 | 3, createdAt: at };
  });
  put(KEYS.customSentences, custom, custom.length, 'sentences');

  // ── stats ──
  const phenOf = new Map(SENTENCES.map((s) => [s.id, [...new Set(safeDecode(s.text).annotations.map((a) => a.type))] as Phenomenon[]]));
  const modules: ModuleId[] = ['dictation', 'dictation', 'dictation', 'drill', 'pairs', 'lesson', 'shadowing', 'media', 'town', 'decoder'];
  const attempts: Attempt[] = times(1000).map((t) => {
    const at = Math.round(now - (now - t) * 0.12); // the last 1000 are recent
    const s = pick(SENTENCES);
    const seen = phenOf.get(s.id) ?? [];
    const correct = chance(0.68);
    const module = pick(modules);
    return { at, module, itemId: module === 'drill' ? pick(CHUNKS).id : s.id, correct, seen, missed: correct ? [] : seen.filter(() => chance(0.5)), ...(chance(0.06) ? { light: true } : {}) };
  });
  attempts.sort((a, b) => a.at - b.at);
  const byPhenomenon = Object.fromEntries(PHENOMENA.map((p) => {
    const seen = between(400, 2600);
    return [p, { seen, missed: Math.floor(seen * (0.15 + rnd() * 0.3)) }];
  }));
  put(KEYS.stats, { attempts, byPhenomenon, activeDays: dayKeys.slice(-380) }, attempts.length, 'attempts');

  // ── progress history: ~400 days x 2 browsers ──
  const history = emptyHistory();
  let historyRows = 0;
  for (const [i, device] of DEVICES.entries()) {
    history.devices[device] = {};
    for (const day of dayKeys) {
      const k = i === 0 ? 1 : 0.5;
      const mod: DayAgg['mod'] = {};
      for (const m of sample(['dictation', 'drill', 'decoder', 'lesson', 'pairs', 'shadowing', 'media', 'town'] as ModuleId[], between(2, 6))) {
        const n = Math.max(1, Math.round(between(2, 30) * k));
        mod[m] = { n, ok: Math.floor(n * (0.5 + rnd() * 0.45)) };
      }
      const once = between(1, 12);
      history.devices[device][day] = {
        mod,
        grades: { again: between(0, 6), hard: between(0, 5), good: between(3, 30), easy: between(0, 8) },
        ret: { n: between(8, 30), again: between(0, 6) },
        ...(chance(0.5) ? { words: between(1, 6) } : {}),
        once: { n: once, ok: ri(once + 1) },
        ...(chance(0.3) ? { onceReal: { n: 6, ok: ri(7) } } : {}),
      };
      historyRows++;
    }
  }
  history.base = { until: start, days: {}, wordsLearned: 0 };
  put(KEYS.history, history, historyRows, 'device-days');

  // ── dictation, lessons, pairs, shadowing ──
  const dictated = [...sample(SENTENCES, Math.floor(SENTENCES.length * 0.92)).map((s) => s.id), ...custom.slice(0, 120).map((c) => c.id)];
  const dictation = Object.fromEntries(dictated.map((id) => {
    const lastAt = past();
    const best = chance(0.6) ? 1 : Math.round((0.4 + rnd() * 0.55) * 100) / 100;
    const hints = chance(0.2) ? between(1, 2) : 0;
    return [id, { best, attempts: between(1, 7) + hints, lastAt, ...(hints ? { hints, hintAt: lastAt - DAY } : {}), ...(best === 1 ? { cleanAt: lastAt } : {}) }];
  }));
  put(KEYS.dictation, dictation, dictated.length, 'sentences');

  const lessons = Object.fromEntries(LESSONS.map((l) => [l.id, { completedAt: past(), bestScore: Math.round((0.7 + rnd() * 0.3) * 100) / 100, attempts: between(1, 4) }]));
  put(KEYS.lessons, lessons, LESSONS.length, 'lessons');

  let pairs = emptyProgress();
  for (const set of PAIR_SETS) {
    for (const item of set.items) {
      for (let i = between(1, 4); i > 0; i--) pairs = applyAnswer(pairs, item.id, chance(0.75), past());
    }
    pairs = applySetResult(pairs, set.id, 0.5 + rnd() * 0.5, past());
  }
  put(KEYS.pairs, pairs, Object.keys(pairs.items).length + Object.keys(pairs.sets).length, 'items + sets');

  let shadow: ShadowState = {};
  for (const s of sample(SENTENCES, Math.min(260, SENTENCES.length))) {
    for (const at of times(between(1, 5))) shadow = withAttempt(shadow, s.id, { at, score: Math.round((0.4 + rnd() * 0.6) * 100) / 100 });
  }
  put(KEYS.shadowing, shadow, Object.keys(shadow).length, 'items');

  // ── media: 12 videos of 250 cues ──
  const mediaItems = times(12).map((at, i) => {
    let t = 0;
    const units = Array.from({ length: 250 }, () => {
      const from = t;
      t = Math.round((from + 1.5 + rnd() * 3) * 100) / 100;
      return { start: from, end: t, text: phrase(5, 11) };
    });
    const item = createItem({ kind: 'youtube', title: `Phim tập ${i + 1}: ${phrase(3, 6)}`, youtubeId: `perfVid${String(i).padStart(4, '0')}`, units }, at, `m${at.toString(36)}p${i}`);
    const done = Array.from({ length: between(60, 200) }, (_, u) => u);
    item.openedAt = Math.min(now - 1000, at + between(1, 20) * DAY);
    item.progress = { unitIndex: done.length, done, scores: Object.fromEntries(done.map((u) => [u, Math.round(rnd() * 100) / 100])), heard: done };
    return item;
  });
  const media = { items: mediaItems, prefs: { ...sanitizeLibrary(null).prefs } };
  put(KEYS.media, media, 12 * 250, 'cues (12 videos)');

  // ── listening log ──
  const listening = times(900).map((at, i) => {
    const source = pick(['phim', 'youtube', 'youtube', 'podcast', 'app', 'khac'] as const);
    const e = makeEntry({ minutes: between(5, 55), source, startedAt: at, title: phrase(2, 5), understood: between(1, 5) as 1 | 2 | 3 | 4 | 5, subtitles: pick(['none', 'en', 'vi'] as const) }, at, `l-perf-${i}`)!;
    return source === 'app' ? { ...e, mediaId: pick(mediaItems).id, seconds: e.minutes * 60, dev: dev() } : e;
  });
  put(KEYS.listeningLog, { version: 1, entries: listening }, listening.length, 'entries');

  // ── checkups: one every three weeks ──
  const checkups: CheckupResult[] = [];
  for (let i = 0; i < 20; i++) {
    const at = now - (19 - i) * 21 * DAY - 2 * DAY;
    const form = drawCheckup(CHECKUP_POOL, itemsLastHeard(checkups), rnd);
    const skill = 0.45 + i * 0.015;
    checkups.push(buildCheckupResult({
      form,
      dictation: Object.fromEntries(form.sentences.map((s) => [s.id, { typed: s.text.split(' ').filter(() => chance(skill + 0.2)).join(' '), plays: between(1, 2) }])),
      comprehension: Object.fromEntries(form.questions.map((q) => [q.id, { chosen: chance(skill + 0.15) ? q.answer : ri(q.options.length), plays: between(1, 2) }])),
      voiceName: 'Kore',
      startedAt: at - 12 * 60_000,
      now: at,
      id: `c-perf-${i}`,
    }));
  }
  put(KEYS.checkups, { version: 1, results: checkups }, checkups.length, 'results');

  // ── weekly challenge (26 weeks are kept) ──
  let weekly = emptyWeekly();
  for (let i = 25; i >= 0; i--) weekly = withWeek(weekly, weekOf(now - i * 7 * DAY), between(45, 100), now - i * 7 * DAY);
  put(KEYS.weekly, weekly, Object.keys(weekly.weeks).length, 'weeks');

  // ── town-progress ──
  const storyIds = [...new Set(allStoryLines().map((l) => l.id))];
  const chatLineIds = allChatLineIds();
  const talkIds = [...new Set([...storyIds, ...chatLineIds])];
  provideTalkIds(talkIds);
  // (the lines with stable ids: the stories' and the quick chats'; fewer than 3,000 is reported as made)
  const understood = sample(talkIds, 3000);
  console.log(`talk line ids in the content: ${talkIds.length}`);
  const everything = [...TOWN_PLACES.map((x) => x.id), ...TOWN_DECORATIONS.map((x) => x.id), HOME_ID, ...HOME_ITEMS.map((x) => x.id), ...[...HOME_WALLS.slice(1), ...HOME_FLOORS.slice(1)].map((x) => x.id)];
  let town: TownProgress = { ...emptyTownProgress(), bought: everything };
  town = addEarned(town, DEVICES[0], 14_200);
  town = addEarned(town, DEVICES[1], 6_300);
  for (const place of TOWN_PLACES) town = addFriendPoints(town, place.id, between(40, 400), dev()).progress;
  town.lines = Object.fromEntries(understood.map((id) => {
    const best = chance(0.65) ? 2 : 1;
    return [id, { best: best as 1 | 2, tries: between(1, 4), at: past() }];
  }));
  for (const day of dayKeys.slice(-14)) {
    town.daily[day] = Object.fromEntries(DEVICES.map((d) => [d, {
      talks: between(1, 5), lines: between(5, 40), first: between(2, 20),
      met: sample(TOWN_PLACES.map((p) => p.id), 3), paid: ['lines', 'talk'],
      fish: between(1, 6), fishFirst: 1, fishXu: between(3, 20), eps: between(0, 2), studyXu: between(1, 20),
      heard: sample(CITY_SCENES.map((s) => s.id), 8),
    }]));
  }
  town.days = dayKeys.slice(-400);
  town.farmDays = sample(dayKeys, 180);
  town.episodes = Object.fromEntries(TOWN_STORIES.map((e) => {
    const at = past();
    return [e.id, { stage: between(1, 5), at, okAt: at, firstGist: between(1, 2) as 1 | 2, bestLines: e.lines.length }];
  }));
  town.fish = Object.fromEntries(FISH_SPECIES.map((f) => {
    const caught = between(1, 30);
    const at = past();
    return [f.id, { seen: caught + between(0, 8), caught, firstAt: at - 30 * DAY, bestMs: between(900, 4000), at }];
  }));
  town.eggs = { grants: [...new Set(dayKeys.map((d) => `farm:${d}`))].slice(-200), bought: { [DEVICES[0]]: 30 }, hatched: { [DEVICES[0]]: 180, [DEVICES[1]]: 40 }, rare: { [DEVICES[0]]: 175 } };
  town.owned = Object.fromEntries(LOOT.map((l) => [l.id, past()]));
  const worn = (kind: string) => LOOT.find((l) => (l as { kind: string }).kind === kind)?.id ?? null;
  town.look = { hat: worn('hat'), outfit: worn('outfit'), pet: worn('pet'), title: worn('title'), at: now - 5 * DAY };
  town.unlocks = Object.fromEntries([...ACHIEVEMENTS, ...TOWN_PROJECTS].map((a) => [a.id, past()]));
  const storyLinesAll = TOWN_STORIES.flatMap((e) => e.lines);
  const choiceLines = storyLinesAll.filter((l) => l.choices?.length);
  town.choices = Object.fromEntries(choiceLines.map((l) => [l.id, { o: pick(l.choices!).id, at: past() }]));
  const facts = new Set<string>([...TOWN_STORIES.flatMap((e) => e.learn ?? []), ...choiceLines.flatMap((l) => l.choices!.flatMap((c) => c.learn ?? []))]);
  town.facts = Object.fromEntries([...facts].map((f) => [f, past()]));
  const giftCounts = (scale: number) => Object.fromEntries(TOWN_GIFTS.map((g) => [g.id, { [DEVICES[0]]: scale }]));
  town.gifts = { bought: giftCounts(9), given: giftCounts(7) };
  town.typed = { [DEVICES[0]]: { n: 1400, ok: 930 }, [DEVICES[1]]: { n: 420, ok: 260 } };
  town.fines = { [DEVICES[0]]: 340 };
  town.days.sort();
  town.farmDays.sort();
  // through the parser once: it sorts ids and sets the way the app writes them
  const townMade = understood.length;
  put(KEYS.town, parseTownProgress(town), townMade, 'lines understood');

  // ── town-life ──
  let life = withProfile(emptyTownLife(), { gender: 'male', name: 'Minh', skin: PLAYER_SKINS[2], hair: PLAYER_HAIR[0], hairColor: PLAYER_HAIR_COLORS[3] }, start + DAY);
  // two courtships that ended, one marriage
  const [first, second, spouse] = ['friend', 'park', 'cafe'];
  for (const [who, from, steps] of [[first, start + 20 * DAY, ['dating', 'date1']], [second, start + 90 * DAY, ['dating', 'date1', 'date2']], [spouse, start + 180 * DAY, ['dating', 'date1', 'date2', 'date3', 'engaged', 'married']]] as const) {
    steps.forEach((step, i) => (life = withStep(life, who, step, from + i * 9 * DAY, 100 + i)));
  }
  for (const [name, gender, at] of [['Na', 'girl', now - 90 * DAY], ['Bin', 'boy', now - 30 * DAY]] as const) life = withKid(life, name, gender, at)?.life ?? life;
  for (const l of choiceLines.slice(0, 150)) life = withChoice(life, l.id, l.choices![0].id, past()).life;
  for (const day of dayKeys.slice(-40)) life = withTalked(life, day, 'spouse');
  for (const t of days) life = withSeen(life, localDay(t), t);
  put(KEYS.townLife, life, Object.keys(life.events).length, 'events');

  // ── cases, city, shifts, cafe, jobs ──
  const cases = { version: 1, done: Object.fromEntries(TOWN_CASES.map((c) => [c.id, Object.fromEntries(c.chapters.map((_, i) => [String(i), { at: past(), stars: between(1, 3) }]))])) };
  put(KEYS.townCases, cases, TOWN_CASES.reduce((n, c) => n + c.chapters.length, 0), 'chapters');

  const heardScenes = [...new Set(CITY_SCENES.concat(CITY_CHAPTERS).map((s) => s.id))];
  const city = { version: 1, first: start + 40 * DAY, heard: Object.fromEntries(heardScenes.map((id) => {
    const at = past();
    return [id, { at, best: between(1, 3), times: between(1, 4), last: Math.min(now, at + between(0, 30) * DAY) }];
  })) };
  put(KEYS.townCity, city, heardScenes.length, 'scenes heard');

  const shiftDays = dayKeys.slice(-60);
  const shifts = {
    version: 1,
    best: Object.fromEntries(CITY_SHIFTS.map((s) => [s.id, { score: between(80, 320), at: past() }])),
    last: Object.fromEntries(CITY_SHIFTS.map((s) => [s.id, { at: now - between(1, 9) * DAY, missed: [] as string[] }])),
    orders: Object.fromEntries(CITY_SHIFTS.flatMap((s) => (s as unknown as { orders: { id: string }[] }).orders.map((o) => {
      const n = between(1, 20);
      return [o.id, { n, ok: ri(n + 1) }];
    }))),
    days: Object.fromEntries(shiftDays.map((d) => [d, { [dev()]: Object.fromEntries(sample(CITY_SHIFTS, 2).map((s) => [s.id, { runs: between(1, 3), xu: between(1, 16) }])) }])),
  };
  put(KEYS.townShifts, shifts, Object.keys(shifts.orders).length, 'orders tallied');

  const cafeOrders = CAFE_ALL_ORDERS.map((o) => o.id);
  const cafe = {
    version: 1,
    best: { score: 412, at: now - 12 * DAY },
    skill: { v: 71.5, at: now - DAY },
    orders: Object.fromEntries(cafeOrders.map((id) => {
      const n = between(1, 25);
      return [id, { n, ok: ri(n + 1) }];
    })),
    visits: Object.fromEntries(sample(TOWN_PLACES.map((p) => p.id), 9).map((id) => [id, between(1, 60)])),
    days: Object.fromEntries(dayKeys.slice(-60).map((d) => [d, { [dev()]: { runs: between(1, 4), xu: between(1, 24), best: between(60, 400), bond: 1 } }])),
  };
  put(KEYS.townCafe, cafe, cafeOrders.length, 'orders tallied');

  let jobs = emptyTownJobs();
  for (const j of CITY_JOBS) {
    for (const at of times(between(1, 3))) jobs = recordJob(jobs, j.id, pick(['clean', 'clean', 'messy', 'broken'] as const), chance(0.3) ? ['asked'] : [], at);
  }
  put(KEYS.townJobs, jobs, Object.keys(jobs.done).length, 'jobs done');

  // ── story days: an hour or two of game time on each day played, per browser ──
  let ledger = emptyStoryLedger();
  for (const t of days) {
    const device = dev();
    for (let i = 0; i < between(1, 4); i++) {
      const real = t + i * GAME_DAY_MS - 4 * GAME_DAY_MS;
      ledger = withGameDay(ledger, device, Math.floor(real / GAME_DAY_MS), real);
    }
  }
  const gameDays = Object.values(ledger.dev).reduce((n, d) => n + Object.keys(d.at).length, 0);
  put(KEYS.storyDays, ledger, gameDays, 'game days');

  // ── mood notes, hideout, home, ear, CGs, situations ──
  const people = Object.keys(PERSONAS);
  let mood = emptyMoodNotes();
  for (const at of times(180)) {
    const kind = pick(['sorry', 'gift', 'talk'] as const);
    mood = withMoodNote(mood, { kind, who: pick(people.slice(0, 13)), at, o: kind === 'gift' ? pick(['loves', 'likes', 'dislikes']) : kind === 'talk' ? 'happy' : 'sorry' });
  }
  put(KEYS.townMood, mood, Object.keys(mood.notes).length, 'notes');

  put(KEYS.townHideout, { version: 1, bought: now - 120 * DAY, rested: now - DAY, upgrades: {} }, 1, 'object');
  const home = { version: 1, changedAt: now - 20 * DAY, wall: HOME_WALLS[1]?.id ?? '', floor: HOME_FLOORS[1]?.id ?? '', place: Object.fromEntries(HOME_ITEMS.map((h, i) => [h.id, { x: (i % 5) - 2, z: Math.floor(i / 5) - 1, r: i % 4 }])) };
  put(KEYS.townHome, home, HOME_ITEMS.length, 'placed things');

  const count = () => {
    const n = between(2, 12);
    return { n, ok: ri(n + 1) };
  };
  const townCount = () => {
    const c = count();
    return { ...c, wrong: 0, many: ri(c.n), slow: ri(c.n), ch: c.n * 333 };
  };
  const ear = {
    version: 1,
    met: Object.fromEntries([...CITY_JOBS.map((j) => j.id), ...Array.from({ length: 80 }, (_, i) => `dc-${i + 1}`)].map((id) => [id, past()])),
    devices: Object.fromEntries(DEVICES.map((d, i) => [d, Object.fromEntries(sample(dayKeys, i === 0 ? 260 : 100).sort().map((day) => [day, {
      browser: count(), clip: count(), lv: { '2': count() },
      town: { talk: townCount(), cafe: townCount() }, ph: { linking: count(), 'weak-form': count() },
    }]))])),
  };
  put(KEYS.townEar, ear, 360, 'device-days');

  const cg = { version: 1, seen: Object.fromEntries(sample(CGS.map((c) => c.id), Math.min(CGS.length, 60)).map((id) => [id, past()])) };
  put(KEYS.townCg, cg, Object.keys(cg.seen).length, 'CGs seen');

  let situations = parseSituations(null);
  for (const s of SITUATIONS) for (const at of times(between(1, 4))) situations = withFinished(situations, s.id, chance(0.3), at, 0).store;
  put(KEYS.situations, situations, Object.keys(situations.done).length, 'situations done');

  // ── chats ──
  const partners = people.slice(0, 15);
  let threads = parseThreads(null);
  let notes = parseNotes(null);
  let produced = parseProduced(null);
  const mistake = () => ({ wrong: pick(['go', 'a informations', 'more better', 'since two years']), right: pick(['went', 'some information', 'better', 'for two years']), cat: pick(MISTAKE_CATS), kind: 'error' as const, why: 'Chỗ này tiếng Anh dùng cách nói khác khi kể chuyện đã qua.' });
  partners.forEach((who, p) => {
    const msgs = times(60).map((at, i) => {
      const id = `m${p}-${i}-perf`;
      if (i % 2) return { id, at, from: 'them' as const, text: phrase(6, 26), ...(chance(0.3) ? { mood: 'happy' as const } : {}) };
      const text = phrase(4, 18);
      const review = chance(0.4) ? { fixed: phrase(4, 18), mistakes: [mistake()] } : undefined;
      return { id, at, from: 'me' as const, text, ...(review ? { review } : {}) };
    });
    threads = withMessages(threads, who, msgs);
  });
  put(KEYS.chatThreads, threads, partners.length * 60, 'messages (15 threads)');

  times(320).forEach((at, i) => {
    const text = phrase(5, 16);
    notes = withNote(notes, { id: `n-perf-${i}`, at, who: pick(partners), text, fixed: phrase(5, 16), mistakes: chance(0.9) ? [mistake()] : [], ...(chance(0.3) ? { back: [{ at: Math.min(now, at + 5 * DAY), ok: chance(0.6) }] } : {}) });
  });
  put(KEYS.writingNotes, notes, notes.notes.length, 'notes');

  let memory = parseMemory(null);
  let memoryNo = 0;
  for (const who of partners) {
    for (const at of times(14)) {
      memory = withTurnMemory(memory, who, [
        { kind: pick(['fact', 'feeling', 'thread'] as const), text: `The learner ${phrase(5, 12).toLowerCase()}`, weight: between(1, 3) as 1 | 2 | 3 },
        { kind: 'fact', text: `They mentioned ${phrase(4, 9).toLowerCase()}`, weight: 2 },
      ], phrase(30, 60), at, () => `k-perf-${memoryNo++}`, phrase(80, 150));
    }
    const note = memory.people[who].notes.find((n) => n.gone === undefined);
    if (note) memory = withNoteForgotten(memory, who, note.id, now - DAY);
  }
  put(KEYS.chatMemory, memory, Object.values(memory.people).reduce((n, x) => n + x.notes.length, 0), 'notes (incl. forgotten)');

  let turns = 0;
  for (const t of days) {
    for (let i = between(0, 6); i > 0; i--) {
      const [device, day, side] = [dev(), localDay(t), chance(0.75) ? ('text' as const) : ('face' as const)];
      produced = withTurn(produced, device, day, side, phrase(4, 18));
      produced = withVerdict(produced, device, day, side, chance(0.4) ? [mistake()] : []);
      turns++;
    }
  }
  put(KEYS.chatDays, produced, turns, 'turns');

  // ── review cards ──
  const statics = staticContentIds();
  const chunkIds = [...statics.chunkIds];
  const writeRefs = notes.notes.filter(cardWorthy).map((n) => n.id);
  const pool: string[] = [
    ...sample(SENTENCES, 340).map((s) => `dict:${s.id}`),
    ...custom.slice(0, 100).map((c) => `dict:${c.id}`),
    ...[...statics.pairSetIds].map((id) => `pair:${id}`),
    ...[...statics.lessonIds].map((id) => `lesson:${id}`),
    ...sample(wordIndex().all, 600).map((w) => w.id),
    ...sample(writeRefs, 120).map((id) => `write:${id}`),
    ...sample(mediaItems.flatMap((m) => Array.from({ length: m.progress.done.length }, (_, u) => `media:${m.id}:${u}`)), 500),
  ];
  pool.push(...sample(talkIds, Math.max(0, 2500 - pool.length)).map((id) => `talk:${id}`));
  const reviewIds = [...new Set(pool)].slice(0, 2500);
  // the 150 due now: among what Ôn tập itself serves (the game's lines are practised apart)
  const dueNow = new Set(sample(reviewIds.filter((id) => !id.startsWith('talk:') && !id.startsWith('write:')), 150));
  const card = (id: string, due: boolean) => {
    const interval = pick([0, 1, 3, 3, 7, 10, 16, 25, 40, 60, 95, 150, 240]);
    const at = due ? now - ri(5 * DAY) - 3600_000 : now + 3600_000 + ri(Math.max(1, interval) * DAY);
    const last = Math.min(now - between(1, 5) * DAY, at - interval * DAY);
    return { id, due: at, interval, ease: Math.round((1.6 + rnd() * 1.4) * 100) / 100, reps: interval ? between(1, 8) : 0, lapses: chance(0.25) ? between(1, 3) : 0, lastGrade: pick(['again', 'hard', 'good', 'good', 'good', 'easy'] as const), last: Math.round(last), born: Math.round(last - between(1, 90) * DAY), seenAt: Math.round(last) };
  };
  const review = emptyReviewStore(now);
  for (const id of reviewIds) review.cards[id] = { ...card(id, dueNow.has(id)), ...(chance(0.02) && !dueNow.has(id) ? { suspended: true as const } : {}) };
  review.since = start;
  put(KEYS.review, review, reviewIds.length, 'cards');

  const drillCards = sample(chunkIds, Math.floor(chunkIds.length * 0.9));
  const drillDue = new Set(sample(drillCards, 25));
  const drill = {
    version: 1,
    newPerDay: 10,
    newPerDayAt: start + DAY,
    cards: Object.fromEntries(drillCards.map((id) => {
      const { last: _last, born: _born, seenAt: _seen, ...state } = card(id, drillDue.has(id));
      return [id, state];
    })),
    daily: { day: localDay(now), newIntroduced: 0, extraNew: 0, reviews: 0, studiedIds: [] },
  };
  put(KEYS.drill, drill, drillCards.length, 'cards');

  // ── write the strings, then read every one back through the app's own parser ──
  const dump: Record<string, string> = {};
  for (const [key, value] of Object.entries(data)) dump[STORAGE_PREFIX + key] = JSON.stringify(value);
  window.localStorage.clear();
  for (const [k, v] of Object.entries(dump)) window.localStorage.setItem(k, v);

  const problems: string[] = [];
  const read = (key: string): unknown => JSON.parse(dump[STORAGE_PREFIX + key]);
  const size = (o: object) => Object.keys(o).length;
  const sum = <T,>(o: Record<string, T>, f: (x: T) => number) => Object.values(o).reduce((n, x) => n + f(x), 0);
  /** Per key: the parsed value and how many entries it kept. */
  const parsers: Record<string, () => [unknown, number]> = {
    [KEYS.settings]: () => { reloadSettings(); return [getSettings(), 1]; },
    [KEYS.onboarding]: () => [read(KEYS.onboarding), 1],
    [KEYS.deviceId]: () => [read(KEYS.deviceId), 1],
    [KEYS.customSentences]: () => { const v = sanitizeCustom(read(KEYS.customSentences)); return [v, v.length]; },
    [KEYS.stats]: () => { const v = loadStats(); return [v, v.attempts.length]; },
    [KEYS.history]: () => { const v = parseHistory(read(KEYS.history)); return [v, sum(v.devices, size)]; },
    [KEYS.dictation]: () => { const v = sanitizeDictation(read(KEYS.dictation)); return [v, size(v)]; },
    [KEYS.lessons]: () => { const v = loadLessonProgress(); return [v, size(v)]; },
    [KEYS.pairs]: () => { const v = sanitizePairs(read(KEYS.pairs)); return [v, size(v.items) + size(v.sets)]; },
    [KEYS.shadowing]: () => { const v = sanitizeShadowing(read(KEYS.shadowing)); return [v, size(v)]; },
    [KEYS.media]: () => { const v = sanitizeLibrary(read(KEYS.media)); return [v, v.items.reduce((n, i) => n + i.units.length, 0)]; },
    [KEYS.listeningLog]: () => { const v = parseListeningLog(read(KEYS.listeningLog)); return [{ version: 1, entries: v }, v.length]; },
    [KEYS.checkups]: () => { const v = parseCheckups(read(KEYS.checkups)); return [{ version: 1, results: v }, v.length]; },
    [KEYS.weekly]: () => { const v = parseWeekly(read(KEYS.weekly)); return [v, size(v.weeks)]; },
    [KEYS.town]: () => { const v = parseTownProgress(read(KEYS.town)); return [v, size(v.lines)]; },
    [KEYS.townLife]: () => { const v = parseTownLife(read(KEYS.townLife)); return [v, size(v.events)]; },
    [KEYS.townCases]: () => { const v = parseTownCases(read(KEYS.townCases)); return [v, sum(v.done, size)]; },
    [KEYS.townCity]: () => { const v = parseTownCity(read(KEYS.townCity)); return [v, size(v.heard)]; },
    [KEYS.townShifts]: () => { const v = parseTownShifts(read(KEYS.townShifts)); return [v, size(v.orders)]; },
    [KEYS.townCafe]: () => { const v = parseTownCafe(read(KEYS.townCafe)); return [v, size(v.orders)]; },
    [KEYS.townJobs]: () => { const v = parseTownJobs(read(KEYS.townJobs)); return [v, size(v.done)]; },
    [KEYS.storyDays]: () => { const v = parseStoryLedger(read(KEYS.storyDays)); return [v, sum(v.dev, (d) => size(d.at))]; },
    [KEYS.townMood]: () => { const v = parseMoodNotes(read(KEYS.townMood)); return [v, size(v.notes)]; },
    [KEYS.townHideout]: () => [parseTownHideout(read(KEYS.townHideout)), 1],
    [KEYS.townHome]: () => { const v = parseTownHome(read(KEYS.townHome)); return [v, size(v.place)]; },
    [KEYS.townEar]: () => { const v = parseGameEar(read(KEYS.townEar)); return [v, sum(v.devices, size)]; },
    [KEYS.townCg]: () => { const v = parseTownCg(read(KEYS.townCg)); return [v, size(v.seen)]; },
    [KEYS.situations]: () => { const v = parseSituations(read(KEYS.situations)); return [v, size(v.done)]; },
    [KEYS.chatThreads]: () => { const v = parseThreads(read(KEYS.chatThreads)); return [v, sum(v.threads, (t) => t.msgs.length)]; },
    [KEYS.writingNotes]: () => { const v = parseNotes(read(KEYS.writingNotes)); return [v, v.notes.length]; },
    [KEYS.chatMemory]: () => { const v = parseMemory(read(KEYS.chatMemory)); return [v, sum(v.people, (x) => x.notes.length)]; },
    [KEYS.chatDays]: () => { const v = parseProduced(read(KEYS.chatDays)); return [v, sum(v.devices, (d) => sum(d, (x) => (x.text?.n ?? 0) + (x.face?.n ?? 0)))]; },
    [KEYS.review]: () => {
      const v = parseReviewStore(read(KEYS.review), now);
      const catalog = buildCatalog({ ...statics, storyLineIds: new Set(talkIds), customSentenceIds: new Set(custom.map((c) => c.id)), media: new Map(mediaItems.map((m) => [m.id, m.units.length])), writeRefs: new Set(writeRefs) });
      const orphans = Object.keys(v.cards).filter((id) => !parseCardId(id) || !catalog.has(id as `dict:${string}`));
      if (orphans.length) problems.push(`review-cards: ${orphans.length} cards without content, e.g. ${orphans.slice(0, 5).join(' ')}`);
      return [v, size(v.cards)];
    },
    [KEYS.drill]: () => { const v = parseDrillStore(read(KEYS.drill), now); return [v, size(v.cards)]; },
  };

  /** Equal JSON whatever the order of keys. */
  const canon = (v: unknown) => JSON.stringify(v, (_k, x: unknown) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : x));
  const rows: Row[] = Object.entries(made).map(([key, m]) => {
    const [parsed, kept] = parsers[key]();
    if (canon(parsed) !== canon(data[key])) problems.push(`${key}: the parser changes the value${DEVICE_LOCAL_KEYS.has(key) ? ' (device-local)' : ''}`);
    if (kept !== m.n) problems.push(`${key}: made ${m.n}, kept ${kept}`);
    return { key, kB: dump[STORAGE_PREFIX + key].length / 1000, made: m.n, kept, what: m.what };
  });
  rows.sort((a, b) => b.kB - a.kB);
  return { dump, rows, problems };
}
