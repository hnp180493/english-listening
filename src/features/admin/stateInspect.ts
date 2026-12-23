// "Rà trạng thái một người" (admin, `?state=<id>`; owner, 2026-12-18: why did Zoe's chat say "dating" after a break-up,
// why did the guide send him to a Max who refused him). Pure: one person's state worked out from the stored data with the
// game's OWN functions (never a copy of their rules), so what it says is what the game does. Read only: nothing here
// writes, and the data is handed in (./stateSource reads the real storage or the sandbox's, whichever is asked for).
//
// The view model is plain data with Vietnamese text (`tl` for what carries a value, so the English mode has it too).

import { chatSystem, type ChatRelation } from '../../core/chat/prompt';
import { memoryForPrompt } from '../../core/chat/send';
import { liveMemory, memoryOf, type ChatMemory } from '../../core/chat/memory';
import type { ChatThreads } from '../../core/chat/types';
import { saidAt, threadOf } from '../../core/chat/threads';
import { clockMinutes, GAME_DAY_MS } from '../../core/town/clockMath';
import { affectionTarget, declineOf, declineUntil, type DeclineWhy } from '../../core/town/affection';
import { heartCap } from '../../core/town/drama';
import { episodeBlock, blockOverview, type EpisodeBlock } from '../../core/town/episodeBlock';
import { friendTitle, friendView, withHeartCap } from '../../core/town/friendship';
import { aheadAt, gameDayNumber, heldShift, shownAt, storedHeldAt, type Shift } from '../../core/town/gameClock';
import { eventId, relationsOf, type LifeEvent, type TownLife, type Union } from '../../core/town/life';
import { AGAIN_AFTER_DAYS, bruised, CODE, D3_DAYS, d3Pending, exposedOther, leftOverExposure, MAX, maxAgainWait, maxClosedDaysLeft, maxShopNow, nameOfPerson, s8Facts, SHOP_CLOSED_AFTER_S8, ZOE, type MaxClock } from '../../core/town/maxDrama';
import { moodCauses, personMood, type MoodCause, type PersonMood } from '../../core/town/mood';
import type { MoodNotes } from '../../core/town/moodNotes';
import { townOverview } from '../../core/town/overview';
import type { TownProgress } from '../../core/town/progress';
import { marriedLife } from '../../core/town/romance';
import { ledgerClock, setStoryClock, storyClock, type StoryLedger } from '../../core/town/storyClock';
import { tl, tr } from '../../i18n';
import { buildChatContext, chatName, whenLine, type ContextEnv, type HeardInCity } from '../chat/context';
import { suggestedPlace } from '../town/shellModel';

// ───────────────────────── the input ─────────────────────────

/** This browser's game clock as stored (the shift of a sleep, the time talks held back). */
export interface GameClockRaw {
  shift: Shift | null;
  /** Real ms the clock stood still for talks and for being away, up to the last save (`gameTimeOf` adds the time shut since). */
  heldTotal: number;
  /** The game's day that is day 1 on this machine (null: not set yet). */
  dayBase: number | null;
  /** The real time the page was closed / last beat while open. */
  awayFrom: number | null;
  seen: number | null;
  /** The real time of the last save, and whether that page was in the town (its clock running). */
  at?: number | null;
  town?: boolean;
}

export interface StateInput {
  who: string;
  /** Real now. */
  now: number;
  source: 'real' | 'sandbox';
  life: TownLife;
  progress: TownProgress;
  threads: ChatThreads;
  notes: MoodNotes;
  /** The Westbay scenes heard and jobs done. */
  heard?: HeardInCity;
  memory: ChatMemory;
  /** The game's time each event was first seen on this machine (max-stamps). */
  stamps: Readonly<Record<string, number>>;
  clock: GameClockRaw;
  /** The game days of the data asked for (null / left out: the running app's own, whose story clock is in use). */
  story?: StoryLedger | null;
  /** When this device last synced with the account (null: never / not signed in). */
  lastSyncAt: number | null;
}

/** The game's time now and its day number, from the stored clock (what `gameNow` / `gameDay` would say there). */
export function gameTimeOf(c: GameClockRaw, real: number): { game: number; day: number; hour: string; held: number } {
  const held = storedHeldAt({ total: c.heldTotal, awayFrom: c.awayFrom, seen: c.seen, at: c.at, town: c.town }, real);
  const game = shownAt(real, heldShift(c.shift, held)) - held;
  const base = c.dayBase ?? Math.floor(game / GAME_DAY_MS) - gameDayNumber(c.shift) + 1;
  const m = Math.floor(clockMinutes(game));
  return { game, day: 1 + Math.floor(game / GAME_DAY_MS) - base, hour: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, held };
}

/** Max's drama's clock on stored stamps: an event never stamped counts as seen just now (so its wait has not begun). */
export function stampClock(stamps: Readonly<Record<string, number>>, game: number): MaxClock {
  const seenAt = (e: LifeEvent): number => stamps[eventId(e.kind, e.who, e.at)] ?? game;
  return { game, seenAt, since: (e) => Math.max(0, game - seenAt(e)) };
}

// ───────────────────────── the view model ─────────────────────────

export type RelationNow = ChatRelation;

export interface HistoryRow {
  at: number;
  /** The event's kind (or the drama's code), in words. */
  what: string;
  /** Who / why / how, in words ('' when the book says nothing more). */
  detail: string;
  /** The game day it was first seen on this machine (null: not stamped). */
  gameDay: number | null;
  /** Whole game days since then (null: not stamped). */
  daysAgo: number | null;
}

export interface UnionRow {
  who: string;
  name: string;
  start: number;
  stage: Union['stage'];
  /** Who ended it and how ('' while it goes on). */
  ended: string;
  /** Why, as the break-up scene recorded it ('' when none). */
  why: string;
}

export interface WindowRow {
  id: 'shop' | 'distance' | 'ultimatum' | 'again' | 'left' | 'apart' | 'bruise';
  text: string;
  /** Whole game days left (null: ends with something the learner does, or it is not a wait). */
  days: number | null;
}

export interface GuideView {
  /** Why this person's episodes are not offered now (null: they are). */
  block: EpisodeBlock | null;
  /** Who the guide / the main button points at now (a resident's name, '' when nobody). */
  points: string;
  /** Who it would point at with no block on anybody. */
  without: string;
  /** The next episode of this person: title and mode ('' when none). */
  next: string;
}

export interface MoodView {
  mood: PersonMood;
  /** Everything that sets their mood, what they feel most first. */
  causes: { cause: MoodCause; label: string }[];
  /** The few notes stored for them (sorry, gifts, the admin's set). */
  notes: { at: number; text: string }[];
}

export interface StateView {
  who: string;
  name: string;
  source: 'real' | 'sandbox';
  relation: RelationNow;
  relationText: string;
  /** Every union with this person, oldest first. */
  unions: UnionRow[];
  /** Every event of the book about them, newest first (at most 60). */
  history: HistoryRow[];
  hearts: { hearts: number; gold: number; points: number; title: string; cap: number | null; uncappedHearts: number };
  affection: { stage: string; hugRefused: string };
  windows: WindowRow[];
  guide: GuideView;
  mood: MoodView;
  chat: {
    summary: { text: string; at: number } | null;
    story: { text: string; at: number } | null;
    notes: { ref: string; kind: string; text: string; at: number; up: number; weight: number }[];
    /** The system prompt's "what you share" section, exactly as it would be sent now. */
    facts: string;
    /** The texts kept for this person and when the last one was. */
    texts: number;
    lastText: number | null;
  };
  clock: { game: number; day: number; hour: string; heldTotal: number; sleepDays: number; slept: boolean; awayFrom: number | null; stamped: number; unstamped: number };
  sync: { lastSyncAt: number | null };
}

// ───────────────────────── words ─────────────────────────

const KIND_WORDS: Readonly<Record<string, string>> = {
  dating: 'Bắt đầu hẹn hò',
  date1: 'Buổi hẹn 1',
  date2: 'Buổi hẹn 2',
  date3: 'Buổi hẹn 3',
  engaged: 'Đính hôn',
  married: 'Kết hôn',
  'broke-up': 'Đã chia tay',
  quarrel: 'Cãi nhau',
  cold: 'Lạnh nhạt',
  apology: 'Lời xin lỗi',
  kept: 'Đến hẹn',
  missed: 'Lỡ hẹn',
  jealous: 'Ghen',
  'talked-out': 'Nói chuyện hết ghen',
  birthday: 'Sinh nhật',
  anniversary: 'Kỷ niệm cưới',
  separated: 'Ở riêng',
  mediation: 'Hòa giải',
  filed: 'Nộp đơn ly hôn',
  withdrawn: 'Rút đơn',
  reconcile: 'Làm bạn lại',
  confronted: 'Đối chất',
  scene: 'Cảnh đã xem',
  parted: 'Chia tay êm',
};

const SCENE_WORDS: Readonly<Record<string, string>> = {
  [CODE.told]: 'Zoe biết chuyện (3 ngày để chấm dứt với người kia)',
  [CODE.a2]: 'Hứa nói với Zoe trực tiếp tối nay',
  [CODE.a2n]: 'Hứa nói với Zoe tối mai',
  [CODE.a2Met]: 'Đã gặp Zoe như hứa',
  [CODE.a2Missed]: 'Lỡ cuộc hẹn với Zoe',
  [CODE.d3Kept]: 'Đã chấm dứt với người kia đúng hạn',
  [CODE.d3Broke]: 'Quá hạn ba ngày',
  [CODE.left]: 'Zoe bỏ đi sau cảnh ngoài phố',
};

const BREAK_WHY: Readonly<Record<string, string>> = { a: 'không hợp nhau', b: 'hay cãi nhau', c: 'có người khác' };
const LEAVE_WORDS: Readonly<Record<string, string>> = { kind: 'chia tay tử tế', friends: 'vẫn làm bạn', quiet: 'lặng lẽ' };

const RELATION_WORDS: Readonly<Record<RelationNow, string>> = {
  none: 'Chưa là người yêu',
  dating: 'Đang hẹn hò',
  engaged: 'Đã đính hôn',
  married: 'Đã kết hôn',
  separated: 'Ở riêng (kết hôn nhưng tách ra)',
  ex: 'Người yêu cũ (đã kết thúc)',
};

const DECLINE_WORDS: Readonly<Record<DeclineWhy, string>> = {
  apart: 'đang ở riêng',
  filing: 'đơn ly hôn đang chờ',
  quarrel: 'còn cãi nhau chưa nói xong',
  cold: 'còn giận, chưa làm lành',
  cool: 'thấy bị bỏ bê',
  distance: 'cần giữ khoảng cách vài ngày',
  texts: 'giận vì tin nhắn',
};

const MOOD_WHY_WORDS: Readonly<Record<string, string>> = {
  'filing-you': 'bạn nộp đơn ly hôn',
  'filing-them': 'họ nộp đơn ly hôn',
  apart: 'đang ở riêng',
  missed: 'bạn lỡ hẹn',
  neglect: 'bị bỏ bê nhiều ngày',
  quarrel: 'cãi nhau chưa nói xong',
  home: 'chuyện ở nhà bạn',
  'bad-date': 'buổi hẹn kết thúc không vui',
  'jealous-gift': 'ghen vì món quà bạn tặng người khác',
  'jealous-outing': 'ghen vì chuyến đi bạn rủ người khác',
  'jealous-two': 'ghen vì bạn hẹn hò nhiều người',
  confronted: 'cảnh đối chất',
  texts: 'tin nhắn',
  'left-by-you': 'bạn vừa chia tay',
  'left-by-them': 'họ vừa chia tay',
  cool: 'thấy bị bỏ bê',
  away: 'lâu không gặp',
  'friend-sad': 'bạn bè buồn',
  'friend-side': 'chuyện của người bạn khác',
  together: 'đang bên nhau',
  engaged: 'vừa đính hôn',
  wedding: 'ngày cưới',
  'made-up': 'vừa làm lành',
  'took-back': 'quay lại với nhau',
  date: 'vừa có buổi hẹn',
  kept: 'bạn đến hẹn',
  birthday: 'sinh nhật',
  'gift-loved': 'rất thích món quà',
  'gift-liked': 'thích món quà',
  'gift-bad': 'không thích món quà',
  'warm-texts': 'tin nhắn ấm áp',
  'sad-texts': 'tin nhắn buồn',
  'worried-texts': 'tin nhắn làm lo',
  'sorry-texts': 'tin nhắn xin lỗi',
  hug: 'cái ôm hôm nay',
  admin: 'admin đặt',
};

const STAGE_WORDS: Readonly<Record<string, string>> = { dating: 'đang hẹn hò', engaged: 'đã đính hôn', married: 'đã kết hôn', separated: 'ở riêng' };

export const declineWord = (d: DeclineWhy): string => DECLINE_WORDS[d];

function relationOf(u: Union | null): RelationNow {
  if (!u) return 'none';
  return u.stage === 'over' ? 'ex' : u.stage;
}

const wholeDays = (ms: number): number => Math.max(1, Math.ceil(ms / GAME_DAY_MS));

// ───────────────────────── the pieces ─────────────────────────

function eventWords(e: LifeEvent): { what: string; detail: string } {
  if (e.kind === 'scene' && e.o && SCENE_WORDS[e.o]) return { what: SCENE_WORDS[e.o], detail: e.other ? nameOfPerson(e.other) : '' };
  const what = KIND_WORDS[e.kind] ?? e.kind;
  const parts: string[] = [];
  if (e.kind === 'broke-up') {
    parts.push(e.o === 'them' ? tl`do họ chia tay` : tl`do bạn chia tay`);
    if (e.why) parts.push(tl`lý do: ${BREAK_WHY[e.why]}`);
    if (e.leave) parts.push(tr(LEAVE_WORDS[e.leave]));
  } else if (e.kind === 'filed') parts.push(e.o === 'them' ? tl`họ nộp đơn` : tl`bạn nộp đơn`);
  else if (e.kind === 'scene' && e.o) parts.push(e.o);
  else if (e.kind === 'jealous' || e.kind === 'talked-out') {
    if (e.other) parts.push(nameOfPerson(e.other));
    if (e.o) parts.push(e.o);
  } else {
    if (e.o) parts.push(e.o);
    if (e.other) parts.push(nameOfPerson(e.other));
    if (e.ok !== undefined && (e.kind === 'quarrel' || e.kind === 'mediation' || e.kind === 'confronted' || e.kind === 'birthday')) parts.push(e.ok ? tl`ổn` : tl`không ổn`);
  }
  return { what, detail: parts.join(' · ') };
}

/** Which events belong to a person's page: their own, and for Max the drama written in Zoe's book. */
function eventsAbout(life: TownLife, who: string): LifeEvent[] {
  const own = Object.values(life.events).filter((e) => e.who === who);
  if (who !== MAX) return own;
  const drama = Object.values(life.events).filter((e) => e.who === ZOE && e.kind === 'scene' && !!e.o && (e.o.startsWith('cinema-max') || e.o.startsWith('max-') || e.o === CODE.left));
  return [...own, ...drama];
}

function unionRows(life: TownLife, who: string, now: number): UnionRow[] {
  return relationsOf(life, now)
    .unions.filter((u) => u.who === who)
    .map((u) => {
      const ev = u.ended ? Object.values(life.events).find((e) => e.kind === 'broke-up' && e.who === who && e.at === u.ended!.at) : undefined;
      const ended = u.ended ? (u.ended.by === 'them' ? (u.ended.how === 'divorced' ? 'họ ly hôn' : 'họ chia tay') : u.ended.how === 'divorced' ? 'bạn ly hôn' : 'bạn chia tay') : '';
      const leave = ev?.leave ? ` (${tr(LEAVE_WORDS[ev.leave])})` : '';
      return {
        who: u.who,
        name: chatName(u.who) || u.who,
        start: u.start,
        stage: u.stage,
        ended: u.ended ? `${tr(ended)}${leave}` : '',
        why: ev?.why ? BREAK_WHY[ev.why] : '',
      };
    });
}

function windowsOf(life: TownLife, who: string, now: number, clock: MaxClock, decline: DeclineWhy | null): WindowRow[] {
  const out: WindowRow[] = [];
  if (who === MAX) {
    const shop = maxShopNow(life, now, clock);
    if (shop.kind === 'closed') {
      const left = maxClosedDaysLeft(life, clock);
      const s8 = s8Facts(life);
      out.push(
        left === null
          ? { id: 'shop', days: null, text: tl`Cửa hàng của Max đóng: chờ tới khi bạn đi hết các buổi hẹn với Zoe (không tính theo ngày).` }
          : { id: 'shop', days: wholeDays(left), text: tl`Cửa hàng của Max đóng sau cảnh ngoài phố (${s8?.hit ? SHOP_CLOSED_AFTER_S8.hit : SHOP_CLOSED_AFTER_S8.soft} ngày game): còn ${wholeDays(left)} ngày.` },
      );
    } else if (shop.kind === 'play') out.push({ id: 'shop', days: null, text: tl`Max đang chờ bạn bằng một cảnh (${shop.scene}): cửa hàng mở, nhưng mở ra là vào cảnh đó.` });
    if (bruised(life, clock)) out.push({ id: 'bruise', days: null, text: tl`Mặt bạn còn vết bầm (mờ dần trong 3,5 ngày game).` });
  }
  if (who === ZOE) {
    const told = d3Pending(life);
    if (told) {
      const left = Math.max(0, D3_DAYS - Math.floor(clock.since(told) / GAME_DAY_MS));
      out.push({ id: 'ultimatum', days: left, text: tl`Zoe cho ${D3_DAYS} ngày để chấm dứt với ${told.other ? nameOfPerson(told.other) : 'người kia'}: còn ${left} ngày.` });
    }
    const again = maxAgainWait(life, now, clock);
    if (again) out.push({ id: 'again', days: null, text: tl`${again} (chờ ${AGAIN_AFTER_DAYS} ngày game sau khi Zoe bỏ đi).` });
    else if (leftOverExposure(life)) out.push({ id: 'left', days: null, text: tl`Zoe đã bỏ đi sau cảnh ngoài phố vì ${exposedOther(life) ? nameOfPerson(exposedOther(life)!) : 'người kia'}; đường quay lại là cảnh "again".` });
  }
  if (decline === 'distance') {
    const d = declineUntil(life, who, 'distance', now);
    out.push({ id: 'distance', days: typeof d === 'number' ? d : null, text: tl`Cần giữ khoảng cách (sau cảnh đối chất): còn ${typeof d === 'number' ? d : '?'} ngày.` });
  } else if (decline === 'apart') out.push({ id: 'apart', days: null, text: tl`Đang ở riêng: không ôm, không hôn.` });
  return out;
}

function declineFor(life: TownLife, who: string, now: number, threads: ChatThreads, notes: MoodNotes, progress: TownProgress): DeclineWhy | null {
  return personMood({ who, now, life, married: marriedLife(life, now), threads, notes, hearts: friendView(progress, who).hearts, progress }).decline;
}

function guideOf(i: StateInput, clock: MaxClock): GuideView {
  const raw = townOverview(i.progress, i.now, 'inspector');
  const blockOf = (id: string): EpisodeBlock | null => {
    const why = declineFor(i.life, id, i.now, i.threads, i.notes, i.progress);
    return episodeBlock(i.life, id, i.now, clock, why, why === 'distance' ? Number(declineUntil(i.life, id, why, i.now)) : null);
  };
  const blocked = blockOverview(raw, blockOf);
  const sug = suggestedPlace(blocked.places);
  const sugRaw = suggestedPlace(raw.places);
  const ep = raw.places.find((p) => p.place.id === i.who)?.episode;
  return {
    block: blockOf(i.who),
    points: sug?.place.resident ?? '',
    without: sugRaw?.place.resident ?? '',
    next: ep ? `${ep.title} (${ep.mode})` : '',
  };
}

function moodOf(i: StateInput): MoodView {
  const input = { who: i.who, now: i.now, life: i.life, married: marriedLife(i.life, i.now), threads: i.threads, notes: i.notes, hearts: friendView(i.progress, i.who).hearts, progress: i.progress };
  const causes = moodCauses(input).map((cause) => ({ cause, label: MOOD_WHY_WORDS[cause.why] ?? cause.why }));
  const notes = Object.values(i.notes.notes)
    .filter((n) => n.who === i.who)
    .sort((a, b) => b.at - a.at)
    .slice(0, 12)
    .map((n) => ({ at: n.at, text: `${n.kind}: ${n.o}` }));
  return { mood: personMood(input), causes, notes };
}

/** The "what you share" section of the chat prompt, cut from the whole system prompt (null: this person cannot be texted). */
export function factsSection(system: string): string {
  const from = system.indexOf('WHAT YOU SHARE:');
  if (from < 0) return '';
  const to = system.indexOf('\nHOW YOU TEXT:', from);
  return system.slice(from, to < 0 ? undefined : to).trim();
}

// ───────────────────────── explain ─────────────────────────

/** Everything the inspector shows about one person, on the story's days of the data asked for. Read only. */
export function explainPerson(i: StateInput): StateView {
  if (!i.story) return explain(i);
  // the rules read one clock, the running app's: theirs is lent to them for this (synchronous) reading only
  const running = storyClock();
  setStoryClock(ledgerClock(i.story));
  try {
    return explain(i);
  } finally {
    setStoryClock(running);
  }
}

function explain(i: StateInput): StateView {
  const { life, now, who } = i;
  const time = gameTimeOf(i.clock, now);
  const clock = stampClock(i.stamps, time.game);
  const rel = relationsOf(life, now);
  const unions = rel.unions.filter((u) => u.who === who);
  const union = unions.length ? unions[unions.length - 1] : null;
  const relation = relationOf(union);

  const history: HistoryRow[] = eventsAbout(life, who)
    .sort((a, b) => b.at - a.at)
    .slice(0, 60)
    .map((e) => {
      const stamp = i.stamps[eventId(e.kind, e.who, e.at)];
      const w = eventWords(e);
      return { at: e.at, ...w, gameDay: stamp === undefined ? null : 1 + Math.floor(stamp / GAME_DAY_MS) - (i.clock.dayBase ?? Math.floor(time.game / GAME_DAY_MS) - time.day + 1), daysAgo: stamp === undefined ? null : Math.floor(Math.max(0, time.game - stamp) / GAME_DAY_MS) };
    });

  // hearts: with the ex's cap (what the game shows) and without
  const cap = heartCap(life, who, now);
  const shown = withHeartCap((id, at) => heartCap(life, id, at), () => friendView(i.progress, who));
  const uncapped = withHeartCap(() => null, () => friendView(i.progress, who));
  const target = affectionTarget(life, who, now);
  const decline = withHeartCap((id, at) => heartCap(life, id, at), () => declineFor(life, who, now, i.threads, i.notes, i.progress));
  const hugWhy = target && target.kind === 'partner' ? declineOf(life, target, 'hug', now, marriedLife(life, now), decline === 'texts') : null;

  const env: ContextEnv = { clock, threads: i.threads, notes: i.notes, heard: i.heard };
  const ctx = withHeartCap(
    (id, at) => heartCap(life, id, at),
    () => buildChatContext(who, i.progress, life, now, env),
  );
  const mem = memoryOf(i.memory, who);
  // the part of the day too is that of the stored clock (buildChatContext reads the running one)
  const withMem = ctx ? { ...ctx, when: whenLine(now, time.game), memory: memoryForPrompt(mem, ctx.since, now) } : null;
  const thread = threadOf(i.threads, who);
  const lastText = thread.msgs.length ? saidAt(thread.msgs[thread.msgs.length - 1]) : null;

  const guide = withHeartCap((id, at) => heartCap(life, id, at), () => guideOf(i, clock));

  return {
    who,
    name: chatName(who) || who,
    source: i.source,
    relation,
    relationText: RELATION_WORDS[relation],
    unions: unionRows(life, who, now),
    history,
    hearts: { hearts: shown.hearts, gold: shown.gold, points: Math.round(shown.points), title: friendTitle(shown.hearts), cap, uncappedHearts: uncapped.hearts },
    affection: {
      stage: target ? (target.kind === 'partner' ? (STAGE_WORDS[target.stage] ?? target.stage) : tl`con của bạn`) : relation === 'ex' ? tl`người yêu cũ: không có ôm hôn` : tl`không (chưa là người yêu)`,
      hugRefused: hugWhy ? DECLINE_WORDS[hugWhy] : '',
    },
    windows: windowsOf(life, who, now, clock, decline),
    guide,
    mood: moodOf(i),
    chat: {
      summary: mem.summary,
      story: mem.story,
      notes: liveMemory(mem).map((n, k) => ({ ref: `#${k + 1}`, kind: n.kind, text: n.text, at: n.at, up: n.up, weight: n.weight })),
      facts: withMem ? factsSection(chatSystem(withMem)) : '',
      texts: thread.msgs.length,
      lastText,
    },
    clock: {
      game: time.game,
      day: time.day,
      hour: time.hour,
      heldTotal: time.held,
      sleepDays: i.clock.shift?.days ?? 0,
      slept: aheadAt(now, heldShift(i.clock.shift, time.held)) > 0,
      awayFrom: i.clock.awayFrom,
      stamped: Object.keys(i.stamps).length,
      unstamped: Object.values(life.events).filter((e) => (e.kind === 'dating' || e.kind === 'scene' || e.kind === 'broke-up') && i.stamps[eventId(e.kind, e.who, e.at)] === undefined).length,
    },
    sync: { lastSyncAt: i.lastSyncAt },
  };
}
