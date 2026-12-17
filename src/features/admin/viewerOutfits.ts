// What the admin's model viewer (./ModelViewer.tsx) can put on a person, in ONE place: a new outfit of the game (a date
// outfit, a home outfit …) is one more entry of VIEWER_CLOTHES, and nothing else in the viewer changes. Every entry calls
// the character's own setter, so what the viewer shows is what the game shows. (Vietnamese labels: the elements translate
// them, docs/i18n.md.)

import type { CharAction } from '../town/three/contracts';
import { HAT_IDS } from '../town/three/chars/looks';
import { hasOutfit } from '../town/three/chars/outfits';
import type { Character3DPlus } from '../town/three/chars/person';

export interface ViewerClothes {
  id: string;
  label: string;
  /** Whether it suits this person (default: everybody). */
  fits?: (who: string) => boolean;
  /** Put it on (the viewer has taken every entry's clothes off first). */
  put?: (ch: Character3DPlus) => void;
  /** Take it off again: called on every entry before another is put on. */
  clear?: (ch: Character3DPlus) => void;
}

/** The clothes there are today: everyday, the wedding's, and what some wear on a date or at home (chars/outfits.ts). */
export const VIEWER_CLOTHES: readonly ViewerClothes[] = [
  { id: 'everyday', label: 'Đồ thường' },
  { id: 'bride', label: 'Đồ cô dâu', put: (ch) => ch.setWedding('bride'), clear: (ch) => ch.setWedding(null) },
  { id: 'groom', label: 'Đồ chú rể', put: (ch) => ch.setWedding('groom'), clear: (ch) => ch.setWedding(null) },
  { id: 'date', label: 'Đồ hẹn hò', fits: (who) => hasOutfit(who, 'date'), put: (ch) => ch.setSceneOutfit('date'), clear: (ch) => ch.setSceneOutfit(null) },
  { id: 'home', label: 'Đồ ở nhà', fits: (who) => hasOutfit(who, 'home'), put: (ch) => ch.setSceneOutfit('home'), clear: (ch) => ch.setSceneOutfit(null) },
];

/** Put on the clothes of `id` (and nothing of the others). */
export function dressIn(ch: Character3DPlus, id: string): void {
  for (const c of VIEWER_CLOTHES) c.clear?.(ch);
  VIEWER_CLOTHES.find((c) => c.id === id)?.put?.(ch);
}

/** The hats of the wardrobe (chars/hats.ts), by the name the learner sees. */
const HAT_NAME: Readonly<Record<(typeof HAT_IDS)[number], string>> = {
  'mu-len': 'Mũ len',
  'mu-rom': 'Mũ rơm',
  'non-la': 'Nón lá',
  'mu-luoi-trai': 'Mũ lưỡi trai',
  'vong-hoa': 'Vòng hoa',
  'mu-dau-bep': 'Mũ đầu bếp',
  'mu-cao-boi': 'Mũ cao bồi',
  'mu-phu-thuy': 'Mũ phù thủy',
  'vuong-mien': 'Vương miện',
};
export const VIEWER_HATS: readonly { id: string; label: string }[] = HAT_IDS.map((id) => ({ id, label: HAT_NAME[id] }));

/** Things held: each is an action of the game (the cup, the can, the rod, the book) or the umbrella up in the rain. */
export interface ViewerHeld {
  id: string;
  label: string;
  action?: CharAction;
  umbrella?: boolean;
}
export const VIEWER_HELD: readonly ViewerHeld[] = [
  { id: 'cup', label: 'Cốc', action: 'drink' },
  { id: 'can', label: 'Bình tưới', action: 'water' },
  { id: 'rod', label: 'Cần câu', action: 'fish' },
  { id: 'book', label: 'Sách', action: 'read' },
  { id: 'umbrella', label: 'Ô', umbrella: true },
];

/** What a body does: its action and the ground speed (tiles a second) a walk or a run needs. */
export interface ViewerMotion {
  id: string;
  label: string;
  action: CharAction;
  speed: number;
}
export const VIEWER_MOTIONS: readonly ViewerMotion[] = [
  { id: 'idle', label: 'Đứng', action: 'idle', speed: 0 },
  { id: 'walk', label: 'Đi', action: 'walk', speed: 1.6 },
  { id: 'run', label: 'Chạy', action: 'run', speed: 2.8 },
  { id: 'sit', label: 'Ngồi', action: 'sit', speed: 0 },
  { id: 'talk', label: 'Nói', action: 'talk', speed: 0 },
  { id: 'wave', label: 'Vẫy tay', action: 'wave', speed: 0 },
  { id: 'cheer', label: 'Reo mừng', action: 'cheer', speed: 0 },
];
