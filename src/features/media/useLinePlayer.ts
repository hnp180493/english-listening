// The player of one item, line by line: play one line and stop (or loop), move between lines, follow the learner when
// they use the player's own controls, and count what was heard for "Nghe 1 lần là đúng" (lineListens.ts). It drives
// whichever surface is on screen (surfaces.tsx) through its MediaHandle.

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ListenTally } from '../../core/dictation/listens';
import { clampIndex, markHeard, playWindow, setUnitIndex, slowerThan, unitAtTime, type MediaItem, type MediaPrefs, type Speed } from './library';
import { lineIsFresh, lineTally, newListenSession, noteLinePlay, noteLineShown, type ListenSession } from './lineListens';
import { setPrefs, updateItem } from './store';
import type { MediaHandle } from './surfaces';

interface Bound {
  index: number;
  start: number;
  end: number;
  /** Speed of this play ("Chậm" is one step under the chosen one). */
  rate: number;
  slow: boolean;
  startedAt: number;
  armed: boolean; // the player has reported a time inside the window since the seek
}

const LOOP_PAUSE_MS = 700;
/** How long to wait for the player to report a time inside the window after a seek. */
const ARM_TIMEOUT_MS = 4000;
/** Keyframe seeks can land a little before the requested time. */
const SEEK_SLACK = 2;
/** YouTube says that it has paused only some time after it was asked to. A pause it never reports is waited for this long. */
const PAUSE_WAIT_MS = 1000;

export interface LinePlayer {
  index: number;
  ready: boolean;
  playing: boolean;
  /** What plays now was asked for with "Chậm". */
  slow: boolean;
  /** The current line has been played (since it came up, or since it was stopped half way). */
  heard: boolean;
  /** Why nothing can be played ("Không tải được trình phát YouTube…"). */
  error: string | null;
  /** The current line, from its start. */
  play: (slow?: boolean) => void;
  /** Play the current line, or stop when it is playing this way. */
  toggle: (slow?: boolean) => void;
  stop: () => void;
  goTo: (index: number, autoplay?: boolean) => void;
  /** The whole recording from the start, without stopping at the end of a line. */
  playAll: () => void;
  setSpeed: (s: Speed) => void;
  /** Plays of the current line during this visit, and whether the learner meets it for the first time. */
  listenInfo: () => { listens: ListenTally; fresh: boolean };
  /** For the surface. */
  surface: {
    onReady: (h: MediaHandle | null) => void;
    onError: (message: string) => void;
    onPlayingChange: (playing: boolean) => void;
  };
}

/**
 * `startUnit`: a transcript line asked for by the URL (#/media?id=…&unit=n, e.g. "Mở video" in Ôn tập). The player opens
 * on it instead of the saved position and seeks there once the player is ready. `onLine`: another line came up.
 */
export function useLinePlayer(item: MediaItem, prefs: MediaPrefs, startUnit: number | undefined, onLine: () => void): LinePlayer {
  const units = item.units;
  // MediaPage remounts the player when the requested line changes, so this is fixed for the component's life
  const requested = startUnit !== undefined && startUnit >= 0 && startUnit < units.length ? startUnit : -1;
  const [index, setIndexState] = useState(() => (requested >= 0 ? requested : clampIndex(item.progress.unitIndex, units.length)));
  // the line the URL asked for, until the player has been seeked to it
  const pendingSeek = useRef(requested);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [heardLine, setHeardLine] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  const handleRef = useRef<MediaHandle | null>(null);
  const boundRef = useRef<Bound | null>(null);
  const loopTimer = useRef<number | undefined>(undefined);
  const endTimer = useRef<number | undefined>(undefined); // precise stop scheduled just before the end
  const prefsRef = useRef(prefs);
  const indexRef = useRef(index);
  const onLineRef = useRef(onLine);
  useEffect(() => {
    prefsRef.current = prefs;
    onLineRef.current = onLine;
  });
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  // "Nghe 1 lần là đúng" (lineListens.ts): the plays of each line during this visit. The player is remounted per
  // item (MediaPage key), so a ref lives as long as the visit. Made on first use, from the lines heard before the
  // visit (the first render's progress: nothing has been played yet).
  const heardAtOpen = useRef(item.progress.heard);
  const listenRef = useRef<ListenSession | null>(null);
  const listening = useCallback(() => (listenRef.current ??= newListenSession({ heard: heardAtOpen.current })), []);
  // The line already counted for the playback going on: the one "Phát câu" started, or the one free playback (the
  // player's own controls) is passing through. -1 = the next line heard is a new listen. freeTimeRef: the last free
  // playback time, to notice a jump back (hearing the line again).
  const freeLineRef = useRef(-1);
  const freeTimeRef = useRef(-1);
  // When a pause was asked for that the player has not reported yet (0 = none): until then it still says "playing",
  // which is not the learner playing on. reportedRef: the state it reported last.
  const pausingRef = useRef(0);
  const reportedRef = useRef(false);
  const noteHeard = useCallback(
    (i: number, rate: number) => {
      if (noteLinePlay(listening(), i, rate)) updateItem(item.id, (it) => markHeard(it, i));
    },
    [item.id, listening],
  );

  // mark as opened (once per item); a line asked for by the URL also becomes the saved position
  useEffect(() => {
    updateItem(item.id, (it) => {
      const opened = { ...it, openedAt: Date.now() };
      return requested >= 0 ? setUnitIndex(opened, requested) : opened;
    });
  }, [item.id, requested]);

  // ---------------------------------------------------------------- playback

  const clearLoop = () => {
    if (loopTimer.current !== undefined) window.clearTimeout(loopTimer.current);
    loopTimer.current = undefined;
    if (endTimer.current !== undefined) window.clearTimeout(endTimer.current);
    endTimer.current = undefined;
  };

  /** The line is over (or left): what plays next is at the chosen speed again. */
  const release = () => {
    const b = boundRef.current;
    boundRef.current = null;
    if (b && b.rate !== prefsRef.current.speed) handleRef.current?.setRate(prefsRef.current.speed);
  };

  const pause = (h: MediaHandle) => {
    const starting = boundRef.current?.armed === false; // its "playing" may still be on the way
    h.pause();
    pausingRef.current = starting || h.playing() ? performance.now() : 0;
  };

  const playLine = useCallback(
    (i: number, slowly: boolean) => {
      const h = handleRef.current;
      clearLoop();
      pausingRef.current = 0;
      if (!h) return;
      const w = playWindow(units, i);
      const rate = slowly ? slowerThan(prefsRef.current.speed) : prefsRef.current.speed;
      h.setRate(rate);
      h.seek(w.start);
      h.play();
      boundRef.current = { index: i, start: w.start, end: w.end, rate, slow: slowly, startedAt: performance.now(), armed: false };
      freeLineRef.current = i; // if the window is lost (slow seek), the same play going on is not a second listen
      freeTimeRef.current = -1;
      setSlow(slowly);
      setHeardLine(i);
      noteHeard(i, rate);
    },
    [units, noteHeard],
  );

  const stop = useCallback(() => {
    clearLoop();
    if (handleRef.current) pause(handleRef.current);
    release();
    freeLineRef.current = -1;
    setHeardLine(-1);
  }, []);

  const setIndex = useCallback(
    (i: number) => {
      const n = clampIndex(i, units.length);
      if (n !== indexRef.current) onLineRef.current();
      setIndexState(n);
      updateItem(item.id, (it) => setUnitIndex(it, n));
    },
    [item.id, units.length],
  );

  const goTo = useCallback(
    (i: number, autoplay = true) => {
      const n = clampIndex(i, units.length);
      setIndex(n);
      if (autoplay) playLine(n, false);
      else stop();
    },
    [playLine, setIndex, stop, units.length],
  );

  const play = useCallback((slowly = false) => playLine(indexRef.current, slowly), [playLine]);
  const toggle = useCallback(
    (slowly = false) => {
      if (handleRef.current?.playing() && (boundRef.current?.slow ?? false) === slowly) stop();
      else playLine(indexRef.current, slowly);
    },
    [playLine, stop],
  );

  const playAll = useCallback(() => {
    const h = handleRef.current;
    clearLoop();
    boundRef.current = null;
    pausingRef.current = 0;
    freeLineRef.current = -1;
    freeTimeRef.current = -1;
    setSlow(false);
    setIndex(0);
    if (!h) return;
    h.setRate(prefsRef.current.speed);
    h.seek(0);
    h.play();
  }, [setIndex]);

  // 100 ms polling: stop at the unit end (or loop), follow free playback in watch mode
  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => {
      const h = handleRef.current;
      if (!h) return;
      const b = boundRef.current;
      const finish = () => {
        if (!b || boundRef.current !== b) return;
        pause(h);
        release();
        freeLineRef.current = -1;
        clearLoop();
        if (prefsRef.current.autoLoop) {
          loopTimer.current = window.setTimeout(() => playLine(b.index, b.slow), LOOP_PAUSE_MS);
        }
      };
      if (!h.playing()) {
        // The last line's window can reach past the end of the recording, which then stops before the line is over.
        // Armed: right after a replay from there YouTube still reports the old end. An end far past the window is the
        // learner's own scrubbing.
        if (b?.armed && h.ended() && h.time() <= b.end + 1.5) finish();
        return;
      }
      const t = h.time();
      if (b) {
        if (!b.armed) {
          // After a seek (and while buffering) YouTube may keep reporting the OLD time: never
          // treat that as "the learner scrubbed away", just wait until it lands in the window.
          if (t >= b.start - SEEK_SLACK && t < b.end + 1) b.armed = true;
          else {
            if (performance.now() - b.startedAt > ARM_TIMEOUT_MS) release();
            return;
          }
        }
        if (t < b.start - SEEK_SLACK - 0.5 || t > b.end + 1.5) {
          release(); // the learner scrubbed elsewhere: free playback
          freeLineRef.current = -1;
          return;
        }
        const left = (b.end - t) / (b.rate || 1); // wall-clock seconds to the end
        if (left <= 0.01) finish();
        else if (left < 0.15 && endTimer.current === undefined) {
          // a 100 ms poll alone can overshoot into the next sentence: stop on time instead
          endTimer.current = window.setTimeout(() => {
            endTimer.current = undefined;
            finish();
          }, left * 1000);
        }
        return;
      }
      if (pausingRef.current && performance.now() - pausingRef.current < PAUSE_WAIT_MS) return;
      setSlow(false); // at the chosen speed: the key pressed for the line before does not play this
      // free playback (the player's own controls, or after scrubbing away): each line it passes was heard
      if (t < freeTimeRef.current - 1) freeLineRef.current = -1; // jumped back: what plays now is heard again
      freeTimeRef.current = t;
      const i = unitAtTime(units, t + 0.05);
      if (i >= 0 && i !== freeLineRef.current) {
        freeLineRef.current = i;
        noteHeard(i, prefsRef.current.speed);
      }
      if (prefsRef.current.mode === 'watch' && i >= 0 && i !== indexRef.current) setIndex(i);
    }, 100);
    return () => window.clearInterval(id);
  }, [ready, units, playLine, setIndex, noteHeard]);

  // a line shown in "Xem" may have been read there (and with subtitles on, so may the whole list)
  useEffect(() => {
    if (prefs.mode === 'watch') noteLineShown(listening(), index, prefs.showSubs);
  }, [prefs.mode, prefs.showSubs, index, listening]);

  // cleanup on unmount
  useEffect(
    () => () => {
      clearLoop();
      boundRef.current = null;
    },
    [],
  );

  // ---------------------------------------------------------------- the surface

  const onReady = useCallback(
    (h: MediaHandle | null) => {
      handleRef.current = h;
      setReady(!!h);
      if (h) {
        setError(null);
        // opened on a line from the URL: put the player at its start (no autoplay: there was no gesture yet)
        const at = pendingSeek.current;
        if (at >= 0 && at === indexRef.current) {
          pendingSeek.current = -1;
          try {
            h.cue(playWindow(units, at).start);
          } catch {
            // the learner can still press "Phát câu", which seeks itself
          }
        }
        h.setRate(prefsRef.current.speed);
      } else setPlaying(false);
    },
    [units],
  );
  const onError = useCallback((msg: string) => setError(msg || null), []);
  const onPlayingChange = useCallback((p: boolean) => {
    if (!p && reportedRef.current) pausingRef.current = 0; // the pause has come: what plays from now on is new
    reportedRef.current = p;
    setPlaying(p);
  }, []);

  const setSpeed = (s: Speed) => {
    setPrefs({ speed: s });
    prefsRef.current = { ...prefsRef.current, speed: s }; // what plays right after this call, before the next render
    const b = boundRef.current;
    const rate = b?.slow ? slowerThan(s) : s;
    if (b) b.rate = rate;
    handleRef.current?.setRate(rate);
  };

  return {
    index,
    ready,
    playing,
    slow: playing && slow,
    heard: heardLine === index,
    error,
    play,
    toggle,
    stop,
    goTo,
    playAll,
    setSpeed,
    listenInfo: () => ({ listens: lineTally(listening(), index), fresh: lineIsFresh(listening(), index, item.progress) }),
    surface: { onReady, onError, onPlayingChange },
  };
}
