// Every face of core/town/faceMood.ts on a 3D person (docs/town.md "Vẻ mặt theo câu thoại"): on a VRoid avatar a mix of
// its expression presets (VRM 1.0: happy, angry, sad, relaxed, surprised, blink, blinkRight; ./vrmBody.ts), on the
// body built in code its eyes and mouth (./face.ts atlas states). The 3D portrait draws it (./portrait.ts); in the
// world a resident wears the face of the line on screen while a conversation lasts (engine/talkFace.ts).
//
// The presets are few and broad, so the faces are near, not drawn like the portraits: a wink is the right eye closed
// over a smile, flustered is surprise with a little sadness, tears are only "sad" at full. Each mix stays at most
// about 1.2 in all, past which VRoid's blend shapes fight each other (a mouth both open and pressed).

import type { FaceMood } from '../../../../core/town/faceMood';
import type { EyeState, MouthState } from './anim';

/** A VRoid face: each preset's weight 0..1. */
export interface VrmFeel {
  readonly happy: number;
  readonly angry: number;
  readonly sad: number;
  readonly relaxed: number;
  readonly surprised: number;
  /** Both eyes closed (sleepy, relief) on top of the blinking. */
  readonly blink: number;
  /** The right eye only: a wink. */
  readonly wink: number;
}

const F = (o: Partial<VrmFeel>): VrmFeel => ({ happy: 0, angry: 0, sad: 0, relaxed: 0, surprised: 0, blink: 0, wink: 0, ...o });

/** The preset mix of each face ('neutral' is the person's own: nothing put on). */
export const MOOD_VRM: Readonly<Record<FaceMood, VrmFeel>> = {
  neutral: F({}),
  happy: F({ happy: 0.8 }),
  sad: F({ sad: 0.7 }),
  love: F({ relaxed: 0.6, happy: 0.25 }),
  surprised: F({ surprised: 0.85 }),
  moved: F({ happy: 0.45, sad: 0.35 }),
  pout: F({ angry: 0.4, sad: 0.2 }),
  thinking: F({ relaxed: 0.25, surprised: 0.1 }),
  worried: F({ sad: 0.5, surprised: 0.2 }),
  laugh: F({ happy: 1 }),
  tease: F({ happy: 0.55, wink: 1 }),
  flustered: F({ surprised: 0.4, sad: 0.3, happy: 0.15 }),
  cry: F({ sad: 1 }),
  angry: F({ angry: 0.85 }),
  scared: F({ surprised: 0.7, sad: 0.4 }),
  excited: F({ happy: 0.8, surprised: 0.35 }),
  determined: F({ angry: 0.35 }),
  relieved: F({ relaxed: 0.8, blink: 0.4 }),
  gentle: F({ relaxed: 0.75 }),
  wistful: F({ sad: 0.35, relaxed: 0.35 }),
  sleepy: F({ blink: 0.6, relaxed: 0.3 }),
  proud: F({ happy: 0.6, relaxed: 0.3 }),
  serious: F({ angry: 0.12 }),
  confused: F({ surprised: 0.3, angry: 0.15 }),
  sorry: F({ sad: 0.55, happy: 0.15 }),
  nervous: F({ sad: 0.35, surprised: 0.3 }),
  hurt: F({ sad: 0.75, relaxed: 0.2 }),
};

/** The face built in code (./face.ts): which eyes and mouth each face shows (talking still moves the mouth). */
export const MOOD_EYES_MOUTH: Readonly<Record<FaceMood, { readonly eyes: EyeState; readonly mouth: MouthState }>> = {
  neutral: { eyes: 'open', mouth: 'smile' },
  happy: { eyes: 'happy', mouth: 'grin' },
  sad: { eyes: 'half', mouth: 'neutral' },
  love: { eyes: 'happy', mouth: 'smile' },
  surprised: { eyes: 'wide', mouth: 'o' },
  moved: { eyes: 'happy', mouth: 'smile' },
  pout: { eyes: 'half', mouth: 'neutral' },
  thinking: { eyes: 'open', mouth: 'neutral' },
  worried: { eyes: 'open', mouth: 'neutral' },
  laugh: { eyes: 'happy', mouth: 'talkA' },
  tease: { eyes: 'happy', mouth: 'grin' },
  flustered: { eyes: 'wide', mouth: 'neutral' },
  cry: { eyes: 'closed', mouth: 'neutral' },
  angry: { eyes: 'half', mouth: 'neutral' },
  scared: { eyes: 'wide', mouth: 'o' },
  excited: { eyes: 'wide', mouth: 'grin' },
  determined: { eyes: 'open', mouth: 'neutral' },
  relieved: { eyes: 'closed', mouth: 'smile' },
  gentle: { eyes: 'happy', mouth: 'smile' },
  wistful: { eyes: 'half', mouth: 'smile' },
  sleepy: { eyes: 'half', mouth: 'neutral' },
  proud: { eyes: 'happy', mouth: 'grin' },
  serious: { eyes: 'open', mouth: 'neutral' },
  confused: { eyes: 'open', mouth: 'o' },
  sorry: { eyes: 'half', mouth: 'smile' },
  nervous: { eyes: 'open', mouth: 'neutral' },
  hurt: { eyes: 'half', mouth: 'smile' },
};

/** Does this face look pleased (a portrait frame lights up for it: art.tsx `is-happy`)? */
export function smiles(mood: FaceMood): boolean {
  const f = MOOD_VRM[mood];
  return f.happy >= 0.4 || f.relaxed >= 0.6;
}
