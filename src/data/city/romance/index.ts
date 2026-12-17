// Westbay's people who can be courted and married (docs/marriage-plan.md §7, M4): one file each (`<id>.ts`), with
// the same `Suitor` as the town's (core/town/romanceTypes), `placeId` = their Westbay id (core/town/cityPeople), their
// drama pack (core/town/dramaTypes, ids `drc-<id>-…`) and the daily talks on the phone. They speak in a browser voice
// (no clips: the voice rule of docs/town.md §21), and nobody of the town speaks in their scenes (a relative who comes
// up on the no. 9 is narrated), so nothing here enters the clip inventory. Checked by ./romance.test.ts.
//
// The first eight (§7 "Đợt đầu"): Rico, Jonah, Kit, Marcus (courted by a woman); Tess, Claire, Priya, Amira (by a man).

import type { DramaPack } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';

interface PersonFile {
  SUITOR: Suitor;
  PACK: DramaPack;
  /** Married: the day's talk when the learner is down in the town and rings (or is rung). */
  PHONE: readonly RomanceScene[];
}

/** The order they are listed in. */
const ORDER = ['rico', 'jonah', 'kit', 'marcus', 'tess', 'claire', 'priya', 'amira'];

const FILES: readonly PersonFile[] = Object.entries(import.meta.glob<PersonFile>(['./*.ts', '!./index.ts', '!./tastes.ts', '!./*.test.ts'], { eager: true }))
  .map(([path, mod]) => ({ who: path.replace(/^\.\/|\.ts$/g, ''), mod }))
  .sort((a, b) => ORDER.indexOf(a.who) - ORDER.indexOf(b.who))
  .map((x) => x.mod);

export const CITY_SUITORS: readonly Suitor[] = FILES.map((f) => f.SUITOR);

/** Their drama packs (data/romance/drama/index DRAMA_PACKS lists them after the town's). */
export const CITY_DRAMA_PACKS: readonly DramaPack[] = FILES.map((f) => f.PACK);

/** The daily talk on the phone, per person, for a day the learner is in the town (the in-person talk is `daily`). */
export const CITY_PHONE_DAILY: Readonly<Record<string, readonly RomanceScene[]>> = Object.fromEntries(FILES.map((f) => [f.SUITOR.placeId, f.PHONE]));

/** A Westbay place (a person's own place id, data/cityWorld) or one of its districts (`w-…`). */
export type CitySceneSpot = { kind: 'place'; id: string } | { kind: 'district'; id: string };

const place = (id: string): CitySceneSpot => ({ kind: 'place', id });
const district = (id: string): CitySceneSpot => ({ kind: 'district', id });

/** Every Westbay wedding is on the seafront promenade (the bay's district), Westbay's people round it. */
export const CITY_WEDDING_SPOT: CitySceneSpot = district('w-bay');

/** Where each confession, date (a longer courtship's too, a return date and a make-up date) and proposal happens in Westbay (the stage takes the two there, like data/romance/places). */
export const CITY_SCENE_SPOTS: Readonly<Record<string, CitySceneSpot>> = {
  'rico-confess': place('rico'),
  'rico-date-1': place('tess'),
  'rico-date-2': district('w-harbour'),
  'rico-date-3': place('fay'),
  'rico-proposal': place('gus'),
  'rico-date-4': district('w-harbour'),
  'rico-date-5': place('rico'),
  'rico-date-6': place('rico'),
  'rico-date-7': place('okafor'),
  'rico-date-8': place('mei'),
  'rico-date-9': place('tess'),
  'rico-date-10': district('w-harbour'),
  'rico-date-11': district('w-bay'),
  'rico-date-12': district('w-harbour'),
  'rico-date-13': place('gianna'),
  'rico-again-1': district('w-harbour'),
  'rico-proposal-good': place('gus'),
  'rico-proposal-later': place('gus'),
  'rico-mend-1': place('pete'),
  'rico-mend-2': place('tess'),
  'jonah-confess': place('jonah'),
  'jonah-date-1': place('gianna'),
  'jonah-date-2': place('bo'),
  'jonah-date-3': district('w-bay'),
  'jonah-proposal': place('jonah'),
  'jonah-date-4': place('gianna'),
  'jonah-date-5': place('bo'),
  'jonah-date-6': place('gianna'),
  'jonah-date-7': district('w-bay'),
  'jonah-date-8': district('w-market'),
  'jonah-date-9': place('gianna'),
  'jonah-date-10': place('bo'),
  'jonah-date-11': place('gianna'),
  'jonah-date-12': place('bo'),
  'jonah-again-1': place('jonah'),
  'jonah-proposal-good': place('bo'),
  'jonah-proposal-later': place('jonah'),
  'jonah-mend-1': place('bo'),
  'jonah-mend-2': district('w-harbour'),
  'kit-confess': place('kit'),
  'kit-date-1': place('claire'),
  'kit-date-2': place('mei'),
  'kit-date-3': district('w-bay'),
  'kit-proposal': place('kit'),
  'kit-date-4': place('kit'),
  'kit-date-5': district('w-harbour'),
  'kit-date-6': place('mei'),
  'kit-date-7': place('kit'),
  'kit-date-8': place('kit'),
  'kit-date-9': place('kit'),
  'kit-date-10': place('kit'),
  'kit-date-11': place('kit'),
  'kit-date-12': place('kit'),
  'kit-again-1': place('kit'),
  'kit-proposal-good': place('kit'),
  'kit-proposal-later': place('kit'),
  'kit-mend-1': place('kit'),
  'kit-mend-2': district('w-market'),
  'marcus-confess': place('marcus'),
  'marcus-date-1': place('sol'),
  'marcus-date-2': place('iris'),
  'marcus-date-3': district('w-bay'),
  'marcus-proposal': place('marcus'),
  'marcus-date-4': place('marcus'),
  'marcus-date-5': district('w-bay'),
  'marcus-date-6': place('mei'),
  'marcus-date-7': district('w-bay'),
  'marcus-date-8': place('marcus'),
  'marcus-date-9': district('w-market'),
  'marcus-date-10': district('w-bay'),
  'marcus-date-11': place('marcus'),
  'marcus-date-12': district('w-bay'),
  'marcus-again-1': place('marcus'),
  'marcus-proposal-good': district('w-bay'),
  'marcus-proposal-later': district('w-bay'),
  'marcus-mend-1': place('marcus'),
  'marcus-mend-2': district('w-bay'),
  'tess-confess': place('tess'),
  'tess-date-1': place('fay'),
  'tess-date-2': place('poppy'),
  'tess-date-3': place('okafor'),
  'tess-date-4': place('rico'),
  'tess-date-5': district('w-bay'),
  'tess-date-6': district('w-bay'),
  'tess-date-7': place('tess'),
  'tess-date-8': district('w-bay'),
  'tess-again-1': district('w-bay'),
  'tess-proposal': district('w-bay'),
  'tess-proposal-good': district('w-bay'),
  'tess-proposal-later': district('w-bay'),
  'tess-mend-1': place('okafor'),
  'tess-mend-2': district('w-bay'),
  'claire-confess': place('claire'),
  'claire-date-1': place('finch'),
  'claire-date-2': place('iris'),
  'claire-date-3': place('bo'),
  'claire-date-4': place('pete'),
  'claire-date-5': place('claire'),
  'claire-date-6': place('adeyemi'),
  'claire-date-7': place('claire'),
  'claire-date-8': place('tess'),
  'claire-again-1': place('claire'),
  'claire-proposal': place('claire'),
  'claire-proposal-good': place('claire'),
  'claire-proposal-later': place('claire'),
  'claire-mend-1': place('claire'),
  'claire-mend-2': place('gianna'),
  'priya-confess': place('priya'),
  'priya-date-1': place('gianna'),
  'priya-date-2': place('fay'),
  'priya-date-3': place('mei'),
  'priya-date-4': place('finch'),
  'priya-date-5': place('priya'),
  'priya-date-6': place('bo'),
  'priya-date-7': place('priya'),
  'priya-date-8': place('hana'),
  'priya-date-9': place('hana'),
  'priya-date-10': place('odile'),
  'priya-date-11': place('hana'),
  'priya-again-1': place('hana'),
  'priya-proposal': place('priya'),
  'priya-proposal-good': place('priya'),
  'priya-proposal-later': place('priya'),
  'priya-mend-1': place('hana'),
  'priya-mend-2': place('mei'),
  'amira-confess': place('amira'),
  'amira-date-1': place('nora'),
  'amira-date-2': place('sol'),
  'amira-date-3': place('odile'),
  'amira-date-4': place('gianna'),
  'amira-date-5': district('w-market'),
  'amira-date-6': place('jonah'),
  'amira-date-7': place('amira'),
  'amira-date-8': district('w-market'),
  'amira-again-1': place('amira'),
  'amira-proposal': place('odile'),
  'amira-proposal-good': place('odile'),
  'amira-proposal-later': place('odile'),
  'amira-mend-1': place('gianna'),
  'amira-mend-2': place('odile'),
};

/** Where a Westbay courtship scene happens (null: their daily talk, nowhere to go). Vows are on the promenade. */
export function citySceneSpot(sceneId: string): CitySceneSpot | null {
  if (sceneId.endsWith('-vows')) return CITY_WEDDING_SPOT;
  return CITY_SCENE_SPOTS[sceneId] ?? null;
}
