// "Thân thiết" in the game shell (docs/town.md §12): the words around the friendship score, how a resident takes a
// gift, and one resident's page of the Sổ tay (journal). Pure, so it can be tested.

import { dueRelisten, episodeWaitingForFriend, isEpisodeFinished, needsHome, nextEpisode } from '../../../core/town/episodes';
import { isBuilt } from '../../../core/town/economy';
import { chosenOption, friendView, GOLD_CLOSE_TALK, GOLD_VISIT, goldOf, heartsOf, MAX_GOLD, MAX_HEARTS, type FriendView, type GiftTaste } from '../../../core/town/friendship';
import { episodeProgress, knowsFact, type TownProgress } from '../../../core/town/progress';
import type { StoryFact } from '../../../core/town/story';
import { residentArc } from '../../../data/stories';
import { townPlace } from '../../../data/town';
import { townGift, type TownGift } from '../../../data/townGifts';
import { storiesOfPlace } from '../../../data/townStories';
import type { EmoteKind } from '../engine/draw/overlay';
import type { PortraitMood } from '../art';
import { tl, tr } from '../../../i18n';

/** The gift shop's one line of rules (core/town/friendship GIFT_POINTS). */
export const GIFT_RULES = 'Mỗi ngày tặng mỗi người một món. Món họ mê: +80 điểm thân thiết, món họ thích: +40, món khác: +10, món họ không thích: −20. Ai thích gì thì họ từng nói trong chuyện của họ; Sổ tay ghi lại điều bạn đã nghe.';

/** "3/10 tim", "3/10 tim vàng" past the tenth heart. */
export function heartsText(hearts: number, gold = 0): string {
  if (gold > 0) return tl`${gold}/${MAX_GOLD} tim vàng`;
  return tl`${hearts}/${MAX_HEARTS} tim`;
}

/** heartsText of a number of friendship points. */
export const pointsHearts = (points: number): string => heartsText(heartsOf(points), goldOf(points));

/** What is left to the next heart: "Còn 35 điểm nữa tới tim thứ 4", "… tới tim vàng thứ 2" past the tenth. */
export function toNextText(f: Pick<FriendView, 'hearts' | 'toNext'> & { gold?: number }): string {
  if (f.toNext === null) return tl`Cả ${MAX_GOLD} tim đã thành vàng.`;
  if (f.hearts >= MAX_HEARTS) return tl`Còn ${f.toNext} điểm nữa tới tim vàng thứ ${(f.gold ?? 0) + 1}.`;
  return tl`Còn ${f.toNext} điểm nữa tới tim thứ ${f.hearts + 1}.`;
}

/**
 * What golden hearts bring with a resident of the town, once the ten red ones are full: the milestone ahead, or what
 * is already so ('' before the tenth heart).
 */
export function goldText(f: Pick<FriendView, 'hearts' | 'gold'>, resident: string): string {
  if (f.hearts < MAX_HEARTS) return '';
  if (f.gold < GOLD_VISIT) return tl`Tới ${GOLD_VISIT} tim vàng, ${resident} sẽ tự ghé nhà bạn chơi.`;
  if (f.gold < GOLD_CLOSE_TALK) return tl`${resident} hay ghé nhà bạn chơi. Tới ${GOLD_CLOSE_TALK} tim vàng, ${resident} nói với bạn như với người nhà: mỗi câu nghe một lần.`;
  return tl`${resident} hay ghé nhà bạn chơi, và nói với bạn như với người nhà: mỗi câu nghe một lần.`;
}

/** Friendship points won or lost: "+80 điểm thân thiết". */
export function pointsText(n: number): string {
  return tl`${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)} điểm thân thiết`;
}

/** Why the next episode waits: "Cần 4 tim", "Cần biết thêm 1 điều về Emma", or both. */
export function lockText(need: { hearts: number | null; facts: number }, resident: string): string {
  const parts = lockNeeds(need, resident);
  return parts ? tl`Cần ${parts}` : '';
}

/** What the next episode needs, without "Cần": "4 tim và biết thêm 1 điều về Emma" ('' for nothing). */
export function lockNeeds(need: { hearts: number | null; facts: number }, resident: string): string {
  const parts: string[] = [];
  if (need.hearts !== null) parts.push(tl`${need.hearts} tim`);
  if (need.facts > 0) parts.push(tl`biết thêm ${need.facts} điều về ${resident}`);
  return parts.join(tr(' và '));
}

export interface GiftReactionView {
  emote: EmoteKind;
  mood: PortraitMood;
  title: string;
}

// ───────────────────────── faces (owner, 2026-11-29) ─────────────────────────
// "hình ảnh avatar không hợp, tự nhiên nói chuyện xong đỏ mặt là sao?": the blushing face ('love') belongs to romance
// only (a confession, a date, a proposal, a partner's daily talk: romance/LovePanel; a loved gift from somebody the
// learner is courting or married to). Never at the end of an episode or an ordinary talk, however much friendship it
// won. A line answered wrong keeps its sad face (owner: "trả lời sai vẫn mặt buồn chứ").

/** The face after one answer in a talk or an episode: pleased when it was understood, sad when not. */
export function answerMood(right: boolean): PortraitMood {
  return right ? 'happy' : 'sad';
}

/** The face at the end of an episode or a talk: happy when most of it was understood (or the gist), else a light smile. */
export function endMood(right: number, of: number, gistRight: boolean | null = null): PortraitMood {
  if (of <= 0) return gistRight ? 'happy' : 'neutral';
  return right / of >= 0.7 ? 'happy' : 'neutral';
}

/** How a resident takes a gift: a picture over their head and the words of the card. */
export function giftReaction(taste: GiftTaste, resident: string, romantic = false): GiftReactionView {
  switch (taste) {
    case 'loves':
      // blushing only from somebody the learner is courting or married to; anybody else is simply delighted
      return { emote: 'heart', mood: romantic ? 'love' : 'happy', title: tl`${resident} rất thích món này!` };
    case 'likes':
      return { emote: 'smile', mood: 'happy', title: tl`${resident} thích món này.` };
    case 'dislikes':
      return { emote: 'frown', mood: 'pout', title: tl`${resident} không thích món này lắm.` };
    default:
      return { emote: 'meh', mood: 'neutral', title: tl`${resident} nhận quà, cảm ơn bạn.` };
  }
}

// ───────────────────────── the Sổ tay ─────────────────────────

export type NextStatus = 'ready' | 'hearts' | 'home' | 'done' | 'none' | 'blocked';

export interface JournalNext {
  status: NextStatus;
  order: number | null;
  title: string | null;
  /** In words: "Sẵn sàng: Tập 3 · …", "Tập 3 cần 4 tim (đang có 2)". */
  text: string;
}

export interface JournalChoice {
  episode: string;
  intent: string;
  vi: string;
}

export interface ResidentJournal {
  placeId: string;
  resident: string;
  friend: FriendView;
  /** What the learner knows about them. */
  about: StoryFact[];
  /** What they remember about the learner. */
  remembers: StoryFact[];
  /** Gifts they love / like / dislike, learned from what they said (facts with a gift). */
  gifts: { taste: 'loves' | 'likes' | 'dislikes'; gift: TownGift }[];
  next: JournalNext;
  /** A re-listen that is due (practice, opened here only, never the story's next step), or null. */
  relisten: { order: number; title: string; gold: boolean } | null;
  choices: JournalChoice[];
}

function relistenOf(progress: TownProgress, placeId: string, now: number): { order: number; title: string; gold: boolean } | null {
  const due = dueRelisten(progress, placeId, now);
  return due ? { order: due.episode.order, title: due.episode.title, gold: !!due.episode.gold } : null;
}

function journalNext(progress: TownProgress, placeId: string, now: number, resident: string, hearts: number, blocked: string | null): JournalNext {
  const list = storiesOfPlace(placeId);
  if (list.length === 0) return { status: 'none', order: null, title: null, text: tl`${resident} chưa có chuyện để kể.` };
  const next = nextEpisode(progress, placeId, now);
  // somebody who will not talk to the learner now: the episode is not "ready", the reason is (core/town/episodeBlock)
  if (next && blocked) return { status: 'blocked', order: next.episode.order, title: next.episode.title, text: blocked };
  if (next) return { status: 'ready', order: next.episode.order, title: next.episode.title, text: tl`Sẵn sàng nghe Tập ${next.episode.order}: ${next.episode.title}` };
  const open = list.find((e) => !isEpisodeFinished(episodeProgress(progress, e.id)));
  if (!open) return { status: 'done', order: null, title: null, text: tl`Đã nghe hết ${list.length} tập chuyện của ${resident}.` };
  const wait = episodeWaitingForFriend(progress, placeId);
  if (wait) {
    const lock = lockText({ hearts: wait.needs.hearts, facts: wait.needs.facts.length }, resident);
    return { status: 'hearts', order: open.order, title: open.title, text: tl`Tập ${open.order}: ${lock.charAt(0).toLowerCase() + lock.slice(1)} (đang có ${hearts} tim)` };
  }
  if (needsHome(open) && !isBuilt(progress, placeId)) return { status: 'home', order: open.order, title: open.title, text: tl`Tập ${open.order} kể ở nhà mới: xây ${townPlace(placeId)?.name ?? 'nhà'} trước` };
  return { status: 'none', order: open.order, title: open.title, text: tl`Tập ${open.order}: nghe xong tập trước đã` };
}

/** One resident's page of the Sổ tay. */
export function residentJournal(progress: TownProgress, placeId: string, now: number, blocked: string | null = null): ResidentJournal {
  const resident = townPlace(placeId)?.resident ?? '';
  const friend = friendView(progress, placeId);
  const facts = (residentArc(placeId)?.facts ?? []).filter((f) => f.vi.trim() && knowsFact(progress, f.id));
  const gifts: ResidentJournal['gifts'] = [];
  for (const f of facts) {
    const g = f.gift ? townGift(f.gift.id) : undefined;
    if (g && f.gift && !gifts.some((x) => x.gift.id === g.id)) gifts.push({ taste: f.gift.taste, gift: g });
  }
  const order = { loves: 0, likes: 1, dislikes: 2 } as const;
  gifts.sort((a, b) => order[a.taste] - order[b.taste]);
  const choices: JournalChoice[] = [];
  for (const episode of storiesOfPlace(placeId)) {
    for (const line of episode.lines) {
      const opt = line.choices ? chosenOption(progress, line) : null;
      if (opt) choices.push({ episode: tl`Tập ${episode.order}: ${episode.title}`, intent: opt.intent, vi: opt.vi });
    }
  }
  return {
    placeId,
    resident,
    friend,
    about: facts.filter((f) => !f.id.startsWith('you:')),
    remembers: facts.filter((f) => f.id.startsWith('you:')),
    gifts,
    next: journalNext(progress, placeId, now, resident, friend.hearts, blocked),
    relisten: relistenOf(progress, placeId, now),
    choices,
  };
}
