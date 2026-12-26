// Player surfaces: a YouTube iframe or a local <video>/<audio>, both exposed
// through the same small MediaHandle so PlayerView does not care which one it drives.

import { useEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { YT_HOST, YT_STATE, loadYouTubeApi, youTubeErrorMessage, type YTPlayer } from './youtubeApi';
import { asIs, tl } from '../../i18n';
import './frame.css';

export interface MediaHandle {
  play(): void;
  pause(): void;
  seek(seconds: number): void;
  /** Before the first play: be ready to start there, silent (YouTube starts a video that is only seeked). */
  cue(seconds: number): void;
  time(): number;
  setRate(rate: number): void;
  playing(): boolean;
  /** The recording has reached its end (it stops by itself there). */
  ended(): boolean;
}

interface SurfaceCallbacks {
  onReady: (h: MediaHandle | null) => void;
  /** `player`: the player itself did not come, so no video will play for now. */
  onError: (message: string, player?: boolean) => void;
  onPlayingChange: (playing: boolean) => void;
}

function useLatest<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

// ------------------------------------------------------------------ YouTube

/**
 * `bare`: YouTube's own controls and keys left out (Ôn tập).
 * `noCaptions`: its captions off, for a line that is heard and written down: on a phone they come on by themselves,
 * `cc_load_policy` or not, and print the answer. It may change while the video is there ("Xem" and "Chép" share one
 * frame). They stay off afterwards: YouTube does not say whether the learner had them on, and its own CC button is there.
 */
export function YouTubeSurface({
  videoId,
  bare = false,
  noCaptions = false,
  onReady,
  onError,
  onPlayingChange,
}: SurfaceCallbacks & { videoId: string; bare?: boolean; noCaptions?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const cb = useLatest({ onReady, onError, onPlayingChange });
  const quiet = useLatest(noCaptions);
  const hideCaptions = useRef<(() => void) | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const life = { cancelled: false };
    const initial = cb.current;
    let player: YTPlayer | null = null;
    setLoading(true);
    setFailed(false);

    loadYouTubeApi()
      .then((YT) => {
        if (life.cancelled) return;
        // YT replaces this element with an <iframe>; keep it outside React's tree
        const el = document.createElement('div');
        host.appendChild(el);
        let state: number = YT_STATE.UNSTARTED;
        // What the CC button does. (`unloadModule` lasts only until the next play, which brings them back: 2026-12-26.)
        const captionsOff = () => {
          if (!quiet.current || life.cancelled) return;
          try {
            p.setOption?.('captions', 'track', {});
          } catch {
            // the captions are not there yet: onApiChange asks again when they come
          }
        };
        hideCaptions.current = captionsOff;
        const p = new YT.Player(el, {
          videoId,
          host: YT_HOST,
          width: '100%',
          height: '100%',
          playerVars: {
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            iv_load_policy: 3,
            cc_load_policy: 0,
            enablejsapi: 1,
            ...(bare ? { controls: 0, disablekb: 1, fs: 0 } : {}),
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (life.cancelled) return;
              setLoading(false);
              captionsOff();
              const safe = <T,>(fn: () => T, fallback: T): T => {
                try {
                  return fn();
                } catch {
                  return fallback;
                }
              };
              cb.current.onReady({
                play: () => safe(() => p.playVideo(), undefined),
                pause: () => safe(() => p.pauseVideo(), undefined),
                seek: (s) => safe(() => p.seekTo(s, true), undefined),
                cue: (s) => safe(() => p.cueVideoById({ videoId, startSeconds: s }), undefined),
                time: () => safe(() => p.getCurrentTime() || 0, 0),
                setRate: (r) => safe(() => p.setPlaybackRate(r), undefined),
                playing: () => state === YT_STATE.PLAYING || state === YT_STATE.BUFFERING,
                ended: () => state === YT_STATE.ENDED,
              });
            },
            onStateChange: (e) => {
              state = e.data;
              if (state === YT_STATE.PLAYING) captionsOff();
              if (!life.cancelled) cb.current.onPlayingChange(state === YT_STATE.PLAYING || state === YT_STATE.BUFFERING);
            },
            onApiChange: captionsOff,
            onError: (e) => {
              if (!life.cancelled) {
                setLoading(false);
                cb.current.onError(youTubeErrorMessage(e.data));
              }
            },
          },
        });
        player = p;
      })
      .catch(() => {
        if (life.cancelled) return;
        setLoading(false);
        setFailed(true);
        cb.current.onError(
          'Không tải được trình phát YouTube. Kiểm tra kết nối mạng, hoặc tắt trình chặn quảng cáo/chặn theo dõi cho trang này rồi tải lại.',
          true,
        );
      });

    return () => {
      life.cancelled = true;
      hideCaptions.current = null;
      initial.onReady(null);
      try {
        player?.destroy();
      } catch {
        // ignore
      }
      host.replaceChildren();
    };
  }, [videoId, bare, cb, quiet, attempt]);

  useEffect(() => {
    if (noCaptions) hideCaptions.current?.();
  }, [noCaptions]);

  return (
    <div className="media-frame">
      <div ref={hostRef} className="media-frame-host" />
      {loading && (
        <div className="media-frame-loading" role="status">
          <span className="media-spinner" aria-hidden="true" /> Đang tải trình phát YouTube…
          <span className="media-frame-hint">Nếu bấm nghe mà chưa có tiếng, hãy chạm vào video một lần.</span>
        </div>
      )}
      {failed && !loading && (
        <div className="media-frame-loading">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              cb.current.onError('');
              setAttempt((a) => a + 1);
            }}
          >
            <Icon icon={RotateCw} size={14} />
            Thử tải lại trình phát
          </button>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ local file

export function FileSurface({
  file,
  fileType,
  onReady,
  onError,
  onPlayingChange,
}: SurfaceCallbacks & { file: File; fileType: 'audio' | 'video' }) {
  const mediaRef = useRef<HTMLMediaElement | null>(null);
  const cb = useLatest({ onReady, onError, onPlayingChange });

  // object URL lives exactly as long as this file is shown
  useEffect(() => {
    const el = mediaRef.current;
    const initial = cb.current;
    if (!el) return;
    const u = URL.createObjectURL(file);
    el.src = u;
    el.load();
    return () => {
      initial.onReady(null);
      el.pause();
      el.removeAttribute('src');
      el.load();
      URL.revokeObjectURL(u);
    };
  }, [file, cb]);

  const setRef = (el: HTMLMediaElement | null) => {
    mediaRef.current = el;
  };

  const handleLoaded = () => {
    const el = mediaRef.current;
    if (!el) return;
    cb.current.onReady({
      play: () => {
        el.play().catch(() => {
          // autoplay blocked or aborted by a pause(); nothing to do
        });
      },
      pause: () => el.pause(),
      seek: (s) => {
        el.currentTime = Math.max(0, s);
      },
      cue: (s) => {
        el.currentTime = Math.max(0, s);
      },
      time: () => el.currentTime || 0,
      setRate: (r) => {
        el.playbackRate = r;
        el.preservesPitch = true;
      },
      playing: () => !el.paused && !el.ended,
      ended: () => el.ended,
    });
  };

  const common = {
    ref: setRef,
    controls: true,
    preload: 'auto' as const,
    onLoadedMetadata: handleLoaded,
    onPlay: () => cb.current.onPlayingChange(true),
    onPause: () => cb.current.onPlayingChange(false),
    onEnded: () => cb.current.onPlayingChange(false),
    onError: () => {
      // removing src on cleanup also fires "error": ignore when no file is attached
      if (!mediaRef.current?.getAttribute('src')) return;
      cb.current.onError(
        'Trình duyệt không phát được tệp này. Hãy thử định dạng phổ biến hơn (MP3, M4A, MP4, WebM) hoặc trình duyệt khác.',
      );
    },
  };

  return fileType === 'audio' ? (
    <audio {...common} className="media-audio-el" aria-label={tl`Âm thanh: ${asIs(file.name)}`} />
  ) : (
    <div className="media-frame">
      <video {...common} playsInline className="media-video-el" aria-label={tl`Video: ${asIs(file.name)}`} />
    </div>
  );
}
