// Where each courtship scene happens in the town (docs/town.md §15): the stage takes the two there before the scene
// plays (a dip, then the one courted beside the player), so a date at the pier happens at the pier ("mày làm game
// cũng phải logic tí chứ"). A scene at a place that is still an empty lot waits until it is built. Daily life and the
// children's scenes happen at home (no move).

/** A place's door (data/town TOWN_PLACES id), an activity's spot, or a part of town (data/townWorld WORLD_DISTRICTS). */
export type SceneSpot = { kind: 'place'; id: string } | { kind: 'activity'; id: 'fish' | 'farm' } | { kind: 'district'; id: string };

const place = (id: string): SceneSpot => ({ kind: 'place', id });
const district = (id: string): SceneSpot => ({ kind: 'district', id });
const PIER: SceneSpot = { kind: 'activity', id: 'fish' };
const FARM: SceneSpot = { kind: 'activity', id: 'farm' };
const PLAZA = district('plaza');

export const SCENE_SPOTS: Readonly<Record<string, SceneSpot>> = {
  'cafe-confess': place('cafe'),
  'cafe-date-1': PIER,
  'cafe-date-2': place('cinema'),
  'cafe-date-3': PLAZA,
  // Emma's longer route: her café before opening, Ben's shop on a card night, the lake, the café after a Friday dinner,
  // the farm for Monday's milk, the pier of the boot, the café closed on a Sunday
  'cafe-date-4': place('cafe'),
  'cafe-date-5': place('shop'),
  'cafe-date-6': district('lake'),
  'cafe-date-7': place('cafe'),
  'cafe-date-8': FARM,
  'cafe-date-9': PIER,
  'cafe-date-10': place('cafe'),
  'cafe-proposal': place('cafe'),
  'friend-confess': place('friend'),
  'friend-date-1': place('cinema'),
  'friend-date-2': district('woods'),
  'friend-date-3': place('station'),
  // Mia's: her sofa, Tom's fair on the plaza, the pier the night before the wedding, the last bus home, the boxes,
  // her windy hill, a movie night with no movie
  'friend-date-4': place('friend'),
  'friend-date-5': PLAZA,
  'friend-date-6': PIER,
  'friend-date-7': place('station'),
  'friend-date-8': place('friend'),
  'friend-date-9': district('woods'),
  // she knocks at the learner's door: the lane where the house stands (a lot until bought, so a part of town, nothing to wait for)
  'friend-date-9b': district('homes'),
  'friend-date-10': place('friend'),
  'friend-proposal': place('friend'),
  'office-confess': place('office'),
  'office-date-1': district('park'),
  'office-date-2': PIER,
  'office-date-3': district('fields'),
  // Sarah's: lunch at her desk, Daniel's class by the lake, the meeting, the school on a Tuesday, the office at nine at night,
  // her dad's farm past the fields, the ducks in the park
  'office-date-4': place('office'),
  'office-date-5': district('lake'),
  'office-date-6': place('office'),
  'office-date-7': place('school'),
  'office-date-8': place('office'),
  'office-date-9': district('fields'),
  'office-date-10': district('park'),
  'office-proposal': place('office'),
  'clinic-confess': place('clinic'),
  'clinic-date-1': district('park'),
  'clinic-date-2': place('cinema'),
  'clinic-date-3': district('orchard'),
  // Kim's: the clinic after hours, the road outside Grace's at nine at night, the market on the plaza, the bench outside the
  // clinic (the make-up date), the night shift, the beach, the Walshes' orchard, the lake with no phone
  'clinic-date-4': place('clinic'),
  'clinic-date-5': place('home'),
  'clinic-date-6': PLAZA,
  'clinic-date-6b': place('clinic'),
  'clinic-date-7': place('clinic'),
  'clinic-date-8': district('beach'),
  'clinic-date-9': district('orchard'),
  'clinic-date-10': district('lake'),
  'clinic-proposal': place('clinic'),
  'park-confess': district('park'),
  'park-date-1': place('cafe'),
  'park-date-2': PIER,
  'park-date-3': PLAZA,
  // Lily's longer route (data/romance/park.ts moreDates): her flat, the lake, the late bus back from Westbay, the hill at
  // sunrise, her flat with the suitcase, her grandma's village by the sea, the bench in the rain; the proposal on the pier where Pip jumped in
  'park-date-4': place('park'),
  'park-date-5': district('lake'),
  'park-date-6': district('station'),
  'park-date-7': district('woods'),
  'park-date-8': place('park'),
  'park-date-9': district('beach'),
  'park-date-10': district('park'),
  'park-proposal': PIER,
  // her married life's story (data/romance/park.ts story): the chapters away from home; a part of town only, never a
  // place, so the day's talk never waits for something to be built
  'park-story-4': district('lake'),
  'park-story-6': district('station'),
  'park-story-8': district('station'),
  'park-story-9': PLAZA,
  'park-story-13': district('lake'),
  'park-story-16': district('station'),
  'park-story-17': district('park'),
  'park-story-18': district('lake'),
  'park-story-21': district('woods'),
  'park-story-23': district('park'),
  'park-story-26': district('lake'),
  'cinema-confess': place('cinema'),
  'cinema-date-1': district('park'),
  'cinema-date-2': PIER,
  'cinema-date-3': place('cinema'),
  // Zoe's longer route (data/romance/cinema.ts moreDates)
  'cinema-date-4': place('cinema'),
  'cinema-date-5': place('cinema'),
  'cinema-date-6': place('cinema'),
  'cinema-date-7': place('cinema'),
  'cinema-date-8': place('cinema'),
  'cinema-date-9': place('cinema'),
  'cinema-date-10': place('cinema'),
  'cinema-proposal': place('cinema'),
  // the endings and the make-up dates after a "not yet" (docs/romance-branching.md §3)
  'cinema-proposal-good': place('cinema'),
  'cinema-proposal-later': place('cinema'),
  'cinema-mend-1': place('cinema'),
  'cinema-mend-2': place('cinema'),
  // a second courtship after the crisis's break-up (Suitor.again)
  'cinema-again-1': place('cinema'),
  'cinema-story-3': district('station'),
  'cinema-story-6': district('park'),
  'cinema-story-7': district('plaza'),
  'cinema-story-12': district('plaza'),
  'cinema-story-13': district('station'),
  'cinema-story-15': PLAZA,
  'cinema-story-17': PLAZA,
  'square-confess': PLAZA,
  'square-date-1': place('cafe'),
  'square-date-2': PLAZA,
  'square-date-3': place('cinema'),
  // Leo's: the board game at Emma's, the picnic nobody leaves alone, the old market, the hill at night, his car by
  // the plaza, the station, one lantern by the fountain
  'square-date-4': place('cafe'),
  'square-date-5': district('park'),
  'square-date-6': district('market'),
  'square-date-7': district('woods'),
  'square-date-8': PLAZA,
  'square-date-9': district('station'),
  'square-date-10': PLAZA,
  'square-proposal': PLAZA,
  'shop-confess': place('shop'),
  'shop-date-1': place('shop'),
  'shop-date-2': PIER,
  'shop-date-3': place('cinema'),
  // Ben's: counting stock, a show for the seagulls, the pineapple picnic, the pier, then the shop dark, full, and
  // late at night
  'shop-date-4': place('shop'),
  'shop-date-5': district('beach'),
  'shop-date-6': district('lake'),
  'shop-date-7': PIER,
  'shop-date-8': place('shop'),
  'shop-date-9': place('shop'),
  'shop-date-10': place('shop'),
  'shop-proposal': place('shop'),
  'station-confess': place('station'),
  'station-date-1': district('park'),
  'station-date-2': place('station'),
  'station-date-3': PIER,
  // Sam's: the lost and found cupboard, the beach on his day off, the pine forest, the pier, Chip's empty bed, Mr.
  // Bell's gate past the fields, the park
  'station-date-4': place('station'),
  'station-date-5': district('beach'),
  'station-date-6': district('forest'),
  'station-date-7': PIER,
  'station-date-8': place('station'),
  'station-date-9': district('fields'),
  'station-date-10': district('park'),
  'station-proposal': place('station'),
  'board-confess': place('board'),
  'board-date-1': FARM,
  'board-date-2': place('cafe'),
  'board-date-3': district('park'),
  // Tom's: the cupboard behind the board, tree fifty-one in the orchard, lost in the pines, the lake at night, the
  // board at six, the board full of notes, the orchard again
  'board-date-4': place('board'),
  'board-date-5': district('orchard'),
  'board-date-6': district('forest'),
  'board-date-7': district('lake'),
  'board-date-8': place('board'),
  'board-date-9': place('board'),
  'board-date-10': district('orchard'),
  'board-proposal': place('board'),
  'school-confess': place('school'),
  'school-date-1': place('cafe'),
  'school-date-2': place('school'),
  'school-date-3': place('cinema'),
  // Daniel's: the drawer of red pens, bubble tea at the market, the farm's potato sign, the beach, the classroom, the
  // station, the lake
  'school-date-4': place('school'),
  'school-date-5': district('market'),
  'school-date-6': FARM,
  'school-date-7': district('beach'),
  'school-date-8': place('school'),
  'school-date-9': district('station'),
  'school-date-10': district('lake'),
  'school-proposal': place('school'),
};

/** Every wedding is on the plaza, with the town round it. */
export const WEDDING_SPOT: SceneSpot = PLAZA;

/** Where a scene happens (null: at home, nowhere to go). Vows are on the plaza. */
export function sceneSpot(sceneId: string): SceneSpot | null {
  if (sceneId.endsWith('-vows')) return WEDDING_SPOT;
  return SCENE_SPOTS[sceneId] ?? null;
}
