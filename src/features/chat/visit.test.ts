import { describe, expect, it } from 'vitest';
import type { Reviewed } from '../../core/chat/review';
import type { ChatMistake, MistakeCat } from '../../core/chat/types';
import { visitReview, visitTally } from './visit';

const miss = (cat: MistakeCat, kind: 'error' | 'style' = 'error'): ChatMistake => ({ wrong: 'a', right: 'b', cat, kind, why: 'x' });
const got = (mistakes: ChatMistake[], over: Partial<Reviewed> = {}): Reviewed => ({ note: { id: 'n-1', at: 1, who: 'park', text: 't', fixed: 'f', mistakes }, enrolled: false, ...over });
const clean: Reviewed = { note: null, enrolled: false };

describe('what a visit did', () => {
  it('counts errors by kind, never a suggestion as one', async () => {
    const reviews = [got([miss('tense'), miss('tense'), miss('article')], { enrolled: true }), got([miss('naturalness', 'style')]), got([miss('article')]), clean].map((r) => visitReview(Promise.resolve(r)));
    await Promise.all(reviews.map((r) => r.coming));
    expect(visitTally({ who: 'park', reviews })).toEqual({ sent: 4, waiting: 0, missed: 0, noted: 2, enrolled: 1, cats: [['article', 2], ['tense', 1]] });
  });

  it('a review still on its way is waited for, one that failed is said, neither passes as clean', async () => {
    let land!: (r: Reviewed) => void;
    const late = visitReview(new Promise<Reviewed>((r) => (land = r)));
    const failed = visitReview(Promise.resolve({ ...clean, failed: true as const }));
    await failed.coming;
    const visit = { who: 'park', reviews: [late, failed] };
    expect(visitTally(visit)).toMatchObject({ sent: 2, waiting: 1, missed: 1, noted: 0 });
    land(got([miss('tense')]));
    await late.coming;
    expect(visitTally(visit)).toMatchObject({ waiting: 0, missed: 1, noted: 1 });
  });
});
