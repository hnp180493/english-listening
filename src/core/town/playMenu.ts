// The "Chơi" menu opening up bit by bit (owner, 2026-12-10: "mới vào có một đống thứ này mày không thấy hơi ngột à? …
// mở khoá theo thời gian … thì tour cho người chơi biết"). Pure; docs/town.md §10b.
//
// A new player sees three tiles (the café counter, the Sổ tay, the character); every other activity opens at its
// natural moment, read from what is already stored and synced (the town progress, the cases, the café, the CGs, the
// book of the town's life, Ôn tập's cards): never a new synced key. Days count too, so a once-a-day player still gets
// something new, and a heavy player is never made to wait for the calendar where a step of the story opens it first.
//
//   playFacts(input)              what the rules read, from the stores' values
//   PLAY_RULES                    the schedule, in the order the tours come
//   playOpenNow(facts)            ids the rules open now
//   ./playMenuMemory              this browser's memory of the menu (no imports: features/town/townUi parses it, and a
//                                 heavier import there made a circle of chunks): settleMenu, menuShown, menuUsed,
//                                 tourAnswered, nextTour, parseMenuMemory
//
// Existing players: the first time a browser runs this (memory.known null) every activity the data opens is taken
// in silently, with no dot and no card; an activity with data of the player's own (a fish caught, a case played, a
// gift bought…) is open whatever the schedule says. The admin sandbox opens everything (`all`).

import { ACHIEVEMENTS } from '../../data/townGame';
import { tl } from '../../i18n';
import { GARAGE, garageVehicle } from '../../data/townGarage';
import { HOME_COST } from '../../data/townHome';
import type { TownCafe } from './cafe';
import type { TownCases } from './cases';
import type { TownCg } from './cgSeen';
import { allHearts } from './friendship';
import { ownsHome } from './home';
import type { TownLife } from './life';
import { chatPeople } from '../../features/chat/access';
import { PLAY_TILES, type PlayTile } from './playMenuMemory';
import { isUnlocked, townDay, type TownProgress } from './progress';

export * from './playMenuMemory';

export interface PlayFacts {
  /** Somebody close enough to text (8 hearts, or the partner): features/chat/access. */
  chat: boolean;
  /** Days in the town: the days a line was heard (synced), today counted. */
  days: number;
  /** Episodes heard through, anybody's. */
  episodes: number;
  /** Emma's first episode heard through (the café's story: her orders come after it). */
  emmaFirst: boolean;
  /** An egg earned or bought. */
  egg: boolean;
  /** Something to wear: a hat, an outfit or a pet owned, a title from an achievement or a project, or something worn once. */
  wear: boolean;
  /** Cards in Ôn tập (the farm's crops). */
  cards: number;
  /** An achievement reached. */
  achievement: boolean;
  /** The most hearts with anybody of the town. */
  hearts: number;
  /** A courtship or a marriage in the book. */
  romance: boolean;
  /** An event picture seen (or a romance step whose picture the album keeps). */
  cg: boolean;
  /** The house owned / xu enough for it. */
  home: boolean;
  homeAffordable: boolean;
  /** A vehicle of the garage owned / xu enough for the cheapest. */
  ride: boolean;
  rideAffordable: boolean;
  /** Data of the player's own in an activity: it was played (an old player's keeps it open). */
  played: readonly PlayTile[];
}

/** The cheapest vehicle of the garage (data/townGarage). */
export const CHEAPEST_RIDE = Math.min(...GARAGE.map((g) => g.cost));
/** Hearts with somebody that open "Hẹn hò & gia đình" (a confession needs 8: romance CONFESS_HEARTS). */
export const LOVE_MENU_HEARTS = 3;

export interface PlayRule {
  id: PlayTile;
  open: (f: PlayFacts) => boolean;
  /** One Vietnamese line: when it opens (a locked link says it). A function: the language is known when it is called. */
  when: () => string;
  /** One Vietnamese line for the tour card: what it is and where. */
  tour: () => string;
}

/** The schedule, in the order the tours come (the first three are open from the start: they never get a card). */
export const PLAY_RULES: readonly PlayRule[] = [
  { id: 'cafe', open: () => true, when: () => '', tour: () => 'Đứng quầy ở quán của Emma: nghe khách gọi món, đưa đúng món.' },
  { id: 'journal', open: () => true, when: () => '', tour: () => 'Mỗi người dân một trang: thân tới đâu, bạn biết gì về họ.' },
  { id: 'character', open: () => true, when: () => '', tour: () => 'Chọn nam hay nữ, tên, màu da và kiểu tóc của bạn.' },
  {
    id: 'delivery',
    open: (f) => f.emmaFirst,
    when: () => 'Mở khi bạn nghe hết tập 1 của Emma ở quán cà phê.',
    tour: () => 'Emma nhờ bạn mang đồ tới cho người trong thị trấn: nghe kỹ món đó của ai. Nhận đơn ở quán cà phê.',
  },
  {
    id: 'eggs',
    open: (f) => f.egg,
    when: () => 'Mở khi bạn có quả trứng đầu tiên: nghe hiểu ý chính một tập ngay lần đầu là có.',
    tour: () => 'Bạn vừa có trứng. Mang ra quầy trứng ở quảng trường mà ấp: ra thú cưng, mũ áo hoặc danh hiệu.',
  },
  {
    id: 'fish',
    open: (f) => f.days >= 2 || f.episodes >= 3,
    when: () => 'Mở từ ngày thứ hai bạn ghé thị trấn, hoặc khi nghe hết 3 tập chuyện.',
    tour: () => 'Ra cầu tàu ở công viên bên hồ: cá "nói" một câu, nghe đúng thì câu được.',
  },
  {
    id: 'gifts',
    open: (f) => f.days >= 2 || f.episodes >= 3,
    when: () => 'Mở từ ngày thứ hai bạn ghé thị trấn, hoặc khi nghe hết 3 tập chuyện.',
    tour: () => 'Mua quà bằng xu, rồi tặng khi đứng cạnh người dân: mỗi người một món mỗi ngày.',
  },
  {
    id: 'wardrobe',
    open: (f) => f.wear,
    when: () => 'Mở khi bạn có món đồ hoặc danh hiệu đầu tiên.',
    tour: () => 'Mặc đồ, đội mũ, dắt thú cưng bạn đã có. Tủ đồ ở nhà trọ trong xóm nhà.',
  },
  {
    id: 'farm',
    open: (f) => f.days >= 3 && f.cards > 0,
    when: () => 'Mở từ ngày thứ ba, khi Ôn tập đã có thẻ để ôn.',
    tour: () => 'Mỗi thẻ cần ôn trong Ôn tập là một cây chín ngoài ruộng: ôn xong là thu hoạch, có xu.',
  },
  {
    id: 'album',
    open: (f) => f.achievement,
    when: () => 'Mở khi bạn đạt thành tích đầu tiên.',
    tour: () => 'Bạn vừa có thành tích đầu tiên. Cá đã câu, thành tích và danh hiệu nằm trên bảng tin ở phố chợ.',
  },
  {
    id: 'case',
    open: (f) => f.days >= 4,
    when: () => 'Mở từ ngày thứ tư bạn ghé thị trấn.',
    tour: () => 'Mỗi ngày một kỳ: nghe ba nhân chứng kể, bắt đúng chi tiết để phá án.',
  },
  {
    id: 'garage',
    open: (f) => f.ride || (f.days >= 3 && f.rideAffordable),
    when: () => tl`Mở từ ngày thứ ba, khi bạn có đủ ${CHEAPEST_RIDE} xu cho chiếc xe rẻ nhất.`,
    tour: () => 'Mua đứt xe của riêng mình để đi lại cho nhanh: càng đắt càng nhanh.',
  },
  {
    id: 'love',
    open: (f) => f.hearts >= LOVE_MENU_HEARTS,
    when: () => tl`Mở khi bạn thân với ai đó tới ${LOVE_MENU_HEARTS} tim.`,
    tour: () => 'Thân đủ thì tỏ tình, hẹn hò, rồi cưới và có con: mỗi người một chuyện riêng.',
  },
  {
    id: 'memories',
    open: (f) => f.cg,
    when: () => 'Mở khi bạn có khoảnh khắc đầu tiên lúc hẹn hò.',
    tour: () => 'Tranh những khoảnh khắc lớn khi hẹn hò, xem lại lúc nào cũng được.',
  },
  {
    id: 'chat',
    open: (f) => f.chat,
    when: () => 'Mở khi bạn đủ thân với một người trong thị trấn: 8 tim trở lên.',
    tour: () => 'Bạn đã đủ thân để nhắn tin: nhắn tiếng Anh với người này để luyện viết. Cần key AI trong Trợ lý AI.',
  },
  {
    id: 'home',
    open: (f) => f.home || f.homeAffordable,
    when: () => tl`Mở khi bạn có đủ ${HOME_COST} xu mua nhà, hoặc bấm vào biển bán nhà trong xóm nhà.`,
    tour: () => tl`Bạn đã đủ ${HOME_COST} xu mua căn nhà đang bán trong xóm nhà: có nhà thì sắm đồ, mời khách, ở cùng gia đình.`,
  },
];

export const playRule = (id: PlayTile): PlayRule => PLAY_RULES.find((r) => r.id === id)!;

export interface PlayInput {
  progress: TownProgress;
  cafe: TownCafe;
  cases: TownCases;
  cg: TownCg;
  life: TownLife;
  /** Cards in Ôn tập. */
  cards: number;
  /** The player's xu now. */
  balance: number;
  now: number;
}

const some = (o: Record<string, unknown> | undefined): boolean => !!o && Object.keys(o).length > 0;

/** What the rules read, from the stores' values. */
export function playFacts({ progress: p, cafe, cases, cg, life, cards, balance, now }: PlayInput): PlayFacts {
  const days = new Set([...p.days, townDay(now)]).size;
  const episodes = Object.values(p.episodes).filter((e) => e.stage >= 1).length;
  const daily = Object.values(p.daily).flatMap((d) => Object.values(d));
  const owned = Object.values(p.owned).some((n) => n > 0);
  const romance = Object.values(life.court).some((c) => some(c));
  const played: PlayTile[] = [];
  if (some(cafe.orders) || cafe.best) played.push('cafe');
  if (daily.some((d) => (d.sent?.length ?? 0) > 0)) played.push('delivery');
  if (some(p.fish)) played.push('fish');
  if (some(p.gifts.bought) || some(p.gifts.given)) played.push('gifts');
  if (p.farmDays.length > 0 || daily.some((d) => (d.harvest ?? 0) > 0)) played.push('farm');
  if (some(cases.done)) played.push('case');
  if (romance || Object.keys(life.kids).length > 0) played.push('love');
  return {
    days,
    episodes,
    emmaFirst: (p.episodes['cafe-1']?.stage ?? 0) >= 1,
    egg: p.eggs.grants.length > 0 || Object.values(p.eggs.bought).some((n) => n > 0) || owned,
    // (an achievement's card says "Đội danh hiệu trong Tủ đồ": the wardrobe is open by then)
    wear: owned || p.look.at > 0 || Object.keys(p.unlocks).length > 0,
    cards,
    achievement: ACHIEVEMENTS.some((a) => isUnlocked(p, a.id)),
    hearts: Math.max(0, ...Object.values(allHearts(p))),
    chat: chatPeople(p, life, now).length > 0,
    romance,
    // a romance step played before the album kept its pictures is a picture of it (core/town/cg cgSeenInBook)
    cg: some(cg.seen) || romance,
    home: ownsHome(p.bought),
    homeAffordable: balance >= HOME_COST,
    ride: p.bought.some((id) => !!garageVehicle(id)),
    rideAffordable: balance >= CHEAPEST_RIDE,
    played,
  };
}

/** Ids the rules open now (an activity played is always open), in the order of PLAY_TILES. */
export function playOpenNow(f: PlayFacts): PlayTile[] {
  return PLAY_TILES.filter((id) => {
    const r = playRule(id);
    return r.open(f) || f.played.includes(id);
  });
}
