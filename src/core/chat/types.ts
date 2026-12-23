// "Nhắn tin": the learner texts the town's people in English through their own AI key (Cài đặt → Trợ lý AI), as
// writing practice (docs/chat.md). Shared shapes of the two synced keys (./threads chat-threads, ./notes
// writing-notes) and of one AI turn (./prompt). Pure.

import { FACE_MOODS, isFaceMood, type FaceMood } from '../town/faceMood';
import type { MsgReaction } from './reactionKinds';

/** The faces a reply may carry: every face there is (one nobody drew falls back: features/town/portraitSheet), no new mood type. */
export const CHAT_MOODS = FACE_MOODS;
export type ChatMood = FaceMood;

/** Words a model writes for a face that is called something else here. */
const NEAR_MOODS: Readonly<Record<string, ChatMood>> = {
  annoyed: 'pout', irritated: 'pout', grumpy: 'pout', sulking: 'pout', jealous: 'pout', cold: 'serious', upset: 'hurt', furious: 'angry', mad: 'angry', offended: 'hurt', heartbroken: 'hurt', disappointed: 'sad', lonely: 'wistful', missing: 'wistful', nostalgic: 'wistful',
  crying: 'cry', shy: 'flustered', embarrassed: 'flustered', blushing: 'flustered', playful: 'tease', teasing: 'tease', amused: 'laugh', laughing: 'laugh', joyful: 'happy', cheerful: 'happy', smile: 'happy', calm: 'neutral', warm: 'gentle', loving: 'love', touched: 'moved', grateful: 'moved',
  anxious: 'nervous', afraid: 'scared', tired: 'sleepy', curious: 'thinking', apologetic: 'sorry', guilty: 'sorry', shocked: 'surprised', relief: 'relieved',
};

/** The face a model named, read kindly: its case and near words; anything else is neutral. */
export function readMood(raw: unknown): ChatMood {
  const m = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  return isFaceMood(m) ? m : Object.hasOwn(NEAR_MOODS, m) ? NEAR_MOODS[m] : 'neutral';
}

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
  /** Its place in the thread: later than everything that was there (./store appendMessages). */
  at: number;
  /** When it was really said by the clock of the machine it was said on, where `at` had to be later than that (./threads saidAt). */
  said?: number;
  from: 'me' | 'them';
  text: string;
  /** Their reply's face. */
  mood?: ChatMood;
  /** The learner's message: what the AI noticed (absent = nothing worth a note). */
  review?: MessageReview;
  /** Their reply came with a photo (./photos): what it shows, and the browser that made it (the picture stays there). */
  photo?: ChatPhoto;
  /**
   * Their message came as a voice message (./voice): `open` is when the learner first saw its words, on any machine (0 = only
   * the sound so far).
   */
  voice?: { open: number };
  /** The reaction on it, by whoever did not write it (./reactions). */
  react?: MsgReaction;
  /** The learner's message: they answered it with no text (a reaction, or only read it); the face they had then. */
  ended?: ChatMood;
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
  /** Said face to face (docs/chat.md §16), not texted. */
  said?: true;
  /** The local day its errors were counted on (./produced): dismissing it takes them off there. Absent: never counted. */
  counted?: string;
  /** It came up again in a later conversation (./returning), oldest first: used rightly or not, said or texted. `ai`: rightly by the AI's word alone. */
  back?: { at: number; ok: boolean; said?: true; ai?: true }[];
  /** "AI sai, bỏ lỗi này": dismissed at (a tombstone kept in the record, so a merge never brings it back). */
  gone?: number;
}

export interface WritingNotes {
  version: 1;
  notes: WritingNote[];
}
