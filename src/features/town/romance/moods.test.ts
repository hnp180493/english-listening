// The partner's face in the hard scenes: the learner says sorry, so the partner never looks like the sheepish one
// (owner, 2026-12-17: "đang xin lỗi mà để hình avatar kỳ vậy?": the 'worried' picture is a grin, hand behind the head).

import { describe, expect, it } from 'vitest';
import { allDramaScenes } from '../../../data/romance/drama';
import { apologyMood, openingMood } from './moods';

const GRINS = new Set(['worried', 'sorry', 'nervous', 'happy', 'laugh', 'love']);
const apologies = allDramaScenes().filter((s) => s.id.includes('-apology-'));

describe('the face in a sad scene', () => {
  it('no hard scene opens on a grin', () => {
    for (const k of ['quarrel', 'cold', 'separation', 'apology', 'break-up', 'consider', 'parting', 'mediation'] as const) expect(GRINS.has(openingMood(k)), k).toBe(false);
  });

  it('an apology: sad on what hurt them, softer when the learner got it', () => {
    expect(apologies.length).toBeGreaterThan(50);
    for (const s of apologies) {
      const typed = s.blocks.find((b) => b.kind === 'typed');
      if (typed?.kind !== 'typed') continue;
      expect(apologyMood(s, typed.line), s.id).toBe('sad');
      const good = s.blocks.flatMap((b) => (b.kind === 'say' && b.when && 'not' in b.when ? b.lines : []));
      const bad = s.blocks.flatMap((b) => (b.kind === 'say' && b.when && 'hit' in b.when ? b.lines : []));
      for (const l of good) expect(apologyMood(s, l), l).toBe('gentle');
      for (const l of bad) expect(apologyMood(s, l), l).toBeUndefined();
      // and no line of it carries a grin of its own before they forgive
      for (const l of s.lines) if (l.who === 'them' && !good.includes(l.id) && !bad.includes(l.id)) expect(GRINS.has(l.mood ?? ''), l.id).toBe(false);
    }
  });
});
