// What a Westbay scene's `if` / `unless` reads (cityTypes CityLine, core/town/city.ts linesLived; docs/westbay-web.md
// §8): '<job id>' a job done, '<job id>:<flag>' a flag a job left, 'heard:<scene id>' a Westbay scene heard,
// 'partner:<id>' the learner courts or married them, 'married:<id>' married to them (separated counts: the jobs' Cond
// partner reads the same, core/town/jobDoc.ts).
import { loadTownCity } from '../../../core/town/cityStore';
import { pastFlag } from '../../../core/town/jobProgress';
import { loadTownJobs } from '../../../core/town/jobsStore';
import { courtStage, partnerOf } from '../../../core/town/life';
import { loadTownLife } from '../../../core/town/lifeStore';

export function storyMark(mark: string): boolean {
  if (mark.startsWith('heard:')) return Object.hasOwn(loadTownCity().heard, mark.slice('heard:'.length));
  if (mark.startsWith('partner:') || mark.startsWith('married:')) {
    const life = loadTownLife();
    const stage = courtStage(life);
    if (partnerOf(life) !== mark.slice(mark.indexOf(':') + 1) || stage === 'single') return false;
    return mark.startsWith('partner:') || stage === 'married' || stage === 'separated';
  }
  return pastFlag(loadTownJobs(), mark);
}
