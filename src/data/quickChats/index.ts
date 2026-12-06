// Every resident's quick chats ("Trò chuyện nhanh", docs/town.md §2): five short scenes of their own each, at their
// place. Contract: core/town/quickChatTypes.ts. Their lines become the town's lines of a place (data/town placeLines).

import type { QuickChat, QuickChatAlike } from '../../core/town/quickChatTypes';
import type { TownLine } from '../../core/town/types';
import { CHATS as board } from './board';
import { CHATS as cafe } from './cafe';
import { CHATS as cinema } from './cinema';
import { CHATS as clinic } from './clinic';
import { CHATS as friend } from './friend';
import { CHATS as home } from './home';
import { CHATS as office } from './office';
import { CHATS as park } from './park';
import { CHATS as phone } from './phone';
import { CHATS as school } from './school';
import { CHATS as shop } from './shop';
import { CHATS as square } from './square';
import { CHATS as station } from './station';

export const QUICK_CHATS: readonly QuickChat[] = [...square, ...cafe, ...friend, ...home, ...shop, ...office, ...school, ...station, ...clinic, ...cinema, ...phone, ...park, ...board];

/** A quick chat line's id: `<chat id>-<k>` (k from 1 over every line, the learner's included). */
export const quickLineId = (chat: Pick<QuickChat, 'id'>, k: number): string => `${chat.id}-${k}`;

/** Is this the id of a quick chat line (`qc-<placeId>-<n>-<k>`)? */
export const isQuickLineId = (id: string): boolean => id.startsWith('qc-');

/** The learner's own line said just before one of the resident's (shown, said in the player's voice). */
export interface QuickBefore {
  text: string;
  vi: string;
}

export interface QuickPlanTurn {
  line: TownLine;
  before?: QuickBefore;
}

/** The resident's lines as checks, each with the learner's line said just before it. */
export function quickChatPlan(chat: QuickChat): QuickPlanTurn[] {
  const out: QuickPlanTurn[] = [];
  let before: QuickBefore | undefined;
  chat.lines.forEach((l, i) => {
    if (l.who === 'you') {
      before = { text: l.text, vi: l.vi };
      return;
    }
    const line: TownLine = { id: quickLineId(chat, i + 1), text: l.text, vi: l.vi, level: chat.level };
    if (l.say) line.say = l.say;
    if (l.mood) line.mood = l.mood;
    if (l.outfit) line.outfit = l.outfit;
    if (l.pose) line.pose = l.pose;
    out.push({ line, ...(before ? { before } : {}) });
    before = undefined;
  });
  return out;
}

let byPlace: Map<string, readonly QuickChat[]> | null = null;
type LineIndex = Map<string, { chat: QuickChat; line: TownLine; alike: readonly QuickChatAlike[] }>;
let lineIndex: LineIndex | null = null;

function places(): Map<string, readonly QuickChat[]> {
  if (byPlace) return byPlace;
  const m = new Map<string, QuickChat[]>();
  for (const c of QUICK_CHATS) {
    const list = m.get(c.placeId);
    if (list) list.push(c);
    else m.set(c.placeId, [c]);
  }
  byPlace = m;
  return m;
}

function index(): LineIndex {
  if (lineIndex) return lineIndex;
  const m: LineIndex = new Map();
  for (const chat of QUICK_CHATS) {
    for (const p of quickChatPlan(chat)) {
      const k = Number(p.line.id.slice(chat.id.length + 1));
      m.set(p.line.id, { chat, line: p.line, alike: chat.lines[k - 1]?.alike ?? [] });
    }
  }
  lineIndex = m;
  return m;
}

/** The quick chats of a place, in order. Unknown place: none. */
export function quickChatsOf(placeId: string): readonly QuickChat[] {
  return places().get(placeId) ?? [];
}

/** Every resident line of a place's quick chats, chat by chat (stable ids). */
export function quickChatLines(placeId: string): TownLine[] {
  return quickChatsOf(placeId).flatMap((c) => quickChatPlan(c).map((p) => p.line));
}

/** A resident's line of a quick chat by its id, with its chat. */
export function quickLineById(id: string): { chat: QuickChat; line: TownLine } | undefined {
  const hit = index().get(id);
  return hit ? { chat: hit.chat, line: hit.line } : undefined;
}

/** The authored sound-alikes of a quick chat line (none for another id). */
export function quickChatAlikes(id: string): readonly QuickChatAlike[] {
  return index().get(id)?.alike ?? [];
}

/** Every resident line of every quick chat (the review cards they can become: `talk:<id>`). */
export function allQuickLineIds(): string[] {
  return [...index().keys()];
}
