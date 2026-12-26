// The player of a line of a real video in Ôn tập: it plays that line and stops. Unlike the video's own page
// (features/media/useLinePlayer) it writes nothing: not where the learner is in the video, not which lines were heard.

import { useCallback, useEffect, useRef, useState } from 'react';
import { addListen, NO_LISTENS, type ListenTally } from '../../core/dictation/listens';
import type { ClipSource } from '../dictation/useClipPlayer';
import { isCoarsePointer } from '../dictation/usePlayer';
import { YouTubeSurface, type MediaHandle } from '../media/surfaces';
import { canPlayClip, clipMove, newRun, noteClipFailed, type ClipMode, type ClipRun, type ClipSpec } from './clip';

/** The player has this long to come up; then the app's voice reads the line. */
const LOAD_MS = 12_000;
/** Asked to play and silent this long: a phone waits for a tap on the picture itself. */
const BLOCKED_MS = 3000;
const LOOK_MS = 100;
/** Stopped before it had begun, the video may still begin: paused again. */
const PAUSE_MS = 1000;

export interface Clip {
  /** null = the app's voice: the line is no video line, or it cannot be played here. */
  source: ClipSource | null;
  /** The video was to be played and could not. */
  failed: boolean;
  /** … while the learner was waiting for it: the app's voice says the line at once. */
  owed: boolean;
}

export function useClip(wanted: ClipSpec | undefined): Clip {
  // decided once: the voice does not change under a card because the network came back
  const [spec] = useState(() => (canPlayClip(wanted, { protocol: location.protocol, onLine: navigator.onLine !== false }, Date.now()) ? wanted : null));
  const [failed, setFailed] = useState(false);
  const [owed, setOwed] = useState(false);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<ClipMode | null>(null); // asked for, or being said
  const [sounding, setSounding] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [plays, setPlays] = useState(0);
  const tally = useRef<ListenTally>(NO_LISTENS);
  const handle = useRef<MediaHandle | null>(null);
  const run = useRef<ClipRun | null>(null);
  const endTimer = useRef<number | undefined>(undefined);
  const pausedAt = useRef(-Infinity);
  const wasPlaying = useRef(false);
  const live = !!spec && !failed;

  const giveUp = useCallback((videoId: string | null) => {
    noteClipFailed(videoId, Date.now());
    window.clearTimeout(endTimer.current);
    setOwed(!!run.current);
    run.current = null;
    setMode(null);
    setFailed(true);
  }, []);

  const stop = useCallback(() => {
    window.clearTimeout(endTimer.current);
    endTimer.current = undefined;
    const starting = !!run.current && !run.current.armed;
    run.current = null;
    setMode(null);
    setBlocked(false);
    pausedAt.current = starting ? performance.now() : -Infinity;
    handle.current?.pause();
  }, []);

  const play = useCallback(
    (m: ClipMode) => {
      if (!spec) return;
      window.clearTimeout(endTimer.current);
      endTimer.current = undefined;
      const r = newRun(spec, m, performance.now());
      run.current = r;
      setMode(m);
      setSounding(false);
      setBlocked(false);
      const h = handle.current;
      if (!h) return; // onReady starts it
      h.setRate(r.rate);
      h.seek(r.start);
      h.play();
    },
    [spec],
  );

  const onReady = useCallback(
    (h: MediaHandle | null) => {
      handle.current = h;
      setReady(!!h);
      if (h && run.current) play(run.current.mode);
    },
    [play],
  );
  const onError = useCallback((message: string, player?: boolean) => void (message && giveUp(player ? null : (spec?.videoId ?? null))), [giveUp, spec]);
  const onPlayingChange = useCallback(
    (playing: boolean) => {
      const began = playing && !wasPlaying.current;
      wasPlaying.current = playing;
      setSounding(playing && !!run.current?.armed);
      // a click on the picture gave YouTube the keyboard: back to the page's keys and the answer box
      if (document.activeElement instanceof HTMLIFrameElement) {
        document.activeElement.blur();
        if (!isCoarsePointer()) document.getElementById('dict-input')?.focus({ preventScroll: true });
      }
      if (!began) return;
      const r = run.current;
      const now = performance.now();
      if (!r) {
        // a tap on the picture when nothing is asked for: the line from its start, never what comes after it
        if (now - pausedAt.current > PAUSE_MS) play('normal');
        else handle.current?.pause();
      } else if (!r.armed && now - r.askedAt > BLOCKED_MS) {
        // the tap the browser was waiting for: YouTube starts where it stands
        handle.current?.seek(r.start);
      }
    },
    [play],
  );

  useEffect(() => {
    if (!live || ready) return;
    const id = window.setTimeout(() => giveUp(null), LOAD_MS);
    return () => window.clearTimeout(id);
  }, [live, ready, giveUp]);

  useEffect(() => {
    if (!live || !ready) return;
    const id = window.setInterval(() => {
      const h = handle.current;
      const r = run.current;
      if (!h || !r) return;
      const now = performance.now();
      const p = { t: h.time(), playing: h.playing() };
      const move = clipMove(r, p, now);
      if (p.t !== r.at || !p.playing) {
        r.at = p.t;
        r.movedAt = now;
      }
      if (!p.playing) r.since = now;
      if (!p.playing && !r.armed) return setBlocked(now - r.askedAt > BLOCKED_MS);
      switch (move) {
        case 'heard':
          r.armed = true;
          tally.current = addListen(tally.current, r.mode);
          setPlays((x) => x + 1);
          setSounding(true);
          setBlocked(false);
          return;
        case 'go': {
          // looking every 100 ms alone can run into the next line: stop on time
          const left = (r.end - p.t) / r.rate;
          if (left < 0.15 && endTimer.current === undefined) {
            endTimer.current = window.setTimeout(() => run.current === r && stop(), Math.max(0, left * 1000));
          }
          return;
        }
        case 'stop':
          return stop();
        case 'seek':
          r.again = true;
          return h.seek(r.start);
        case 'stuck':
          return giveUp(null);
        default:
          return;
      }
    }, LOOK_MS);
    return () => window.clearInterval(id);
  }, [live, ready, stop, giveUp]);

  useEffect(() => () => window.clearTimeout(endTimer.current), []);

  const listens = useCallback(() => tally.current, []);
  if (!live) return { source: null, failed, owed };
  return {
    failed,
    owed,
    source: {
      stage: (
        <div className="rev-clip">
          <YouTubeSurface videoId={spec.videoId} bare noCaptions onReady={onReady} onError={onError} onPlayingChange={onPlayingChange} />
          {blocked && (
            <p className="meta" role="status">
              Chưa có tiếng? Chạm vào video một lần, hoặc{' '}
              <button type="button" className="dict-link" onClick={() => giveUp(null)}>
                nghe giọng máy
              </button>
            </p>
          )}
        </div>
      ),
      playing: sounding ? mode : null,
      pending: mode !== null && !sounding && !blocked,
      asked: blocked ? null : mode,
      plays,
      listens,
      play,
      stop,
    },
  };
}
