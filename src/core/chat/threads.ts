// KEYS.chatThreads ("chat-threads", synced): the last messages with each person, so a chat goes on from another
// machine and the person "remembers" what was said there. Pure: parse, merge (core/syncMerge), the edits, and the
// bounded window sent to the model.
//
// Merge: per person the later "Xóa đoạn chat" time wins (every message at or before it is dropped); messages are a
// union by id (what was written never changes; two different copies of one id: the one whose JSON sorts last; its
// reaction apart from that, the later change wins, a reaction taken off included; a voice message's words shown on any
// machine are shown, the earlier time wins; a photo stays on it whichever copy has
// it; the review of the learner's message, which comes after the message is kept, stays on it whichever copy has it),
// sorted by time then id, and only the newest THREAD_MAX are kept. Commutative, idempotent, associative.

import { isReaction, type MsgReaction, type Reaction } from './reactionKinds';
import { CHAT_MOODS, MISTAKE_CATS, type ChatMistake, type ChatMood, type ChatMsg, type ChatPhoto, type ChatThread, type ChatThreads, type MessageReview, type MistakeCat } from './types';

/** Messages kept per person (both sides). */
export const THREAD_MAX = 60;
/**
 * Messages sent to the model with a new one (the bounded window): the last dozen exchanges. 24 (was 16) since the memory
 * (./memory) came: at most 24 × ~70 tokens; older talk lives on in the notes and the rolling summary.
 */
export const WINDOW_MSGS = 24;
/** Longest message the learner can send (characters): a text, not an essay; the bill stays small. */
export const MESSAGE_MAX = 300;
/** Longest stored text of any message. */
const TEXT_MAX = 800;
const MAX_MISTAKES = 6;
const UNSAFE = new Set(['__proto__', 'constructor', 'prototype']);

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const stamp = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

type Placed = { at: number; said?: number };

/**
 * When a message was said by the clock of the machine it was said on, to compare with what that machine stored (moods,
 * notes, a break-up): `at` is only its place in the thread, which is later where another machine's clock is ahead.
 */
export const saidAt = (m: Placed): number => m.said ?? m.at;

/** The same to tell how long ago it was here: its place, unless that is still to come on this machine's clock. */
export const saidHere = (m: Placed, now: number): number => (m.at <= now ? m.at : saidAt(m));

/** When each message was said, in the thread's own order: never later than what was said after it. */
export function saidTimes(msgs: readonly Placed[]): number[] {
  const out = msgs.map(saidAt);
  for (let i = out.length - 2; i >= 0; i--) out[i] = Math.min(out[i], out[i + 1]);
  return out;
}

export const emptyThreads = (): ChatThreads => ({ version: 1, threads: {} });

/** A person's key: a resident's place id or a Westbay person's id. */
export const validWho = (who: unknown): who is string => typeof who === 'string' && /^[a-z][a-z0-9-]{0,39}$/.test(who) && !UNSAFE.has(who);

export function parseMistake(raw: unknown): ChatMistake | null {
  if (!isObj(raw)) return null;
  const wrong = str(raw.wrong, 160);
  const right = str(raw.right, 160);
  if (!wrong && !right) return null;
  const cat: MistakeCat = (MISTAKE_CATS as readonly string[]).includes(raw.cat as string) ? (raw.cat as MistakeCat) : 'grammar';
  return { wrong, right, cat, kind: raw.kind === 'style' ? 'style' : 'error', why: str(raw.why, 240) };
}

/**
 * A text with its contractions written out and its case, quotes and punctuation dropped: "you're" and "you are" read the
 * same. A contraction is never a mistake ("now you are mine" → "now you're mine" was flagged as style, owner 2026-12-19:
 * "bắt bẻ tận cùng à?").
 */
export function unContracted(s: string): string {
  return s
    .replace(/[‘’ʼ`]/g, "'")
    .toLowerCase()
    .replace(/\bcan't\b/g, 'cannot')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/\bcan not\b/g, 'cannot')
    .replace(/n't\b/g, ' not')
    .replace(/'re\b/g, ' are')
    .replace(/'m\b/g, ' am')
    .replace(/'ll\b/g, ' will')
    .replace(/'ve\b/g, ' have')
    .replace(/'d\b/g, ' would')
    .replace(/\b(it|that|what|there|here|he|she|who|where|how)'s\b/g, '$1 is')
    .replace(/[^\p{L}\p{N}' ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseReview(raw: unknown): MessageReview | undefined {
  if (!isObj(raw)) return undefined;
  const fixed = str(raw.fixed, TEXT_MAX);
  const mistakes = (Array.isArray(raw.mistakes) ? raw.mistakes : [])
    .map(parseMistake)
    .filter((m): m is ChatMistake => !!m && unContracted(m.wrong) !== unContracted(m.right))
    .slice(0, MAX_MISTAKES);
  if (!fixed && mistakes.length === 0) return undefined;
  return { fixed, mistakes };
}

export function parseMsg(raw: unknown): ChatMsg | null {
  if (!isObj(raw)) return null;
  const id = typeof raw.id === 'string' && /^[a-z0-9-]{3,40}$/.test(raw.id) ? raw.id : '';
  const at = stamp(raw.at);
  const text = str(raw.text, TEXT_MAX);
  if (!id || !at || !text || (raw.from !== 'me' && raw.from !== 'them')) return null;
  const msg: ChatMsg = { id, at, from: raw.from, text };
  if (stamp(raw.said)) msg.said = stamp(raw.said);
  if (raw.from === 'them' && (CHAT_MOODS as readonly string[]).includes(raw.mood as string)) msg.mood = raw.mood as ChatMood;
  if (raw.from === 'them' && isObj(raw.photo)) {
    const desc = str(raw.photo.desc, 300);
    const dev = str(raw.photo.dev, 64);
    if (desc && dev) msg.photo = { desc, dev };
  }
  if (raw.from === 'them' && isObj(raw.voice)) msg.voice = { open: stamp(raw.voice.open) };
  if (raw.from === 'me') {
    const review = parseReview(raw.review);
    if (review) msg.review = review;
    if ((CHAT_MOODS as readonly string[]).includes(raw.ended as string)) msg.ended = raw.ended as ChatMood;
  }
  if (isObj(raw.react) && (raw.react.r === '' || isReaction(raw.react.r)) && stamp(raw.react.at)) msg.react = { r: raw.react.r, at: stamp(raw.react.at) };
  return msg;
}

const order = (a: ChatMsg, b: ChatMsg) => a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

const later = (a: MsgReaction | undefined, b: MsgReaction | undefined): MsgReaction | undefined => (!a ? b : !b ? a : a.at !== b.at ? (a.at > b.at ? a : b) : a.r >= b.r ? a : b);

/** Words shown stay shown: the earlier time. A copy without the field (an older build wrote it back) changes nothing. */
const shown = (a: ChatMsg['voice'], b: ChatMsg['voice']): ChatMsg['voice'] => (!a ? b : !b ? a : { open: a.open && b.open ? Math.min(a.open, b.open) : a.open || b.open });

/** The review comes later than the message (./review): the copy that has one wins; two: the one whose JSON sorts last. */
const seenBy = <T extends MessageReview | ChatPhoto>(a: T | undefined, b: T | undefined): T | undefined => (!a ? b : !b ? a : JSON.stringify(a) >= JSON.stringify(b) ? a : b);

/**
 * Two copies of one message, each part by its own rule (so the merge keeps its laws): the words by JSON order, the reaction
 * by its time (the same time: the name that sorts last), the mood and "ended without a text" kept from whichever has it.
 */
function mergeMsg(a: ChatMsg, b: ChatMsg): ChatMsg {
  const { react: ra, ended: ea, voice: va, review: wa, photo: pa, mood: ma, said: sa, ...x } = a;
  const { react: rb, ended: eb, voice: vb, review: wb, photo: pb, mood: mb, said: sb, ...y } = b;
  const react = later(ra, rb);
  const voice = shown(va, vb);
  const ended = (ea ?? '') >= (eb ?? '') ? ea : eb;
  const review = seenBy(wa, wb);
  const photo = seenBy(pa, pb); // builds before the photos write the message back without it
  const mood = (ma ?? '') >= (mb ?? '') ? ma : mb; // builds before a mood was added drop it the same way
  const said = Math.max(sa ?? 0, sb ?? 0); // (as well)
  return { ...(JSON.stringify(x) >= JSON.stringify(y) ? x : y), ...(said ? { said } : {}), ...(mood ? { mood } : {}), ...(photo ? { photo } : {}), ...(review ? { review } : {}), ...(voice ? { voice } : {}), ...(ended ? { ended } : {}), ...(react ? { react } : {}) };
}

/** Union of messages by id (two copies: mergeMsg), after `cleared`, the newest THREAD_MAX. */
function unite(lists: readonly (readonly ChatMsg[])[], cleared: number): ChatMsg[] {
  const byId = new Map<string, ChatMsg>();
  for (const list of lists) {
    for (const msg of list) {
      if (msg.at <= cleared) continue;
      const cur = byId.get(msg.id);
      byId.set(msg.id, cur ? mergeMsg(cur, msg) : msg);
    }
  }
  return [...byId.values()].sort(order).slice(-THREAD_MAX);
}

export function parseThread(raw: unknown): ChatThread {
  const o = isObj(raw) ? raw : {};
  const cleared = stamp(o.cleared);
  const msgs = (Array.isArray(o.msgs) ? o.msgs : []).map(parseMsg).filter((m): m is ChatMsg => !!m);
  return { msgs: unite([msgs], cleared), cleared };
}

export function parseThreads(raw: unknown): ChatThreads {
  const o = isObj(raw) ? raw : {};
  const src = isObj(o.threads) ? o.threads : {};
  const threads: Record<string, ChatThread> = {};
  for (const who of Object.keys(src).sort()) {
    if (!validWho(who)) continue;
    const t = parseThread(src[who]);
    if (t.msgs.length || t.cleared) threads[who] = t;
  }
  return { version: 1, threads };
}

export function mergeChatThreads(a: ChatThreads, b: ChatThreads): ChatThreads {
  const threads: Record<string, ChatThread> = {};
  const whos = new Set([...Object.keys(a.threads), ...Object.keys(b.threads)]);
  for (const who of [...whos].sort()) {
    const x = a.threads[who];
    const y = b.threads[who];
    const cleared = Math.max(x?.cleared ?? 0, y?.cleared ?? 0);
    const msgs = unite([x?.msgs ?? [], y?.msgs ?? []], cleared);
    if (msgs.length || cleared) threads[who] = { msgs, cleared };
  }
  return { version: 1, threads };
}

/** The thread with a person (empty when none). */
export function threadOf(t: ChatThreads, who: string): ChatThread {
  return Object.hasOwn(t.threads, who) ? t.threads[who] : { msgs: [], cleared: 0 };
}

/** The threads with messages added to one person's (kept in order, capped). */
export function withMessages(t: ChatThreads, who: string, msgs: readonly ChatMsg[]): ChatThreads {
  if (!validWho(who)) return t;
  const cur = threadOf(t, who);
  return { version: 1, threads: { ...t.threads, [who]: { msgs: unite([cur.msgs, msgs], cur.cleared), cleared: cur.cleared } } };
}

/**
 * The learner's reaction on one of the person's messages: the same one again takes it off (`''`, kept with its time). Always
 * later than what it replaces, whatever this machine's clock says.
 */
export function withReaction(t: ChatThreads, who: string, id: string, r: Reaction | '', now: number): ChatThreads {
  const cur = threadOf(t, who);
  const old = cur.msgs.find((m) => m.id === id && m.from === 'them');
  const had = old?.react?.r ?? '';
  const next = r === had ? '' : r;
  if (!old || next === had) return t;
  const react: MsgReaction = { r: next, at: Math.max(Math.floor(now), (old.react?.at ?? 0) + 1) };
  return { version: 1, threads: { ...t.threads, [who]: { ...cur, msgs: cur.msgs.map((m) => (m === old ? { ...m, react } : m)) } } };
}

/** What the review found, on the learner's message it is about (gone meanwhile: nothing changes). */
export function withReview(t: ChatThreads, who: string, id: string, review: MessageReview): ChatThreads {
  const cur = threadOf(t, who);
  if (!cur.msgs.some((m) => m.id === id && m.from === 'me')) return t;
  return { version: 1, threads: { ...t.threads, [who]: { ...cur, msgs: cur.msgs.map((m) => (m.id === id ? { ...m, review } : m)) } } };
}

/** The words of these voice messages are on the screen now: once, for good (a text, or one shown before, is left alone). */
export function withVoiceOpened(t: ChatThreads, who: string, ids: readonly string[], now: number): ChatThreads {
  const cur = threadOf(t, who);
  if (!cur.msgs.some((m) => m.voice && !m.voice.open && ids.includes(m.id))) return t;
  const msgs = cur.msgs.map((m) => (m.voice && !m.voice.open && ids.includes(m.id) ? { ...m, voice: { open: Math.max(1, Math.floor(now)) } } : m));
  return { version: 1, threads: { ...t.threads, [who]: { ...cur, msgs } } };
}

/** "Xóa đoạn chat": everything said with this person until `now` goes, here and on the other machines. */
export function withCleared(t: ChatThreads, who: string, now: number): ChatThreads {
  if (!validWho(who)) return t;
  const cur = threadOf(t, who);
  const cleared = Math.max(cur.cleared, Math.floor(now));
  return { version: 1, threads: { ...t.threads, [who]: { msgs: unite([cur.msgs], cleared), cleared } } };
}

/** A new message id (unique enough across machines: time + random). */
export function newMsgId(now: number, rnd: () => number = Math.random): string {
  const r = Math.floor(rnd() * 36 ** 6)
    .toString(36)
    .padStart(6, '0');
  return `${Math.floor(now).toString(36)}-${r}`;
}

/** The last messages sent to the model with a new one (WINDOW_MSGS), oldest first. */
export function chatWindow(thread: ChatThread, max: number = WINDOW_MSGS): ChatMsg[] {
  return thread.msgs.slice(-max);
}

/** The person whose thread changed last (for the contact list's order): time of the last message, 0 when none. */
export function lastAt(t: ChatThreads, who: string, now: number): number {
  const m = threadOf(t, who).msgs;
  return m.length ? saidHere(m[m.length - 1], now) : 0;
}
