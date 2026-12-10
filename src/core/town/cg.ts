// The event CGs' rules, pure (data/cg.ts, docs/portraits/cg.md): which CG a scene played with somebody has, which
// scene a CG belongs to, and which CGs the learner has opened. Stored (./cgSeen): KEYS.townCg (synced, core/syncMerge
// mergeCg), the first time each CG was seen. A CG also counts as seen when the book says its scene was played (a
// confession, a date, the proposal, the wedding, a child of that union), so the scenes played before the album
// existed are open too.

import { CGS, type CgInfo } from '../../data/cg';
import { KID_LINES, suitorOf } from '../../data/romance';
import { townPlace } from '../../data/town';
import { cityPerson } from './cityPeople';
import type { CourtStep, TownLife } from './life';
import type { ChatLine, RomanceScene } from './romanceTypes';
import { allChoices, branchKey, isBranching, scenePath } from './romanceBranch';
import type { TownCg } from './cgSeen';

export { CG_VERSION, emptyTownCg, mergeTownCg, parseTownCg, withCgSeen, type TownCg } from './cgSeen';

/** The CG of the scene `sceneId` played with `placeId` (the one courted / the spouse), if it has one. */
export function cgOfScene(placeId: string, sceneId: string, list: readonly CgInfo[] = CGS): CgInfo | null {
  return list.find((c) => c.placeId === placeId && c.scene === sceneId) ?? null;
}

/**
 * The CG shown above line `index` of `scene` played with `placeId`: the line's own `cg` (a CG of that resident: a
 * child's scene is shared by every spouse), else the registry's line of that scene; null for none.
 */
export function cgOfLine(placeId: string, scene: RomanceScene, index: number, list: readonly CgInfo[] = CGS): CgInfo | null {
  const marked = scene.lines[index]?.cg;
  if (marked) return list.find((c) => c.id === marked && c.placeId === placeId) ?? null;
  const c = cgOfScene(placeId, scene.id, list);
  return c && cgLineIndex(c, scene) === index ? c : null;
}

/** Where a CG comes in its scene: the line marked with it, else the registry's `line`; -1 when neither. */
export function cgLineIndex(cg: CgInfo, scene: RomanceScene): number {
  const marked = scene.lines.findIndex((l) => l.cg === cg.id);
  if (marked >= 0) return marked;
  return cg.line !== undefined && cg.line < scene.lines.length ? cg.line : -1;
}

/** Every text scene of a resident's route: each field of their Suitor that is a scene or a list of scenes. */
export function routeScenes(placeId: string): RomanceScene[] {
  const s = suitorOf(placeId);
  if (!s) return [];
  const isScene = (v: unknown): v is RomanceScene => !!v && typeof v === 'object' && typeof (v as RomanceScene).id === 'string' && Array.isArray((v as RomanceScene).lines);
  // (a group of scenes, like the endings { good, later }, one level down)
  const group = (v: unknown): RomanceScene[] => (v && typeof v === 'object' && !Array.isArray(v) ? Object.values(v).filter(isScene) : []);
  return Object.values(s).flatMap((v: unknown) => (isScene(v) ? [v] : Array.isArray(v) ? v.filter(isScene) : group(v)));
}

/** The scene a CG belongs to: one of its resident's route scenes (courtship, after-story, married days), or a child's. */
export function sceneOfCg(cg: CgInfo): RomanceScene | null {
  const all = [...routeScenes(cg.placeId), ...KID_LINES.baby, ...KID_LINES.toddler, ...KID_LINES.child];
  return all.find((x) => x.id === cg.scene) ?? null;
}

/** The name of the one a route is with: a town resident, or a Westbay person (whose id is not a town place). */
export function cgRouteName(placeId: string): string {
  return townPlace(placeId)?.resident ?? cityPerson(placeId)?.name ?? '';
}

/** The routes that have CGs, in the order of the list: place id → its CGs. */
export function cgRoutes(list: readonly CgInfo[] = CGS): Map<string, CgInfo[]> {
  const out = new Map<string, CgInfo[]>();
  for (const c of list) out.set(c.placeId, [...(out.get(c.placeId) ?? []), c]);
  return out;
}

/** The step the book records when a courtship scene of this resident is played (null: a scene the book does not mark). */
function stepOfScene(placeId: string, sceneId: string): CourtStep | null {
  const s = suitorOf(placeId);
  if (!s) return null;
  if (s.confess.id === sceneId) return 'dating';
  const d = s.dates.findIndex((x) => x.id === sceneId);
  if (d >= 0) return (['date1', 'date2', 'date3'] as const)[d];
  if (s.proposal.id === sceneId) return 'engaged';
  if (s.vows.id === sceneId) return 'married';
  return null;
}

/** Whether the book says the CG's scene was played: its court step, a child of that union (the first baby's scene), or the scene itself. */
export function cgSeenInBook(cg: CgInfo, life: TownLife): boolean {
  const step = stepOfScene(cg.placeId, cg.scene);
  if (step) return !!life.court[cg.placeId]?.[step] || Object.values(life.events).some((e) => e.kind === step && e.who === cg.placeId);
  if (cg.scene === KID_LINES.baby[0]?.id) return Object.values(life.kids).some((k) => k.union?.startsWith(`u-${cg.placeId}-`));
  // a scene the book keeps by its id (a 'scene' event: a later date, a chapter of the after-story, where the route has them)
  return Object.values(life.events).some((e) => (e.kind as string) === 'scene' && e.who === cg.placeId && e.o === cg.scene);
}

/** Whether a CG is open in the album: seen in its scene, played before (the book), or everything (the admin sandbox). */
export function cgOpen(cg: CgInfo, seen: TownCg, life: TownLife, all = false): boolean {
  return all || Object.hasOwn(seen.seen, cg.id) || cgSeenInBook(cg, life);
}

/**
 * The lines of a scene as they were played: the learner's answer and the reply at the choice (`picked`: the option id
 * the book kept), the rest as written. A branching scene (./romanceBranch) follows every pick the book kept
 * (`choices`), up to a choice never made.
 */
export function playedLines(scene: RomanceScene, picked: string | null, choices: Readonly<Record<string, { o: string }>> = {}): ChatLine[] {
  if (isBranching(scene)) {
    const picks: Record<string, string> = {};
    for (const { key } of allChoices(scene)) if (choices[key]) picks[key] = choices[key].o;
    if (picked && scene.choice) picks[branchKey(scene, scene.choice)] = picked;
    return scenePath(scene, picks).items.map((it) => it.line);
  }
  const out: ChatLine[] = [];
  const at = scene.choice ? Math.min(scene.choice.after, scene.lines.length - 1) : -1;
  const option = picked ? scene.choice?.options.find((o) => o.id === picked) : undefined;
  scene.lines.forEach((line, i) => {
    out.push(line);
    if (i === at && option) out.push({ who: 'you', en: option.en, vi: option.vi }, ...option.reply);
  });
  return out;
}
