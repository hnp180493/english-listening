// What a mood (./mood) changes in the game and in who texts first (docs/mood.md §4–§5). Pure rules and their numbers, all
// guesses; the pages only ask here, so the whole list of effects is in one place.

import type { MakeUpTopic } from '../../data/townMakeUp';
import type { FaceMood } from './faceMood';
import { GOOD_MOODS, temperOf, UPSET_MOODS, type MoodWhy, type PersonMood } from './mood';

type M = Pick<PersonMood, 'mood' | 'strength'>;

/** Cross with the learner, at least this much. */
export const isUpset = (m: M, from = 2): boolean => UPSET_MOODS.has(m.mood) && m.strength >= from;
/** In a good mood because of the learner, enough to do something about it. */
export const isGlad = (m: M, from = 2): boolean => GOOD_MOODS.has(m.mood) && m.strength >= from;

/** A café customer's patience, times this. */
export function patienceFactor(m: M): number {
  if (UPSET_MOODS.has(m.mood)) return [1, 0.9, 0.8, 0.7][m.strength];
  if (GOOD_MOODS.has(m.mood)) return [1, 1.1, 1.25, 1.25][m.strength];
  return m.mood === 'missing' ? 1.1 : 1;
}

/** A glad customer served right leaves this much (xu) and is this much closer; at most TIPS_A_SHIFT tips. */
export const GLAD_TIP_XU = 2;
export const GLAD_CUSTOMER_BOND = 2;
export const TIPS_A_SHIFT = 3;

/** A good mood on a date: friendship points on top. */
export const GLAD_DATE_POINTS = 10;
/** The day's first hug in a good mood adds its points again. */
export const hugFactor = (m: M): number => (isGlad(m) ? 2 : 1);

/** Friendship points a present moves while they are cross (a loved one counts in full: it was thought of). */
export function giftPoints(m: M, taste: string, points: number): number {
  return isUpset(m) && taste !== 'loves' && points > 0 ? Math.floor(points / 2) : points;
}

/** They may greet again this soon (ms), given the usual wait: glad people greet sooner. */
export const greetEvery = (m: M, usual: number): number => (isGlad(m) ? Math.min(usual, 3 * 60_000) : usual);

/** The small sign over somebody's head: only what is strong enough to be seen from outside. */
export type MoodSign = 'cross' | 'sad' | 'love' | 'miss';
export function moodSign(m: M): MoodSign | null {
  if (isUpset(m)) return 'cross';
  if (m.strength < 2) return null;
  if (m.mood === 'sad' || m.mood === 'heartbroken') return 'sad';
  if (m.mood === 'missing') return 'miss';
  return GOOD_MOODS.has(m.mood) ? 'love' : null;
}

/** The face of somebody standing about in the town (null: their own): only a bad mood shows from outside. */
export function restFace(m: M): FaceMood | null {
  const sign = moodSign(m);
  return sign === 'cross' ? (m.mood === 'angry' ? 'angry' : 'pout') : sign === 'sad' ? 'sad' : null;
}

/** Steps of courting that wait while they are cross (a quarrel's own scenes, a break-up, talks with the children never wait). */
const WAITS: ReadonlySet<string> = new Set(['date', 'confess', 'proposal', 'wedding', 'baby']);
export function gateSteps<S extends { kind: string; ready: boolean; need: string | null }>(steps: readonly S[], m: M, need: string): S[] {
  return isUpset(m) ? steps.map((s) => (WAITS.has(s.kind) ? { ...s, ready: false, need } : s)) : [...steps];
}

/**
 * When their own text comes (docs/mood.md §4), in parts of the usual gap: null = they stay silent for now (a quiet or
 * soft person who is upset); half when they miss the learner; as ever else.
 */
export function textGap(m: M, who: string): number | null {
  const t = temperOf(who);
  if (isUpset(m) && (t === 'quiet' || t === 'soft')) return null;
  return m.mood === 'missing' ? 0.5 : 1;
}

// ───────────────────────── making up by text ─────────────────────────

/** What an apology in words can end (a filing, living apart and the days after the group scene cannot). */
const MENDS: ReadonlySet<MoodWhy> = new Set(['missed', 'neglect', 'quarrel', 'home', 'jealous-gift', 'jealous-outing', 'texts', 'gift-bad', 'admin']);
export const mendable = (m: Pick<PersonMood, 'mood' | 'why'>): boolean => !!m.why && UPSET_MOODS.has(m.mood) && MENDS.has(m.why);

/** Made up with words in the street, without a scene of "Hẹn hò & gia đình" (features/town/MakeUp). */
export const cardMends = (m: Pick<PersonMood, 'mood' | 'why' | 'fix'>): boolean => m.fix === 'sorry' && mendable(m);
/** What those words are about. */
export function makeUpTopic(m: Pick<PersonMood, 'why'>): MakeUpTopic {
  return m.why === 'texts' ? 'texts' : m.why === 'jealous-gift' ? 'gift' : m.why === 'jealous-outing' ? 'outing' : 'other';
}

/** What an apology by text came to: not one, heard but not enough, made up. */
export type Mend = 'no' | 'soft' | 'ok';
export const SORRY = /\b(sorry|apolog\w*|my (?:fault|bad)|forgive|i was wrong|i shouldn['’]?t have|i should have|i regret)\b|xin l[oỗ]i/i;
const words = (s: string) => s.match(/[\p{L}\p{N}'’]+/gu)?.length ?? 0;

/** A lazy sorry is at most this many words. */
export const LAZY_WORDS = 5;

/**
 * Whether the two have made up, from the model's own judgement (`said`) and what the learner really wrote since it began
 * (`mine`, oldest first, the message just answered last). A "yes" to a bare "sorry" counts only for a small thing (more than a
 * few words are needed, said with the sorry or after it); the
 * strongest anger takes more than one message. The app never makes up by itself: without a "yes" nobody is forgiven.
 */
export function mendOf(said: string, strength: number, mine: readonly string[]): Mend {
  if (said !== 'yes' && said !== 'a little') return 'no';
  const from = mine.findIndex((t) => SORRY.test(t));
  if (from < 0) return 'no';
  if (said === 'a little') return 'soft';
  if (strength <= 1) return 'ok';
  return mine.slice(from).some((t) => words(t) > LAZY_WORDS) && (strength < 3 || mine.length >= 2) ? 'ok' : 'soft';
}
