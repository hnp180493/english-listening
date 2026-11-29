// How a line of a Westbay job is said (core/town/job.ts): Westbay's people and the new ones in their Gemini clip once
// the owner has made it (core/town/cityVoices, owner 2026-11-30), else their browser voice (core/town/jobVoice), never
// the paid voice; a town resident in their Gemini voice (the owner's rule); connected by default (anything shown decoded must sound decoded: core/playback.ts), the
// careful version only in the debrief. `volume` is for a talk overheard from a distance; `slow` for a line asked again
// (a little slower, still connected: core/playback.ts slowRate).

import { CAREFUL_RATE } from '../../../core/playback';
import type { JobLine } from '../../../core/town/job';
import { jobBrowserVoice } from '../../../core/town/jobVoice';
import { cityVoice, noteHeardVoice, westbaySpeakVoice } from '../../../core/town/cityVoices';
import { speak } from '../../../core/tts';
import { getSettings } from '../../../core/settings';
import { cityCastVoice, cityLineText } from '../../../core/town/cityAudio';
import { dictationAudio } from '../../dictation/decodeCache';

export function sayJobLine(line: Pick<JobLine, 'who' | 'text' | 'say'>, level: number, o: { careful?: boolean; volume?: number; slow?: boolean; gender?: 'male' | 'female'; rateFactor?: number } = {}): Promise<void> {
  // the speech level's speed (core/town/difficulty.ts): a factor on the learner's own rate, never a rate of its own
  const rate = o.rateFactor && o.rateFactor !== 1 && !o.slow && !o.careful ? { rate: (getSettings().rate || 1) * o.rateFactor } : {};
  const audio = dictationAudio({ text: line.text, level, ...(line.say ? { say: line.say } : {}) });
  // a town resident (Max, Sam, Grace…): their own Gemini voice for the connected line, the clip the owner generates
  // (core/audioInventory cityJobs; until then the browser's voice of their sex plays); careful: the browser's voice
  const cast = cityCastVoice(line.who);
  // (never the paid voice: a line without its clip plays the browser's voice, exactly as its review card does in Ôn tập,
  // features/review/items/DictItem.tsx browserOnly; BUG-11)
  // (onVoice: what really spoke, for "Trong game: nghe 1 lần là đúng", core/town/gameEar.ts)
  const onVoice = (label: string | null) => noteHeardVoice(line.text, label);
  if (cast && !o.careful) return speak(cityLineText(line, level), { mode: 'connected', voice: cast, browserOnly: true, ...rate, ...(o.slow ? { slow: true } : {}), onVoice });
  const browser = jobBrowserVoice(line.who, o.gender);
  if (o.careful) return speak(audio.careful.trim(), { mode: 'careful', rate: CAREFUL_RATE, voice: browser, browserOnly: true });
  // somebody of Westbay: their Gemini clip when it is made (core/town/cityVoices; a piece of a broken radio line or a
  // talk overheard from a distance, `volume`, has none: the browser's voice), else the browser's voice as before
  const text = audio.connected.trim();
  const voice = westbaySpeakVoice(cityVoice(line.who), text, browser, o.volume !== undefined ? { volume: o.volume } : {});
  const loud = o.volume !== undefined && voice === browser ? { volume: o.volume } : {};
  return speak(text, { mode: 'connected', voice, browserOnly: true, ...rate, ...(o.slow ? { slow: true } : {}), ...loud, onVoice });
}

/** About how long a line takes said (a line too far off to hear still takes its time). */
export function lineSeconds(text: string): number {
  return 0.6 + text.split(/\s+/).length * 0.36;
}

/** A caller's line on the learner's phone (data/city/phoneLines.ts), `{time}` filled with the deadline said. */
export function sayPhoneLine(line: { text: string }, who: string, time: string | null): Promise<void> {
  return sayJobLine({ who, text: time === null ? line.text : line.text.replace('{time}', time) }, 2);
}
