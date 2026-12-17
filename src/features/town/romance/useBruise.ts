// The learner's bruised face for a few game days after Max hit them (core/town/maxDrama bruised, docs/town.md §43): an overlay
// on their portrait (features/town/art Portrait), never a change of anybody's face model.

import { useEffect, useState } from 'react';
import { useTownLife } from '../../../core/town/lifeStore';
import { liveMaxClock } from '../../../core/town/maxClock';
import { bruiseStrength } from '../../../core/town/maxDrama';

export function useBruised(): number {
  const life = useTownLife();
  const [now, setNow] = useState(() => Date.now());
  // (the bruise fades as the game's days pass: asked again now and then)
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return bruiseStrength(life, liveMaxClock(now));
}
