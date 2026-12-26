// The keys of an exercise whose sentence is said by a real person in a video (Ôn tập, features/review/useClip): "Nghe" and
// "Chậm" are the video's, "Từng cụm" and "Rõ từng từ" stay the app's voice. Without a clip: the app's player, untouched.

import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import type { ListenTally } from '../../core/dictation/listens';
import { session } from './session';
import type { PlayMode, Player } from './usePlayer';

export interface ClipSource {
  /** The picture: YouTube's rules want it in sight while it plays. */
  stage: ReactNode;
  /** What is heard now. */
  playing: 'normal' | 'slow' | null;
  /** Asked for, not heard yet. */
  pending: boolean;
  /** Being said or on its way; null while the browser waits for a tap on the picture. */
  asked: 'normal' | 'slow' | null;
  /** Times the line was really heard, and how: a play the browser held back is none. */
  plays: number;
  listens: () => ListenTally;
  play: (mode: 'normal' | 'slow') => void;
  stop: () => void;
}

export function useClipPlayer(voice: Player, clip: ClipSource | null, autoPlay: boolean): Player {
  const { play: say, stop: hush } = voice;
  const clipPlay = clip?.play;
  const clipStop = clip?.stop;
  const asked = clip?.asked ?? null;

  const play = useCallback(
    async (mode: PlayMode, toggle = true, auto = false) => {
      if (!clipPlay || mode === 'chunks' || mode === 'careful') {
        clipStop?.();
        return say(mode, toggle, auto);
      }
      hush();
      session.gestured = true;
      if (toggle && asked === mode) clipStop?.();
      else clipPlay(mode);
    },
    [say, hush, clipPlay, clipStop, asked],
  );
  const stop = useCallback(() => {
    clipStop?.();
    hush();
  }, [clipStop, hush]);

  // one voice at a time, also when the video was started by a tap on its picture
  useEffect(() => {
    if (asked) hush();
  }, [asked, hush]);

  const first = useRef(clipPlay);
  useEffect(() => {
    if (autoPlay) first.current?.('normal');
  }, [autoPlay]);

  const clipListens = useRef(clip?.listens);
  const voiceListens = voice.listens;
  const listens = useCallback((): ListenTally => {
    const a = voiceListens();
    const b = clipListens.current?.();
    return b ? { normal: a.normal + b.normal, slow: a.slow + b.slow, chunks: a.chunks + b.chunks } : a;
  }, [voiceListens]);

  return useMemo(
    () =>
      clip
        ? {
            ...voice,
            canSpeak: true,
            playing: voice.playing ?? clip.asked,
            pending: voice.playing ? voice.pending : clip.pending,
            plays: voice.plays + clip.plays,
            listens,
            play,
            stop,
          }
        : { ...voice, listens },
    [clip, voice, listens, play, stop],
  );
}
