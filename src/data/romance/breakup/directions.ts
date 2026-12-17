// How each partner's break-up lines are PLAYED (docs/town.md §42): the face they wear and what the camera does, one entry per
// partner line ('them') of every segment of a pack, in order. Direction only: the approved texts are in bu-<place>.ts and never
// change. A glad face is never here (the test says so): a break-up scene has no smile, unless a line is a forced one.
//
// One word per line: a face of core/town/faceMood.ts, then an optional mark:
//   `+`  the line lands: the camera eases in on the partner's face and back out, slowly (never while the learner chooses);
//   `>`  they look away while they say it (the 3D pair turns a little aside, the head looks off).
// A face the drawn sheet has no real cell for falls back (portraitSheet MOOD_FALLBACK); the panel shows `plainFace` of it.

import type { FaceMood } from '../../../core/town/faceMood';

export type Beat = FaceMood | `${FaceMood}+` | `${FaceMood}>`;

/** The segments of a pack: its opening, the three reasons by bond, the last line after each way of leaving. */
export type DirectionKey = 'opening' | 'a.high' | 'a.low' | 'b.high' | 'b.low' | 'c.high' | 'c.low' | 'kind.high' | 'kind.low' | 'kind.cHigh' | 'kind.cLow' | 'friends.high' | 'friends.low';

export type PackDirection = Readonly<Partial<Record<DirectionKey, readonly Beat[]>>>;

/** Parses 'a b+ c>' into beats. */
const D = (s: string): Beat[] => s.trim().split(/\s+/) as Beat[];

export interface ParsedBeat {
  mood: FaceMood;
  close: boolean;
  away: boolean;
}

export function parseBeat(b: Beat): ParsedBeat {
  const last = b[b.length - 1];
  const close = last === '+';
  const away = last === '>';
  return { mood: (close || away ? b.slice(0, -1) : b) as FaceMood, close, away };
}

const d = (o: Record<string, string>): PackDirection => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, D(v)]));

export const BREAKUP_DIRECTIONS: Readonly<Record<string, PackDirection>> = {
  // Emma: warm, then cold; the hurt shows as a cold politeness
  cafe: d({
    opening: 'neutral worried serious',
    'a.high': 'surprised worried hurt+',
    'a.low': 'sad wistful> sad',
    'b.high': 'worried hurt+',
    'b.low': 'sad wistful serious',
    'c.high': 'surprised hurt+ angry',
    'c.low': 'serious serious hurt>',
    'kind.high': 'sad',
    'kind.low': 'serious',
    'kind.cHigh': 'hurt>',
    'friends.high': 'sad',
    'friends.low': 'serious',
  }),
  // Mia: jokes first, the joke fails, then she cries
  friend: d({
    opening: 'neutral thinking worried',
    'a.high': 'surprised nervous hurt+',
    'a.low': 'sad wistful> sad',
    'b.high': 'sad worried',
    'b.low': 'sad sad wistful>',
    'c.high': 'surprised hurt+ cry>',
    'c.low': 'sad hurt cry>',
    'kind.high': 'cry',
    'kind.low': 'sad',
    'friends.high': 'cry',
    'friends.low': 'sad',
  }),
  // Sarah: composed, plans, then cannot hold it
  office: d({
    opening: 'neutral thinking serious',
    'a.high': 'worried determined hurt+',
    'a.low': 'sad sad+ serious',
    'b.high': 'serious determined',
    'b.low': 'serious sad hurt+',
    'c.high': 'surprised hurt+ hurt>',
    'c.low': 'serious serious hurt>',
    'kind.high': 'worried',
    'kind.low': 'serious',
    'friends.high': 'sad',
    'friends.low': 'serious',
  }),
  // Kim: holds it in; anger only where she says it
  clinic: d({
    opening: 'worried serious serious',
    'a.high': 'confused serious serious+',
    'a.low': 'serious serious sad>',
    'b.high': 'serious determined',
    'b.low': 'sad hurt+ sad',
    'c.high': 'serious hurt+ angry',
    'c.low': 'serious serious sad>',
    'kind.high': 'sad',
    'kind.low': 'serious',
    'friends.high': 'angry',
    'friends.low': 'sad',
  }),
  // Lily: takes the blame, quietly, hides her face
  park: d({
    opening: 'neutral worried sad',
    'a.high': 'hurt+ sad sad',
    'a.low': 'sad wistful sad>',
    'b.high': 'sad hurt+',
    'b.low': 'sad wistful sad>',
    'c.high': 'surprised hurt+ cry>',
    'c.low': 'sad wistful sad>',
    'kind.high': 'hurt',
    'kind.low': 'sad',
    'friends.high': 'sad',
    'friends.low': 'sad',
  }),
  // Zoe: a script, then the script runs out
  cinema: d({
    opening: 'neutral thinking serious',
    'a.high': 'confused worried hurt+',
    'a.low': 'serious wistful serious',
    'b.high': 'determined hurt+',
    'b.low': 'sad sad wistful+',
    'c.high': 'surprised hurt+ angry',
    'c.low': 'serious sad serious>',
    'kind.high': 'sad>',
    'kind.low': 'serious',
    'friends.high': 'sad',
    'friends.low': 'serious',
  }),
  // Leo: asks straight, says he is hurt
  square: d({
    opening: 'neutral worried serious',
    'a.high': 'hurt+ confused serious',
    'a.low': 'sad hurt sad',
    'b.high': 'sad serious',
    'b.low': 'sad hurt+ serious',
    'c.high': 'hurt hurt+ sad>',
    'c.low': 'sad hurt sad>',
    'kind.high': 'sad',
    'kind.low': 'sad',
    'friends.high': 'wistful',
    'friends.low': 'sad',
  }),
  // Ben: the joke dies in his mouth
  shop: d({
    opening: 'neutral nervous nervous',
    'a.high': 'nervous sad hurt+',
    'a.low': 'sad hurt+ sad>',
    'b.high': 'sad worried',
    'b.low': 'sad sad serious',
    'c.high': 'serious hurt+ hurt',
    'c.low': 'angry sad serious>',
    'kind.high': 'sad',
    'kind.low': 'serious',
    'friends.high': 'sad',
    'friends.low': 'sad',
  }),
  // Sam: few words, long silences
  station: d({
    opening: 'neutral thinking serious',
    'a.high': 'serious worried hurt+',
    'a.low': 'serious sad sad>',
    'b.high': 'serious determined',
    'b.low': 'serious sad hurt+',
    'c.high': 'serious hurt+ serious>',
    'c.low': 'serious serious sad>',
    'kind.high': 'sad',
    'kind.low': 'serious',
    'kind.cHigh': 'sad>',
    'kind.cLow': 'sad>',
    'friends.high': 'sad',
    'friends.low': 'sad',
  }),
  // Tom: stammers, cannot finish a sentence
  board: d({
    opening: 'surprised worried nervous',
    'a.high': 'confused worried hurt+',
    'a.low': 'sad sad sad',
    'b.high': 'confused sad',
    'b.low': 'sad sad hurt+',
    'c.high': 'surprised nervous hurt+',
    'c.low': 'sad hurt+ hurt>',
    'kind.high': 'sad',
    'kind.low': 'sad',
    'friends.high': 'sad',
    'friends.low': 'nervous',
  }),
  // Daniel: polite and steady, the cracks are in the words
  school: d({
    opening: 'neutral thinking serious',
    'a.high': 'surprised worried hurt+',
    'a.low': 'serious sad serious',
    'b.high': 'serious worried',
    'b.low': 'serious sad wistful',
    'c.high': 'serious hurt+ serious>',
    'c.low': 'serious serious sad>',
    'kind.high': 'sad',
    'kind.low': 'serious',
    'friends.high': 'sad',
    'friends.low': 'serious',
  }),
};
