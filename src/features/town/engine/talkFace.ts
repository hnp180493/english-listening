// The face a resident wears in the world while a conversation with them is on screen (docs/town.md "Vẻ mặt theo câu
// thoại"): the conversation's portrait (art.tsx Portrait `world`) puts its mood here, and every 3D person of that id
// shows it (three/chars/person.ts reads it each frame into the animator's `feel`; a VRoid avatar mixes its expressions:
// three/chars/feelFace.ts). When the portrait goes, the face goes back to the person's own.

import type { FaceMood } from '../../../core/town/faceMood';

const faces = new Map<string, { mood: FaceMood; token: number }>();
let tokens = 0;

/**
 * Show this face on `id` (a place id or a Westbay person's id) from now on; 'neutral' is their own face. Returns the
 * call that takes it off again, which does nothing once another face was put on them since.
 */
export function setTalkFace(id: string, mood: FaceMood): () => void {
  const token = ++tokens;
  if (mood === 'neutral') faces.delete(id);
  else faces.set(id, { mood, token });
  return () => {
    if (faces.get(id)?.token === token) faces.delete(id);
  };
}

/** The faces of those in a bad mood about the learner, when no talk puts another on them (docs/mood.md). */
let rest: Readonly<Record<string, FaceMood>> = {};
export function setRestFaces(next: Readonly<Record<string, FaceMood>>): void {
  rest = next;
}

/** The face put on `id` now, or null (their own). */
export function talkFaceOf(id: string): FaceMood | null {
  return faces.get(id)?.mood ?? rest[id] ?? null;
}

/** Every face off (leaving the town). */
export function clearTalkFaces(): void {
  faces.clear();
}
