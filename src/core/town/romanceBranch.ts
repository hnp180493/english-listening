// Branching dates (docs/romance-branching.md): a scene with up to two branch points on its lines, options that are
// words or actions, each opening its own short stretch (with at most one choice inside), key lines whose meaning shows
// only after the choice, flags remembered across dates, and the route's bond that picks the ending at the proposal.
// Pure: the scene player (features/town/romance/StoryChat) draws what scenePath returns; romance.ts and lifeStore.ts
// read the bond and the flags. Nothing new is stored: every pick is a town-life `choices` entry (the first branch point
// under the scene id, as before; the others under `<sceneId>:<id>`), an ending or a make-up date a 'scene' event.
//
// A scene without the new fields plays exactly as before (the test romanceBranch.test.ts plays every scene of every
// route both ways).

import type { ChatChoice, ChatLine, ChatOption, RomanceScene, Suitor } from './romanceTypes';
import { badDateFlag, flagsSetIn, suitorScenes } from './romanceTypes';

/** Set while the route's bond is under BOND_PART: the crisis's second cold choice ends it (ChatOption.ends). */
export const BOND_LOW_FLAG = 'bond-low';
/** The bond's share for each ending (guesses, docs/romance-branching.md §3). */
export const BOND_GOOD = 0.7;
export const BOND_PART = 0.4;

/** What the scene knows of the learner before it starts: the route's flags and whether they have an ex. */
export interface SceneMemory {
  flags: ReadonlySet<string>;
  hasEx?: boolean;
}

/** The option picked at each branch point met so far (key: ./romanceBranch branchKey). */
export type ScenePicks = Readonly<Record<string, string>>;

/** One line on the way through a scene. */
export interface PathItem {
  line: ChatLine;
  /** Stable while the scene plays: `l<i>` a scene line, `p:<branch>` the learner's pick, `r:<option>:<j>` a reply line. */
  key: string;
  kind: 'line' | 'pick' | 'reply';
  /** A scene line: its index in `scene.lines` (where its CG is found). */
  at?: number;
  /** A key line asked about now: its meaning stays hidden until the choice is made. */
  hidden?: boolean;
  /**
   * A key line asked about now and not revealed (`scenePath` read): its English stays hidden too, it is only heard
   * (owner, 2026-12-10: reading it solved every key choice without listening).
   */
  textHidden?: boolean;
  /** A key line (before its choice, or after it): it has the slow ▶ too. */
  keyLine?: boolean;
  /** The learner's pick: the option. */
  option?: ChatOption;
  /** A pick that went against what was said (`heard: false`): the key lines, to learn from after. */
  missed?: ChatLine[];
}

/** A branch point waiting for the learner. */
export interface PathAsk {
  key: string;
  choice: ChatChoice;
  /** 0: on the scene's lines; 1: inside an option's reply. */
  depth: 0 | 1;
  /** The key lines asked about (the meaning hidden). */
  hear: ChatLine[];
}

/** A pick made, as it is kept and paid. */
export interface PickMade {
  key: string;
  id: string;
  points: number;
  /** Set only when the pick was made by ear: a pick after the English was revealed (`read`) is never heard: true. */
  heard?: boolean;
  /** Picked after "Hiện chữ" showed the key line's English: read, not heard (a play's own state, never stored). */
  read?: true;
  ends?: 'part';
}

export interface ScenePath {
  items: PathItem[];
  /** The branch point asked now; null when the scene's lines are all out. */
  ask: PathAsk | null;
  /** Stopped early by an option (`rejoin: 'end'`, a break-up). */
  ended: boolean;
  picks: PickMade[];
}

/**
 * What the portrait reads from the lines shown (./faceMood lineFace): a mood on the child's or the learner's line is
 * theirs, not on this face; a key line asked about now gives none until the pick (as narration: the face it had before
 * stays), or its mood would give the answer away.
 */
export function faceLines(items: readonly PathItem[]): { who: ChatLine['who']; mood?: ChatLine['mood']; kind: PathItem['kind'] }[] {
  return items.map((s) =>
    s.hidden ? { who: 'narr', kind: s.kind } : { who: s.line.who, mood: s.line.who === 'them' || s.line.who === 'narr' ? s.line.mood : undefined, kind: s.kind },
  );
}

/** The key a branch point's pick is kept under: the scene's first choice under the scene id (as before). */
export function branchKey(scene: RomanceScene, c: ChatChoice): string {
  return c === scene.choice && !c.id ? scene.id : `${scene.id}:${c.id ?? 'choice'}`;
}

/** The branch points on a scene's lines, in order (the first choice, then `choices`). */
export function trunkChoices(scene: RomanceScene): ChatChoice[] {
  return [...(scene.choice ? [scene.choice] : []), ...(scene.choices ?? [])].sort((a, b) => a.after - b.after);
}

/** Every branch point of a scene with its key: on the lines, and inside each option. */
export function allChoices(scene: RomanceScene): { key: string; choice: ChatChoice; depth: 0 | 1 }[] {
  const out: { key: string; choice: ChatChoice; depth: 0 | 1 }[] = [];
  for (const c of trunkChoices(scene)) {
    out.push({ key: branchKey(scene, c), choice: c, depth: 0 });
    for (const o of c.options) if (o.then) out.push({ key: branchKey(scene, o.then), choice: o.then, depth: 1 });
  }
  return out;
}

/** A scene that uses any of the branching fields (it plays line by line after a pick, with the heart beat). */
export function isBranching(scene: RomanceScene): boolean {
  if (scene.choices?.length) return true;
  return trunkChoices(scene).some((c) => !!c.hear || c.options.some((o) => !!(o.then || o.act || o.rejoin || o.sets || o.ends || o.heard !== undefined || !o.en || o.reply.length > 2)));
}

/**
 * The way through a scene (already filtered by ./romanceTypes remembered) after the picks made so far: its lines,
 * each pick and its reply in place, up to the next branch point not picked yet (or to the end). A line naming a flag a
 * choice of this scene sets is said by what was picked here before it, never by what an earlier play kept. `read`: the
 * branch points whose key line's English the learner chose to show before picking.
 */
export function scenePath(scene: RomanceScene, picks: ScenePicks, memory: SceneMemory = { flags: new Set() }, read: ReadonlySet<string> = new Set()): ScenePath {
  const own = flagsSetIn(scene);
  // flags: the route's (without what this scene sets: an earlier play of it), then each pick as it is made
  const flags = new Set([...memory.flags].filter((f) => !own.has(f)));
  const hasEx = !!memory.hasEx;
  const said = (l: ChatLine) =>
    (!l.if || flags.has(l.if)) && (!l.unless || !flags.has(l.unless)) && (!l.ifEx || hasEx) && (!l.unlessEx || !hasEx);
  const items: PathItem[] = [];
  const made: PickMade[] = [];
  const push = (it: PathItem) => items.push(it);
  const linesOf = (keys: readonly string[]) => items.filter((it) => keys.includes(it.key)).map((it) => it.line);
  let ask: PathAsk | null = null;
  let ended = false;

  // a branch point: its pick and that option's stretch; 'ask' (waiting), 'end' (the scene stops), 'go' (back to the lines)
  const visit = (c: ChatChoice, depth: 0 | 1, hearKeys: string[]): 'ask' | 'end' | 'go' => {
    const key = branchKey(scene, c);
    const o = c.options.find((x) => x.id === picks[key]);
    for (const it of items) if (hearKeys.includes(it.key)) it.keyLine = true;
    if (!o) {
      for (const it of items) {
        if (!hearKeys.includes(it.key)) continue;
        it.hidden = true;
        if (!read.has(key)) it.textHidden = true;
      }
      ask = { key, choice: c, depth, hear: linesOf(hearKeys) };
      return 'ask';
    }
    flags.add(o.id);
    for (const f of o.sets ?? []) flags.add(f);
    // read before picking: the points stay as the option gives them, but a right pick does not count as heard
    const wasRead = !!c.hear && read.has(key);
    const heard = o.heard === true && wasRead ? undefined : o.heard;
    made.push({ key, id: o.id, points: o.points, ...(heard !== undefined ? { heard } : {}), ...(wasRead ? { read: true as const } : {}), ...(o.ends ? { ends: o.ends } : {}) });
    const pick: PathItem = { line: { who: 'you', en: o.en, vi: o.vi }, key: `p:${key}`, kind: 'pick', option: o };
    if (c.hear && o.heard === false) pick.missed = linesOf(hearKeys);
    items.push(pick);
    const sub = o.then;
    const subAt = sub ? Math.min(sub.after, o.reply.length - 1) : -1;
    for (let j = 0; j < o.reply.length; j++) {
      const r = o.reply[j];
      if (said(r)) push({ line: r, key: `r:${o.id}:${j}`, kind: 'reply' });
      if (sub && j === subAt) {
        const v = visit(sub, 1, (sub.hear ?? []).map((i) => `r:${o.id}:${i}`));
        if (v !== 'go') return v;
      }
    }
    if (o.rejoin === 'end' || o.ends === 'part') return 'end';
    return 'go';
  };

  const trunk = trunkChoices(scene);
  const last = scene.lines.length - 1;
  walk: for (let i = 0; i < scene.lines.length; i++) {
    const line = scene.lines[i];
    if (said(line)) push({ line, key: `l${i}`, kind: 'line', at: i });
    for (const c of trunk) {
      if (Math.min(c.after, last) !== i) continue;
      const v = visit(c, 0, (c.hear ?? []).map((h) => `l${h}`));
      if (v === 'ask') break walk;
      if (v === 'end') {
        ended = true;
        break walk;
      }
    }
  }
  return { items, ask, ended, picks: made };
}

/** Every way through a scene: each option at each branch point (for the content tests and the admin's replay). */
export function scenePaths(scene: RomanceScene, memory: SceneMemory = { flags: new Set() }, limit = 500): { picks: ScenePicks; path: ScenePath }[] {
  const out: { picks: ScenePicks; path: ScenePath }[] = [];
  const go = (picks: ScenePicks) => {
    if (out.length >= limit) return;
    const path = scenePath(scene, picks, memory);
    if (!path.ask) {
      out.push({ picks, path });
      return;
    }
    for (const o of path.ask.choice.options) go({ ...picks, [path.ask.key]: o.id });
  };
  go({});
  return out;
}

/** The route's scenes that can hold a choice, with every branch point (keys as kept in `choices`). */
function routeChoices(suitor: Suitor): { key: string; choice: ChatChoice }[] {
  return suitorScenes(suitor).flatMap((s) => allChoices(s));
}

/**
 * The route's bond (docs/romance-branching.md §3): the points of every choice made on it, over the best each of those
 * branch points could have given. Only the branch points met count, so a route half played before branching is fair.
 */
export function routeBond(choices: Readonly<Record<string, { o: string }>>, suitor: Suitor): { bond: number; max: number; share: number } {
  let bond = 0;
  let max = 0;
  for (const { key, choice } of routeChoices(suitor)) {
    const rec = choices[key];
    const o = rec ? choice.options.find((x) => x.id === rec.o) : undefined;
    if (!o) continue;
    bond += o.points;
    max += Math.max(...choice.options.map((x) => x.points));
  }
  return { bond, max, share: max > 0 ? Math.max(0, bond) / max : 1 };
}

/** The ending a proposal comes to at this share of the bond. */
export function proposalEnding(share: number): 'good' | 'normal' | 'later' {
  return share >= BOND_GOOD ? 'good' : share >= BOND_PART ? 'normal' : 'later';
}

/** A make-up date heard right: the option picked at its key line fitted what was said. */
export function heardRight(choices: Readonly<Record<string, { o: string }>>, scene: RomanceScene): boolean {
  return allChoices(scene).some(({ key, choice }) => !!choice.hear && choice.options.some((o) => o.heard === true && o.id === choices[key]?.o));
}

/** The flags the options chosen on a route set (`sets`), besides their own ids. */
export function setFlags(choices: Readonly<Record<string, { o: string }>>, suitor: Suitor): string[] {
  const picked = new Set(Object.values(choices).map((c) => c.o));
  const out: string[] = [];
  for (const { choice } of routeChoices(suitor)) for (const o of choice.options) if (picked.has(o.id)) out.push(...(o.sets ?? []));
  return out;
}

/** Whether a scene with a scene-level `if` / `unless` is played with these flags. */
export function sceneOpen(scene: RomanceScene, flags: ReadonlySet<string>): boolean {
  return (!scene.if || flags.has(scene.if)) && ![scene.unless ?? []].flat().some((f) => flags.has(f));
}

/**
 * Every line a scene can say, each with a stable ref (the clip inventory, core/audioInventory): its lines, then each
 * option of each choice (the learner's words, when it has them) and that option's reply.
 */
export function everyLine(scene: RomanceScene): { line: ChatLine; ref: string }[] {
  const out = scene.lines.map((line, i) => ({ line, ref: `${scene.id}#${i}` }));
  for (const { choice } of allChoices(scene)) {
    for (const o of choice.options) {
      if (o.en) out.push({ line: { who: 'you', en: o.en, vi: o.vi }, ref: o.id });
      o.reply.forEach((line, i) => out.push({ line, ref: `${o.id}#${i}` }));
    }
  }
  return out;
}

/**
 * Everybody else (`who: 'other'`, their `as`) who can still speak in a scene, `shown` lines of it out after these picks:
 * whoever says the newest line, or has one ahead on any way still open. With nothing shown: everybody who comes. They stand
 * with the two on the stage until they are no longer in this list (docs/romance-branching.md §16).
 */
export function guestsStill(scene: RomanceScene, host: string, memory?: SceneMemory, picks: ScenePicks = {}, shown = 0): string[] {
  const out = new Set<string>();
  const go = (made: ScenePicks, from: number) => {
    const path = scenePath(scene, made, memory);
    for (const { line } of path.items.slice(from)) if (line.who === 'other' && line.as && line.as !== host) out.add(line.as);
    if (path.ask) for (const o of path.ask.choice.options) go({ ...made, [path.ask.key]: o.id }, path.items.length);
  };
  go(picks, Math.max(0, shown - 1));
  return [...out];
}

/** The date went badly: an option picked in it sets one of the route's bad-date flags (./romanceTypes badDateFlag). */
export function wentBadly(scene: RomanceScene, placeId: string, picked: readonly string[]): boolean {
  const bad = badDateFlag(placeId, '');
  return allChoices(scene).some(({ choice }) => choice.options.some((o) => picked.includes(o.id) && !!o.sets?.some((f) => f.startsWith(bad))));
}

/**
 * Every flag a route can set (the content tests: a line or a date naming anything else is a mistake): its options' ids
 * and `sets`, its scenes' ids and endings (the 'scene' events), and BOND_LOW_FLAG.
 */
export function routeFlags(suitor: Suitor): Set<string> {
  const out = new Set<string>([BOND_LOW_FLAG, `${suitor.placeId}-end-good`, `${suitor.placeId}-end-normal`, ...(suitor.extraFlags ?? [])]);
  for (const s of suitorScenes(suitor)) {
    out.add(s.id);
    for (const f of flagsSetIn(s)) out.add(f);
  }
  return out;
}
