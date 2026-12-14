// "Nhắn tin": the learner texts the town's people in English through their own AI key (Cài đặt → Trợ lý AI), as
// writing practice (docs/chat.md). Shared shapes of the two synced keys (./threads chat-threads, ./notes
// writing-notes) and of one AI turn (./prompt). Pure.

import type { PortraitMood } from '../../features/town/portraitSheet';

/** The faces a reply may carry: the portraits' own (features/town/portraitSheet SHEET_LAYOUT), no new mood type. */
export const CHAT_MOODS = ['neutral', 'happy', 'sad', 'love', 'surprised', 'moved', 'pout', 'thinking', 'worried'] as const satisfies readonly PortraitMood[];
export type ChatMood = (typeof CHAT_MOODS)[number];

/** What a mistake is about. The learner sees the Vietnamese / English label (./notes CATEGORY_LABEL). */
export const MISTAKE_CATS = [
  'tense',
  'agreement',
  'article',
  'plural',
  'preposition',
  'word-choice',
  'word-order',
  'missing-word',
  'spelling',
  'naturalness',
  'grammar',
] as const;
export type MistakeCat = (typeof MISTAKE_CATS)[number];

/** 'error': wrong English; 'style': correct but not how people say it. */
export type MistakeKind = 'error' | 'style';

export interface ChatMistake {
  /** The learner's words, as they wrote them (a fragment of their message). */
  wrong: string;
  /** What to write there instead. */
  right: string;
  cat: MistakeCat;
  kind: MistakeKind;
  /** One short line in the interface language of the moment it was asked (Vietnamese or English). */
  why: string;
}

/** The quiet review of one message the learner sent (never shown in the chat unless they tap its dot). */
export interface MessageReview {
  /** The whole message as a person would text it, close to the learner's words. */
  fixed: string;
  mistakes: ChatMistake[];
}

/** A photo a person sent: the picture is kept only on the browser that made it (core/chat/photos.ts). */
export interface ChatPhoto {
  /** What it shows, one English line (the model's own description). */
  desc: string;
  /** The device id (core/history deviceId) of the browser that made it. */
  dev: string;
}

export interface ChatMsg {
  /** `<at base36>-<random>`: unique, never changed. */
  id: string;
  at: number;
  from: 'me' | 'them';
  text: string;
  /** Their reply's face. */
  mood?: ChatMood;
  /** The learner's message: what the AI noticed (absent = nothing worth a note). */
  review?: MessageReview;
  /** Their reply came with a photo (./photos): what it shows, and the browser that made it (the picture stays there). */
  photo?: ChatPhoto;
}

export interface ChatThread {
  msgs: ChatMsg[];
  /** "Xóa đoạn chat": every message at or before this time is gone, on every machine (0 = never). */
  cleared: number;
}

/** KEYS.chatThreads: one thread per person (a resident's place id or a Westbay person's id). */
export interface ChatThreads {
  version: 1;
  threads: Record<string, ChatThread>;
}

/** One message of the learner with at least one thing to learn from (KEYS.writingNotes). */
export interface WritingNote {
  /** The message's id (one note per message). */
  id: string;
  at: number;
  /** Who it was written to. */
  who: string;
  text: string;
  fixed: string;
  mistakes: ChatMistake[];
  /** "AI sai, bỏ lỗi này": dismissed at (a tombstone kept in the record, so a merge never brings it back). */
  gone?: number;
}

export interface WritingNotes {
  version: 1;
  notes: WritingNote[];
}
