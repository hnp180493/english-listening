// What there is to do, as quests to follow (owner, 2026-11-26: "hướng dẫn làm nhiệm vụ như GTA"): the one followed
// shows in a card at the top of the stage with how far it is, the stage draws its way on the ground and an arrow to
// it (StageProps.guide); the card opens the list of all of them. Pure: the town's from its overview, the city's from
// its scenes, long stories, get-togethers and shifts. Titles never give a city scene's answers away (a city scene's
// title shows only once it is heard: core/town/cityTypes.ts).

import type { CityEvent, CityScene, CitySeason } from '../../core/town/cityTypes';
import type { PlaceView } from '../../core/town/overview';
import type { ShiftDef } from '../../core/town/shiftTypes';
import { tl, tr } from '../../i18n';
import type { PlaceId } from '../../data/townWorld';
import type { TravelTarget } from './engine/stage';
import { homeSetting, settingWord } from './streetModel';
import { TOWN_PLACES } from '../../data/town';
import { episodeWaitingForFriend, episodeWaitingForHome } from '../../core/town/episodes';
import type { TownProgress } from '../../core/town/progress';
import { friendHearts } from '../../core/town/friendship';
import { blockText } from './blockText';

export interface Quest {
  /** Stable while it is the same thing to do (the followed one is kept by it). */
  id: string;
  /** What kind of thing it is, one or two words ("Truyện", "Nghe lại", "Truyện dài", "Ca làm", "Sự kiện"). */
  tag: string;
  /** What to do, short. */
  title: string;
  /** Where, or the step: one line. */
  step: string;
  /** A re-listen that has come due: the tracker shows a dot for it (no pop-up, no story beat). */
  due?: boolean;
  /** Where the stage guides to; null = nothing to walk to (it happens elsewhere). */
  target: TravelTarget | null;
  /** Seconds to get there in (a main story chapter: the card counts down; late only starts the clock again). */
  rush?: number;
}

/**
 * The town's quests: every resident with an episode waiting (a re-listen that is due first, then the lowest episode
 * number), the suggested one (the main button's) at the top.
 */
/** The town's games that make a quest today (TownPage reads them from their stores). */
export interface TownJobs {
  /** A café shift still pays today. */
  cafe: boolean;
  /** An order of Emma's in hand (who it is for is the puzzle: never named here). */
  carrying: boolean;
  /** Orders Emma still has today. */
  deliveries: number;
  /** Today's chapter of a case, if one is open. */
  caseToday: { title: string; n: number } | null;
}

/** A re-listen's quest: practice the learner may ignore (QuestTracker folds them into one row). */
export const isPractice = (q: Pick<Quest, 'id'>): boolean => q.id.startsWith('relisten:');

/** A re-listen that has come due (core/town/episodes dueRelisten): practice, never the story's next step. */
export interface DueRelisten {
  placeId: string;
  order: number;
  title: string;
}

export function townQuests(
  places: readonly PlaceView[],
  suggested: string | null,
  story: { id: string; at: string; title: string; n: number; main: boolean } | null = null,
  jobs: TownJobs | null = null,
  relistens: readonly DueRelisten[] = [],
): Quest[] {
  const out: (Quest & { rank: number })[] = [];
  // the games of the day, after the suggested episode
  if (jobs?.carrying) out.push({ id: 'job:carry', tag: tr('Giao hàng'), title: tr('Giao đơn của Emma'), step: tr('Nghe lại lời Emma dặn để biết giao cho ai'), target: null, rank: 50 });
  else if (jobs && jobs.deliveries > 0)
    out.push({ id: 'job:delivery', tag: tr('Giao hàng'), title: tl`Emma còn ${jobs.deliveries} đơn cần giao`, step: tr('Tới quán của Emma'), target: { kind: 'place', id: 'cafe' as PlaceId }, rank: 52 });
  if (jobs?.cafe) out.push({ id: 'job:cafe', tag: tr('Việc làm'), title: tr('Phụ quầy cà phê'), step: tr('Tới quán của Emma'), target: { kind: 'place', id: 'cafe' as PlaceId }, rank: 51 });
  if (jobs?.caseToday) out.push({ id: 'job:case', tag: tr('Vụ án'), title: tl`${jobs.caseToday.title} · Kỳ ${jobs.caseToday.n}`, step: tr('Mở hồ sơ vụ án'), target: null, rank: 53 });
  // a chapter of a long story of Westbay told here today (the main story's first of all)
  if (story) {
    const who = places.find((p) => p.place.id === story.at)?.place.resident ?? '';
    out.push({
      id: `season:${story.id}`,
      tag: story.main ? tr('Truyện chính') : tr('Truyện dài'),
      title: tl`${story.title} · Chương ${story.n}`,
      step: tl`Tới chỗ ${who}`,
      target: { kind: 'resident', id: story.at as PlaceId },
      rank: story.main ? -2 : -1,
    });
  }
  for (const p of places) {
    const e = p.episode;
    if (!e) continue;
    const who = p.place.resident;
    // where that episode is told (a lodger's talk is often the plaza, not the inn)
    const where = p.episode?.id ? settingWord(homeSetting(p, places), places) : p.built ? p.place.name : tr('nhà trọ');
    const relisten = e.mode === 'relisten';
    out.push({
      id: `town:${p.place.id}:${e.order}`,
      tag: relisten ? tr('Nghe lại') : tr('Truyện'),
      title: relisten ? tl`Nghe lại chuyện với ${who}` : tl`${who} · Tập ${e.order}: ${e.title}`,
      step: tl`Tới chỗ ${who} ở ${where}`,
      target: { kind: 'resident', id: p.place.id as PlaceId },
      rank: (p.place.id === suggested ? 0 : relisten ? 1 : 2) * 100 + e.order,
      ...(relisten ? { due: true } : {}),
    });
  }
  // the re-listens that have come due: their own quests, after the stories and the day's games (owner 2026-12-10: never
  // the story's next step; 2026-12-14: "sao không bao giờ hiện phần nghe lại ở nhiệm vụ vậy?"); picked, the player
  // walks to the resident and the re-listen opens (TownPage)
  for (const r of relistens) {
    const who = places.find((p) => p.place.id === r.placeId)?.place.resident;
    if (!who) continue;
    out.push({
      id: `relisten:${r.placeId}:${r.order}`,
      tag: tr('Nghe lại'),
      title: tl`Nghe lại · ${who} · Tập ${r.order}: ${r.title}`,
      step: tl`Tới chỗ ${who} để nghe lại`,
      target: { kind: 'resident', id: r.placeId as PlaceId },
      due: true,
      rank: 300 + r.order,
    });
  }
  return out.sort((a, b) => a.rank - b.rank).map(({ rank: _rank, ...q }) => q);
}

/**
 * When no quest is open, the next step the learner can take to open a story: a house to build for a resident whose next
 * episode waits for it, or friendship (hearts or facts) for one whose episode waits for that. Null when nothing waits.
 */
export function waitingQuest(progress: TownProgress, places: readonly PlaceView[] = []): Quest | null {
  // every resident who waits, the one nearest to opening (a house is the nearest; then the fewest hearts to go)
  const options: { gap: number; quest: Quest }[] = [];
  // whoever will not talk to the learner now: no hint to build or befriend for them, just why they wait (a quest nobody can do is never the guide)
  const shut = places.filter((v) => v.blocked);
  for (const p of TOWN_PLACES) {
    if (shut.some((v) => v.place.id === p.id)) continue;
    const who = p.resident;
    const id = p.id as PlaceId;
    if (episodeWaitingForHome(progress, p.id)) {
      options.push({ gap: 0, quest: { id: `hint:home:${p.id}`, tag: tr('Gợi ý'), title: tl`Xây nhà cho ${who} để mở tập tiếp`, step: tr('Mở Xây và chọn chỗ dựng nhà'), target: { kind: 'resident', id } } });
    }
    const w = episodeWaitingForFriend(progress, p.id);
    if (w) {
      const hearts = w.needs.hearts;
      const step = hearts !== null ? tl`Trò chuyện thêm với ${who} để đủ ${hearts} tim` : tr('Trò chuyện thêm để biết thêm về họ');
      const gap = hearts !== null ? Math.max(1, hearts - friendHearts(progress, p.id)) : 1;
      options.push({ gap, quest: { id: `hint:friend:${p.id}`, tag: tr('Gợi ý'), title: tl`Tập tiếp của ${who} còn chờ`, step, target: { kind: 'resident', id } } });
    }
  }
  options.sort((a, b) => a.gap - b.gap);
  if (options[0]) return options[0].quest;
  const v = shut[0];
  if (!v?.blocked) return null;
  return { id: `hint:blocked:${v.place.id}`, tag: tr('Gợi ý'), title: blockText(v.blocked, v.place.resident), step: tr('Làm việc khác trong lúc chờ'), target: null };
}

export interface CityQuestInput {
  /** The scene the main button offers (core/town/city nextToMeet). */
  suggested: CityScene | null;
  /** Today's chapters of the long stories under way. */
  chapters: readonly { season: CitySeason; chapter: CityScene }[];
  /** Everybody with a scene open now, and theirs (sceneNow 'new' / 'again'). */
  open: readonly { at: string; scene: CityScene; again: boolean }[];
  events: readonly { event: CityEvent; done: boolean }[];
  /** The shifts open to the learner (met their person). */
  shifts: readonly ShiftDef[];
  nameOf: (id: string) => string;
}

/**
 * The city's quests: today's chapters of the long stories first (one a day, they wait), then the suggested scene,
 * today's get-togethers, everybody else with a scene open, the shifts last (they are there every day).
 */
export function cityQuests(o: CityQuestInput): Quest[] {
  const out: Quest[] = [];
  const seen = new Set<string>();
  const add = (q: Quest) => {
    if (seen.has(q.id)) return;
    seen.add(q.id);
    out.push(q);
  };
  for (const { season, chapter } of o.chapters) {
    const inTown = chapter.where === 'town';
    add({
      id: `season:${season.id}:${chapter.n}`,
      tag: season.free ? tr('Truyện chính') : tr('Truyện dài'),
      ...(chapter.rush && !inTown ? { rush: chapter.rush } : {}),
      title: tl`${season.title} · Chương ${chapter.n}`,
      step: inTown ? tl`Ở thị trấn, chỗ ${o.nameOf(chapter.at)}: về bằng xe số 9` : tl`Tới chỗ ${o.nameOf(chapter.at)}`,
      target: inTown ? null : { kind: 'resident', id: chapter.at as PlaceId },
    });
  }
  const scene = (at: string, s: CityScene, again: boolean): Quest => ({
    id: `scene:${s.id}`,
    tag: again ? tr('Nghe lại') : s.kind === 'episode' ? tr('Truyện') : tr('Làm quen'),
    title: again ? tl`Nghe lại với ${o.nameOf(at)}` : s.kind === 'episode' ? tl`Nghe chuyện của ${o.nameOf(at)} · Tập ${s.n}` : tl`Nói chuyện với ${o.nameOf(at)}`,
    step: tl`Tới chỗ ${o.nameOf(at)}`,
    target: { kind: 'resident', id: at as PlaceId },
  });
  if (o.suggested) add(scene(o.suggested.at, o.suggested, false));
  for (const { event, done } of o.events) {
    if (done) continue;
    add({ id: `event:${event.id}`, tag: tr('Sự kiện'), title: event.name, step: tl`Tới chỗ ${o.nameOf(event.host)}`, target: { kind: 'resident', id: event.host as PlaceId } });
  }
  const rank = (x: { scene: CityScene; again: boolean }) => (x.again ? 3 : x.scene.kind === 'episode' ? 0 : 1);
  for (const x of [...o.open].sort((a, b) => rank(a) - rank(b) || a.scene.n - b.scene.n)) add(scene(x.at, x.scene, x.again));
  for (const s of o.shifts) add({ id: `shift:${s.id}`, tag: tr('Ca làm'), title: s.name, step: tl`Tới chỗ ${o.nameOf(s.at)}`, target: { kind: 'resident', id: s.at as PlaceId } });
  return out;
}

/**
 * "Nhờ việc" (docs/motivation.md §2, core/town/requests): a resident asking the learner to write down one line of
 * theirs today. Walk to them, then the request's panel opens.
 */
export function requestQuests(requests: readonly { placeId: string; who: string }[]): Quest[] {
  return requests.map((r) => ({
    id: 'request:' + r.placeId,
    tag: tr('Nhờ việc'),
    title: tl`${r.who} nhờ bạn chép một câu`,
    step: tr('Tới gặp, nghe rồi chép lại'),
    target: { kind: 'resident', id: r.placeId as PlaceId },
  }));
}

/** The quest followed: the one picked if it is still there, else the first. */
export function followed(quests: readonly Quest[], picked: string | null): Quest | null {
  return (picked ? quests.find((q) => q.id === picked) : undefined) ?? quests[0] ?? null;
}

/** The quest's id while a visit to the hospital is owed after a tumble (core/town/accident.ts). */
export const HOSPITAL_QUEST_ID = 'hospital';

/** After a tumble in Westbay: the hospital, where Dr Osei waits (he is played to as any scene of his: CityPage). */
export function hospitalQuest(riding = false): Quest {
  return {
    id: HOSPITAL_QUEST_ID,
    tag: tr('Bệnh viện'),
    title: tr('Tới bệnh viện Westbay'),
    step: riding ? tr('Xe cứu thương chở bạn tới') : tr('Bác sĩ Osei đợi bạn ở phòng cấp cứu'),
    target: { kind: 'resident', id: 'osei' as PlaceId },
  };
}

/**
 * "Chạy taxi cho Rico" (core/town/taxi.ts) as quests: a passenger in the car (where to, once heard right: the card
 * counts down to the ride's clock) first of all; else the job, last, for whoever has met Rico.
 */
export function taxiQuest(riding: { to: string; name: string } | null): Quest {
  return riding
    ? { id: 'taxi:ride', tag: tr('Taxi'), title: tl`Chở khách tới ${tr(riding.name)}`, step: 'Tới cửa là khách xuống', target: { kind: 'resident', id: riding.to as PlaceId } }
    : { id: 'taxi:fare', tag: tr('Việc làm'), title: 'Chạy taxi cho Rico', step: 'Rico gọi khách qua bộ đàm, đứng đâu cũng nhận được', target: null };
}
