// The faces a resident can make (docs/portrait-prompts.md "Vẻ mặt theo câu thoại"): the names a line of a conversation
// may carry (`mood`), the drawn portrait's cells (features/town/portraitSheet.ts) and the 3D faces
// (features/town/three/chars/feelFace.ts) all use. The first nine are every resident's one sheet; the next eighteen are
// the extra sheets a heroine may have (Lily: docs/portraits/lily-2.md, lily-3.md). A face nobody drew falls back to
// the nearest one that is (portraitSheet.ts MOOD_FALLBACK), so any line may carry any of them.

/** Sheet 1, every resident: as it is, smiling, sad, shy and blushing, surprised, happy tears, a sulk, thinking, worried. */
export const BASE_MOODS = ['neutral', 'happy', 'sad', 'love', 'surprised', 'moved', 'pout', 'thinking', 'worried'] as const;
/**
 * The face to SHOW for a serious mood (owner, 2026-12-17: Lily grinned while they apologised to her). Every 'worried' cell is a
 * sheepish grin, 'nervous' / 'sorry' / 'scared' fall back to it for nearly everybody, and Lily's 'hurt' and 'sorry' smile: where
 * the mood is meant (the chat, core/town/mood) they are the drawn 'sad'. What the AI said stays stored as it was.
 */
const GRINS: ReadonlySet<FaceMood> = new Set(['worried', 'nervous', 'sorry', 'scared', 'hurt']);

/**
 * Does this person have a real, drawn, non-smiling face for the mood (the "cảm xúc nặng" sheet,
 * features/town/portraitSheet.ts)? Set by portraitSheet.ts when it loads: core does not import the drawings. Until then nobody has.
 */
let realFace: (who: string, mood: FaceMood) => boolean = () => false;
export function setRealFace(fn: (who: string, mood: FaceMood) => boolean): void {
  realFace = fn;
}

/** The face to show for `m`: a serious mood is `sad` unless `who` (a person id) has the real face for it. */
export const plainFace = <T extends FaceMood | undefined>(m: T, who?: string): T | 'sad' => (m && GRINS.has(m) && !(who && realFace(who, m)) ? 'sad' : m);

/** Sheet 2: the strong ones (a laugh, a wink, flustered, crying, angry, scared, excited, determined, relieved). */
export const SHEET2_MOODS = ['laugh', 'tease', 'flustered', 'cry', 'angry', 'scared', 'excited', 'determined', 'relieved'] as const;
/** Sheet 3: the quiet ones (a soft smile, faraway, sleepy, proud, serious, confused, sorry, nervous, hurt). */
export const SHEET3_MOODS = ['gentle', 'wistful', 'sleepy', 'proud', 'serious', 'confused', 'sorry', 'nervous', 'hurt'] as const;

/** Every face, in the order of the cells (sheet 1, then 2, then 3; each left to right, top to bottom). */
export const FACE_MOODS = [...BASE_MOODS, ...SHEET2_MOODS, ...SHEET3_MOODS] as const;

export type FaceMood = (typeof FACE_MOODS)[number];

const KNOWN: ReadonlySet<string> = new Set(FACE_MOODS);

/** Is this one of the faces (a content test checks every tagged line with it). */
export function isFaceMood(m: unknown): m is FaceMood {
  return typeof m === 'string' && KNOWN.has(m);
}

/**
 * The face a conversation shows now (galgame style): the latest line up to `at` that carries a `mood` wins; a line said
 * by the one whose face it is (`own`) without a mood ends it (their face goes back to what the page shows by itself: a
 * reaction to an answer, or the scene's opening face); narration and other people's lines keep the face as it was.
 * `stop` ends the walk back too (the learner's answer: the page's reaction to it shows from there). null = no face
 * from the lines.
 */
export function lineFace<L extends { mood?: FaceMood }>(lines: readonly L[], at: number, own: (line: L) => boolean, stop?: (line: L, i: number) => boolean): FaceMood | null {
  for (let i = Math.min(at, lines.length - 1); i >= 0; i--) {
    const l = lines[i];
    if (l.mood) return l.mood;
    if (own(l) || stop?.(l, i)) return null;
  }
  return null;
}
