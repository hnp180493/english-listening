// Playback of a whole exchange of "Chuyện ở thị trấn" in one go: every line in its speaker's voice, connected, at
// the learner's rate (level 1 a little slower, as in Chép chính tả), with a short natural pause between turns. Also
// one line on its own (the transcript's ▶, "Rõ từng từ"). Never a new paid request without a click (`auto`).

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from '../../core/settings';
import { speak, stopSpeakingIfOwner, ttsSupported, useSpeechPending, warmSpeech, warmSpeechAll } from '../../core/tts';
import { playbackFor } from '../dictation/usePlayer';
import { passGap, type StoryItem } from './episodeModel';

/** How a pass ended: `finished` = it reached its last line (else stopped); `heard` = something really sounded. */
export interface PassEnd {
  finished: boolean;
  heard: boolean;
}

export interface StoryPass {
  canSpeak: boolean;
  /** The whole exchange is playing. */
  playing: boolean;
  /** The line sounding now (in the pass, or alone), -1 for none. */
  index: number;
  /** A line playing on its own, and how ('normal' or 'careful'). */
  single: { index: number; mode: 'normal' | 'careful' } | null;
  /** Waiting for sound: a shipped clip still loading, or (AI voice) a clip being made. */
  pending: boolean;
  /** Something is sounding right now (not waiting for a clip, not in a pause between turns). */
  sounding: boolean;
  /** `auto`: not a click (never a new paid request). `slow`: connected, slower (still linked — same as "Nghe chậm"). */
  playAll: (o?: { auto?: boolean; slow?: boolean; only?: readonly number[] }) => Promise<PassEnd>;
  playOne: (index: number, mode: 'normal' | 'careful') => Promise<void>;
  stop: () => void;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function useStoryPass(items: readonly StoryItem[]): StoryPass {
  const settings = useSettings();
  const canSpeak = ttsSupported();
  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useState(-1);
  const [single, setSingle] = useState<StoryPass['single']>(null);
  const [sounding, setSounding] = useState(false);
  const [owner] = useState<object>(() => ({}));
  const pending = useSpeechPending(owner);
  const runRef = useRef(0);
  const rateRef = useRef(settings.rate);
  useEffect(() => {
    rateRef.current = settings.rate;
  }, [settings.rate]);

  // every line's shipped clip starts loading when the exchange opens, before the learner presses "Nghe": GitHub Pages
  // takes up to 15 s for a clip its edge has not cached (2026-12-10), too long to wait for at each line's turn
  useEffect(() => {
    warmSpeechAll(
      items
        .filter((item) => item.kind === 'say')
        .map((item) => {
          const p = playbackFor('normal', item.audio, rateRef.current);
          return { text: p.text, mode: p.mode, voice: item.voice };
        }),
    );
  }, [items]);

  const reset = useCallback(() => {
    setPlaying(false);
    setIndex(-1);
    setSingle(null);
    setSounding(false);
  }, []);

  const stop = useCallback(() => {
    runRef.current++;
    stopSpeakingIfOwner(owner);
    reset();
  }, [owner, reset]);

  const playAll = useCallback(
    async (o: { auto?: boolean; slow?: boolean; only?: readonly number[] } = {}): Promise<PassEnd> => {
      if (!canSpeak || items.length === 0) return { finished: true, heard: false };
      const my = ++runRef.current;
      stopSpeakingIfOwner(owner);
      setSingle(null);
      setPlaying(true);
      const sound = { heard: false };
      const how = o.slow ? 'slow' : 'normal';
      for (let i = 0; i < items.length; i++) {
        // (a question is no part of a pass; `only`: just these lines, e.g. what a question is about)
        if (items[i].kind === 'ask' || (o.only && !o.only.includes(i))) continue;
        if (items[i].kind === 'narration') {
          // narration is read, not heard: it stays in its place for a moment
          if (o.only) continue;
          setSounding(false);
          setIndex(i);
          await sleep(items[i].readMs ?? 2000);
          if (runRef.current !== my) return { finished: false, heard: sound.heard };
          continue;
        }
        const gap = passGap(items[i - 1], items[i]);
        if (gap > 0) {
          setSounding(false);
          await sleep(gap);
        }
        if (runRef.current !== my) return { finished: false, heard: sound.heard };
        setIndex(i);
        const item = items[i];
        const p = playbackFor(how, item.audio, rateRef.current);
        // the next line's clip loads while this one plays: the turn to the other speaker is not a wait for the network
        const next = items[i + 1];
        if (next?.kind === 'say') {
          const q = playbackFor(how, next.audio, rateRef.current);
          warmSpeech(q.text, { mode: q.mode, voice: next.voice });
        }
        try {
          await speak(p.text, {
            rate: p.rate,
            owner,
            mode: p.mode,
            auto: o.auto,
            voice: item.voice,
            ...(p.slow ? { slow: true } : {}),
            onStart: () => {
              if (runRef.current !== my) return;
              sound.heard = true;
              setSounding(true);
            },
          });
        } catch {
          // a speech error ends this line quietly; the pass goes on
        }
        if (runRef.current !== my) return { finished: false, heard: sound.heard };
        setSounding(false);
      }
      if (runRef.current !== my) return { finished: false, heard: sound.heard };
      reset();
      return { finished: true, heard: sound.heard };
    },
    [canSpeak, items, owner, reset],
  );

  const playOne = useCallback(
    async (i: number, mode: 'normal' | 'careful') => {
      const item = items[i];
      if (!canSpeak || !item) return;
      const my = ++runRef.current;
      stopSpeakingIfOwner(owner);
      setPlaying(false);
      setIndex(i);
      setSingle({ index: i, mode });
      const p = playbackFor(mode, item.audio, rateRef.current);
      try {
        await speak(p.text, {
          rate: p.rate,
          owner,
          mode: p.mode,
          voice: item.voice,
          onStart: () => {
            if (runRef.current === my) setSounding(true);
          },
        });
      } catch {
        // speech errors end playback quietly
      }
      if (runRef.current === my) reset();
    },
    [canSpeak, items, owner, reset],
  );

  // the panel leaves: its audio stops (what the next panel or page starts is not touched)
  useEffect(
    () => () => {
      runRef.current++;
      stopSpeakingIfOwner(owner);
    },
    [owner],
  );

  return { canSpeak, playing, index, single, pending: pending && (playing || single !== null), sounding, playAll, playOne, stop };
}
