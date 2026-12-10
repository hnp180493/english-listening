// "Nghe lại băng" in the hideout (docs/town.md §29) and on the house's tape player ("Nhà riêng"): the review cards of the
// lines missed (`talk:…`) resolved to what to play and show, as Ôn tập resolves them (features/review/resolve.ts): the
// same speaker's voice (the browser's for Westbay's people, a resident's own Gemini clip), the same connected text.
// The hideout keeps Westbay's (jobs `job-…`, the dispatch office `disp-…`); the house the town's (episodes, quick chats, street talks, married life).

import type { SpeakVoice } from '../../../core/tts';
import type { TapeCard } from '../../../core/town/hideout';
import { jobVoice, revealedName } from '../../../core/town/jobVoice';
import { DISPATCH_CALLER, DISPATCH_TITLE, dispatchCallByRef, dispatchVoice } from '../../../data/city/dispatch';
import { jobLineByRef } from '../../../data/city/jobs';
import { dramaLineByRef } from '../../../core/town/dramaAudio';
import { cityPerson } from '../../../core/town/cityPeople';
import { storyLineById } from '../../../core/town/storyLines';
import { chatLineById } from '../../../core/town/chatLines';
import { speakerName } from '../../../core/town/episodes';
import { voiceOf } from '../../../core/town/voices';

export interface TapeLine {
  ref: string;
  /** What was said (the English shown after listening) and its meaning. */
  text: string;
  vi: string;
  /** Authored connected spelling, when there is one. */
  say?: string;
  /** Who said it and where (a job's title, the dispatch office). */
  speaker: string;
  where: string;
  voice: SpeakVoice | null;
  /** The voice is a Westbay person's: the browser's, never a paid clip (as Ôn tập plays it). */
  browserOnly: boolean;
  /**
   * The speech level the town said it at (an episode's, a quick chat's or street talk's line): the tape plays it at the
   * same speed (dictationRate: level 1 a little slower), as the town and Ôn tập do. Absent: the learner's rate.
   */
  level?: number;
  added: number;
  due: number;
}

/** A card of the tape as a line to play; null when its content is gone (a job rewritten since). */
export function tapeLine(card: TapeCard): TapeLine | null {
  const job = jobLineByRef(card.ref);
  if (job) {
    const voice = jobVoice(job.line.who);
    if (!voice) return null;
    return { ref: card.ref, text: job.line.text, vi: job.line.vi, ...(job.line.say ? { say: job.line.say } : {}), speaker: revealedName(job.line), where: job.job.title, voice, browserOnly: true, added: card.added, due: card.due };
  }
  const call = dispatchCallByRef(card.ref);
  if (call) return { ref: card.ref, text: call.text, vi: call.vi, ...(call.say ? { say: call.say } : {}), speaker: DISPATCH_CALLER, where: DISPATCH_TITLE, voice: dispatchVoice(call), browserOnly: true, added: card.added, due: card.due };
  // married life's drama: a town resident in their own voice, a Westbay person or the clerk in a browser's
  const drama = dramaLineByRef(card.ref);
  if (drama) {
    const voice = jobVoice(drama.line.who);
    if (!voice) return null;
    const westbay = drama.line.who === 'penrose' || !!cityPerson(drama.line.who);
    const speaker = drama.line.who === 'penrose' ? 'Bà Penrose' : speakerName(drama.line.who, drama.partner);
    return { ref: card.ref, text: drama.line.text, vi: drama.line.vi, speaker, where: drama.scene.title, voice, browserOnly: westbay, added: card.added, due: card.due };
  }
  // a line of the town's episodes: the resident's own voice (their shipped clip)
  const found = storyLineById(card.ref);
  if (found && found.line.text.trim()) {
    const { line, episode } = found;
    return { ref: card.ref, text: line.text, vi: line.vi, ...(line.say ? { say: line.say } : {}), speaker: speakerName(line.who, episode.placeId), where: episode.title, voice: voiceOf(line.who, episode.placeId), browserOnly: false, level: episode.level, added: card.added, due: card.due };
  }
  // a resident's line of a quick chat or a street talk: their own voice
  const chat = chatLineById(card.ref);
  if (chat) return { ref: card.ref, text: chat.line.text, vi: chat.line.vi, ...(chat.line.say ? { say: chat.line.say } : {}), speaker: speakerName('them', chat.placeId), where: chat.title, voice: voiceOf('them', chat.placeId), browserOnly: false, level: chat.line.level, added: card.added, due: card.due };
  return null;
}

/** The tape's lines whose content is known, in the tape's order (newest first). */
export function tapeLines(cards: readonly TapeCard[]): TapeLine[] {
  return cards.map(tapeLine).filter((l): l is TapeLine => l !== null);
}
