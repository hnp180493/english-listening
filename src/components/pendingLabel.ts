// Wording of every play button while its playback waits for sound (nothing sounds yet; a click cancels). Two waits:
// a shipped Gemini clip still LOADING (the default voice: nothing is made, the file comes over the network) and the
// paid AI voice GENERATING a clip (voiceEngine 'ai' only). Owner, 2026-12-10: "Preparing the voice… / Generating…" sat
// on screen while the default voice only loaded files, and it must never generate anything.
import type { PendingKind } from '../core/tts';

/** Visible label while generating (the AI voice). */
export const PENDING_LABEL = 'Đang tạo…';
/** Accessible name / tooltip while generating: a click now cancels. */
export const PENDING_ARIA = 'Đang tạo giọng AI, bấm để hủy';

/** Words of a pending playback: `label` on a button, `aria` its accessible name / tooltip, `status` a line of text. */
export interface PendingWords {
  label: string;
  aria: string;
  status: string;
}

/** The words for what the playback waits for (useSpeechPendingKind). */
export function pendingWords(kind: PendingKind): PendingWords {
  return kind === 'make'
    ? { label: PENDING_LABEL, aria: PENDING_ARIA, status: 'Đang tạo giọng…' }
    : { label: 'Đang tải…', aria: 'Đang tải giọng, bấm để hủy', status: 'Đang tải giọng…' };
}
