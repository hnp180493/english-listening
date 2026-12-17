// What a line of "Hẹn hò, cưới, con" sends to the voice (docs/town.md §15): owner, 2026-11-22, "mỗi người nên một
// giọng vì đây là game mà, vẫn xài gemini đi". The one place the scene player (features/town/romance/StoryChat) and
// the audio inventory (core/audioInventory → scripts/generate-audio.mjs) get a line's text and voice from, so a
// generated clip is exactly the clip speak() looks up (audioKey(mode, text, voice)).
//
// - 'them': the one courted / the spouse, in their own voice (./voices CAST_VOICES);
// - 'you': the learner's character, a man's voice (Puck) or a woman's (PLAYER_FEMALE), by who they court;
// - 'kid': a child, a boy's or a girl's voice styled as a small child;
// - 'other': somebody else in the scene (`as`): a town resident in their own voice, a Westbay person in a browser voice
//   of their sex (their Gemini clip once made);
// - narration is not spoken.
// A name the learner chose ({name}, {kid}) cannot be in a shipped clip: a name called out (at the start or the end of any
// sentence of the line, or between commas) is left out of the audio, the text still shows it. A line that needs a name
// ("Look at {kid}!") would have no clip: none is written that way (romanceAudio.test.ts fails on one), say "the baby".

import { cityVoice, westbaySpeakVoice } from './cityVoices';
import { cityPerson } from './cityPeople';
import { suitorOf } from '../../data/romance';
import { townPlace } from '../../data/town';
import { guestOf } from '../../data/city/guests';
import type { SpeechMode } from '../playback';
import type { ChatLine, PlayerGender } from './romanceTypes';
import { CAST_VOICES, KID_VOICES, type CastVoice } from './voices';

export { KID_VOICES };

/** The learner's character as a woman (a man is CAST_VOICES.player). */
export const PLAYER_FEMALE: CastVoice = { voice: 'Callirrhoe', gender: 'female' };

/** Who is in the scene: the one courted / the spouse (place id), and the child's sex in a child's scene. */
export interface SceneCast {
  placeId: string;
  kid?: 'boy' | 'girl';
  /** Max's drama: who {other} is (place / Westbay id). A name is no shipped clip's word: there is one clip per name (core/audioInventory). */
  other?: string;
}

/** The learner's character's sex in a scene with this resident (who courts them). */
export function playerGenderWith(placeId: string): PlayerGender {
  return suitorOf(placeId)?.courtedBy ?? 'male';
}

/** The name shown over a line of somebody else in the scene ('other', `as`): the town resident's or the Westbay person's. */
export function otherName(as: string | undefined): string {
  if (!as) return '';
  return townPlace(as)?.resident ?? cityPerson(as)?.name ?? guestOf(as)?.name ?? '';
}

/** The voice of whoever says `who` in a scene with `cast` (`as`: who 'other' is); null for narration. */
export function romanceVoice(who: ChatLine['who'], cast: SceneCast, as?: string): CastVoice | null {
  if (who === 'narr') return null;
  if (who === 'other') {
    if (!as) return null;
    if (Object.hasOwn(CAST_VOICES, as)) return CAST_VOICES[as];
    const p = cityPerson(as) ?? guestOf(as);
    return p ? { voice: `scene-${as}`, gender: p.gender } : null;
  }
  // a Westbay person (docs/marriage-plan.md §7): a browser voice of their sex (the opposite of whoever courts them),
  // never the player's Puck; romancePlayback swaps in their Gemini clip once it is made (./cityVoices)
  if (who === 'them') return Object.hasOwn(CAST_VOICES, cast.placeId) ? CAST_VOICES[cast.placeId] : { voice: 'scene-them', gender: playerGenderWith(cast.placeId) === 'male' ? 'female' : 'male' };
  if (who === 'kid') return KID_VOICES[cast.kid ?? 'girl'];
  return playerGenderWith(cast.placeId) === 'female' ? PLAYER_FEMALE : CAST_VOICES.player;
}

/**
 * The English a clip says for `en`: a name called out at the start ("{name}, …") or the end ("…, {name}.") of a sentence
 * is left out; null when a name is still needed (the line is read by the browser voice with the name filled in).
 * Until 2026-12-16 only the whole line's start and end counted: "We're closed, {name}. And Max is picking me up soon."
 * had no clip and was never counted as missing (owner: "sao vẫn còn giọng trình duyệt?"), and a name that was no call
 * was cut too ("Look at!").
 */
export function romanceAudioText(en: string): string | null {
  let t = en.trim();
  // "…, {name}!" / "…, {name}. And …" / "…, {name}, …": called out after a comma
  t = t.replace(/,\s*\{(?:name|kid)\}\s*([.!?…,]+|$)/gu, (_m, p: string) => p || '.');
  // "{name}, …" / "A box? {name}, …" / "A ring? {name}?": called out at the start of a sentence
  t = t.replace(/(^|[.!?…]\s+)\{(?:name|kid)\}\s*[,!?.…]+\s*(\p{L}?)/gu, (_m, before: string, next: string) => before + next.toUpperCase());
  if (/\{(name|kid)\}/.test(t)) return null;
  t = t.trim();
  if (!/[\p{L}\p{N}]/u.test(t)) return null;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** One playback of a scene line: speak(text, { mode, voice }). */
export interface RomancePlayback {
  /** What the clip says (a name left out); null: no clip can say it (read `fallback` with the browser voice). */
  clip: string | null;
  /** The line as shown, names filled in. */
  fallback: string;
  mode: SpeechMode;
  voice: CastVoice;
}

/**
 * The playback of `line` in a scene with `cast` (`filled`: the line's English with the names filled in). A line said
 * again slowly and clearly after a misheard key line (`careful`) is its careful clip: the scene and Kỷ niệm both play it
 * from here, so a replay finds the same clip as the first hearing (Kỷ niệm once played it as connected: no such clip).
 */
export function romancePlayback(line: Pick<ChatLine, 'who' | 'en' | 'careful' | 'as'>, cast: SceneCast, filled: string): RomancePlayback | null {
  const voice = romanceVoice(line.who, cast, line.as);
  if (!voice || !line.en) return null;
  const clip = romanceAudioText(cast.other ? line.en.replace(/\{other\}/g, otherName(cast.other)) : line.en);
  const mode: SpeechMode = line.careful ? 'careful' : 'connected';
  // a Westbay partner: their Gemini voice when this line's clip is made (./westbayLines city-romance), else the browser
  // voice of their sex as before (owner, 2026-11-30)
  const westbay =
    line.who === 'them' && !Object.hasOwn(CAST_VOICES, cast.placeId) ? cityVoice(cast.placeId) : line.who === 'other' && line.as && !Object.hasOwn(CAST_VOICES, line.as) ? cityVoice(line.as) : null;
  if (westbay) return { clip, fallback: filled, mode, voice: clip ? (westbaySpeakVoice(westbay, clip, voice) as CastVoice) : voice };
  return { clip, fallback: filled, mode, voice };
}
