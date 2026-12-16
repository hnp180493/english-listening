// "Cảnh nghe" (docs/town.md §19, 2026-11-25): something HEARD in the world, not a talk the learner is part of. The
// learner sits on a bench and overhears two residents, stands by the café's radio, or goes to this evening's get-
// together; the whole scene plays as sound only, then one or two questions, then the words. Content: data/scenes/.
//
// The speakers are residents by place id (their own Gemini voices, core/town/voices.ts) or a voice of SCENE_VOICES
// (people who are only heard, in the browser's voice: the radio's presenter).

import type { FaceMood } from './faceMood';
import type { Outfit, Pose } from './outfit';

/**
 * The learner's own lines in a talk they began (owner, 2026-11-26: "tao chủ động nói chuyện, sao thành ra lại là
 * nghe lén rồi?"): shown with their meaning, said when the learner presses "Nói", in the browser's voice of their
 * character's sex; never a question's answer.
 */
export const YOU = 'you';

/** One line of a scene. */
export interface SceneLine {
  /** Who says it: a place id (its resident) or a key of SCENE_VOICES. */
  who: string;
  /** What is said, as written (3–16 words). */
  text: string;
  /** Its meaning in Vietnamese. */
  vi: string;
  /** How it sounds said naturally, when the decoder's own version would be wrong (rare; see docs/courses.md). */
  say?: string;
  /** The speaker's face while this line is shown: a face of core/town/faceMood.ts (docs/portrait-prompts.md). */
  mood?: FaceMood;
  /**
   * What the speaker wears in the portrait from this line to the end of the scene (until a line names another): an
   * outfit of core/town/outfit.ts (docs/portrait-prompts.md "Trang phục theo cảnh").
   */
  outfit?: Outfit;
  /** Which way the speaker faces in the portrait from this line on ('side' / 'front', core/town/outfit.ts Pose). */
  pose?: Pose;
}

/** A question about a scene: three Vietnamese answers, one right. */
export interface SceneQuestion {
  /** The question, in Vietnamese. */
  q: string;
  options: readonly [string, string, string];
  /** The right option (0–2). */
  answer: number;
}

export type SceneKind = 'overheard' | 'radio' | 'event' | 'ride';

/** Rain or shine (core/town/world.ts weatherOf): a radio forecast is only read on a day it is true of. */
export type Weather = 'clear' | 'cloudy' | 'rain';

export interface ListenScene {
  /** `oh-<n>` (overheard), `fm-<n>` (radio), `ev-<event>-<n>` (a get-together), `co-<n>` (overheard in the city), `rd-<n>` (on bus no. 9). */
  id: string;
  kind: SceneKind;
  /** A short Vietnamese title, shown only after the scene is heard (never gives the answer away before). */
  title: string;
  /** One Vietnamese line before listening: where the learner is and who is talking, never what about. */
  scene: string;
  /** 1 easy … 3 hard (speed of the exchange, how much is reduced). */
  level: 1 | 2 | 3;
  lines: readonly SceneLine[];
  /** What it was about (the gist). */
  gist: SceneQuestion;
  /** A detail that was said (a number, a time, a reason, who): radio segments and get-togethers. */
  detail?: SceneQuestion;
  /** A radio segment read only in this weather. */
  weather?: Weather;
  /** A radio segment read only on this weekday (0 Sunday … 6 Saturday). */
  weekday?: number;
  /** The get-together this belongs to (core/town/world.ts TOWN_EVENTS). */
  event?: string;
  /** A ride on bus no. 9: which way it goes (to the city, or back to the town). */
  to?: 'city' | 'town';
}

/** Somebody only heard: a name for the tag, and the sex of the browser voice that reads them. */
export interface SceneVoice {
  name: string;
  gender: 'male' | 'female';
  /** A manner of speaking (Bay FM's callers: the dispatch office's four, core/town/dispatch.ts Manner): a speed against the learner's own rate, and a loudness. */
  rate?: number;
  volume?: number;
}

/**
 * The people who are heard and never met in the town (yet): a name for the tag and the sex of their browser voice.
 * Since 2026-11-30 each also has a Gemini voice (core/town/cityVoices.ts CITY_VOICES): a fixed line plays its clip once
 * the owner has made it, else this browser voice (owner, 2026-11-25: "nhân vật mới có thể xài giọng trình duyệt"). Marcus is the presenter of Bay FM, the
 * city's radio; he will be met in the city (docs/city-proposal.md).
 */
export const SCENE_VOICES: Readonly<Record<string, SceneVoice>> = {
  marcus: { name: 'Marcus · Bay FM', gender: 'male' },
  // Westbay (docs/city.md): heard, never met
  dot: { name: 'Dot', gender: 'female' },
  tannoy: { name: 'Loa phóng thanh', gender: 'female' },
  bus9: { name: 'Loa xe buýt', gender: 'female' },
  rider1: { name: 'Hành khách', gender: 'male' },
  rider2: { name: 'Hành khách', gender: 'female' },
  // the main story (data/city/seasonsMain.ts): the man with the briefcase, his inspector, the real council
  crane: { name: 'Ông Crane', gender: 'male' },
  hale: { name: 'Thanh tra Hale', gender: 'male' },
  officer: { name: 'Bà Ward · Hội đồng', gender: 'female' },
  // its second part (data/city/seasonsMain2.ts): the woman behind Crane, who only ever rings
  vane: { name: 'Bà Vane', gender: 'female' },
  // Act I of the story (docs/gta-story.md §2): the owner of Bayline, new, met in the jobs (data/city/jobs/)
  kemp: { name: 'Duncan Kemp', gender: 'male' },
  // Act I's other new people (docs/gta-story.md §2; data/city/jobs/): the Harbour Trust's letting officer, Kemp's
  // assistant, a Bayline driver, Bayline's dispatch heard over a car radio
  delaney: { name: 'Bà Delaney', gender: 'female' },
  shona: { name: 'Shona', gender: 'female' },
  driver: { name: 'Tài xế Bayline', gender: 'male' },
  baydesk: { name: 'Tổng đài Bayline', gender: 'female' },
  // Act II of the story (docs/gta-story-2.md): Bay FM's owners' man, and the police scanner heard in a job
  ashby: { name: 'Ông Ashby · Coastline', gender: 'male' },
  'scanner-desk': { name: 'Bộ đàm cảnh sát', gender: 'female' },
  'scanner-unit': { name: 'Bộ đàm cảnh sát', gender: 'male' },
  'scanner-officer': { name: 'Cảnh sát', gender: 'male' },
  // the fourth car of Rico's office (core/town/office.ts)
  jas: { name: 'Jas', gender: 'female' },
  // Bay FM's call-in show (data/scenes/radioCalls.ts): listeners nobody has met, each in a manner
  'caller-clear-f': { name: 'Thính giả gọi tới', gender: 'female' },
  'caller-clear-m': { name: 'Thính giả gọi tới', gender: 'male' },
  'caller-hurried-f': { name: 'Thính giả gọi tới', gender: 'female', rate: 1.15 },
  'caller-hurried-m': { name: 'Thính giả gọi tới', gender: 'male', rate: 1.15 },
  'caller-mumbling-f': { name: 'Thính giả gọi tới', gender: 'female', rate: 0.97, volume: 0.6 },
  'caller-mumbling-m': { name: 'Thính giả gọi tới', gender: 'male', rate: 0.97, volume: 0.6 },
  'caller-badline-f': { name: 'Thính giả gọi tới', gender: 'female', volume: 0.8 },
  // Act III (docs/gta-story-3.md): Lyle Penn, the impersonator Kemp hires (first met as "the man in the grey coat"), and
  // the forged voices of two town residents: heard as a browser voice, never their own Gemini clips
  lyle: { name: 'Người áo xám', gender: 'male' },
  // Mrs Penrose, the registrar at Westbay's registry office (docs/marriage-plan.md §6): new, a browser voice
  penrose: { name: 'Bà Penrose', gender: 'female' },
  // two people of the town nobody has met, who gossip about the learner on a bench (core/town/gossip.ts): the line holds
  // a name picked at run time, so it can have no clip, and a resident never speaks in another voice than their own
  'neighbour-f': { name: 'Cô hàng xóm', gender: 'female' },
  'neighbour-m': { name: 'Chú hàng xóm', gender: 'male' },
  'sam-fake': { name: 'Sam', gender: 'male' },
  'tom-fake': { name: 'Tom', gender: 'male' },
};
