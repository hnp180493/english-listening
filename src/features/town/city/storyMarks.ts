// What a Westbay scene's `if` / `unless` reads (cityTypes CityLine, core/town/city.ts linesLived; docs/westbay-web.md
// §9): '<job id>' a job done, '<job id>:<flag>' a flag a job left, 'heard:<scene id>' a Westbay scene heard.
import { loadTownCity } from '../../../core/town/cityStore';
import { pastFlag } from '../../../core/town/jobProgress';
import { loadTownJobs } from '../../../core/town/jobsStore';

export function storyMark(mark: string): boolean {
  if (mark.startsWith('heard:')) return Object.hasOwn(loadTownCity().heard, mark.slice('heard:'.length));
  return pastFlag(loadTownJobs(), mark);
}
