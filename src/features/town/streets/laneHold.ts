// The shout a driver is saying now, while the learner blocks the lane (data/city/blockShouts.ts). In memory.

import { useSyncExternalStore } from 'react';
import type { BlockShout } from '../../../data/city/blockShouts';

let now: BlockShout | null = null;
let by: ShoutVoice | null = null;

/** Whose voice says the line (a street fight's driver keeps one: streets/fight.ts); null = the line's own. */
export interface ShoutVoice {
  voice: string;
  gender: 'female' | 'male';
}
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

export function sayBlockShout(line: BlockShout, voice: ShoutVoice | null = null): void {
  now = line;
  by = voice;
  emit();
}

export function clearBlockShout(): void {
  if (!now) return;
  now = null;
  emit();
}

export const blockShoutNow = (): BlockShout | null => now;
export const blockShoutVoice = (): ShoutVoice | null => by;

function subscribe(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

export function useBlockShout(): BlockShout | null {
  return useSyncExternalStore(subscribe, blockShoutNow, blockShoutNow);
}
