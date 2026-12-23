// The partner texts first now and then (docs/chat.md "Người yêu tự nhắn"): every 0.5 to 1.5 GAME days, picked at random, the
// partner's own message is written by the AI ONCE, when the learner opens "Nhắn tin" (ChatPanel). Nothing runs in the
// background: the due time is kept on this browser (KEYS.chatPartnerNext, device-local: it is a time of this browser's
// game clock, which every machine keeps on its own), it is moved on before the request, so one due message is one
// request, and a failed request is simply not retried until the next due time.

import { aiText, AiError } from '../ai';
import { KEYS, loadJSON, saveJSON } from '../storage';
import { GAME_DAY_MS } from '../town/clockMath';
import { readMood, type ChatMsg } from './types';
import { chatSystem, splitTurn, wornOut, type ChatContext } from './prompt';
import { gameAgoAt } from './ago';
import { contextWithMemory, quietLine } from './send';
import { loadChatThreads } from './store';
import { chatWindow, newMsgId, saidAt, saidHere, threadOf } from './threads';

export const PARTNER_GAP_MIN_DAYS = 0.5;
export const PARTNER_GAP_MAX_DAYS = 1.5;
/** An ex texts far less often (owner 2026-12-14: "lâu lâu vợ cũ/người yêu cũ cũng nhắn … khoảng 10-30 ngày", then "4-7 ngày", then "3-5"). */
export const EX_GAP_MIN_DAYS = 3;
export const EX_GAP_MAX_DAYS = 5;

/** When each partner texts first next: game time of this browser (gameNow), by person. */
export type PartnerSchedule = Readonly<Record<string, number>>;

/**
 * The next time this partner texts, in GAME time (gameNow): 0.5 to 1.5 game days after `gameMs` (an ex: 3 to 5), any
 * time in between equally likely (owner 2026-12-14: "tin nhắn lâu qá, đổi lại 0.75-2 và 3-5", 2026-12-15: "tin nhắn giảm 0.5-1.5").
 * The game clock stands still while the app is shut, so the gap counts only the days the learner actually plays.
 */
export function nextPartnerTextAt(gameMs: number, rnd: () => number = Math.random, ex = false): number {
  const min = ex ? EX_GAP_MIN_DAYS : PARTNER_GAP_MIN_DAYS;
  const max = ex ? EX_GAP_MAX_DAYS : PARTNER_GAP_MAX_DAYS;
  const days = min + Math.min(1, Math.max(0, rnd())) * (max - min);
  return gameMs + Math.round(days * GAME_DAY_MS);
}

/**
 * The partner's FIRST text on this browser comes a few minutes into the town, not 0.5 to 1.5 game days later (owner
 * 2026-12-14: "Cho tới sớm"; dating since the night before, nothing had come). Game ms run at the real pace in town.
 */
export const FIRST_TEXT_MIN_MS = 2 * 60 * 1000;
export const FIRST_TEXT_MAX_MS = 5 * 60 * 1000;

export function firstPartnerTextAt(gameMs: number, rnd: () => number = Math.random): number {
  return gameMs + FIRST_TEXT_MIN_MS + Math.floor(rnd() * (FIRST_TEXT_MAX_MS - FIRST_TEXT_MIN_MS));
}

/**
 * A text of the partner's own is not sent on top of a conversation that just happened, here or on another machine
 * (owner 2026-12-15: "tao mở máy khác thấy nó nhắn qua ngay", right after a fight): the learner wrote in the last
 * LEARNER_BUSY_MS, or the partner's last text (any machine) is newer than the shortest gap. Their own text is NOT a
 * conversation: the first version counted any message for 30 minutes, longer than the 0.5–1.5 game-day gap (7–21 real
 * minutes in town), so their own last text skipped nearly every next one ("giờ người yêu không chủ động nhắn tin nữa").
 * A busy thread only DELAYS a due text (features/chat/partnerTexts): it comes once the conversation is a few minutes old.
 */
export const LEARNER_BUSY_MS = 10 * 60 * 1000;
/** The shortest gap in real ms while the game clock runs at the real pace (0.5 game day ≈ 7 min). */
export const PARTNER_MIN_GAP_MS = Math.round(PARTNER_GAP_MIN_DAYS * GAME_DAY_MS);

export function threadBusy(last: { me?: number; them?: number }, now: number): boolean {
  return (typeof last.me === 'number' && now - last.me < LEARNER_BUSY_MS) || (typeof last.them === 'number' && now - last.them < PARTNER_MIN_GAP_MS);
}

/**
 * When each side last wrote in a thread. A due text WAITS while the thread is busy (features/chat/partnerTexts): it is no
 * sign then (features/chat/pings), or the dot stayed on through a whole conversation with nothing new (owner 2026-12-16:
 * "không còn gì mới mà sao nó hiện dot miết vậy").
 */
export function lastWrote(msgs: readonly { from: string; at: number; said?: number }[], now: number): { me?: number; them?: number } {
  const lastOf = (from: 'me' | 'them') => msgs.filter((m) => m.from === from).map((m) => saidHere(m, now)).pop();
  return { me: lastOf('me'), them: lastOf('them') };
}

/** Longer than this after the learner's last message, their text was not an answer but one of their own. */
export const REPLY_WITHIN_MS = 2 * 60 * 1000;

/**
 * Whether their last text was one of their own that the learner has not answered: then they do not text again until
 * the learner writes (owner 2026-12-19: Emma sent three in a row, "chủ động nhắn tao mà tao không trả lời thì đừng nhắn
 * tiếp"). An answer comes seconds after the learner's message; their own text after a quiet stretch.
 */
export function waitsForReply(msgs: readonly { from: string; at: number; said?: number }[]): boolean {
  const last = msgs[msgs.length - 1];
  if (!last || last.from !== 'them') return false;
  const mine = [...msgs].reverse().find((m) => m.from === 'me');
  return !mine || saidAt(last) - saidAt(mine) > REPLY_WITHIN_MS;
}

/** The schedule's mark that this partner has written first on this browser (kept with the times, same key). */
const wroteKey = (who: string) => `${who}#wrote`;

export function partnerHasWritten(s: PartnerSchedule, who: string): boolean {
  return typeof s[wroteKey(who)] === 'number';
}

export function markPartnerWrote(who: string, at: number): void {
  setPartnerNext(wroteKey(who), Math.max(1, at));
}

/** The schedule's mark that the time of `who` was drawn as an ex's (none: as a partner's, or by a build before this mark). */
const exKey = (who: string) => `${who}#ex`;

/**
 * The time to set now for `who`, or null to leave the schedule: none yet → the first (a few minutes for a partner who
 * has never written here, 3 to 5 days for an ex); a partner who has never written whose time is further than the
 * first would be (set by an earlier build) → pulled in; a time drawn before a break-up or a reunion → a new one, by
 * what the two are now.
 */
export function partnerScheduleFix(s: PartnerSchedule, who: string, ex: boolean, game: number, rnd: () => number = Math.random, textedBefore = false): number | null {
  const at = (typeof s[exKey(who)] === 'number') === ex ? s[who] : undefined;
  if (ex) return at == null ? nextPartnerTextAt(game, rnd, true) : null;
  // (`textedBefore`: the synced thread already has their texts, from another machine: no quick first text on this one)
  if (partnerHasWritten(s, who) || textedBefore) return at == null ? nextPartnerTextAt(game, rnd) : null;
  return at == null || at > game + FIRST_TEXT_MAX_MS ? firstPartnerTextAt(game, rnd) : null;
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

/** `ex`: the time was drawn as an ex's (partnerScheduleFix draws a new one when that changes). */
export function setPartnerNext(who: string, at: number, ex = false): void {
  saveJSON(KEYS.chatPartnerNext, withPartnerNext(withPartnerNext(loadPartnerSchedule(), exKey(who), ex ? 1 : 0), who, at));
}

/** The cue the AI gets as the user's turn: the system prompt says it is only a cue, never the learner's words. */
export const FIRST_CUE = '(cue: write your text now)';

/** One message from the partner, written by the AI (throws AiError or Error on failure, nothing stored). */
export async function writePartnerText(ctx: ChatContext, opts: { signal?: AbortSignal; now?: number } = {}): Promise<ChatMsg> {
  const now = opts.now ?? Date.now();
  const msgs = chatWindow(threadOf(loadChatThreads(), ctx.who));
  const last = msgs[msgs.length - 1];
  const lastAt = last && saidHere(last, now);
  const since = lastAt ? (gameAgoAt(lastAt, now) === 'today' ? 'earlier today' : gameAgoAt(lastAt, now)) : 'you met';
  const res = await aiText({
    system: chatSystem({ ...contextWithMemory(ctx, now), worn: wornOut(msgs, ctx.player.name), window: msgs, ...(quietLine(lastAt, now) ? { quiet: quietLine(lastAt, now)! } : {}) }, { since, recent: msgs }),
    messages: [{ role: 'user', content: FIRST_CUE }],
    maxTokens: 600,
    reasoning: 'off',
    temperature: 0.9,
    signal: opts.signal,
    // (nobody clicked for this one: a failure waits for the next due time, it is never tried again)
  }, { retries: 0 });
  return readPartnerText(res.text, now, res.truncated);
}

/** The model's answer as their text (they always text when it is due: owner 2026-12-15, "vẫn phải nhắn chứ"); nothing usable is an error. */
export function readPartnerText(text: string, now: number, truncated = false): ChatMsg {
  const { reply, tail } = splitTurn(text);
  if (!reply || reply === FIRST_CUE) throw new AiError('bad-response', 'Tin không dùng được.');
  const whole = wholeText(reply.replace(/\s+/g, ' '), truncated ? 'cut' : tail ? 'whole' : 'maybe');
  if (!whole) throw new AiError('bad-response', 'Tin không dùng được.');
  return { id: newMsgId(now), at: now, from: 'them', text: whole, mood: readMood(tail?.mood) };
}

const SENTENCE_END = /[.!?…)\]"'’”~]$|\p{Extended_Pictographic}\uFE0F?$/u;

/**
 * A text the answer cut off mid-sentence (owner 2026-12-19: "I'm opening the café now. Don't"): when it may be cut (the
 * provider says so: 'cut', or the mood's JSON after it never came: 'maybe'), it is taken back to its last whole sentence.
 * Cut for sure with no whole sentence: no text. Otherwise a text without a full stop ("Miss you") is kept as it is.
 */
export function wholeText(text: string, state: 'whole' | 'maybe' | 'cut'): string {
  const t = text.trim();
  if (state === 'whole' || SENTENCE_END.test(t)) return t;
  const m = t.match(/^.*[.!?…](?=\s)/u);
  return m ? m[0].trim() : state === 'cut' ? '' : t;
}
