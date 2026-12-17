// Every FIXED line somebody of Westbay says, with the text a clip of it says and the voice (./cityVoices), in the groups
// the clips are made by (owner, 2026-11-30: "làm bộ khung đi, sau này tao bổ sung clips sau"). The clip inventory
// (core/audioInventory) and the count in the city's voice setting read this one list, and each player sends exactly
// this text (connected) in this voice, so a clip made is the clip that plays:
//  - city-scenes: the city's talks, episodes, visits, long stories, outings (a Westbay partner's lines too), festivals
//    and get-togethers, the city's overheard talks, the rides on bus no. 9, the hospital after a tumble
//    (features/town/city/CityScenePanel, HospitalPanel, CityEventPanel, scenes/ListenPanel);
//  - city-jobs: the jobs' lines (features/town/jobs/jobAudio sayJobLine), the job caller's phone lines;
//  - city-dispatch: the callers of phone two, Rico's drivers on the radio (features/town/dispatch/dispatchVoice);
//  - city-shifts: the work shifts' requests and the taxi's fares (city/ShiftPanel, city/TaxiPanel);
//  - city-romance: courtship and married life with somebody of Westbay (romance/StoryChat, romance/DramaFlow), a
//    Westbay person in a town resident's drama, the group scene, the anniversary, the registry office;
//  - city-radio: Bay FM's written segments, its call-in show and the pirate station 91.5 (scenes/ListenPanel), in the
//    town's café too.
//  - city-scanner: every line the police scanner and the officer at a stop can say, filled from the search
//    (./scannerClips.ts). A line whose clip is made plays that clip; until then the browser's voice, as before.
// Never here: what the game makes from its state (Bay FM's bulletins, the traffic, an asset's report, a
// line with a {time}, a {place} or a number filled in), the learner's own lines, the careful "Rõ từng từ" version
// (those stay the browser's), and a town resident's line (their clips are the town's: core/audioInventory).

import { CITY_CHAPTERS, CITY_OUTINGS, CITY_SCENES } from '../../data/city';
import { CITY_EVENT_SCENES } from '../../data/city/events';
import { HOSPITAL_SCENES } from '../../data/city/hospital';
import { CITY_OVERHEARD } from '../../data/city/overheard';
import { CITY_JOBS } from '../../data/city/jobs';
import { PHONE_LINES } from '../../data/city/phoneLines';
import { CITY_SHIFTS } from '../../data/city/shifts';
import { TAXI_FARES } from '../../data/city/taxiFares';
import { DISPATCH_CALLS, DRIVER_LINES, OPEN_LINES, CROSS_LINES } from '../../data/city/dispatch';
import { CITY_PHONE_DAILY, CITY_SUITORS } from '../../data/city/romance';
import { KID_LINES } from '../../data/romance';
import { RIDE_SCENES } from '../../data/scenes/rides';
import { RADIO_SCENES } from '../../data/scenes/radio';
import { RADIO_CALLS } from '../../data/scenes/radioCalls';
import { PIRATE_SEGMENTS } from '../../data/scenes/pirate';
import { cityCastVoice, cityLineText as lineText } from './cityAudio';
import { scannerClipLines } from './scannerClips';
import { callerVoice, cityVoice, customerVoice } from './cityVoices';
import { allDramaLines, DRAMA_LEVEL } from './dramaAudio';
import { romanceAudioText as romanceClip } from './romanceAudio';
import { everyLine } from './romanceBranch';
import { suitorScenes, type RomanceScene } from './romanceTypes';
import type { SceneLine } from './sceneTypes';
import type { CastVoice } from './voices';
import { westbayAffectionLines } from './affectionLines';

/** The groups Westbay's clips are made in, one at a time (scripts/generate-audio.mjs --source). */
export const CITY_CLIP_GROUPS = ['city-scenes', 'city-jobs', 'city-dispatch', 'city-shifts', 'city-romance', 'city-radio', 'city-scanner'] as const;
export type CityClipGroup = (typeof CITY_CLIP_GROUPS)[number];

export interface WestbayClipLine {
  group: CityClipGroup;
  /** Where it is said (a scene line `<scene>-<n>`, a job line's id, `dc-<n>`, `sh-…`, a drama line's id…). */
  ref: string;
  /** What the clip says: exactly what the player sends to speak() (connected). */
  text: string;
  voice: CastVoice;
}

/** The text a dispatch line is said as (features/town/dispatch/dispatchVoice playback: no authored spelling). */
export const dispatchLineText = (text: string, level: number): string => lineText({ text }, level);

let cache: WestbayClipLine[] | null = null;

/** Every fixed Westbay line, by group (built once: every line decoded, about a second). */
export function westbayClipLines(): readonly WestbayClipLine[] {
  cache ??= walk(true);
  return cache;
}

let count: number | null = null;

/**
 * How many clips Westbay's lines need (one per text and voice), without decoding them: the city's voice setting says
 * "N / total". (The decoded list may merge a few more lines that read the same.)
 */
export function westbayLineCount(): number {
  if (count === null) count = new Set(walk(false).map((l) => `${l.voice.voice}|${l.voice.accent ?? ''}|${l.text}`)).size;
  return count;
}

function walk(decoded: boolean): WestbayClipLine[] {
  const cityLineText = decoded ? decodedText : rawText;
  const romanceAudioText = decoded ? romanceText : (en: string) => en;
  const out: WestbayClipLine[] = [];
  const add = (group: CityClipGroup, ref: string, text: string | null | undefined, voice: CastVoice | null) => {
    if (voice && text && /[\p{L}\p{N}]/u.test(text)) out.push({ group, ref, text: text.trim(), voice });
  };
  const sceneLines = (group: CityClipGroup, id: string, level: number, lines: readonly Pick<SceneLine, 'who' | 'text' | 'say'>[]) =>
    lines.forEach((line, i) => add(group, `${id}-${i + 1}`, cityLineText(line, level), cityVoice(line.who)));

  // ── city-scenes (the outings' partner: each Westbay partner in their own voice)
  for (const s of [...CITY_SCENES, ...CITY_CHAPTERS, ...CITY_OUTINGS, ...CITY_EVENT_SCENES, ...CITY_OVERHEARD, ...RIDE_SCENES, ...HOSPITAL_SCENES]) sceneLines('city-scenes', s.id, s.level, s.lines);
  const partners = CITY_SUITORS.map((s) => s.placeId);
  for (const s of CITY_OUTINGS) s.lines.forEach((line, i) => line.who === 'partner' && partners.forEach((p) => add('city-scenes', `${s.id}-${i + 1}`, cityLineText(line, s.level), cityVoice(p))));
  // a host's line said differently to a partner they know (cityTypes PartnerVariant, city.ts outingFor)
  for (const s of [...CITY_OUTINGS, ...CITY_CHAPTERS]) s.lines.forEach((line, i) => line.withPartner?.forEach((v) => add('city-scenes', `${s.id}-${i + 1}-${v.partner}${v.married ? '-m' : ''}`, cityLineText(v, s.level), cityVoice(v.who ?? line.who))));

  // ── city-jobs (a line with the game's time in it is made at run time: not here)
  for (const job of CITY_JOBS) for (const line of job.lines) if (!line.text.includes('{time}')) add('city-jobs', line.id, cityLineText(line, job.level), cityVoice(line.who));
  for (const from of new Set(CITY_JOBS.map((j) => j.from).filter((x): x is string => typeof x === 'string'))) {
    for (const [k, l] of Object.entries(PHONE_LINES)) if (!l.text.includes('{time}')) add('city-jobs', `phone-${k}-${from}`, cityLineText({ text: l.text }, 2), cityVoice(from));
  }

  // ── city-dispatch
  for (const call of DISPATCH_CALLS) {
    const v = callerVoice(call);
    add('city-dispatch', call.id, dispatchLineText(call.text, call.level), v);
    add('city-dispatch', `${call.id}#again`, dispatchLineText(call.again.text, call.level), v);
    CROSS_LINES.forEach((l, i) => add('city-dispatch', `${call.id}#cross${i}`, dispatchLineText(l.text, call.level), v));
  }
  for (const [who, kinds] of Object.entries(DRIVER_LINES)) {
    for (const [kind, lines] of Object.entries(kinds)) lines.forEach((l, i) => !/\{\w+\}/.test(l.text) && add('city-dispatch', `drv-${who}-${kind}-${i}`, dispatchLineText(l.text, 2), cityVoice(who)));
  }
  OPEN_LINES.forEach((l, i) => add('city-dispatch', `drv-rico-open-${i}`, dispatchLineText(l.text, 2), cityVoice('rico')));

  // ── city-shifts
  for (const sh of CITY_SHIFTS) for (const o of sh.orders) add('city-shifts', o.id, cityLineText(o, o.level), customerVoice(o));
  for (const fare of TAXI_FARES) add('city-shifts', fare.id, cityLineText(fare, fare.level), customerVoice(fare));

  // ── city-romance: the Westbay partner's lines ('them') in courtship, the day's talk and calls, a child's scene
  // every branch of a branching scene too (./romanceBranch everyLine: a second chance's lines, every choice of a
  // scene); a line said again clearly after a misheard key line is played careful in the browser voice, no clip
  const romance = (scene: RomanceScene, who: string) => {
    for (const { line, ref } of everyLine(scene)) {
      if (!line.en || line.careful) continue;
      // somebody else in the scene ('other'): a Westbay person or a town resident in their own voice; a guest (data/city/guests) has no clip
      if (line.who === 'them') add('city-romance', ref, romanceAudioText(line.en), cityVoice(who));
      else if (line.who === 'other' && line.as) add('city-romance', ref, romanceAudioText(line.en), cityVoice(line.as) ?? cityCastVoice(line.as));
    }
  };
  for (const s of CITY_SUITORS) {
    for (const scene of [...suitorScenes(s), ...(CITY_PHONE_DAILY[s.placeId] ?? [])]) romance(scene, s.placeId);
    for (const scene of [...KID_LINES.baby, ...KID_LINES.toddler, ...KID_LINES.child]) romance(scene, s.placeId);
  }
  // married life's drama (a Westbay partner's pack, a Westbay third in anybody's, the registry, the group, the anniversary)
  for (const l of allDramaLines()) add('city-romance', l.id, cityLineText(l, DRAMA_LEVEL), cityVoice(l.who));
  // the "Thân mật" wheel (core/town/affectionLines): a Westbay partner's own line for each act and each step back, said
  // in the town when they come as a guest or a spouse down for the day (the town's partners' go in the town's group)
  for (const l of westbayAffectionLines()) add('city-romance', `${l.id}@${l.placeId}`, l.text, cityVoice(l.placeId));

  // ── city-radio
  for (const s of [...RADIO_SCENES, ...RADIO_CALLS, ...PIRATE_SEGMENTS]) sceneLines('city-radio', s.id, s.level, s.lines);

  // ── city-scanner (already the connected text the player sends)
  for (const l of scannerClipLines()) add('city-scanner', l.ref, l.text, l.voice);

  return out;
}

const decodedText = (line: Pick<SceneLine, 'text' | 'say'>, level: number): string => lineText(line, level);
const rawText = (line: Pick<SceneLine, 'text' | 'say'>, level: number): string => `${level}|${line.say ?? ''}|${line.text}`;
const romanceText = (en: string): string | null => romanceClip(en);
