// Who the state inspector can look at (kept apart from ./stateInspect: the voice sheet needs only this list).

import { CITY_PEOPLE } from '../../core/town/cityPeople';
import { TOWN_PLACES } from '../../data/town';

/** The people one can look at: the town's residents, then Westbay's. */
export function inspectablePeople(): { id: string; name: string; city: boolean }[] {
  return [
    ...TOWN_PLACES.filter((p) => p.resident).map((p) => ({ id: p.id, name: p.resident!, city: false })),
    ...CITY_PEOPLE.map((p) => ({ id: p.id, name: p.name, city: true })),
  ];
}
