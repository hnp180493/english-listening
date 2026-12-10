// How long a passing message of the town stays up (owner, 2026-12-10: "sao mấy cái tour guide ẩn đi nhanh vậy? tao còn
// chưa đọc nó là cái gì"). Only "nice!" messages pass on their own; a card that teaches something new (a new place, a
// new feature, "open it at …") stays until it is closed or acted on (album/Celebrations, PlayTour). Pure.

/** Never shorter than this, however short the text (ms). */
export const READ_MIN_MS = 7000;
/** Never longer: a long text is read by then, and a hover holds it anyway. */
export const READ_MAX_MS = 16000;
/** Per character, on top of a start-up time: a slow reader of a second language, not a native speed. */
const PER_CHAR_MS = 65;
const START_MS = 2500;

/** The time a passing message with this text stays up (it pauses while hovered or focused). */
export function readingMs(text: string): number {
  const chars = text.replace(/\s+/g, ' ').trim().length;
  return Math.round(Math.min(READ_MAX_MS, Math.max(READ_MIN_MS, START_MS + chars * PER_CHAR_MS)));
}
