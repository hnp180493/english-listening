// What Zoe's golden episode reads of the learner's days (./goldData): nothing stored, all worked out.

import { describe, expect, it } from 'vitest';
import { goldDataFacts } from './goldData';
import { emptyTownLife } from './life';
import { emptyTownProgress } from './progress';
import { GOLD_EPISODES } from '../../data/gold';
import { goldKnown, goldLines } from './goldLines';

describe('goldDataFacts', () => {
  it('a learner with no days, no notes and no drama has only "max-n"', () => {
    expect([...goldDataFacts(emptyTownLife(), emptyTownProgress())]).toEqual(['zoe:max-n']);
  });

  it('bands the days and notices the notebook', () => {
    const p = { ...emptyTownProgress(), days: Array.from({ length: 8 }, (_, i) => `2026-01-0${i + 1}`), facts: { 'x:y': 1 } };
    expect([...goldDataFacts(emptyTownLife(), p)].sort()).toEqual(['days:some', 'notes:some', 'zoe:max-n']);
    expect(goldDataFacts(emptyTownLife(), { ...p, days: Array.from({ length: 61 }, (_, i) => `d${i}`) }).has('days:many')).toBe(true);
  });

  it('the cinema episode changes its lines with them', () => {
    const cinema = GOLD_EPISODES.find((e) => e.placeId === 'cinema')!;
    const lines = (facts: string[]) => goldLines(cinema, goldKnown(cinema, 'friend', new Map(), (f) => facts.includes(f))).map((l) => l.text);
    const none = lines(['zoe:max-n']);
    const hit = lines(['zoe:max-h']);
    expect(none.some((t) => t.includes('He doesn\'t know it\'s in'))).toBe(true);
    expect(hit.some((t) => t.includes('four seconds of black'))).toBe(true);
    expect(hit.some((t) => t.includes('He doesn\'t know it\'s in'))).toBe(false);
    expect(lines(['days:many']).some((t) => t.includes('fourteen minutes'))).toBe(true);
  });
});
