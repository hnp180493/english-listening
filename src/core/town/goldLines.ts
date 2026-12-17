// Which lines of a golden episode are there for this learner (docs/town.md §45): a leaf, so ./storyLines can use it.

import type { FactId, GoldWorldLine, StoryEpisode, StoryLine } from './story';

export type GoldRelation = 'friend' | 'dating' | 'engaged' | 'married' | 'ex';
export const GOLD_RELATIONS: readonly GoldRelation[] = ['friend', 'dating', 'engaged', 'married', 'ex'];

/** The facts a relation stands for (what a line's `when` asks). */
export function relationFacts(rel: GoldRelation): FactId[] {
  return rel === 'dating' || rel === 'engaged' || rel === 'married' ? [`rel:${rel}`, 'rel:lover'] : [`rel:${rel}`];
}

// ───────────────────────── which lines are there ─────────────────────────

/** One term of a `when`: 'a', '!a', or 'a&b&!c' (all of them). */
function term(t: string, known: (fact: FactId) => boolean): boolean {
  return t.split('&').every((p) => (p.startsWith('!') ? !known(p.slice(1)) : known(p)));
}

/** Is the line in the exchange for a learner who knows `known`? Lines without a `when` always are. */
export function lineThere(line: Pick<StoryLine, 'when'>, known: (fact: FactId) => boolean): boolean {
  if (line.when === undefined) return true;
  return (Array.isArray(line.when) ? line.when : [line.when]).some((t) => term(t, known));
}

/**
 * What is known for the lines of `episode`: the relation's facts, the facts of the options picked (`picks`: choice line
 * id → option id) and, for a choice not made yet, its first option (the one the whole listen plays), then what the
 * learner knows from before (`stored`).
 */
export function goldKnown(episode: StoryEpisode, rel: GoldRelation, picks: ReadonlyMap<string, string> | ((lineId: string) => string | null), stored: (fact: FactId) => boolean): (fact: FactId) => boolean {
  const get = typeof picks === 'function' ? picks : (id: string) => picks.get(id) ?? null;
  const facts = new Set<string>(relationFacts(rel));
  for (const line of episode.lines) {
    if (!line.choices?.length) continue;
    const opt = line.choices.find((c) => c.id === get(line.id)) ?? line.choices[0];
    for (const f of opt.learn ?? []) facts.add(f);
  }
  // what the choices of THIS run taught is only what the picks say (a choice made on an earlier run is in `picks` too)
  return (fact) => facts.has(fact) || (!fact.startsWith('gold:') && !fact.startsWith('rel:') && stored(fact));
}

/**
 * The lines of a golden episode for this learner: the ones whose `when` holds. A choice not picked yet counts as its
 * first option, so the whole listen before any choice plays a whole story.
 */
export function goldLines(episode: StoryEpisode, known: (fact: FactId) => boolean): StoryLine[] {
  return episode.lines.filter((l) => lineThere(l, known));
}

/** How often a line the golden episodes left in the world is said, per browser (then the resident moves on). */
export const GOLD_WORLD_PLAYS = 3;

/** The next world line of `placeId` that is due: from the golden episodes in `finished` (ids), said fewer than GOLD_WORLD_PLAYS times. */
export function goldWorldPick(episodes: readonly StoryEpisode[], finished: ReadonlySet<string>, placeId: string, plays: (id: string) => number): GoldWorldLine | null {
  for (const e of episodes) {
    if (!finished.has(e.id)) continue;
    for (const l of e.gold?.world ?? []) if (l.who === placeId && plays(l.id) < GOLD_WORLD_PLAYS) return l;
  }
  return null;
}

/** Every line the golden episodes leave in the world (the audio inventory's). */
export function goldWorldLines(episodes: readonly StoryEpisode[]): GoldWorldLine[] {
  return episodes.flatMap((e) => e.gold?.world ?? []);
}
