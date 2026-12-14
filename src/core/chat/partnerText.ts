// The partner texts first now and then (docs/chat.md "Người yêu tự nhắn"): every 1 to 4 GAME days, picked at random, the
// partner's own message is written by the AI ONCE, when the learner opens "Nhắn tin" (ChatPanel). Nothing runs in the
// background: the due time is kept on this browser (KEYS.chatPartnerNext, device-local: it is a time of this browser's
// game clock, which every machine keeps on its own), it is moved on before the request, so one due message is one
// request, and a failed request is simply not retried until the next due time.

import { aiText, AiError } from '../ai';
import { KEYS, loadJSON, saveJSON } from '../storage';
import { GAME_DAY_MS } from '../town/clockMath';
import { CHAT_MOODS, type ChatMood, type ChatMsg } from './types';
import { chatSystem, splitTurn, type ChatContext } from './prompt';
import { agoText, contextWithMemory } from './send';
import { loadChatThreads } from './store';
import { chatWindow, newMsgId, threadOf } from './threads';

export const PARTNER_GAP_MIN_DAYS = 1;
export const PARTNER_GAP_MAX_DAYS = 4;
/** An ex texts far less often (owner 2026-12-14: "lâu lâu vợ cũ/người yêu cũ cũng nhắn … khoảng 10-30 ngày"). */
export const EX_GAP_MIN_DAYS = 10;
export const EX_GAP_MAX_DAYS = 30;

/** When each partner texts first next: game time of this browser (gameNow), by person. */
export type PartnerSchedule = Readonly<Record<string, number>>;

/**
 * The next time this partner texts, in GAME time (gameNow): 1 to 4 game days after `gameMs` (an ex: 10 to 30), each day
 * equally likely.
 * The game clock stands still while the app is shut, so the gap counts only the days the learner actually plays.
 */
export function nextPartnerTextAt(gameMs: number, rnd: () => number = Math.random, ex = false): number {
  const min = ex ? EX_GAP_MIN_DAYS : PARTNER_GAP_MIN_DAYS;
  const max = ex ? EX_GAP_MAX_DAYS : PARTNER_GAP_MAX_DAYS;
  const span = max - min + 1;
  const days = min + Math.min(span - 1, Math.floor(rnd() * span));
  return gameMs + days * GAME_DAY_MS;
}

/** Due when a game time is set and it has come (compare with gameNow, not the real clock). */
export function partnerTextDue(s: PartnerSchedule, who: string, now: number): boolean {
  const at = s[who];
  return typeof at === 'number' && now >= at;
}

/** The schedule with `who`'s next time set (0 clears it). */
export function withPartnerNext(s: PartnerSchedule, who: string, at: number): PartnerSchedule {
  const { [who]: _old, ...rest } = s;
  return at > 0 ? { ...rest, [who]: Math.floor(at) } : rest;
}

/** This browser's schedule (only numbers kept). */
export function loadPartnerSchedule(): PartnerSchedule {
  const raw = loadJSON<Record<string, unknown>>(KEYS.chatPartnerNext, {});
  const out: Record<string, number> = {};
  for (const [who, at] of Object.entries(raw)) if (typeof at === 'number' && Number.isFinite(at) && at > 0) out[who] = at;
  return out;
}

export function setPartnerNext(who: string, at: number): void {
  saveJSON(KEYS.chatPartnerNext, withPartnerNext(loadPartnerSchedule(), who, at));
}

/** The cue the AI gets as the user's turn: the system prompt says it is only a cue, never the learner's words. */
export const FIRST_CUE = '(cue: write your text now)';

/** One message from the partner, written by the AI (throws AiError or Error on failure, nothing stored). */
export async function writePartnerText(ctx: ChatContext, opts: { signal?: AbortSignal; now?: number } = {}): Promise<ChatMsg> {
  const now = opts.now ?? Date.now();
  const msgs = chatWindow(threadOf(loadChatThreads(), ctx.who));
  const last = msgs[msgs.length - 1];
  const since = last ? (agoText(last.at, now) === 'today' ? 'earlier today' : agoText(last.at, now)) : 'you met';
  const res = await aiText({
    system: chatSystem(contextWithMemory(ctx, now), { since, recent: msgs }),
    messages: [{ role: 'user', content: FIRST_CUE }],
    maxTokens: 300,
    reasoning: 'off',
    temperature: 0.9,
    signal: opts.signal,
  });
  const { reply, tail } = splitTurn(res.text);
  if (!reply || reply === FIRST_CUE) throw new AiError('bad-response', 'Tin không dùng được.');
  const mood: ChatMood = (CHAT_MOODS as readonly string[]).includes(tail?.mood as string) ? (tail!.mood as ChatMood) : 'neutral';
  return { id: newMsgId(now), at: now, from: 'them', text: reply, mood };
}
