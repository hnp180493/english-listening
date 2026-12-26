// A line of a real video, heard again in Ôn tập from the video itself (docs/review-system.md D3): when that can be done,
// and what to do at each look at the player. Pure; the player is useClip.tsx.

export interface ClipSpec {
  videoId: string;
  /** The stretch of the recording the line is in, seconds (features/media/library playWindow). */
  start: number;
  end: number;
}

export type ClipMode = 'normal' | 'slow';
/** "Nghe" is how it was said, whatever speed the video page is set to; "Chậm" is one step slower. */
export const CLIP_RATE: Readonly<Record<ClipMode, number>> = { normal: 1, slow: 0.75 };

// ───────────────────────── can it be played here ─────────────────────────

/** A video that failed is left alone this long: the next cards of it go straight to the app's voice. */
export const FAILED_MS = 10 * 60_000;
const failedAt = new Map<string, number>();
/** Any video: the player itself did not come. */
const PLAYER = '*';

export function noteClipFailed(videoId: string | null, now: number): void {
  failedAt.set(videoId ?? PLAYER, now);
}
export function forgetClipFailures(): void {
  failedAt.clear();
}

/** YouTube plays only online, and never inside a page opened from the disk (the portable file). */
export function canPlayClip(spec: ClipSpec | undefined, env: { protocol: string; onLine: boolean }, now: number): spec is ClipSpec {
  if (!spec || env.protocol === 'file:' || !env.onLine) return false;
  return [spec.videoId, PLAYER].every((k) => now - (failedAt.get(k) ?? -Infinity) >= FAILED_MS);
}

// ───────────────────────── one play of the line ─────────────────────────

export interface ClipRun {
  mode: ClipMode;
  start: number;
  end: number;
  rate: number;
  askedAt: number;
  /** The player has been inside the line since it was asked. */
  armed: boolean;
  /** Asked a second time to go there (once: YouTube sometimes drops a seek made too early). */
  again: boolean;
  /** The last time it was not playing yet. */
  since: number;
  /** Where the recording was at the last look (-1 = not looked yet), and when it last moved. */
  at: number;
  movedAt: number;
}

export function newRun(spec: ClipSpec, mode: ClipMode, now: number): ClipRun {
  return { mode, start: spec.start, end: spec.end, rate: CLIP_RATE[mode], askedAt: now, since: now, armed: false, again: false, at: -1, movedAt: now };
}

/** A seek lands on a keyframe, a little before the asked time. */
const SEEK_SLACK = 2;
export const SEEK_AGAIN_MS = 5000;
/** Said to play but going nowhere: an ad can stand before the line, a lost connection never ends. */
export const STUCK_MS = 25_000;

const inLine = (run: ClipRun, t: number): boolean => t >= run.start - SEEK_SLACK && t < run.end;

/**
 * wait: nothing to do. heard: the line has just begun. go: it is being said. stop: it is over. seek: ask again.
 * stuck: give up on the video.
 */
export type ClipMove = 'wait' | 'heard' | 'go' | 'stop' | 'seek' | 'stuck';

export function clipMove(run: ClipRun, p: { t: number; playing: boolean }, now: number): ClipMove {
  // paused by a tap on the picture, or at the end of the recording: over; the next play starts the line again
  if (!p.playing) return run.armed ? 'stop' : 'wait';
  if (now - run.movedAt > STUCK_MS) return 'stuck';
  if (!run.armed) {
    // just after a seek YouTube still tells the old time; and it says "playing", then "not yet", while it still loads:
    // the line is heard once the recording has moved on inside it
    if (inLine(run, p.t) && inLine(run, run.at) && p.t > run.at) return 'heard';
    if (now - run.since > STUCK_MS) return 'stuck';
    return !inLine(run, p.t) && !run.again && now - run.since > SEEK_AGAIN_MS ? 'seek' : 'wait';
  }
  return p.t >= run.end - 0.01 || p.t < run.start - SEEK_SLACK - 0.5 ? 'stop' : 'go';
}
