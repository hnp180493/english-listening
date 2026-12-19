// "Chia tay" (docs/town.md): breaking up with a partner is a real scene at their place, the approved texts of
// data/romance/breakup (docs/drafts/breakup-*-draft.md). Pure: the branching scene built from a partner's pack, what the
// learner chose read back from its picks, the bond, and what the town says in the 7 days that follow (the ex at their
// own place, named neighbours when the learner is near). Nothing is scored: no points, no right or wrong, no notes.
//
// The scene is an ordinary branching RomanceScene (./romanceBranch): opening → the learner's reason (3) → the partner's
// reaction by reason and bond (BOND_LOW_FLAG, set while the route's bond is under BOND_PART) → how the learner leaves →
// the partner's last line → the end. The break-up is written once, when the scene ends (./lifeStore finishBreakUp):
// leaving or reloading midway writes nothing.

import { BREAKUP_PACKS, breakupPackOf, type BreakupGossip, type BreakupLeave, type BreakupLine, type BreakupPack, type BreakupWhy } from '../../data/romance/breakup';
import { BREAKUP_DIRECTIONS, parseBeat, type DirectionKey } from '../../data/romance/breakup/directions';
import { suitorOf } from '../../data/romance';
import { exesOf } from './drama';
import { storyDays } from './storyClock';
import { relationsOf, type LifeEvent, type TownLife } from './life';
import { BOND_LOW_FLAG, BOND_PART, routeBond, type SceneMemory } from './romanceBranch';
import type { ChatLine, ChatOption, RomanceScene } from './romanceTypes';

export type { BreakupLeave, BreakupWhy };

/** Days after a break-up the ex and the town keep to the lines written for it. */
export const BREAKUP_WAIT_DAYS = 7;
/** A neighbour's line about it is said at most this many times on a browser. */
export const BREAKUP_GOSSIP_PLAYS = 2;

export const BREAKUP_WHYS: readonly BreakupWhy[] = ['a', 'b', 'c'];
export const BREAKUP_LEAVES: readonly BreakupLeave[] = ['kind', 'friends', 'quiet'];

/** How the route stood when it ended: the share of its bond under BOND_PART is `low`. */
export type BreakupBond = 'low' | 'high';

/** The scene's id: `<placeId>-breakup`. */
export const breakupSceneId = (placeId: string) => `${placeId}-breakup`;
const optionId = (placeId: string, why: BreakupWhy, leave?: BreakupLeave) => `bu-${placeId}-${why}${leave ? `-${leave}` : ''}`;

const chat = (l: BreakupLine): ChatLine => (l.who === 'narr' ? { who: 'narr', vi: l.vi } : { who: l.who, en: l.en, vi: l.vi });

/** The lines of one segment with the direction of the partner's lines (face, close-up, looking away) put on them, in order. */
function directed(lines: readonly BreakupLine[], who: string, key: DirectionKey): ChatLine[] {
  const beats = BREAKUP_DIRECTIONS[who]?.[key];
  let n = 0;
  return lines.map((l): ChatLine => {
    const c = chat(l);
    if (l.who !== 'them' || !beats) return c;
    const b = beats[n++];
    if (!b) return c;
    const { mood, close, away } = parseBeat(b);
    return { ...c, mood, ...(close ? { close } : {}), ...(away ? { away } : {}) };
  });
}

/** The partner's reaction: the close-bond lines unless the bond is low, the weak-bond lines when it is. */
function byBond(who: string, keys: readonly [DirectionKey, DirectionKey], high: readonly BreakupLine[], low: readonly BreakupLine[]): ChatLine[] {
  return [...directed(high, who, keys[0]).map((l): ChatLine => ({ ...l, unless: BOND_LOW_FLAG })), ...directed(low, who, keys[1]).map((l): ChatLine => ({ ...l, if: BOND_LOW_FLAG }))];
}

function leaveOptions(pack: BreakupPack, why: BreakupWhy): ChatOption[] {
  const id = (leave: BreakupLeave) => optionId(pack.who, why, leave);
  const c = why === 'c' ? pack.kind.c : undefined;
  const kind: ChatOption = {
    id: id('kind'),
    en: pack.learner.kind.en,
    vi: pack.learner.kind.vi,
    points: 0,
    reply: byBond(pack.who, [c?.high ? 'kind.cHigh' : 'kind.high', c?.low ? 'kind.cLow' : 'kind.low'], [c?.high ?? pack.kind.high], [c?.low ?? pack.kind.low]),
    rejoin: 'end',
  };
  const friends: ChatOption = { id: id('friends'), en: pack.learner.friends.en, vi: pack.learner.friends.vi, points: 0, reply: byBond(pack.who, ['friends.high', 'friends.low'], [pack.friends.high], [pack.friends.low]), rejoin: 'end' };
  const quiet: ChatOption = { id: id('quiet'), vi: 'Lặng lẽ đi', points: 0, act: 'leave', reply: [{ who: 'narr', vi: pack.quiet }], rejoin: 'end' };
  // "someone else" and then "let's stay friends" would be wrong at that moment: it is not offered
  return why === 'c' ? [kind, quiet] : [kind, friends, quiet];
}

/** The break-up scene of a partner, as a branching scene (no points: every option is worth 0). */
export function breakupScene(pack: BreakupPack): RomanceScene {
  const options = BREAKUP_WHYS.map((why): ChatOption => {
    const r = pack.reasons[why];
    const reply = byBond(pack.who, [`${why}.high`, `${why}.low`], r.high, r.low);
    return {
      id: optionId(pack.who, why),
      en: pack.learner[why].en,
      vi: pack.learner[why].vi,
      points: 0,
      reply,
      then: { id: 'leave', after: reply.length - 1, q: 'Bạn rời đi thế nào?', options: leaveOptions(pack, why) },
    };
  });
  return {
    id: breakupSceneId(pack.who),
    title: 'Chia tay',
    scene: pack.scene,
    lines: directed(pack.opening, pack.who, 'opening'),
    choice: { after: pack.opening.length - 1, q: 'Bạn nói với họ thế nào?', options },
  };
}

/** The break-up scene of a resident, or null (a Westbay person, nobody). */
export function breakupSceneOf(placeId: string): RomanceScene | null {
  const pack = breakupPackOf(placeId);
  return pack ? breakupScene(pack) : null;
}

/** What the scene's memory holds for this partner: BOND_LOW_FLAG while the route's bond is low (any route, not only Zoe's). */
export function breakupMemory(life: TownLife, placeId: string): SceneMemory {
  const flags = new Set<string>();
  if (breakupBond(life, placeId) === 'low') flags.add(BOND_LOW_FLAG);
  return { flags };
}

/** The route's bond now: `low` under BOND_PART of what its choices could have given; a route with no choices made is `high`. */
export function breakupBond(life: TownLife, placeId: string): BreakupBond {
  const suitor = suitorOf(placeId);
  return suitor && routeBond(life.choices, suitor).share < BOND_PART ? 'low' : 'high';
}

/** What the learner chose in the scene, from its picks (the key of each branch point and the option picked); null: not played to the end. */
export function breakupResult(placeId: string, picks: readonly { key: string; id: string }[]): { why: BreakupWhy; leave: BreakupLeave } | null {
  const sceneId = breakupSceneId(placeId);
  const why = BREAKUP_WHYS.find((w) => picks.some((p) => p.key === sceneId && p.id === optionId(placeId, w)));
  if (!why) return null;
  const leave = BREAKUP_LEAVES.find((l) => picks.some((p) => p.key === `${sceneId}:leave` && p.id === optionId(placeId, why, l)));
  // ("someone else" and then "stay friends" is not a way through the scene: it is refused here too)
  return leave && !(why === 'c' && leave === 'friends') ? { why, leave } : null;
}

// ───────────────────────── after the scene: what was remembered ─────────────────────────

/** A break-up the learner made through the scene (the book's 'broke-up' event with its reason), as it is remembered. */
export interface BreakupRec {
  who: string;
  at: number;
  why: BreakupWhy;
  bond: BreakupBond;
  leave: BreakupLeave;
}

const recOf = (e: LifeEvent): BreakupRec | null => (e.kind === 'broke-up' && e.o === 'you' && e.why && e.bond && e.leave ? { who: e.who, at: e.at, why: e.why, bond: e.bond, leave: e.leave } : null);

/**
 * The break-ups made through the scene whose week (of story days: ./storyClock) is not over, newest first, of people the learner is not with again:
 * the ones the ex and the town still talk about.
 */
export function waitingBreakups(life: TownLife, now: number): BreakupRec[] {
  const exes = exesOf(life, now);
  return Object.values(life.events)
    .map(recOf)
    .filter((r): r is BreakupRec => !!r && r.at <= now && storyDays(r.at, now) < BREAKUP_WAIT_DAYS && exes.some((e) => e.who === r.who && e.union.ended?.at === r.at))
    .sort((a, b) => b.at - a.at);
}

/** The newest break-up with `who` made through the scene (whenever), or null. */
export function lastBreakup(life: TownLife, who: string): BreakupRec | null {
  const all = Object.values(life.events)
    .map(recOf)
    .filter((r): r is BreakupRec => !!r && r.who === who)
    .sort((a, b) => b.at - a.at);
  return all[0] ?? null;
}

// ───────────────────────── the ex's own words, the neighbours' ─────────────────────────

/** A line said when the learner stops by somebody: what ./gossip's greetings are (id, text, meaning), plus who says it. */
export interface BreakupGreeting {
  placeId: string;
  id: string;
  text: string;
  vi: string;
}

const setOf = (why: BreakupWhy): 'ab' | 'c' => (why === 'c' ? 'c' : 'ab');
const waitId = (who: string, set: 'ab' | 'c', i: number) => `bu-w-${who}-${set}-${i}`;
const gossipId = (who: string, set: 'ab' | 'c', by: string) => `bu-g-${who}-${set}-${by}`;

/**
 * What the ex says when the learner stops by in the 7 days: one of their three lines for the reason (A/B or C), the one
 * said the fewest times so far (so each meeting gives the next, none repeated until all were heard); what a named
 * neighbour says (`BreakupGossip.by`) when it is them (never somebody the learner is with now, never the ex); null otherwise.
 * `plays`: how often this browser said a line.
 */
export function breakupGreeting(p: string, life: TownLife, now: number, plays: (id: string) => number): BreakupGreeting | null {
  const together = new Set(relationsOf(life, now).active.map((u) => u.who));
  for (const rec of waitingBreakups(life, now)) {
    const pack = breakupPackOf(rec.who);
    if (!pack) continue;
    const set = setOf(rec.why);
    if (p === rec.who) {
      const lines = pack.waiting[set];
      let best = 0;
      lines.forEach((_, i) => {
        if (plays(waitId(rec.who, set, i)) < plays(waitId(rec.who, set, best))) best = i;
      });
      const line = lines[best];
      return line?.en ? { placeId: p, id: waitId(rec.who, set, best), text: line.en, vi: line.vi } : null;
    }
    if (together.has(p)) continue;
    const g: BreakupGossip | undefined = pack.gossip[set].find((x) => x.by === p);
    const id = gossipId(rec.who, set, p);
    if (g && plays(id) < BREAKUP_GOSSIP_PLAYS) return { placeId: p, id, text: g.en, vi: g.vi };
  }
  return null;
}

/** Every line the ex and the neighbours can say, for the clip inventory (the voice is their place's own). */
export function breakupGreetingLines(): BreakupGreeting[] {
  const out: BreakupGreeting[] = [];
  for (const [who, pack] of Object.entries(BREAKUP_PACKS)) {
    for (const set of ['ab', 'c'] as const) {
      pack.waiting[set].forEach((l, i) => {
        if (l.en) out.push({ placeId: who, id: waitId(who, set, i), text: l.en, vi: l.vi });
      });
      for (const g of pack.gossip[set]) out.push({ placeId: g.by, id: gossipId(who, set, g.by), text: g.en, vi: g.vi });
    }
  }
  return out;
}

// ───────────────────────── Nhắn tin: what the ex's text knows ─────────────────────────

const WHY_WORDS: Readonly<Record<BreakupWhy, string>> = {
  a: "told you in person that they don't think the two of you are right for each other",
  b: 'told you in person that you two keep fighting and they are tired of it',
  c: 'told you in person that there is someone else',
};
const LEAVE_WORDS: Readonly<Record<BreakupLeave, string>> = {
  kind: 'wished you well and left',
  friends: 'said they hope you can still be friends someday',
  quiet: 'left without another word',
};

/**
 * What the model is told about how it ended (the ex's persona, `ChatContext.breakup`): the reason, how they took it, how
 * the learner left, and, until the ex has texted since, the idea written for their first text (English). The reason stays
 * afterwards: an ex does not forget why. Null when the break-up was not made through the scene.
 */
export function breakupNote(rec: BreakupRec | null, textedSince: boolean): string | null {
  if (!rec) return null;
  const pack = breakupPackOf(rec.who);
  if (!pack) return null;
  const took = rec.bond === 'high' ? 'It hit you hard: you were close, and you wanted it to work.' : "You were not that close, so you took it coolly, a little relieved but hurt in your pride.";
  const idea = rec.why === 'c' ? pack.idea.c : rec.bond === 'high' ? pack.idea.abHigh : pack.idea.abLow;
  const how = `the learner ended it: they ${WHY_WORDS[rec.why]}, then ${LEAVE_WORDS[rec.leave]}. ${took}`;
  if (textedSince) return how;
  return `${how} Your first text to them afterwards, in your own voice and your own words (not a copy): ${idea}`;
}
