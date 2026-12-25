// Westbay's page (./TownRoute.tsx), a chunk of its own with its dictionary. Asked for by the route, and a little before:
// when the panel of bus no. 9 opens, so the ride does not wait for all of the city's code (575 kB gzipped).
import { withDictionary } from '../../i18n/load';

export const loadCityPage = withDictionary('city', () => import('./city/CityPage'));

/** Fetched now, for a little later. One that fails is not kept: the ride asks again. */
export function warmCityPage(): void {
  loadCityPage().catch(() => undefined);
}
