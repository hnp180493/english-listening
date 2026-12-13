// The voices of Westbay's police (core/town/scanner.ts): Dispatch, the patrol's unit, the officer at a stop.
// A line whose clip is made plays that clip (Gemini, or Kokoro where the manifest says so); a line without one stays
// the browser's voice, never the paid AI voice. Connected as the decoder writes it, "Nghe chậm" slower and still
// connected. One at a time. A storm cuts the call sign: that line is said in pieces, in the browser's voice.

import { getSettings } from '../../../core/settings';
import type { ScanLine } from '../../../core/town/scanner';
import { speak, stopSpeaking, type SpeakOptions, type SpeakVoice } from '../../../core/tts';
import { dictationAudio } from '../../dictation/decodeCache';
import { scannerStatic, staticPieces, stormStatic } from '../../../core/town/skyRules';
import { skyNow } from '../../../core/town/skyNow';
import { scannerClipVoice } from '../../../core/town/scannerClips';
import { westbaySpeakVoice } from '../../../core/town/cityVoices';

const VOICE: Readonly<Record<ScanLine['who'], SpeakVoice | null>> = {
  dispatch: { voice: 'scene-police-dispatch', gender: 'female' },
  unit: { voice: 'scene-police-unit', gender: 'male' },
  officer: { voice: 'scene-police-officer', gender: 'male' },
  // the learner's own line is shown, not said (docs/city.md §5)
  you: null,
};

let gen = 0;

/** Say lines one after another (a new call stops what was being said). Resolves when done or cut off. */
export async function sayScan(lines: readonly ScanLine[], slow = false): Promise<void> {
  const g = ++gen;
  stopSpeaking();
  for (const l of lines) {
    const voice = VOICE[l.who];
    if (!voice || g !== gen) continue;
    // in a storm the call sign at the start is lost to static: a silence, then the rest (core/town/skyRules.ts; the
    // street, the heading, the vehicle and the top are never cut)
    const cut = stormStatic(skyNow().mix.storm) ? scannerStatic(l.text) : l.text;
    if (cut !== l.text) await new Promise((r) => window.setTimeout(r, 700));
    if (g !== gen) continue;
    const text = dictationAudio({ text: staticPieces(cut).join(' '), level: 2 }).connected.trim();
    // a clip cannot be quieter, and a broken line is said in pieces: those stay the browser's
    const clipped = cut === l.text ? westbaySpeakVoice(scannerClipVoice(l.who), text, voice) : voice;
    const opts: SpeakOptions = { mode: 'connected', voice: clipped, browserOnly: true, ...(slow ? { slow: true } : { rate: getSettings().rate || 1 }) };
    try {
      await speak(text, opts);
    } catch {
      // a voice that fails says nothing; the words are there to read
    }
  }
}

export function hushScan(): void {
  gen++;
  stopSpeaking();
}
