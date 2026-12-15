// How a line of a "cảnh nghe" (./sceneTypes) is said. Owner, 2026-11-25: browser voice only for every resident ("bỏ ra đi
// khỏi tốn token tạo giọng"); reversed 2026-12-15 ("làm giọng gemini đi"): a town resident's line plays their own
// Gemini clip (./townSceneLines, optional group town-scenes, made when the owner runs `--source town-scenes`) when the
// manifest has it, else the browser voice as before, never a paid request (browserOnly). Somebody of WESTBAY (Bay FM's
// Marcus and callers, the city's overheard talks, rides, festivals) plays their clip the same way (./cityVoices,
// ./westbayLines groups city-scenes / city-radio). Each speaker still has a browser voice of their own among the browser's
// voices of their sex (tts.ts pickSpeakerVoice). The careful "Rõ từng từ" version and a heard-only speaker (SCENE_VOICES)
// stay the browser's; Cài đặt's voiceEngine 'browser' wins.
//
// Connected by default (anything shown decoded must sound decoded: core/playback.ts); the careful version only after
// the questions. A browser voice reads word by word and reduces little: these scenes are for following a talk, not
// the place to train the ear on connected speech (that is Chép chính tả and the residents' own episodes).

import { dictationAudio } from '../../features/dictation/decodeCache';
import { CAREFUL_RATE } from '../playback';
import { audioKey } from '../audioKey';
import { hasShippedClip, peekAudioManifest } from '../audioManifest';
import { getSettings } from '../settings';
import type { SpeakOptions, SpeakVoice } from '../tts';
import { SCENE_VOICES, type SceneLine } from './sceneTypes';
import { CAST_VOICES } from './voices';
import { cityVoice, westbaySpeakVoice } from './cityVoices';

/**
 * The voice a TOWN resident's scene line is said in: their Gemini voice (./voices) when its clip of `text` (connected) is
 * shipped and Cài đặt does not say "browser voice only"; else `fallback`. Like westbaySpeakVoice: while the manifest is
 * not known yet the clip voice is passed on (the player waits for it, browserOnly keeps the paid voice out).
 */
export function townSpeakVoice(who: string, text: string, fallback: SpeakVoice | null): SpeakVoice | null {
  const clip = who !== 'player' && Object.hasOwn(CAST_VOICES, who) ? CAST_VOICES[who] : null;
  if (!clip || getSettings().voiceEngine === 'browser') return fallback;
  const manifest = peekAudioManifest();
  if (manifest && !hasShippedClip(manifest, audioKey('connected', text.trim(), clip))) return fallback;
  return clip;
}

export interface SceneLinePlayback {
  text: string;
  options: SpeakOptions;
}

/**
 * The voice of whoever says a scene's line: a name of the scene's own (`scene-<who>`, no Gemini voice's name, so no
 * clip is ever looked up or made under it) and the speaker's sex, a resident's (./voices) or a heard-only speaker's
 * (SCENE_VOICES). Null for a speaker nobody knows (the learner's own voice then).
 */
export function sceneVoice(who: string): SpeakVoice | null {
  const gender = (Object.hasOwn(CAST_VOICES, who) ? CAST_VOICES[who] : undefined)?.gender ?? (Object.hasOwn(SCENE_VOICES, who) ? SCENE_VOICES[who] : undefined)?.gender;
  return gender ? { voice: `scene-${who}`, gender } : null;
}

/** What to pass to speak() for a line: `speak(p.text, p.options)`. `browserOnly` always. */
export function sceneLinePlayback(line: Pick<SceneLine, 'who' | 'text' | 'say'>, level: number, careful = false): SceneLinePlayback {
  const audio = dictationAudio({ text: line.text, level, ...(line.say ? { say: line.say } : {}) });
  const voice = sceneVoice(line.who);
  if (careful) return { text: audio.careful.trim(), options: { mode: 'careful', rate: CAREFUL_RATE, voice, browserOnly: true } };
  // a heard-only speaker's manner (Bay FM's callers): faster, quieter (the learner's own rate times theirs)
  const manner = Object.hasOwn(SCENE_VOICES, line.who) ? SCENE_VOICES[line.who] : undefined;
  const options: SpeakOptions = { mode: 'connected', voice, browserOnly: true };
  if (manner?.rate) options.rate = Math.min(1.6, (getSettings().rate || 1) * manner.rate);
  if (manner?.volume) options.volume = manner.volume;
  const text = audio.connected.trim();
  // somebody of Westbay (Bay FM, the city's talks, a ride, a festival; owner 2026-11-30): their Gemini clip when it is
  // made, else this browser voice; a clip's manner is in its note, not in a loudness (./cityVoices)
  const clip = westbaySpeakVoice(cityVoice(line.who), text, voice);
  if (clip !== voice) {
    delete options.volume;
    options.voice = clip;
  } else if (!manner) {
    // a town resident (owner 2026-12-15): their own clip when made
    const own = townSpeakVoice(line.who, text, voice);
    if (own !== voice) options.voice = own;
  }
  return { text, options };
}
