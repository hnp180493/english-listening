// What a Westbay driver shouts when the learner stands in the lane and the car cannot go on (owner, 2026-12-12:
// "đi chặn đường người khác ô tô không bị chửi à?", then "chửi gì nhẹ mà lặp quá"). Heard first, then shown with the
// meaning. Browser voice only: these are nobody met, never a clip. Not scored. One line, then a harder one; the same
// car does not say the same line twice in a row.

export interface BlockShout {
  id: string;
  text: string;
  vi: string;
  /** Said by the learner (a street fight's answer back: brawlLines.ts), by a passer-by (a driver's fight with somebody
   * standing in the road); else by the driver. */
  who?: 'you' | 'them';
}

/** The first shout: angry, not a polite ask. */
export const BLOCK_SHOUTS: readonly BlockShout[] = [
  { id: 'block-0', text: 'Get the hell out of my way!', vi: 'Cút khỏi đường của tao!' },
  { id: 'block-1', text: 'Are you deaf? I said move!', vi: 'Điếc à? Tao bảo tránh ra!' },
  { id: 'block-2', text: 'Shift it, you idiot!', vi: 'Tránh ra, đồ ngu!' },
  { id: 'block-3', text: 'What the hell are you doing in the road?', vi: 'Mày làm cái quái gì giữa đường vậy?' },
  { id: 'block-4', text: 'Move, or I am getting out!', vi: 'Tránh ra, không tao xuống xe!' },
  { id: 'block-5', text: 'Last warning. Get off the damn road!', vi: 'Cảnh cáo lần cuối. Cút khỏi đường!' },
];

/** Said as the driver opens the door. */
export const BLOCK_OUT: BlockShout = { id: 'block-out', text: 'Right. I am coming out.', vi: 'Được. Tao xuống đây.' };

/** Said after the punch. */
export const BLOCK_HIT: BlockShout = { id: 'block-hit', text: 'I told you to move!', vi: 'Tao đã bảo mày tránh ra!' };

/** A shout for this car that is not `avoid` (the line just said). */
export function blockShout(carId: number, avoid: string | null = null): BlockShout {
  const n = BLOCK_SHOUTS.length;
  let i = Math.abs(carId) % n;
  if (avoid && BLOCK_SHOUTS[i].id === avoid) i = (i + 1) % n;
  return BLOCK_SHOUTS[i];
}
