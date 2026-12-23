// A second voice for the practice pages (docs/audio.md → "The study part's optional clips"): a man's voice beside Kore,
// so a sentence that comes back is known by its sounds and not by one recording. Only from a shipped clip: while the
// clip is not made (or the learner uses the browser voice) everything sounds as before, in Kore.
//
// Fenrir, not Puck: the checkup is read by Puck and Charon, and practising with the test's own reader would lift the
// score without better listening.

import { audioKey, type AudioClipMode } from './audioKey';
import { hasShippedClip, peekAudioManifest, type AudioManifest } from './audioManifest';
import { getSettings } from './settings';
import type { SpeakVoice } from './tts';

export const SECOND_VOICE: SpeakVoice = { voice: 'Fenrir', gender: 'male' };

/**
 * The clip groups of the study part, all optional (core/audioInventory OPTIONAL_CLIP_SOURCES), in the order worth
 * making them: the missed place said clearly; then the second voice for the sound pairs, the 300 sentences, the phrases.
 */
export const STUDY_CLIP_GROUPS = ['study-spots', 'study-pairs', 'study-sentences', 'study-phrases'] as const;
export type StudyClipGroup = (typeof STUDY_CLIP_GROUPS)[number];

/** Whether this meeting is one for the second voice: every other time a card comes back (never the first meeting). */
export const isSecondVoiceTurn = (timesMet: number): boolean => Number.isFinite(timesMet) && timesMet > 0 && Math.floor(timesMet) % 2 === 1;

/** The second voice for exactly this playback, or undefined (no such clip, not its turn, browser voice chosen). Pure. */
export function secondVoiceIn(m: AudioManifest | null, engine: string, mode: AudioClipMode, text: string, turn: boolean): SpeakVoice | undefined {
  if (!turn || engine === 'browser' || !m) return undefined;
  return hasShippedClip(m, audioKey(mode, text, SECOND_VOICE)) ? SECOND_VOICE : undefined;
}

export function secondVoiceFor(mode: AudioClipMode, text: string, turn: boolean): SpeakVoice | undefined {
  return turn ? secondVoiceIn(peekAudioManifest(), getSettings().voiceEngine, mode, text, turn) : undefined;
}
