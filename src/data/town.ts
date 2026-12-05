// "Thị trấn": its 13 places, what is said in each, and what xu can buy. What a resident says in a quick chat is their
// own (data/quickChats, since 2026-12-05: five short scenes each); before, it was the built-in dictation sentences of
// the place's topic, whose records are still read for the level (legacyQuickLines).
// Where each thing stands in the world is not decided here (data/townWorld).

import type { TownDecoration, TownLine, TownPlace } from '../core/town/types';
import { SENTENCES } from './sentences';
import { isQuickLineId, quickChatLines, quickLineById } from './quickChats';

const place = (id: string, name: string, topic: string, resident: string, cost: number): TownPlace => ({ id, topic, name, resident, cost });

/**
 * Three places stand from the start (cost 0). The other ten are empty lots the learner
 * builds with xu, in any order. Ids are stable: they are stored in the purchases.
 */
export const TOWN_PLACES: readonly TownPlace[] = [
  place('square', 'Quảng trường', 'Giao tiếp', 'Leo', 0),
  place('cafe', 'Quán cà phê', 'Ăn uống', 'Emma', 0),
  place('friend', 'Nhà bạn', 'Bạn bè', 'Mia', 0),
  place('home', 'Nhà bà Grace', 'Gia đình', 'Grace', 20),
  place('shop', 'Cửa hàng', 'Mua sắm', 'Ben', 30),
  place('office', 'Văn phòng', 'Công việc', 'Sarah', 40),
  place('school', 'Trường học', 'Học tập', 'Daniel', 50),
  place('station', 'Bến xe', 'Du lịch', 'Sam', 60),
  place('clinic', 'Phòng khám', 'Sức khỏe', 'Kim', 70),
  place('cinema', 'Rạp phim', 'Phim ảnh & giải trí', 'Zoe', 80),
  place('phone', 'Tiệm điện thoại', 'Công nghệ', 'Max', 90),
  place('park', 'Công viên', 'Cảm xúc', 'Lily', 100),
  place('board', 'Bảng tin', 'Kế hoạch', 'Tom', 110),
];

const deco = (id: string, name: string, cost: number): TownDecoration => ({ id, name, cost });

/** Decorations, in the order the shop lists them. Ids are stable and never the id of a place. */
export const TOWN_DECORATIONS: readonly TownDecoration[] = [
  deco('lamps1', 'Đèn đường', 10),
  deco('flowers', 'Bồn hoa', 8),
  deco('benches', 'Ghế đá', 12),
  deco('blossom', 'Cây hoa anh đào', 15),
  deco('lamps2', 'Thêm đèn đường', 15),
  deco('lights', 'Dây đèn', 25),
  deco('lilies', 'Hoa súng trên hồ', 20),
  deco('stall', 'Quầy hàng rong', 30),
  deco('fountain', 'Đài phun nước lớn', 40),
  deco('balloons', 'Bóng bay', 12),
  deco('flags', 'Cờ hội', 18),
  deco('cat', 'Chú mèo', 35),
];

let byPlace: Map<string, readonly TownLine[]> | null = null;
let legacy: readonly TownLine[] | null = null;

/** Everything a place's resident says in their quick chats, chat by chat (stable identity). Unknown place: none. */
export function placeLines(placeId: string): readonly TownLine[] {
  if (!byPlace) byPlace = new Map(TOWN_PLACES.map((p) => [p.id, quickChatLines(p.id)]));
  return byPlace.get(placeId) ?? [];
}

/**
 * The lines quick chats were before 2026-12-05: every built-in dictation sentence of a place's topic, under its
 * sentence id. Nobody says them in the town any more; their stored records still count for the town's level and
 * achievements (core/town/economy legacyTotals), so nobody's title goes down.
 */
export function legacyQuickLines(): readonly TownLine[] {
  if (!legacy) {
    const topics = new Set(TOWN_PLACES.map((p) => p.topic));
    legacy = SENTENCES.filter((s) => topics.has(s.topic)).map((s) => ({ id: s.id, text: s.text, vi: s.vi, level: s.level, sentenceId: s.id }));
  }
  return legacy;
}

export function townPlace(placeId: string): TownPlace | undefined {
  return TOWN_PLACES.find((p) => p.id === placeId);
}

export function townDecoration(id: string): TownDecoration | undefined {
  return TOWN_DECORATIONS.find((d) => d.id === id);
}

/** The id of the place where a line is said, if it is a line of the town (a quick chat's or a street talk's). */
export function placeOfLineId(lineId: string): string | undefined {
  // a quick chat's line (data/quickChats, `qc-<placeId>-<n>-<k>`)
  if (isQuickLineId(lineId)) return quickLineById(lineId)?.chat.placeId;
  // a street talk's line (data/streetTalks, `st-<placeId>-<n>-<k>`)
  if (lineId.startsWith('st-')) {
    const p = lineId.split('-')[1];
    return TOWN_PLACES.some((x) => x.id === p) ? p : undefined;
  }
  return undefined;
}
