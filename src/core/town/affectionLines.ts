// What a "Thân mật" act says (data/townAffection.ts, data/townAffectionOwn.ts): the line picked for an act, the
// speaker's voice, and the clip list the audio inventory makes. Every partner has lines of their own (owner, 2026-12-17:
// "mỗi nhân vật là khác nhau, câu nào generate rồi thì cứ để xài lại"); a town partner also keeps the shared lines they
// already have a clip for, behind their own (AFFECTION_SHARED_DROPPED names the rest). The clips are keyed per text +
// voice. Westbay's partners (they come to the town as guests and spouses) have their own lines only, in the voice
// Westbay gives them (core/town/cityVoices: a clip once made, else the browser voice they always had).

import { SUITORS, suitorOf } from '../../data/romance';
import { AFFECTION_DECLINE_LINES, AFFECTION_KID_LINES, AFFECTION_PARTNER_LINES, type AffectionLine, type AffectionStage, type KidAffectionAct, type PartnerAffectionAct } from '../../data/townAffection';
import { AFFECTION_OWN, AFFECTION_SHARED_DROPPED, type DeclineKey } from '../../data/townAffectionOwn';
import { audioKey } from '../audioKey';
import type { SpeakVoice } from '../tts';
import { cityVoice, westbaySpeakVoice } from './cityVoices';
import { CAST_VOICES, KID_VOICES, type CastVoice } from './voices';
import type { AffectionWho, DeclineWhy } from './affection';

/** The stage a partner is at, as affection.ts reads it (a separated partner never says a line). */
export type PartnerStage = 'dating' | 'engaged' | 'married' | 'separated';

/** Whether a line with this stage is said by a partner at this stage. */
export function stageFits(line: AffectionStage, stage: PartnerStage): boolean {
  if (stage === 'separated') return false;
  if (line === 'any') return true;
  if (line === 'bound') return stage === 'engaged' || stage === 'married';
  return stage === 'married';
}

/** How often an own line is taken when the partner has both own lines and shared ones to pick from (the rest: shared). */
export const OWN_SHARE = 0.7;

/**
 * The shared lines this partner still says for an act: all of them for somebody with no lines of their own, the ones
 * they have a clip for for a town partner, none for Westbay's.
 */
function sharedFor(placeId: string, lines: readonly AffectionLine[]): readonly AffectionLine[] {
  if (!Object.hasOwn(AFFECTION_OWN, placeId)) return lines;
  const dropped = Object.hasOwn(AFFECTION_SHARED_DROPPED, placeId) ? AFFECTION_SHARED_DROPPED[placeId] : null;
  return dropped ? lines.filter((l) => !dropped.includes(l.id)) : [];
}

/** Every line a partner says for an act, own first (before the stage is looked at). */
export function partnerActLines(placeId: string, act: PartnerAffectionAct): { own: readonly AffectionLine[]; shared: readonly AffectionLine[] } {
  const own = Object.hasOwn(AFFECTION_OWN, placeId) ? AFFECTION_OWN[placeId].act[act] : [];
  return { own, shared: sharedFor(placeId, AFFECTION_PARTNER_LINES[act] ?? []) };
}

/** Whether a clip is known to exist for a line (the manifest is loaded, and has it): lines with one are preferred. */
export type LinePlayable = (line: AffectionLine) => boolean;

/**
 * One line for an act, never `avoid` (the line said last) when another fits. `seed` picks among the fitting lines
 * (a random number in [0, 1), passed in so the choice is pure and testable): the partner's own lines OWN_SHARE of the
 * time, the shared ones else. `playable`: when a clip is known for some fitting line, only those are taken (a line
 * without its clip yet waits: the partner never changes to another voice, or says nothing, while another line has one).
 * Null: no line (a separated partner, a baby, an act with no line).
 */
export function affectionLine(who: AffectionWho, act: PartnerAffectionAct | KidAffectionAct, seed: number, avoid?: string | null, playable?: LinePlayable): AffectionLine | null {
  if (who.kind === 'kid') {
    if (who.age === 'baby') return null;
    const pool = (AFFECTION_KID_LINES as Record<string, readonly AffectionLine[]>)[act] ?? [];
    return pool.length ? pickLine(pool, seed, avoid) : null;
  }
  if (!stageFits('any', who.stage)) return null;
  const { own, shared } = partnerActLines(who.who, act as PartnerAffectionAct);
  let a = own.filter((l) => stageFits(l.stage, who.stage));
  let b = shared.filter((l) => stageFits(l.stage, who.stage));
  if (playable && (a.some(playable) || b.some(playable))) {
    a = a.filter(playable);
    b = b.filter(playable);
  }
  // not the line said last, while the partner has another
  const fresh = (pool: readonly AffectionLine[]) => (avoid ? pool.filter((l) => l.id !== avoid) : pool);
  if (fresh(a).length + fresh(b).length > 0) {
    a = [...fresh(a)];
    b = [...fresh(b)];
  }
  if (!a.length && !b.length) return null;
  if (!b.length) return pickLine(a, seed);
  if (!a.length) return pickLine(b, seed);
  return seed < OWN_SHARE ? pickLine(a, seed / OWN_SHARE) : pickLine(b, (seed - OWN_SHARE) / (1 - OWN_SHARE));
}

function pickLine(pool: readonly AffectionLine[], seed: number, avoid?: string | null): AffectionLine {
  const fresh = avoid ? pool.filter((l) => l.id !== avoid) : pool;
  const from = fresh.length ? fresh : pool;
  return from[Math.min(from.length - 1, Math.max(0, Math.floor(seed * from.length)))];
}

/**
 * What the partner says stepping back, by why; never the one said last when there is another. `placeId`: whose lines
 * (their own six); without one, or for somebody with none, the shared lines.
 */
export function declineSay(why: DeclineWhy, seed: number, avoid?: string | null, placeId?: string): AffectionLine {
  // (angry over the texts: the same words as any other anger)
  const key: DeclineKey = why === 'texts' ? 'cold' : why;
  const own = placeId && Object.hasOwn(AFFECTION_OWN, placeId) ? AFFECTION_OWN[placeId].no[key] : [];
  return pickLine(own.length ? own : AFFECTION_DECLINE_LINES[key], seed, avoid);
}

/** The voice of the partner at a place (CAST_VOICES by place id), or null (Westbay, no town voice). */
export function partnerVoice(placeId: string): CastVoice | null {
  return Object.hasOwn(CAST_VOICES, placeId) && placeId !== 'player' && placeId !== 'phone' ? CAST_VOICES[placeId] : null;
}

/** How a partner's line is spoken: the voice to give speak(), and whether it is a Westbay person's (their voice rules). */
export interface PartnerSpeech {
  voice: SpeakVoice;
  /** Westbay: a clip once made, else the browser voice they always had (never silent, never the paid voice). */
  westbay: boolean;
}

/**
 * Who says `text` for the partner at `placeId`: a town partner in their Gemini voice (the line may have no clip yet:
 * then the bubble is silent, ./AffectionSay), a Westbay partner as Westbay's voices go, or null (nobody to speak).
 */
export function partnerSpeech(placeId: string, text: string): PartnerSpeech | null {
  const town = partnerVoice(placeId);
  if (town) return { voice: town, westbay: false };
  const city = cityVoice(placeId);
  if (!city) return null;
  const male = suitorOf(placeId)?.courtedBy === 'female';
  const voice = westbaySpeakVoice(city, text, { voice: `scene-${placeId}`, gender: male ? 'male' : 'female' }) ?? city;
  return { voice, westbay: true };
}

/** The voice of a child: a boy's or a girl's, styled as a small child. */
export function kidVoice(gender: 'boy' | 'girl'): CastVoice {
  return KID_VOICES[gender];
}

/** Whether `voice` has a shipped clip of `line` in this manifest key set (the clip of a connected playback). */
export function lineClipKey(line: AffectionLine, voice: CastVoice): string {
  return audioKey('connected', line.en, voice);
}

export interface AffectionClipLine {
  /** Unique clip ref in the inventory: the line's id, the place (or the boy/girl voice). */
  id: string;
  text: string;
  voice: CastVoice;
}

/** Every line a town partner says in their voice: their own, and the shared ones they have a clip for. */
function partnerClipLines(placeId: string, voice: CastVoice): AffectionClipLine[] {
  const own = AFFECTION_OWN[placeId];
  const lines: AffectionLine[] = [];
  for (const act of Object.values(AFFECTION_PARTNER_LINES)) lines.push(...sharedFor(placeId, act));
  for (const shared of Object.values(AFFECTION_DECLINE_LINES)) lines.push(...sharedFor(placeId, shared));
  if (own) lines.push(...Object.values(own.act).flat(), ...Object.values(own.no).flat());
  return lines.map((l) => ({ id: `${l.id}@${placeId}`, text: l.en, voice }));
}

/** Westbay's partners' own lines, per person (their voice is core/town/cityVoices'; the clip list is core/town/westbayLines). */
export function westbayAffectionLines(): readonly { id: string; placeId: string; text: string }[] {
  const out: { id: string; placeId: string; text: string }[] = [];
  for (const [placeId, own] of Object.entries(AFFECTION_OWN)) {
    if (partnerVoice(placeId)) continue;
    for (const l of [...Object.values(own.act).flat(), ...Object.values(own.no).flat()]) out.push({ id: l.id, placeId, text: l.en });
  }
  return out;
}

/**
 * Every line a town partner says in their voice, and every child's line in both children's voices: the clip list the
 * audio inventory makes (Westbay's partners' lines go with their own group, core/town/westbayLines).
 */
export function affectionClipLines(): AffectionClipLine[] {
  const out: AffectionClipLine[] = [];
  const places = [...new Set(SUITORS.map((s) => s.placeId))];
  for (const placeId of places) {
    const voice = partnerVoice(placeId);
    if (voice) out.push(...partnerClipLines(placeId, voice));
  }
  for (const lines of Object.values(AFFECTION_KID_LINES)) {
    for (const l of lines) {
      for (const g of ['boy', 'girl'] as const) out.push({ id: `${l.id}@${g}`, text: l.en, voice: kidVoice(g) });
    }
  }
  return out;
}
