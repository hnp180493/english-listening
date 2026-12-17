// The shape of a partner's break-up scene (docs/town.md "Chia tay", owner-approved texts: docs/drafts/breakup-*-draft.md).
// Everything here is as approved word for word; core/town/breakup builds the branching scene and the after-talk from it.

/** The three reasons the learner can give: a "không hợp" (unfit), "cãi nhau" (fights), "có người khác" (someone else). */
export type BreakupWhy = 'a' | 'b' | 'c';

/** How the learner leaves: kindly, hoping to stay friends (never after "someone else"), or silently. */
export type BreakupLeave = 'kind' | 'friends' | 'quiet';

/** One line: the partner ('them'), the learner ('you'), or narration (Vietnamese only). */
export interface BreakupLine {
  who: 'them' | 'you' | 'narr';
  en?: string;
  vi: string;
}

/** A line a neighbour says about it when the learner is near: `by` is a resident's place id (in their own voice). */
export interface BreakupGossip {
  by: string;
  en: string;
  vi: string;
}

export interface BreakupPack {
  /** The partner: a town resident's place id. */
  who: string;
  /** Vietnamese: where it is and what is going on (shown as the scene's setting). */
  scene: string;
  /** The five opening lines (the partner, the learner's shared line, narration…), the same for every reason. */
  opening: readonly BreakupLine[];
  /** The learner's own lines: the three reasons and the two ways to speak when leaving (shared across all 11 packs). */
  learner: Readonly<Record<BreakupWhy | 'kind' | 'friends', BreakupLine>>;
  /** The partner's reaction by reason: a close bond (`high`) or a weak one (`low`, BOND_LOW_FLAG). */
  reasons: Readonly<Record<BreakupWhy, { high: readonly BreakupLine[]; low: readonly BreakupLine[] }>>;
  /** The partner's last line after "Take care of yourself"; `c`: a different one after "someone else". */
  kind: { high: BreakupLine; low: BreakupLine; c?: { high?: BreakupLine; low?: BreakupLine } };
  /** After "I hope we can still be friends someday" (never offered after "someone else"). */
  friends: { high: BreakupLine; low: BreakupLine };
  /** Vietnamese narration of leaving without a word. */
  quiet: string;
  /** What the partner says at their own place each time the learner stops by, for 7 days (`ab`: reasons a and b). */
  waiting: { ab: readonly BreakupLine[]; c: readonly BreakupLine[] };
  /** What named neighbours say when the learner is near, for the same 7 days. */
  gossip: { ab: readonly BreakupGossip[]; c: readonly BreakupGossip[] };
  /** English gist of the partner's first text afterwards (Nhắn tin), only a hint for the model: never shown. */
  idea: { abHigh: string; abLow: string; c: string };
}
