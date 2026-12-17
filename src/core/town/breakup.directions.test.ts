// The break-up scenes are directed (docs/town.md §42): every partner line carries a face, none a glad one, the panel
// never shows a smile, and the direction table matches the lines (one entry per partner line of each segment).
import { describe, expect, it } from 'vitest';
import { BREAKUP_PACKS } from '../../data/romance/breakup';
import { BREAKUP_DIRECTIONS, parseBeat, type DirectionKey } from '../../data/romance/breakup/directions';
import { plainFace, type FaceMood } from './faceMood';
import { breakupScene } from './breakup';
import { smiles } from '../../features/town/three/chars/feelFace';
import type { ChatLine } from './romanceTypes';

const GLAD: ReadonlySet<FaceMood> = new Set(['happy', 'laugh', 'tease', 'excited', 'proud', 'love', 'moved', 'relieved', 'gentle', 'sorry', 'flustered', 'sleepy']);

function allLines(placeId: string): ChatLine[] {
  const sc = breakupScene(BREAKUP_PACKS[placeId]);
  const out = [...sc.lines];
  for (const o of sc.choice!.options) {
    out.push(...(o.reply ?? []));
    for (const l of o.then?.options ?? []) out.push(...(l.reply ?? []));
  }
  return out;
}

describe('break-up direction', () => {
  for (const who of Object.keys(BREAKUP_PACKS)) {
    it(`${who}: every partner line has a face, none glad`, () => {
      for (const l of allLines(who)) {
        if (l.who !== 'them') continue;
        expect(l.mood, l.en).toBeTruthy();
        expect(GLAD.has(l.mood!), `${l.en} → ${l.mood}`).toBe(false);
        expect(smiles(l.mood!), `${l.en} → ${l.mood} smiles in 3D`).toBe(false);
        expect(GLAD.has(plainFace(l.mood) as FaceMood)).toBe(false);
      }
    });

    it(`${who}: the table has one entry per partner line, and no more`, () => {
      const pack = BREAKUP_PACKS[who];
      const count = (ls: readonly { who: string }[]) => ls.filter((l) => l.who === 'them').length;
      const want: Partial<Record<DirectionKey, number>> = { opening: count(pack.opening), 'kind.high': 1, 'kind.low': 1, 'friends.high': 1, 'friends.low': 1 };
      for (const w of ['a', 'b', 'c'] as const) {
        want[`${w}.high`] = count(pack.reasons[w].high);
        want[`${w}.low`] = count(pack.reasons[w].low);
      }
      if (pack.kind.c?.high) want['kind.cHigh'] = 1;
      if (pack.kind.c?.low) want['kind.cLow'] = 1;
      const got = BREAKUP_DIRECTIONS[who];
      expect(Object.keys(got).sort()).toEqual(Object.keys(want).sort());
      for (const k of Object.keys(want) as DirectionKey[]) expect(got[k]!.length, k).toBe(want[k]);
      for (const bs of Object.values(got)) for (const b of bs!) expect(() => parseBeat(b)).not.toThrow();
    });
  }
});
