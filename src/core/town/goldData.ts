// What a golden episode may read of the learner's own days (docs/town.md §45, Zoe's "Bản dựng thô"): facts that are
// never stored, worked out each time from the stores and handed to the lines' `when` like any other fact.
//   zoe:max-n | max-w | max-c | max-h | max-l   how things stand between Max and the learner on Zoe's route (§43)
//   days:some | days:many                       days with an answered line (7–60, over 60); neither = a few
//   notes:some                                  the notebook holds at least one fact

import { CODE, heardEvent, maxThaw, s1Way, s8Facts } from './maxDrama';
import type { TownLife } from './life';
import type { TownProgress } from './progress';

export function goldDataFacts(life: TownLife, progress: TownProgress): Set<string> {
  const out = new Set<string>();
  const left = !!heardEvent(life, CODE.left);
  const s8 = !!s8Facts(life);
  if (left) out.add('zoe:max-l');
  else if (s8) out.add('zoe:max-h');
  else if (s1Way(life)) out.add(maxThaw(life) === 'cold' ? 'zoe:max-c' : 'zoe:max-w');
  else out.add('zoe:max-n');
  const days = progress.days.length;
  if (days > 60) out.add('days:many');
  else if (days >= 7) out.add('days:some');
  if (Object.keys(progress.facts).length > 0) out.add('notes:some');
  return out;
}
