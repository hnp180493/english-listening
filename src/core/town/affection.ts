// "Thân mật" (owner, 2026-12-05: "thêm các wheel thân mật vào đi … ôm hun hít"): standing beside the one the learner is
// with (dating, engaged, married) or beside one of their children, a wheel of small acts: a hug, a kiss, hands held, a
// head on the shoulder, a lift, a high five; with a child a hug, carrying them, a pat on the head, a high five, a toss.
// The rules here are pure: who has a wheel, which acts it offers, when the partner steps back instead (a quarrel not
// made up, a cold day, living apart), and what the first act of a day is worth. The stage plays the acts
// (features/town/affection, three/chars/pairPose.ts); nothing here is scored as listening, it is a game's warmth.

import { affectionTalkId, badDateOf, coldShoulderDaysToGo, coldShoulderUntil, custodyToday, homeAngerOf, type MarriedNow } from './drama';
import { kidAge, relationsOf, talkedOn, withTalked, type KidAge, type TownLife } from './life';
import { storyDay } from './storyClock';

/** Acts with the partner, in the wheel's order. */
export const PARTNER_ACTS = ['hug', 'cheek', 'kiss', 'hands', 'lean', 'lift', 'five'] as const;
export type PartnerAct = (typeof PARTNER_ACTS)[number];
/** Acts with a child, in the wheel's order. */
export const KID_ACTS = ['hug', 'carry', 'pat', 'five', 'toss'] as const;
export type KidAct = (typeof KID_ACTS)[number];
export type AffectionAct = PartnerAct | KidAct;

/** Friendship points the first act of a day with the partner adds (a guess, like drama's WARMTH.affection). */
export const AFFECTION_POINTS = 2;

/** Who a wheel is for: the partner (and how far along), or a child (and how old). */
export type AffectionWho =
  | { kind: 'partner'; who: string; stage: 'dating' | 'engaged' | 'married' | 'separated'; filed: boolean }
  | { kind: 'kid'; id: string; age: KidAge };

/**
 * Who `id` is to the learner now, for the wheel: the one they are with (a courtship going on, an engagement, a marriage,
 * a separation), one of their children who is with them today, or null (an ex, anybody else: no wheel).
 */
export function affectionTarget(life: TownLife, id: string, now: number): AffectionWho | null {
  const kid = life.kids[id];
  if (kid) return custodyToday(life, id, now) === 'home' ? { kind: 'kid', id, age: kidAge(kid.born, now) } : null;
  const u = relationsOf(life, now).active.find((x) => x.who === id);
  if (!u || u.stage === 'over') return null;
  return { kind: 'partner', who: id, stage: u.stage, filed: !!u.filed };
}

/** The acts a wheel offers (kiss once engaged, the lift once married; a child is carried while small, tossed as a toddler). */
export function actsFor(t: AffectionWho): AffectionAct[] {
  if (t.kind === 'kid') return KID_ACTS.filter((a) => (a === 'carry' ? t.age !== 'child' : a === 'toss' ? t.age === 'toddler' : true));
  const bound = t.stage === 'engaged' || t.stage === 'married' || t.stage === 'separated';
  return PARTNER_ACTS.filter((a) => (a === 'kiss' ? bound : a === 'lift' ? t.stage === 'married' || t.stage === 'separated' : true));
}

/** Why the partner steps back today, or null. */
export type DeclineWhy = 'apart' | 'filing' | 'quarrel' | 'cold' | 'cool' | 'distance' | 'texts';

/**
 * Whether the partner takes a hug or a kiss today. Living apart or a filing waiting: nothing at all, not even a high
 * five. A quarrel not made up (the cold day, the apology to come), warmth gone cool, or the days a group scene asked
 * for (./drama coldShoulderUntil): everything but a high five. `married`: today's married life (./romance marriedLife).
 */
export function declineOf(life: TownLife, t: AffectionWho, act: AffectionAct, now: number, married: MarriedNow | null, texts = false): DeclineWhy | null {
  if (t.kind !== 'partner') return null;
  if (t.stage === 'separated') return 'apart';
  if (t.filed) return 'filing';
  if (act === 'five') return null;
  const p = married && married.union.who === t.who ? married.pending : null;
  if (p?.quarrel) return 'quarrel';
  if (p?.cold || p?.apology) return 'cold';
  if (texts) return 'texts';
  if (married && married.union.who === t.who && married.cool) return 'cool';
  const u = relationsOf(life, now).active.find((x) => x.who === t.who);
  if (homeAngerOf(u, now) || badDateOf(u, now)?.when === 'today') return 'cold';
  if (coldShoulderUntil(life, t.who, now) > now) return 'distance';
  return null;
}

/**
 * Why somebody would rather not chat with the learner now (owner 2026-12-16: "đang cãi nhau mà vẫn nói chuyện bình thường
 * thì có ổn không"): the same reasons a hug is refused for, but warmth gone cool (talking is what warms it). `texts`: they
 * are angry over the texts (core/chat/upset.ts), which counts for anybody, partner or not.
 */
export function upsetOf(life: TownLife, who: string, now: number, married: MarriedNow | null, texts: boolean): DeclineWhy | null {
  const u = relationsOf(life, now).active.find((x) => x.who === who);
  if (u) {
    if (u.stage === 'separated') return 'apart';
    const p = married && married.union.who === who ? married.pending : null;
    if (p?.quarrel) return 'quarrel';
    if (p?.cold || p?.apology || homeAngerOf(u, now) || badDateOf(u, now)?.when === 'today') return 'cold';
    if (coldShoulderUntil(life, who, now) > now) return 'distance';
  }
  return texts ? 'texts' : null;
}

/**
 * How long until the partner takes a hug again, for the toast (owner 2026-12-16: "bao lâu mới kết thúc?"): 'tomorrow'
 * (the fight at the learner's house, or the date that went badly, was today: they can be talked to from tomorrow), 'talk' (making up is a talk away),
 * or the story days to go of the distance a group scene asked for (./drama coldShoulderDaysToGo: 0 = it ends later today).
 */
export function declineUntil(life: TownLife, who: string, why: DeclineWhy, now: number): 'tomorrow' | 'talk' | number {
  if (why === 'distance') return coldShoulderDaysToGo(life, who, now) ?? 0;
  if (why !== 'cold') return 'talk';
  const u = relationsOf(life, now).active.find((x) => x.who === who);
  const home = homeAngerOf(u, now);
  return home === 'wait' || (!home && badDateOf(u, now)?.when === 'today') ? 'tomorrow' : 'talk';
}

/** The first act with the partner today (a story day: a game day): they were not ignored today, a little warmer, a little friendlier. */
export function firstToday(life: TownLife, who: string, now: number): boolean {
  return !talkedOn(life, storyDay(now), affectionTalkId(who));
}

/** The book with today's act noted (once a day: kept as it was after the first). */
export function withAffection(life: TownLife, who: string, now: number): TownLife {
  return withTalked(life, storyDay(now), affectionTalkId(who));
}
