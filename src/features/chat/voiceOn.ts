// Whether voice messages (docs/chat.md §15) come on this browser: the learner's switch under the list of people, kept on
// this device (KEYS.chatVoice: a phone on the bus and a computer at home differ, and so do their voices), and whether
// something here can speak English at all. Where nothing can, every message simply is its text.

import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Hears } from '../../core/chat/voice';
import { KEYS, loadJSON, onAppWrite, saveJSON } from '../../core/storage';
import { aiVoiceProvider, getEnglishVoices, speechSynthesisSupported, useVoiceLabel } from '../../core/tts';

export function voiceMessagesOn(): boolean {
  return loadJSON<{ off?: boolean }>(KEYS.chatVoice, {}).off !== true;
}

export function setVoiceMessagesOn(on: boolean): void {
  saveJSON(KEYS.chatVoice, { off: !on });
}

const subscribe = (fn: () => void) =>
  onAppWrite((k) => {
    if (k === KEYS.chatVoice || k === '*') fn();
  });

export function useVoiceMessagesOn(): boolean {
  return useSyncExternalStore(subscribe, voiceMessagesOn, voiceMessagesOn);
}

/** A browser that has named no voice after this long has none (they load after the page: Chrome, Android). */
const VOICES_WAIT_MS = 3000;
/** A voice message was played here and nothing sounded: no more of them until the page is loaded again. */
let silent = false;
let waited = false;

export function markSilent(): void {
  silent = true;
}

export function hearsNow(): Hears {
  if (silent) return 'no';
  // (the paid AI voice, when the learner chose it: made on the click that plays)
  if (aiVoiceProvider()) return 'yes';
  if (!speechSynthesisSupported()) return 'no';
  if (getEnglishVoices().length) return 'yes';
  return waited || window.speechSynthesis.getVoices().length ? 'no' : 'wait';
}

/** hearsNow, again when the voices have loaded, the settings change, or the wait for voices is over. */
export function useHears(): Hears {
  useVoiceLabel();
  const [, again] = useState(0);
  const now = hearsNow();
  useEffect(() => {
    if (now !== 'wait') return;
    const t = window.setTimeout(() => {
      waited = true;
      again((n) => n + 1);
    }, VOICES_WAIT_MS);
    return () => window.clearTimeout(t);
  }, [now]);
  return now;
}

/** Whether a message sent now may be answered with a voice message (core/chat/send `voice`). */
export const voiceMessagesNow = (): boolean => voiceMessagesOn() && hearsNow() === 'yes';
