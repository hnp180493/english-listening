// The town's route (#/town): the town itself, or, with ?at=city, Westbay (docs/town.md §20). Two pages on one route
// so the menu, the title and every link to the town stay as they are; bus no. 9 only changes the address. The city
// is its own chunk: nobody who never takes the bus loads it.

import { lazy, Suspense, useEffect } from 'react';
import { hrefFor, useRoute } from '../../core/nav';
import TownPage from './TownPage';
import { loadCityKit } from './three/scene/cityKitStore';
import { withDictionary } from '../../i18n/load';
import { cityAddress, cityRefused, forgetCitySpot, mayBeInCity } from './townSpot';
import { ADMIN } from '../../core/admin';
import { isBuilt } from '../../core/town/economy';
import { useTownProgress } from '../../core/town/store';

const CityPage = lazy(withDictionary('city', async () => {
  // (the City Kit's buildings first: the stage builds the city once, as it opens)
  const [page] = await Promise.all([import('./city/CityPage'), loadCityKit()]);
  return page;
}));

export default function TownRoute() {
  const route = useRoute();
  // Westbay only for a learner bus no. 9 runs for (the bus station built; the admin sandbox always): anybody else asking
  // for it (an old address, the back button after the admin mode was turned off, a spot remembered there) gets the town,
  // the address put right and the spot there forgotten, so they never stay stuck in Westbay (townSpot.ts mayBeInCity)
  const may = mayBeInCity(isBuilt(useTownProgress(), 'station'), ADMIN);
  const refused = cityRefused(route.params, may);
  useEffect(() => {
    if (!refused) return;
    forgetCitySpot();
    const { at: _at, ...rest } = route.params;
    window.history.replaceState(window.history.state, '', hrefFor('town', rest));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }, [refused, route.params]);
  // a bare #/town whose last street spot was in Westbay opens Westbay again (townSpot.ts): no bus ride after a reload, and
  // the menu's "Thị trấn" from Westbay stays there; the address then says so (#/town?at=city, QA BUG-13), in place
  const restore = may ? cityAddress(route.params) : null;
  const restoreTo = restore ? hrefFor('town', restore) : null;
  useEffect(() => {
    if (!restoreTo || window.location.hash === restoreTo) return;
    window.history.replaceState(window.history.state, '', restoreTo);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }, [restoreTo]);
  if (refused || (route.params.at !== 'city' && !restore)) return <TownPage />;
  return (
    <Suspense fallback={<p className="muted">Đang lên xe số 9…</p>}>
      <CityPage />
    </Suspense>
  );
}
