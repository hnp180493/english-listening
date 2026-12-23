// IO of "Nhắn tin" (docs/chat.md): the two synced keys KEYS.chatThreads and KEYS.writingNotes, their React hooks,
// and the edits the panel makes. Writes notify this tab, other tabs (storage event) and account sync (saveJSON).

import { useSyncExternalStore } from 'react';
import { KEYS, onAppWrite, saveJSON, STORAGE_PREFIX } from '../storage';
import { emptyNotes, mergeWritingNotes, parseNotes, withDismissed, withMark, withNote } from './notes';
import { emptyThreads, mergeChatThreads, parseThreads, threadOf, withCleared, withMessages, withReaction, withReview, withVoiceOpened } from './threads';
import type { Reaction } from './reactionKinds';
import { emptyMemory, mergeChatMemory, parseMemory, memoryOf, withMemoryCleared, withNoteForgotten, withTurnMemory, type ChatMemory, type MemoryOp } from './memory';
import { emptyProduced, mergeProduced, parseProduced, withDropped, withTurn, withVerdict, type ProducedStore, type Side } from './produced';
import { dayOf, deviceId } from '../history';
import type { ChatMistake, ChatMsg, ChatThreads, MessageReview, WritingNote, WritingNotes } from './types';

interface Box<T> {
  load(): T;
  write(next: T): boolean;
  subscribe(fn: () => void): () => void;
}

/** One synced key with its parser and merger, cached, with its listeners (also core/town/moodStore). */
export function box<T>(key: string, parse: (raw: unknown) => T, merge: (a: T, b: T) => T, empty: () => T): Box<T> {
  let session: T | null = null; // a change whose save failed (storage full): kept for this page
  let cacheRaw: string | null | undefined;
  let cacheSession: T | null = null;
  let cacheValue: T = empty();
  const listeners = new Set<() => void>();
  let hooked = false;
  const readRaw = (): string | null => {
    try {
      return window.localStorage.getItem(STORAGE_PREFIX + key);
    } catch {
      return null;
    }
  };
  const notify = () => {
    for (const fn of [...listeners]) {
      try {
        fn();
      } catch {
        // a listener never breaks a write
      }
    }
  };
  const load = (): T => {
    const raw = readRaw();
    if (raw !== cacheRaw || session !== cacheSession) {
      let parsed: unknown = null;
      try {
        parsed = raw == null ? null : JSON.parse(raw);
      } catch {
        parsed = null;
      }
      const stored = parse(parsed);
      cacheValue = session ? merge(session, stored) : stored;
      cacheRaw = raw;
      cacheSession = session;
    }
    return cacheValue;
  };
  const write = (next: T): boolean => {
    const saved = saveJSON(key, next);
    session = saved ? null : next;
    notify();
    return saved;
  };
  const subscribe = (fn: () => void) => {
    if (!hooked) {
      hooked = true;
      onAppWrite((k) => {
        if (k === key || k === '*') {
          if (k === '*') {
            session = null;
            cacheRaw = undefined;
          }
          notify();
        }
      });
      try {
        window.addEventListener('storage', (e) => {
          if (e.key === null || e.key === STORAGE_PREFIX + key) notify();
        });
      } catch {
        // no DOM (tests)
      }
    }
    listeners.add(fn);
    return () => listeners.delete(fn);
  };
  return { load, write, subscribe };
}

const threads = box<ChatThreads>(KEYS.chatThreads, parseThreads, mergeChatThreads, emptyThreads);
const notes = box<WritingNotes>(KEYS.writingNotes, parseNotes, mergeWritingNotes, emptyNotes);
const memory = box<ChatMemory>(KEYS.chatMemory, parseMemory, mergeChatMemory, emptyMemory);

const produced = box<ProducedStore>(KEYS.chatDays, parseProduced, mergeProduced, emptyProduced);

export const loadProduced = (): ProducedStore => produced.load();

/** What the learner produced, day by day (./produced); re-renders on every change. */
export function useProduced(): ProducedStore {
  return useSyncExternalStore(produced.subscribe, produced.load, produced.load);
}

/** One answered message of the learner, counted on this browser's day (./send, once per turn). */
export function countTurn(side: Side, text: string, at: number): boolean {
  return produced.write(withTurn(produced.load(), deviceId(), dayOf(at), side, text));
}

/** Its review has come and says something (./review): the verdict joins the count. The day it was counted on. */
export function countVerdict(side: Side, mistakes: readonly ChatMistake[], at: number): string {
  const day = dayOf(at);
  produced.write(withVerdict(produced.load(), deviceId(), day, side, mistakes));
  return day;
}

export const loadChatMemory = (): ChatMemory => memory.load();

/** Live memory of every person; re-renders on every change. */
export function useChatMemory(): ChatMemory {
  return useSyncExternalStore(memory.subscribe, memory.load, memory.load);
}

/** One answer's memory notes and summary (core/chat/memory withTurnMemory). */
export function rememberTurn(who: string, ops: readonly MemoryOp[], summary: string, now: number, newId: (n: number) => string, story = ''): boolean {
  const before = memory.load();
  const next = withTurnMemory(before, who, ops, summary, now, newId, story);
  return next === before ? false : memory.write(next);
}

/** The learner deleted one note of what a person remembers. */
export function forgetNote(who: string, id: string, now: number = Date.now()): boolean {
  const before = memory.load();
  const next = withNoteForgotten(before, who, id, now);
  return next === before ? false : memory.write(next);
}

/** "Quên hết": the person forgets everything there is, also what a machine whose clock is ahead has written. */
export function forgetAll(who: string, now: number = Date.now()): boolean {
  const before = memory.load();
  const p = memoryOf(before, who);
  const next = withMemoryCleared(before, who, Math.max(now, p.cleared + 1, p.summary?.at ?? 0, p.story?.at ?? 0, ...p.notes.map((n) => Math.max(n.up, n.gone ?? 0))));
  return next === before ? false : memory.write(next);
}

export const loadChatThreads = (): ChatThreads => threads.load();
export const loadWritingNotes = (): WritingNotes => notes.load();

/** Live threads; re-renders on every change (this tab, another tab, account sync). */
export function useChatThreads(): ChatThreads {
  return useSyncExternalStore(threads.subscribe, threads.load, threads.load);
}

/** Live notes. */
export function useWritingNotes(): WritingNotes {
  return useSyncExternalStore(notes.subscribe, notes.load, notes.load);
}

export function subscribeWritingNotes(fn: () => void): () => void {
  return notes.subscribe(fn);
}

/**
 * What is said now comes last, in the order given and after a "Xóa đoạn chat", whatever this machine's clock says: a message
 * or a clear stamped by a clock that is ahead would else swallow it, or put the talk out of order for good (it is sent to the
 * model in this order). When it was really said stays on it (`said`): a mood, an apology or a reaction goes by that. The learner's message was sent before a clear pressed while its answer was on its way: kept, whole.
 */
export function appendMessages(who: string, msgs: readonly ChatMsg[]): boolean {
  const before = threads.load();
  const th = threadOf(before, who);
  const last = Math.max(th.cleared, ...th.msgs.map((m) => m.at));
  const next = withMessages(before, who, msgs.map((m, i) => (m.at > last + i ? m : { ...m, at: last + 1 + i, said: m.at })));
  return next === before ? false : threads.write(next);
}

/** The learner reacts to a person's message (again: takes it off). Only stored: never an AI request (./send tells the next one). */
export function reactTo(who: string, id: string, r: Reaction | '', now: number = Date.now()): boolean {
  const before = threads.load();
  const next = withReaction(before, who, id, r, now);
  return next === before ? false : threads.write(next);
}

/** What the review of one of the learner's messages found (./review): the dot on it. */
export function reviewOf(who: string, id: string, review: MessageReview): boolean {
  const before = threads.load();
  const next = withReview(before, who, id, review);
  return next === before ? false : threads.write(next);
}

/** The words of these voice messages were shown (./voice). Only stored. */
export function openVoices(who: string, ids: readonly string[], now: number = Date.now()): boolean {
  const before = threads.load();
  const next = withVoiceOpened(before, who, ids, now);
  return next === before ? false : threads.write(next);
}

/** "Xóa đoạn chat": every message there is goes (as in forgetAll); the notes (and their cards) stay. */
export function clearChat(who: string, now: number = Date.now()): boolean {
  const before = threads.load();
  const next = withCleared(before, who, Math.max(now, ...threadOf(before, who).msgs.map((m) => m.at)));
  return next === before ? false : threads.write(next);
}

export function addWritingNote(note: WritingNote): boolean {
  return notes.write(withNote(notes.load(), note));
}

/** An old mistake came up again (./returning). */
export function markWritingNote(id: string, mark: NonNullable<WritingNote['back']>[number]): boolean {
  const before = notes.load();
  const next = withMark(before, id, mark);
  return next === before ? false : notes.write(next);
}

/** "AI sai, bỏ lỗi này": the note stops counting; its Ôn tập card has no content any more. */
export function dismissWritingNote(id: string, now: number = Date.now()): boolean {
  const before = notes.load();
  const next = withDismissed(before, id, now);
  if (next === before) return false;
  const note = before.notes.find((n) => n.id === id);
  // (its error stops counting in the day's record too: ./produced)
  if (note?.counted) {
    const counts = produced.load();
    const less = withDropped(counts, deviceId(), note.counted, note.said ? 'face' : 'text', note.id, note.mistakes);
    if (less !== counts) produced.write(less);
  }
  return notes.write(next);
}
