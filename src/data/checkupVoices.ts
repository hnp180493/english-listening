// The voices of the checkup (owner 2026-12-20: the test should not be one voice the learner already knows by heart).
// The A–F items keep the app's usual voice; the items added that day are read by the others, and a passage can be a
// talk between two of them. Shipped clips carry the voice in their key (core/audioKey.ts ClipVoice), so changing a
// voice or accent here means new clips (docs/audio.md). Without a clip a line plays the browser voice, as everywhere.

import type { ClipVoice } from '../core/audioKey';
import type { CheckupVoiceId } from './benchmarkTypes';

export const CHECKUP_VOICES: Readonly<Record<CheckupVoiceId, ClipVoice | null>> = {
  'us-f': null, // Gemini Kore, General American: every clip made before 2026-12-20
  'us-m': { voice: 'Puck' },
  'uk-m': { voice: 'Charon', accent: 'light British accent' },
  'au-f': { voice: 'Aoede', accent: 'light Australian accent' },
};

/** The clip voice of an item's voice id (null = the default voice). */
export function checkupClipVoice(id: CheckupVoiceId | undefined): ClipVoice | null {
  return id ? CHECKUP_VOICES[id] : null;
}
