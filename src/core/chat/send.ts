// Sending one message of "Nhắn tin" (docs/chat.md): ONE streamed request to the learner's AI provider for the answer (no retry,
// no repair round: a free key allows few requests). The reply shows as it is written (`onReply`); the rest of the JSON is read
// when the stream ends (missing or broken: dropped, the reply kept). Then both messages are kept, and a second request
// reviews what the learner wrote (./review: `reviewed`), which nothing here waits for. Only ever called from the learner's
// click on "Gửi": nothing here runs on a timer or in a loop.

import { aiStream, AiError } from '../ai';
import { deviceId } from '../history';
import { CHAT_MAX_TOKENS, closedReply, jsonReplySoFar, chatMessages, chatSchema, chatSystem, openingTexts, pullPhotoLine, sanitizeChatTurn, splitTurn, streamedReaction, streamedReply, wornOut, type ChatContext } from './prompt';
import { countTurn, loadChatMemory, rememberTurn } from './store';
import { closingOf, noTextAnswer, wordlessFor, type Ending, type Reaction } from './reactions';
import { reviewMessage, type Reviewed } from './review';
import { mendOf, type Mend } from '../town/moodEffects';
import { splitReply } from './rhythm';
import { noteAgo } from './ago';
import { storyDaysOld } from '../town/storyClock';
import { liveMemory, memoryOf, memoryRefs, notesToShow, parseMemoryOps, tidyNote, type PersonMemory } from './memory';
import { chatWindow, MESSAGE_MAX, newMsgId, saidAt } from './threads';
import { faceWords } from './face';
import { threadTurns, type TurnStore } from './turns';
import { UPSET_MOODS } from '../town/mood';
import { offerVoice, streamedVoice } from './voice';
import type { ChatMsg } from './types';

export interface SentTurn {
  me: ChatMsg;
  /**
   * Their reply; written as several texts: the last of them, which carries the face and the photo. Null: they answered with
   * no text (`me.ended`): a reaction (`me.react`), or they only read it.
   */
  them: ChatMsg | null;
  /** When the answer came. */
  at: number;
  /** Every text of the reply, in order (the last is `them`; none when there is no text). */
  parts: ChatMsg[];
  /** What the learner's words did to a quarrel there was (null: there was none an apology could end). The caller writes it down (core/town/moodStore noteSorry). */
  mend: Mend | null;
  /** What the review of the learner's message found, once it has come (./review: a request of its own; never rejects). */
  reviewed: Promise<Reviewed>;
  /** The old mistake of `ctx.old` went with this message (a quarrel or a goodbye leaves it out). */
  old: boolean;
}

/** Not the time for an old mistake: cross at all, heartbroken, or as sad as after a divorce was filed or a home left. */
const tooSore = (f: ChatContext['feeling']): boolean => !!f && (UPSET_MOODS.has(f.mood) || f.mood === 'heartbroken' || (f.mood === 'sad' && f.strength >= 3));

/** What they said since the learner's last message. */
function theirLast(window: readonly ChatMsg[]): string {
  const from = window.findLastIndex((m) => m.from === 'me');
  return window.slice(from + 1).map((m) => m.text).join(' ');
}

/**
 * A line for the model when the chat has been quiet for a while (null: not long): how many game days have gone by on the
 * same clock as everything else in the prompt (./ago; the town stands still while the learner is away). What was planned
 * for "tonight" or "tomorrow" has come and gone, and the person must not ask whether it is still on.
 */
export function quietLine(lastAt: number | undefined, now: number): string | null {
  if (!lastAt) return null;
  if (now - lastAt < 20 * 60_000) return null;
  const days = storyDaysOld(lastAt, now);
  const span = days >= 1 ? `${days} game ${days === 1 ? 'day has' : 'days have'} passed` : 'A good while has passed';
  return `${span} since your last messages to each other. Any plan you made earlier (tonight, tomorrow, this weekend, a date) is long past: never ask whether it is still on or whether they are still coming, and do not act as if it were just now. Say it has been a while, or talk about now.`;
}

/**
 * What they remember, as the prompt shows it. Anything written before the last change in the relationship (a break-up, a
 * reunion: `since`) is history: a rolling summary from before it is dropped, a feeling or an open thread from before it is
 * dropped (they hold "tonight" and "still hurt" that are not true any more), a plain fact stays but says it is older. Of the
 * rest, what says the same twice and all but the newest feelings stay out (./memory notesToShow). The
 * refs stay those of the whole list, so an answer can still update a note by its ref.
 */
export function memoryForPrompt(mem: PersonMemory, since: ChatContext['since'], now: number): NonNullable<ChatContext['memory']> {
  const stale = (t: number) => !!since && t < since.at;
  const live = liveMemory(mem);
  const shown = new Set(notesToShow(live.filter((n) => !(stale(n.up) && n.kind !== 'fact'))));
  const notes = live
    .map((n, i) => ({ n, ref: `#${i + 1}` }))
    .filter(({ n }) => shown.has(n))
    .map(({ n, ref }) => ({ ref, kind: n.kind, text: stale(n.up) ? `${tidyNote(n.text)} [written BEFORE ${since!.label}: may be out of date]` : tidyNote(n.text), ago: noteAgo(n.up, now) }));
  return { notes, summary: mem.summary && !stale(mem.summary.at) ? mem.summary.text : '', story: mem.story?.text ?? '' };
}

/** The last few messages and the new one, for the people they name (./daily). */
export const talkOf = (window: readonly ChatMsg[], text = ''): string => [...window.slice(-4).map((m) => m.text), text].join(' ');

/** What they remember about the learner (./memory), added to the context: sent with every message and every text they write first. */
export function contextWithMemory(ctx: ChatContext, now: number): ChatContext {
  // (nobody who is cross or badly hurt tells what happened at the shop, and an errand is only acted out: no day of theirs then, ./daily)
  const { daily, ...rest } = ctx;
  return { ...rest, ...(daily && !ctx.task && !tooSore(ctx.feeling) ? { daily } : {}), memory: memoryForPrompt(memoryOf(loadChatMemory(), ctx.who), ctx.since, now) };
}

/** The model answered but nothing usable came back (Vietnamese, shown as the AI layer's errors are). */
export const CHAT_UNUSABLE = 'AI trả lời không dùng được. Hãy gửi lại.';

/**
 * Send `text` to the person of `ctx`. Throws an AiError (no key, quota, network…: its Vietnamese message is shown)
 * or an Error(CHAT_UNUSABLE). Nothing is stored unless the reply is usable. `upset`: they are cross over something words can
 * mend (ctx.feeling.mend), how much and since when. `onReaction` / `onNoText`: as soon as the stream says so, before the
 * rest has come: the reaction on this message, and that no text follows it. `voice`: this learner takes voice messages and
 * something here can speak; whether this answer may be one is decided before the request (./voice offerVoice). Then nothing of
 * it goes to `onReply` until the stream has said it is a text; `onVoice` when it has said it is a voice message.
 * `turns`: where the talk is kept (./turns; the thread unless given). Face to face (ctx.medium, ./face) the answer is always
 * words, one line with nothing in it that cannot be said; `onReply` comes once, when its first words have; `onSaid` gives it whole as soon as the stream has closed it, before
 * the rest has come, so it can be spoken at once. `signal` stops the answer only: once it is kept, the review runs to its end.
 */
export async function sendChatMessage(ctx: ChatContext, rawText: string, opts: { signal?: AbortSignal; now?: () => number; onReply?: (soFar: string) => void; onReaction?: (r: Reaction) => void; onNoText?: () => void; onVoice?: () => void; voice?: boolean; rnd?: () => number; upset?: { strength: number; since: number }; turns?: TurnStore; onSaid?: (words: string) => void } = {}): Promise<SentTurn> {
  const text = rawText.replace(/\s+/g, ' ').trim().slice(0, MESSAGE_MAX);
  if (!text) throw new Error(CHAT_UNUSABLE);
  const clock = opts.now ?? Date.now;
  const sentAt = clock();
  const forgotten = memoryOf(loadChatMemory(), ctx.who).cleared;
  const face = ctx.medium === 'face';
  // (an errand is acted out, ./task: a real quarrel is not in it, and nothing said in it is kept as true)
  const task = face ? ctx.task : undefined;
  const turns = opts.turns ?? threadTurns;
  const window = chatWindow({ msgs: [...turns.all(ctx.who)], cleared: 0 });
  // what they remember (./memory): sent with every message; the answer may add to it (no extra request)
  const refs = memoryRefs(memoryOf(loadChatMemory(), ctx.who));
  // (the texts they sent before the learner's first message in the window: chatMessages leaves them out)
  const opened = openingTexts(window);
  const quiet = face || !window.length ? null : quietLine(saidAt(window[window.length - 1]), sentAt);
  // whether they may answer this with no text at all, and whether it closes the talk (./reactions; docs/chat.md §14)
  const ending: Ending = { wordless: face ? 'no' : wordlessFor(text, window, ctx.feeling), closing: closingOf(text, window) };
  // an old mistake is no matter for somebody who is cross or badly hurt, or for a goodbye (./returning)
  const old = tooSore(ctx.feeling) || ending.closing ? undefined : ctx.old;
  // whether this answer may come as sound (./voice; docs/chat.md §15): never a request of its own
  const mayVoice = !face && !!opts.voice && offerVoice(text, window, ctx.feeling, opts.rnd);
  // (voice messages off, or no voice on this device: the learner reads the words, so the model is not told they only heard them)
  const read = opts.voice === false ? window.map((m) => (m.voice && !m.voice.open ? { ...m, voice: { open: m.at } } : m)) : window;
  const withMemory: ChatContext = { ...contextWithMemory(ctx, sentAt), ...(opened.length ? { opened } : {}), ...(quiet ? { quiet } : {}), worn: wornOut(window, ctx.player.name), window: read, talk: talkOf(window, text), ending, old, ...(task ? { feeling: undefined } : {}), ...(mayVoice ? { voice: true } : {}) };
  // the reply shows as it is written; the rest is read once the stream ends
  let shown = '';
  let reacted = false;
  let silent = false;
  let voiced = false;
  let said = false;
  const res = await aiStream(
    { system: chatSystem(withMemory), messages: chatMessages(window, text), json: { schema: chatSchema(mayVoice), name: 'chat_turn' }, maxTokens: CHAT_MAX_TOKENS, reasoning: 'off', temperature: 0.8, signal: opts.signal },
    (_piece, soFar) => {
      if (face) {
        if (!shown && (shown = streamedReply(soFar))) opts.onReply?.(shown);
        const whole = said ? null : closedReply(soFar);
        const words = whole ? faceWords(whole) : '';
        if (words) {
          said = true;
          opts.onSaid?.(words);
        }
        return;
      }
      // (a turn that may be a voice message shows no word before the flag says it is none: absent or late, only the end tells)
      const flag = mayVoice ? streamedVoice(soFar) : false;
      if (flag && !voiced) {
        voiced = true;
        opts.onVoice?.();
      }
      const v = flag === false ? streamedReply(soFar) : '';
      if (v !== shown) {
        shown = v;
        opts.onReply?.(v);
      }
      if (reacted && silent) return;
      const r = streamedReaction(soFar);
      if (r.reaction && !reacted) {
        reacted = true;
        opts.onReaction?.(r.reaction);
      }
      const instead = r.empty && !silent ? noTextAnswer(r.raw, ending) : undefined;
      if (instead !== undefined) {
        silent = true;
        if (instead && !reacted) {
          reacted = true;
          opts.onReaction?.(instead);
        }
        opts.onNoText?.();
      }
    },
    // (a busy model that never starts answering moves to the lighter one after 20 s: core/ai busyFallback)
    { retries: 0, timeoutMs: 20_000 },
  );
  if (opts.signal?.aborted) throw new AiError('aborted', 'Đã hủy.');
  const { reply: written, tail, reaction, voice } = splitTurn(res.text);
  const reply = face ? faceWords(jsonReplySoFar(res.text) ?? written) : written;
  // a missing or broken rest: the reply is kept, the rest dropped quietly (never asked again)
  const turn = sanitizeChatTurn({ ...(tail ?? {}), reaction, voice, reply }, { ...ending, photos: !face && ctx.photos, voice: mayVoice });
  if (!turn) throw new Error(CHAT_UNUSABLE);
  if (face) Object.assign(turn, { reaction: null, photo: undefined });
  // a photo described in the message instead of the JSON: the line becomes the photo (prompt.ts pullPhotoLine)
  if (ctx.photos && !face && !turn.photo) {
    const pulled = pullPhotoLine(turn.reply);
    if (pulled) Object.assign(turn, pulled);
  }
  const at = Math.max(clock(), sentAt + 1);
  const me: ChatMsg = { id: newMsgId(sentAt), at: sentAt, from: 'me', text, ...(turn.reply ? {} : { ended: turn.mood }), ...(turn.reaction ? { react: { r: turn.reaction, at } } : {}) };
  // a photo with the reply (./photos): the message says so here; the caller makes the picture (one more request)
  const photo = turn.photo && ctx.photos ? { desc: turn.photo, dev: deviceId() } : undefined;
  const texts = splitReply(turn.reply);
  const last = at + texts.length - 1;
  const parts: ChatMsg[] = texts.slice(0, -1).map((t, i) => ({ id: newMsgId(at + i), at: at + i, from: 'them', text: t }));
  // (no text: nothing of theirs is stored, the learner's message says how it ended)
  const them: ChatMsg | null = !texts.length ? null : { id: newMsgId(last), at: last, from: 'them', text: texts[texts.length - 1], mood: turn.mood, ...(photo ? { photo } : {}), ...(turn.voice ? { voice: { open: 0 } } : {}) };
  if (them) parts.push(them);
  const mine = opts.upset ? [...turns.all(ctx.who).filter((m) => m.from === 'me' && saidAt(m) > opts.upset!.since).map((m) => m.text), text] : [];
  const mend = opts.upset ? mendOf(turn.forgive, opts.upset.strength, mine) : null;
  turns.keep(ctx.who, [me, ...parts]);
  countTurn(face ? 'face' : 'text', text, sentAt);
  // the notes and summary of this answer (a missing or broken part: nothing changes; "Quên hết" pressed since "Gửi": nothing
  // either, they were written from what is now forgotten)
  if (tail && !task && memoryOf(loadChatMemory(), ctx.who).cleared === forgotten) {
    const { ops, summary, story } = parseMemoryOps(tail.memory, refs);
    if (ops.length || summary || story) rememberTurn(ctx.who, ops, summary, at, (k) => newMsgId(at + k), story);
  }
  const reviewed = reviewMessage(ctx.who, me, { you: ctx.player.name, name: ctx.name, before: window, face, reply: turn.reply, ...(task ? { task } : {}), ...(old ? { old } : {}) }, turns, clock, theirLast(window));
  return { me, them, at: them?.at ?? at, parts, mend, reviewed, old: !!old };
}
