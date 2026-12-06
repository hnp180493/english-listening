// "Trò chuyện nhanh" (docs/town.md §2): a resident's own short talk at their place, not five unrelated dictation
// sentences (content review 2026-12-05: Grace saying "Mom and Dad are home" made no sense). Each is a tiny scene
// about their life, work and people, true to their canon (data/stories, data/streetTalks, docs/city.md), never a
// retelling of an episode. The resident's lines are the listening checks (hear → pick the meaning; one is typed); the
// learner's own lines sit between them as what their character answers (shown, and said in the player's voice), as
// in a street talk (./streetTalkTypes).

import type { Level } from '../types';
import type { SoundAlikeKind } from './types';
import type { FaceMood } from './faceMood';
import type { Outfit, Pose } from './outfit';

/**
 * What a careless ear hears instead of a resident's line (docs/town.md §13), written next to the line it belongs to.
 * Same contract as data/townSoundAlikes: `heard` is never shown or spoken, differs from the line by 1–3 words and
 * shows its kind; `vi` is its natural Vietnamese meaning, a fair (different) wrong option.
 */
export interface QuickChatAlike {
  kind: SoundAlikeKind;
  heard: string;
  vi: string;
}

export interface QuickChatLine {
  /** 'them': the resident (a listening check); 'you': the learner's character (shown before the next check). */
  who: 'them' | 'you';
  /** Everyday spoken English. The resident's: 5–14 words, with something the decoder marks (a typed chunk). */
  text: string;
  /** Natural Vietnamese meaning. */
  vi: string;
  /** Authored connected spelling (as Sentence.say), rarely needed: the decoder writes it. */
  say?: string;
  /** The resident's lines only: what a careless ear would take it for. */
  alike?: readonly QuickChatAlike[];
  /** The speaker's face while this line is shown: a face of core/town/faceMood.ts (docs/portrait-prompts.md). */
  mood?: FaceMood;
  /**
   * What the speaker wears in the portrait from this line to the end of the scene (until a line names another): an
   * outfit of core/town/outfit.ts (docs/portrait-prompts.md "Trang phục theo cảnh").
   */
  outfit?: Outfit;
  /** Which way the speaker faces in the portrait from this line on ('side' / 'front', core/town/outfit.ts Pose). */
  pose?: Pose;
}

export interface QuickChat {
  /** Stable id `qc-<placeId>-<n>`; line ids are `<id>-<k>` (k = 1, 2, … over every line). Never change them. */
  id: string;
  placeId: string;
  level: Level;
  /** 9 lines: 'them' first and last, 'them' and 'you' alternate: 5 checks (VISIT_SIZE). */
  lines: readonly QuickChatLine[];
}
