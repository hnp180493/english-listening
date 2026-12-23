// A voice message played again from the phone (./voicemail.ts).
import { expect, it } from 'vitest';
import type { PhoneEntry } from '../../../core/town/phone';
import { CITY_JOBS } from '../../../data/city/jobs';
import { sayVoicemail, voicemailLines } from './voicemail';

const message = (jobId: string, more: Partial<PhoneEntry> = {}): PhoneEntry => {
  const nb = CITY_JOBS.find((j) => j.id === jobId)!.steps.find((s) => s.kind === 'notebook')!;
  const lines = nb.kind === 'notebook' ? nb.call.filter((x): x is string => typeof x === 'string') : [];
  return { id: 'call-1', kind: 'voicemail', from: 'jun', at: 1, lines, status: 'heard', ...more };
};

it('says the time it was left with, in the words of its job', () => {
  const said = voicemailLines(message('job-crossed', { minute: 21 * 60 + 50, clock: 'ten' })).map((l) => l.text);
  expect(said.some((t) => t.includes('ten to ten'))).toBe(true);
  expect(said.join(' ')).not.toContain('{time}');
});

it('a message kept from before its time was written down leaves that line out', () => {
  for (const id of ['job-crossed', 'job-sale']) {
    const e = message(id);
    const said = voicemailLines(e);
    expect(said.length).toBeLessThan(e.lines!.length);
    expect(said.map((l) => l.text).join(' ')).not.toContain('{time}');
  }
});

it('ends as soon as anything else speaks', async () => {
  const said: string[] = [];
  let going = true;
  await sayVoicemail(message('job-crossed'), async (l) => {
    said.push(l.id);
    if (said.length === 2) going = false;
  }, () => going);
  expect(said).toHaveLength(2);
});
