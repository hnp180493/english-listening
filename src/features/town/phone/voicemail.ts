// A voice message played again from the phone (./phoneStore.ts keeps its line ids and the appointment it says): the same
// sentences as when it was left. The job's own first hearing is the engine's (../jobs/useCityJob.tsx say).

import { fillLine, type JobLine } from '../../../core/town/job';
import type { PhoneEntry } from '../../../core/town/phone';
import { jobLine } from '../../../data/city/jobs';

/** What it says, its time filled in. One kept from before the time was written down leaves that line out: never "{time}" said aloud. */
export function voicemailLines(e: Pick<PhoneEntry, 'lines' | 'minute' | 'clock'>): JobLine[] {
  return (e.lines ?? []).flatMap((id) => {
    const l = jobLine(id)?.line;
    const said = l && fillLine(l, e.minute ?? null, e.clock ?? 'quarter');
    return said && !said.text.includes('{time}') ? [said] : [];
  });
}

/** Line after line, until `going` says something else speaks now. */
export async function sayVoicemail(e: Pick<PhoneEntry, 'lines' | 'minute' | 'clock'>, say: (l: JobLine) => Promise<void>, going: () => boolean): Promise<void> {
  for (const l of voicemailLines(e)) {
    if (!going()) return;
    await say(l);
  }
}
