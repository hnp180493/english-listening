// Westbay's voices (owner, 2026-11-30: "làm bộ khung đi, sau này tao bổ sung clips sau, không có clips thì dùng giọng
// trình duyệt, có thì dùng giọng gemini, ở thành phố có icon setting cho dùng giọng trình duyệt hoặc giọng gemini luôn,
// cho đa dạng cách nghe"). Until then the city's people always spoke in the browser's voice (owner, 2026-11-25). Now:
//  - every person of the city and every voice only heard there (Bay FM, the tannoy, Kemp, the callers…) has a Gemini
//    voice of their own and a short note on how they sound (`accent`, appended to the style prompt: "spoken with a …");
//  - a FIXED line they say is in the clip inventory, in groups the owner makes when he likes (core/audioInventory
//    CITY_CLIP_GROUPS, `npm run audio:generate -- --source city-jobs`): a line with its clip plays the clip; a line
//    without one plays the browser's voice exactly as before, never the paid AI voice (westbaySpeakVoice);
//  - the learner picks per browser in Westbay's HUD (townUi.cityVoice): the Gemini clips where there are any, or the
//    browser's voice always; Cài đặt's voiceEngine 'browser' wins over both.
//
// How the voices were dealt (cityVoices.test.ts checks it on the real content): two people who speak in the same scene,
// job or drama scene never share a Gemini voice, and nobody of the city shares one with a town resident they speak
// with; the town has 14 of the 30 voices, so the city reuses them where nobody meets. A forged line (Act III,
// JobLine.as; the pirate station's fakes; sam-fake / tom-fake) is said in the voice of the one it PRETENDS to be: what
// gives it away is in its words (docs/gta-story-3.md §2), never in the voice.
//
// Changing a voice or a note changes the keys of that speaker's clips (core/audioKey): they must be made again.

import { audioKey, fnv1a64 } from '../audioKey';
import { hasShippedClip, peekAudioManifest } from '../audioManifest';
import { getSettings } from '../settings';
import type { SpeakVoice } from '../tts';
import { getTownUi } from '../../features/town/townUi';
import type { CastVoice } from './voices';
import { CAST_VOICES } from './voices';

const f = (voice: string, accent: string): CastVoice => ({ voice, gender: 'female', accent });
const m = (voice: string, accent: string): CastVoice => ({ voice, gender: 'male', accent });

/** The people of Westbay (core/town/cityPeople.ts) and the voices only heard there (core/town/sceneTypes SCENE_VOICES). */
export const CITY_VOICES: Readonly<Record<string, CastVoice>> = {
  // ── the station district
  rico: m('Sadachbia', 'quick, chatty, cheerful voice of a taxi driver in his thirties'),
  okafor: f('Vindemiatrix', 'calm, exact voice of an older woman who knows every timetable'),
  pete: m('Achird', 'easy, friendly voice of a middle-aged man'),
  // her route rewritten (2026-12-10): sunny, as her portrait and her chats are, so a delivery and an accent of her own
  tess: f('Pulcherrima', 'bright, quick mid-high voice of a young coffee-cart owner, smiling as she talks, brisk on numbers and warmer and slower on names, with a soft Northern English accent'),
  // ── the old market
  nora: f('Aoede', 'bright, warm voice of a florist in her thirties'),
  theo: m('Iapetus', 'quiet, slow voice of a man of few words'),
  frank: m('Sadaltager', 'gruff but kind voice of a man in his sixties'),
  poppy: f('Laomedeia', 'cheerful, busy voice of a young baker'),
  gianna: f('Despina', 'warm, generous voice of a restaurant owner in her fifties, with a light Italian accent'),
  hal: m('Algenib', 'loud, gravelly voice of a fishmonger'),
  // Dana's and the bus rider's Gemini voice too: the delivery and the accent set her apart (owner's rule, 2026-12-10,
  // her route rewritten)
  amira: f('Callirrhoe', 'warm, mid-pitched voice of a spice seller in her early thirties, lilting and quick through a long story, slowing and dropping lower on the point at the end, crisp on every number, with a light Levantine lilt under an easy London accent'),
  jonah: m('Puck', 'easy-going, musical voice of a young busker'),
  // ── arts street
  iris: f('Achernar', 'soft, thoughtful voice of a woman in her forties'),
  wren: f('Leda', 'youthful, shy voice of a young woman'),
  // Gemini Erinome like the tannoy and the taxi desk: the delivery and the accent set her apart (2026-12-10, her route rewritten)
  claire: f('Erinome', 'low, unhurried, dry voice of a book editor in her mid-thirties, with a light British accent, warm under the wit, a small pause before the one word she presses on'),
  kit: m('Zubenelgenubi', 'relaxed, casual voice of a radio technician in his twenties'),
  bo: m('Fenrir', 'big, excitable voice of a karaoke bar owner'),
  dana: f('Callirrhoe', 'easy-going voice of a young woman'),
  // ── the office district
  // Lily's Gemini voice too: the delivery and the accent set her apart (owner, 2026-12-10, her route rewritten)
  priya: f('Achernar', 'brisk, clear mid-low voice of an operations manager in her thirties, crisp on the stressed word, warmer and slower when she drops the office tone, with a light British accent'),
  vivian: f('Vindemiatrix', 'cool, exacting voice of a creative director in her fifties'),
  whitlock: m('Orus', 'firm, formal voice of a company director in his sixties'),
  hana: f('Laomedeia', 'gentle, attentive voice of a young receptionist'),
  colin: m('Puck', 'upbeat, matey voice of a regional manager'),
  dev: m('Enceladus', 'soft, slightly breathless voice of a young IT technician'),
  // ── the university and the hospital
  osei: m('Iapetus', 'calm, reassuring voice of a doctor in his fifties'),
  bridget: f('Sulafat', 'warm, no-nonsense voice of a senior nurse'),
  adeyemi: m('Sadaltager', 'clear, careful voice of a phonetics professor in his sixties'),
  finch: m('Enceladus', 'soft, hushed voice of an older librarian'),
  yuki: f('Leda', 'young, polite voice of a student'),
  nell: f('Achernar', 'kind, patient voice of a pharmacist'),
  // ── the harbour
  jun: m('Schedar', 'even, steady voice of an electronics repairman in his fifties'),
  marcus: m('Rasalgethi', 'smooth, friendly voice of a local radio presenter'),
  odile: f('Gacrux', 'firm, steady voice of a ferry captain in her fifties'),
  gus: m('Alnilam', 'slow, firm voice of an old harbour gatekeeper'),
  mei: f('Despina', 'quick, warm voice of a night-market cook'),
  sol: m('Achird', 'friendly, gentle voice of a lantern seller'),
  fay: f('Aoede', 'breezy voice of a woman selling fairground tickets'),
  // ── voices only heard
  dot: f('Vindemiatrix', 'gentle voice of an elderly woman'),
  tannoy: f('Erinome', 'clear, even voice of a station announcement'),
  bus9: f('Achernar', 'calm, recorded voice of a bus announcement'),
  rider1: m('Charon', 'everyday voice of a man on a bus'),
  rider2: f('Callirrhoe', 'everyday voice of a woman on a bus'),
  crane: m('Charon', 'smooth, self-assured voice of a man in a suit'),
  hale: m('Orus', 'firm, official voice of an inspector'),
  officer: f('Sulafat', 'polite, official voice of a council officer'),
  vane: f('Vindemiatrix', 'cool, quiet voice of a woman on the phone'),
  // Kemp and Shona: their story was rewritten (2026-12-10, the finale); a light accent and a delivery of their own, so
  // Shona stops sounding like Lily, Priya, Iris and Nell on Achernar (owner's decision, relayed 2026-12-10)
  kemp: m('Algieba', 'smooth, low, unhurried voice of a businessman in his fifties, warm on top and cool underneath, leaning gently on the last word, with a light southern English accent'),
  delaney: f('Zephyr', 'bright, firm voice of an older letting officer'),
  shona: f('Achernar', 'careful, quiet, low voice of a personal assistant, even and measured, softening at the end of a sentence, with a light Scottish accent'),
  driver: m('Umbriel', 'flat, bored voice of a taxi driver'),
  baydesk: f('Erinome', 'clipped voice of a taxi dispatcher on the radio'),
  ashby: m('Charon', 'polished, businesslike voice of a company man'),
  'scanner-desk': f('Leda', 'flat, clipped voice of a police radio dispatcher'),
  'scanner-unit': m('Puck', 'flat, clipped voice of a police officer on the radio'),
  'scanner-officer': m('Fenrir', 'firm, even voice of a police officer at a traffic stop'),
  jas: f('Laomedeia', 'upbeat voice of a young taxi driver'),
  'caller-clear-f': f('Zephyr', 'clear, unhurried voice of a radio caller'),
  'caller-clear-m': m('Fenrir', 'clear, unhurried voice of a radio caller'),
  'caller-hurried-f': f('Zephyr', 'fast, hurried voice of a radio caller in a rush'),
  'caller-hurried-m': m('Fenrir', 'fast, hurried voice of a radio caller in a rush'),
  'caller-mumbling-f': f('Achernar', 'quiet, mumbling voice of a radio caller, the words running together'),
  'caller-mumbling-m': m('Umbriel', 'quiet, mumbling voice of a radio caller, the words running together'),
  'caller-badline-f': f('Leda', 'voice of a radio caller on a crackly phone line'),
  lyle: m('Enceladus', 'soft, unremarkable voice of a man in a grey coat'),
  penrose: f('Gacrux', 'precise, kindly voice of an older registrar'),
};

/** The forged voices of Act III: the resident they pretend to be (their own voice, their own note). */
const FAKES: Readonly<Record<string, string>> = { 'sam-fake': 'station', 'tom-fake': 'board' };

/** The Gemini voice of somebody of Westbay (or a forged resident), or null: a town resident, the learner, nobody. */
export function cityVoice(who: string): CastVoice | null {
  if (Object.hasOwn(FAKES, who)) return CAST_VOICES[FAKES[who]] ?? null;
  return Object.hasOwn(CITY_VOICES, who) ? CITY_VOICES[who] : null;
}

/** How somebody nobody knows says it: a caller's manner, a customer's plain voice. */
export type AnonManner = 'clear' | 'hurried' | 'mumbling' | 'badline' | 'plain';

const ANON_NOTE: Readonly<Record<AnonManner, string>> = {
  clear: 'clear, unhurried voice on the phone',
  hurried: 'fast, hurried voice on the phone, in a rush',
  mumbling: 'quiet, mumbling voice on the phone, the words running together',
  badline: 'voice on a crackly phone line',
  plain: 'everyday voice of a customer',
};

/**
 * Voices for people nobody knows (a caller of the dispatch office, a customer of a shift, a taxi fare): one of these by
 * their id, never the voices of the drivers on the office's radio (Rico, Tess, Theo, Jas).
 */
const ANON_POOL: Readonly<Record<'female' | 'male', readonly string[]>> = {
  female: ['Callirrhoe', 'Erinome', 'Leda', 'Sulafat', 'Aoede', 'Achernar', 'Despina', 'Zephyr'],
  male: ['Charon', 'Fenrir', 'Umbriel', 'Enceladus', 'Achird', 'Puck', 'Schedar', 'Alnilam'],
};

/** The Gemini voice of somebody nobody knows, steady for their id (a caller says every line in one voice). */
export function anonVoice(id: string, gender: 'female' | 'male', manner: AnonManner = 'plain'): CastVoice {
  const pool = ANON_POOL[gender];
  const n = Number.parseInt(fnv1a64(id).slice(-6), 36);
  return { voice: pool[n % pool.length], gender, accent: ANON_NOTE[manner] };
}

/** A dispatch caller's voice: steady for the call, their manner in the note (core/town/dispatch Manner). */
export const callerVoice = (call: { id: string; gender: 'female' | 'male'; manner: 'clear' | 'hurried' | 'mumbling' | 'badline' }): CastVoice => anonVoice(call.id, call.gender, call.manner);

/** A shift's or a taxi's customer: steady for the request. */
export const customerVoice = (item: { id: string; gender: 'female' | 'male' }): CastVoice => anonVoice(item.id, item.gender, 'plain');

/** Westbay's voices as the learner chose on this browser: the Gemini clips where there are any, or the browser always. */
export type CityVoicePref = 'gemini' | 'browser';

export function cityVoicePref(): CityVoicePref {
  try {
    return getTownUi().cityVoice;
  } catch {
    return 'gemini';
  }
}

/** Westbay's clips may play now: the learner's choice in the city, and not Cài đặt's "browser voice only". */
export function westbayClipsOn(): boolean {
  return cityVoicePref() === 'gemini' && getSettings().voiceEngine !== 'browser';
}

/**
 * The voice a Westbay line is said in: `clip` (a Gemini voice of ./cityVoices) when its clip of `text` (connected) is
 * shipped and the learner wants the clips; else `fallback`, the browser voice it always had (a name of its own, so each
 * person keeps their browser voice). `volume`: a loudness the line needs that a clip cannot give (a talk overheard from a
 * distance in a job): the browser's voice. While the manifest is not known yet the clip voice is passed on: the
 * player waits for the manifest, and a line without a clip is read by the browser, never the paid voice (browserOnly).
 */
export function westbaySpeakVoice(clip: CastVoice | null, text: string, fallback: SpeakVoice | null, o: { volume?: number } = {}): SpeakVoice | null {
  if (!clip || !westbayClipsOn()) return fallback;
  if (o.volume !== undefined && o.volume < 1) return fallback;
  const manifest = peekAudioManifest();
  if (manifest && !hasShippedClip(manifest, audioKey('connected', text.trim(), clip))) return fallback;
  return clip;
}

/** Was this voice a Westbay clip's (a Gemini voice) rather than a browser voice's name of its own (`scene-…`)? */
export function isClipVoice(v: SpeakVoice | null | undefined): boolean {
  return !!v && !v.voice.startsWith('scene-') && !v.voice.startsWith('shift-');
}

// ── what was really heard ("Trong game: nghe 1 lần là đúng" counts by the voice that spoke: core/town/gameEar.ts)

const heard = new Map<string, boolean>();

/**
 * A line of a job or a call was said (SpeakOptions.onVoice): by a Gemini clip (`label` "Gemini · …") or a browser voice.
 * Kept by the line's written text, for this session only (features/town/ear/gameEarFacts reads it at the debrief).
 */
export function noteHeardVoice(text: string, label: string | null): void {
  if (heard.size > 400) heard.clear();
  heard.set(text.trim(), !!label && label.startsWith('Gemini'));
}

/** Was this line last heard as a Gemini clip (true), a browser voice (false), or not heard this session (undefined)? */
export function heardAsClip(text: string): boolean | undefined {
  return heard.get(text.trim());
}
