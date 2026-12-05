// The lines of the town's own short talks that can become review cards `talk:<line id>`: a resident's line of a quick
// chat (data/quickChats) or of a street talk (data/streetTalks). A miss enrols it (./store recordTownAnswer); Ôn tập
// plays it in the resident's voice (features/review/resolve.ts). Episodes' lines are ./storyLines'.

import { allQuickLineIds, quickLineById } from '../../data/quickChats';
import { STREET_TALKS } from '../../data/streetTalks';
import { streetPlan } from './streetTalk';
import type { TownLine } from './types';

export interface ChatLineHit {
  line: TownLine;
  placeId: string;
  /** What the card says it came from (Vietnamese, translated where shown). */
  title: 'Trò chuyện nhanh' | 'Gặp trên đường';
}

let street: Map<string, ChatLineHit> | null = null;

function streetLines(): Map<string, ChatLineHit> {
  if (street) return street;
  street = new Map();
  for (const talk of STREET_TALKS) for (const p of streetPlan(talk)) street.set(p.line.id, { line: p.line, placeId: talk.placeId, title: 'Gặp trên đường' });
  return street;
}

/** A resident's line of a quick chat or a street talk, by its id. */
export function chatLineById(id: string): ChatLineHit | undefined {
  if (id.startsWith('qc-')) {
    const q = quickLineById(id);
    return q ? { line: q.line, placeId: q.chat.placeId, title: 'Trò chuyện nhanh' } : undefined;
  }
  return id.startsWith('st-') ? streetLines().get(id) : undefined;
}

/** Every such line's id (the talk cards they can become). */
export function allChatLineIds(): string[] {
  return [...streetLines().keys(), ...allQuickLineIds()];
}
