// Who the admin's model viewer can show: every person of the town and of Westbay (and the jobs' people), the learner
// and a few passers-by and children. Each with the look the game gives them (chars/looks.ts castLook).

import { cityPerson } from '../../core/town/cityPeople';
import { townPlace } from '../../data/town';
import { CITY_LOOKS } from '../town/city/cityLooks';
import { JOB_CAST_LOOKS } from '../town/jobs/jobCast';
import { castLook, passerLook, profileLook, RESIDENT_IDS } from '../town/three/chars/looks';
import type { CharacterLook } from '../town/three/contracts';

export interface ViewerPerson {
  id: string;
  name: string;
  group: 'town' | 'city' | 'jobs' | 'other';
  look: CharacterLook;
}

/** What each group is called in the select. */
export const PERSON_GROUPS: readonly { id: ViewerPerson['group']; label: string }[] = [
  { id: 'town', label: 'Thị trấn' },
  { id: 'city', label: 'Westbay' },
  { id: 'jobs', label: 'Người trong ca làm việc' },
  { id: 'other', label: 'Người chơi, người qua đường, trẻ con' },
];

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Everybody, in the order of the select (the learner's looks are built when asked: they follow the creator's choice). */
export function viewerPeople(): ViewerPerson[] {
  const out: ViewerPerson[] = [];
  const seen = new Set<string>();
  const add = (p: ViewerPerson): void => {
    if (seen.has(p.id)) return;
    seen.add(p.id);
    out.push(p);
  };
  for (const id of RESIDENT_IDS) add({ id, name: townPlace(id)?.resident ?? cap(id), group: 'town', look: castLook(id) });
  for (const [id, look] of Object.entries(CITY_LOOKS)) add({ id, name: cityPerson(id)?.name ?? cap(id), group: 'city', look });
  for (const [id, look] of Object.entries(JOB_CAST_LOOKS)) add({ id, name: cap(id), group: 'jobs', look });
  add({ id: 'player', name: 'Người chơi', group: 'other', look: castLook('player') });
  add({ id: 'player-f', name: 'Người chơi nữ (mặc định)', group: 'other', look: profileLook({ gender: 'female', skin: '#b47a52', hair: 'long', hairColor: '#3b2a22' }) });
  add({ id: 'player-m', name: 'Người chơi nam (mặc định)', group: 'other', look: profileLook({ gender: 'male', skin: '#f1cba9', hair: 'spiky', hairColor: '#d36f4c' }) });
  add({ id: 'passer1', name: 'Người qua đường 1', group: 'other', look: passerLook(3) });
  add({ id: 'passer2', name: 'Người qua đường 2', group: 'other', look: passerLook(10) });
  add({ id: 'passer3', name: 'Người qua đường 3', group: 'other', look: passerLook(17) });
  add({ id: 'kid1', name: 'Trẻ con 1', group: 'other', look: passerLook(5, true) });
  add({ id: 'kid2', name: 'Trẻ con 2', group: 'other', look: passerLook(12, true) });
  return out;
}

/** `…?model=grace` or `…?model=home`: the person asked for in the address (by id or by first name), or null. */
export function personFromAddress(hash: string, people: readonly ViewerPerson[]): string | null {
  const m = /[?&]model=([\w-]+)/.exec(hash);
  if (!m) return null;
  const q = m[1].toLowerCase();
  const first = (p: ViewerPerson): string => p.name.toLowerCase().split(/[\s(]/)[0];
  return people.find((p) => p.id === q)?.id ?? people.find((p) => first(p) === q)?.id ?? null;
}
