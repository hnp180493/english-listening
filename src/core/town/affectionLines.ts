// What a "Thân mật" act says (data/townAffection.ts): the line picked for an act, the speaker's voice, and the clip
// list the audio inventory makes (core/audioInventory). Every partner has the same lines in their own voice (the
// clips are keyed per text + voice, so one line is one clip per partner). Westbay's partners have no Gemini voice:
// they get no clip and no line is spoken in the browser voice here (the toast stays).

import { SUITORS } from '../../data/romance';
import { AFFECTION_DECLINE_LINES, AFFECTION_KID_LINES, AFFECTION_PARTNER_LINES, type AffectionLine, type AffectionStage, type KidAffectionAct, type PartnerAffectionAct } from '../../data/townAffection';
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

/**
 * One line for an act, never `avoid` (the line said last) when another fits. `seed` picks among the fitting lines
 * (a random number in [0, 1), passed in so the choice is pure and testable). Null: no line (a separated partner, a
 * baby, an act with no line).
 */
export function affectionLine(who: AffectionWho, act: PartnerAffectionAct | KidAffectionAct, seed: number, avoid?: string | null): AffectionLine | null {
  let pool: readonly AffectionLine[];
  if (who.kind === 'partner') {
    if (!stageFits('any', who.stage)) return null;
    pool = (AFFECTION_PARTNER_LINES as Record<string, readonly AffectionLine[]>)[act] ?? [];
    pool = pool.filter((l) => stageFits(l.stage, who.stage));
  } else {
    if (who.age === 'baby') return null;
    pool = (AFFECTION_KID_LINES as Record<string, readonly AffectionLine[]>)[act] ?? [];
  }
  return pool.length ? pickLine(pool, seed, avoid) : null;
}

function pickLine(pool: readonly AffectionLine[], seed: number, avoid?: string | null): AffectionLine {
  const fresh = avoid ? pool.filter((l) => l.id !== avoid) : pool;
  const from = fresh.length ? fresh : pool;
  return from[Math.min(from.length - 1, Math.max(0, Math.floor(seed * from.length)))];
}

/** What the partner says stepping back, by why; never the one said last when there is another. */
export function declineSay(why: DeclineWhy, seed: number, avoid?: string | null): AffectionLine {
  // (angry over the texts: the same words as any other anger)
  return pickLine(AFFECTION_DECLINE_LINES[why === 'texts' ? 'cold' : why], seed, avoid);
}

/** The voice of the partner at a place (CAST_VOICES by place id), or null (Westbay, no Gemini voice). */
export function partnerVoice(placeId: string): CastVoice | null {
  return Object.hasOwn(CAST_VOICES, placeId) && placeId !== 'player' && placeId !== 'phone' ? CAST_VOICES[placeId] : null;
}

/** The voice of a child: a boy's or a girl's, styled as a small child. */
export function kidVoice(gender: 'boy' | 'girl'): CastVoice {
  return KID_VOICES[gender];
}


export interface AffectionClipLine {
  /** Unique clip ref in the inventory: the line's id, the place (or the boy/girl voice). */
  id: string;
  text: string;
  voice: CastVoice;
}

/**
 * Every line a partner says in every voice, and every child's line in both children's voices: the clip list the audio
 * inventory makes. 11 partners × (24 lines + 10 stepping back) + 11 child lines × 2 voices = 396 clips.
 */
export function affectionClipLines(): AffectionClipLine[] {
  const out: AffectionClipLine[] = [];
  const places = [...new Set(SUITORS.map((s) => s.placeId))];
  for (const placeId of places) {
    const voice = partnerVoice(placeId);
    if (!voice) continue;
    for (const lines of [...Object.values(AFFECTION_PARTNER_LINES), ...Object.values(AFFECTION_DECLINE_LINES)]) {
      for (const l of lines) out.push({ id: `${l.id}@${placeId}`, text: l.en, voice });
    }
  }
  for (const lines of Object.values(AFFECTION_KID_LINES)) {
    for (const l of lines) {
      for (const g of ['boy', 'girl'] as const) out.push({ id: `${l.id}@${g}`, text: l.en, voice: kidVoice(g) });
    }
  }
  return out;
}
