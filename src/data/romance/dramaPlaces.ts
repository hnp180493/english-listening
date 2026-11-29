// Where married life's scenes happen (docs/marriage-plan.md §8; owner 2026-11-29: "dàn cảnh drama ở đúng chỗ"): like a
// date (./places), the stage takes the two there first (a walk, or through the dark), the partner beside the player.
// - a meeting kept (`meet`) is at the place the learner NOTED; the notebooks note places in words ("pier", "lake",
//   "fay"…), read here into a spot of the map. A meeting missed plays the quarrel the morning after, which every pack
//   writes at the partner's own place ("Sáng hôm sau, quán đông…"): there, or at the scene's own `spot`;
// - a scene that says where it is (DramaScene.spot) is there;
// - a mediation is at the mediator's, when they are on this map;
// - anything else at the partner's own place.
// Daily talks (promise, tell, cool) stay where the player is, as the courtship's daily ones. A spot of the other map, or
// a place not built yet for the partner's own, falls back to the partner's place, then to where the player is.
// Unlike a date (./places), nothing here waits for a place to be built: married life's scenes are the day's (a meeting
// due today, a quarrel today), so a noted place still an empty lot is played in front of the lot, and the partner's own
// place not built yet gives way to where the player is.

import { townPlace } from '../town';
import type { SceneSpot } from './places';

const place = (id: string): SceneSpot => ({ kind: 'place', id });
const district = (id: string): SceneSpot => ({ kind: 'district', id });

/** The town's words for a place in the notebooks (data/romance/drama/*.ts), read into a spot. */
const TOWN_NOTED: Readonly<Record<string, SceneSpot>> = {
  pier: { kind: 'activity', id: 'fish' },
  field: { kind: 'activity', id: 'farm' },
  park: district('park'),
  lake: district('lake'),
  beach: district('beach'),
  lighthouse: district('cape'),
  hill: district('woods'),
  'woods-hill': district('woods'),
  pond: district('hills'),
  'pond-hills': district('hills'),
  'grass-hills': district('hills'),
  lane: district('country'),
  orchard: district('orchard'),
  harbour: district('harbor'),
  harbor: district('harbor'),
  square: district('plaza'),
  plaza: district('plaza'),
  fountain: district('plaza'),
  bench: district('plaza'),
  stop: place('station'),
  bus: place('station'),
};

/** A word that means something else in one partner's notebook (Kim's bench is the clinic's, Mia's field the hills'). */
const TOWN_NOTED_BY: Readonly<Record<string, Readonly<Record<string, SceneSpot>>>> = {
  clinic: { bench: place('clinic') },
  friend: { field: district('fields') },
};

/** Westbay's districts (data/cityWorld.ts). */
export const CITY_DISTRICTS: readonly string[] = ['w-station', 'w-market', 'w-arts', 'w-office', 'w-campus', 'w-harbour', 'w-bay'];

export type DramaMap = 'town' | 'city';

/**
 * A spot on `map` for a word noted in `who`'s notebook, or null (a place of the other map, an unknown word). On the
 * town's map: a town place id, a word of TOWN_NOTED; on Westbay's: a Westbay person's id (their place), a district.
 * `isCityPerson` tells a Westbay person's id (core/town/cityPeople; passed in to keep this file free of it).
 */
export function notedSpot(who: string, word: string, map: DramaMap, isCityPerson: (id: string) => boolean): SceneSpot | null {
  if (!word) return null;
  if (map === 'town') {
    // the notebook's words first ("park" is the park, not Lily's door), then a town place's id ("cinema")
    const word2 = TOWN_NOTED_BY[who]?.[word] ?? (Object.hasOwn(TOWN_NOTED, word) ? TOWN_NOTED[word] : null);
    return word2 ?? (townPlace(word) ? place(word) : null);
  }
  if (CITY_DISTRICTS.includes(word)) return district(word);
  return isCityPerson(word) ? place(word) : null;
}

/** Somebody's own place on `map` (a town resident's door, a Westbay person's place), or null. */
export function ownSpot(id: string, map: DramaMap, isCityPerson: (id: string) => boolean): SceneSpot | null {
  if (map === 'town') return townPlace(id) ? place(id) : null;
  return !townPlace(id) && isCityPerson(id) ? place(id) : null;
}
