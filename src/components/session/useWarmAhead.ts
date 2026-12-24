// The clips a session plays next, fetched while the learner is still on the question before, so each new question is
// heard at once (owner, 2026-12-24, on a phone: "sang câu mới nó cứ delay 1,2s rồi mới phát audio").
//
// Each kind of question has one pure function that says exactly which line it plays, and both its view and this hook use
// it: a line fetched in another voice or wording than the one played would be a wasted download and still a wait.

import { useEffect } from 'react';
import { warmSpeechAll, type WarmLine } from '../../core/tts';

/** How many questions ahead are fetched: enough for quick skipping, about 50 KB on a phone's data. */
export const WARM_AHEAD = 3;

/** Fetches the shipped clips of `lines` (heard first → first). The array may be new on every render. */
export function useWarmAhead(lines: readonly WarmLine[]): void {
  const key = lines.length ? JSON.stringify(lines) : '';
  useEffect(() => {
    if (key) warmSpeechAll(JSON.parse(key) as WarmLine[]);
  }, [key]);
}
