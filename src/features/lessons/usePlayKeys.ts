// The listen keys of a lesson's dock (Nghe · Chậm · Rõ từng từ) and the shared practice keys that do the same: one
// owner, so a key pressed on the keyboard shows on the button too.

import { useCallback, useEffect, useRef, useState } from 'react';
import { refocusAnswer } from '../../components/session/refocusAnswer';
import { useShortcutAria } from '../../components/useShortcuts';
import { speak, stopSpeakingIfOwner, useSpeechPending } from '../../core/tts';
import type { Plan } from './sectionModel';

export type PlayKey = 'replay' | 'slow' | 'careful';
export type Plans = Partial<Record<PlayKey, Plan | null>>;

export interface PlayKeys {
  has: (key: PlayKey) => boolean;
  /** Says it from the start; false when there is nothing to say (a shortcut then passes the key on). */
  play: (key: PlayKey) => boolean;
  stop: () => void;
  /** Props of the PlayButton for this key. */
  button: (key: PlayKey) => { text: string; playing: boolean; pending: boolean; onToggle: () => void; keyShortcuts?: string };
}

export function usePlayKeys(plans: Plans): PlayKeys {
  const [owner] = useState<object>(() => ({}));
  const [playing, setPlaying] = useState<PlayKey | null>(null);
  const pending = useSpeechPending(owner);
  const gen = useRef(0);
  const latest = useRef(plans);
  useEffect(() => {
    latest.current = plans;
  });
  useEffect(() => () => void stopSpeakingIfOwner(owner), [owner]);

  const stop = useCallback(() => {
    gen.current++;
    stopSpeakingIfOwner(owner);
    setPlaying(null);
  }, [owner]);
  const play = useCallback(
    (key: PlayKey): boolean => {
      const plan = latest.current[key];
      if (!plan) return false;
      const mine = ++gen.current;
      setPlaying(key);
      void speak(plan.text, { rate: plan.rate, owner, mode: plan.mode, slow: plan.slow }).then(() => {
        if (gen.current === mine) setPlaying(null);
      });
      return true;
    },
    [owner],
  );

  const aria: Record<PlayKey, string | undefined> = { replay: useShortcutAria('replay'), slow: useShortcutAria('slow'), careful: useShortcutAria('careful') };
  return {
    has: (key) => !!plans[key],
    play,
    stop,
    button: (key) => ({ text: '', playing: playing === key, pending: pending && playing === key, onToggle: () => (refocusAnswer(), playing === key ? stop() : void play(key)), keyShortcuts: aria[key] }),
  };
}
