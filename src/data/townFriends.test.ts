import { describe, expect, it } from 'vitest';
import { cityPerson } from '../core/town/cityPeople';
import { RELATIVES } from '../core/town/drama';
import { TOWN_PLACES } from './town';
import { TOWN_STORIES } from './townStories';
import { areCloseFriends, CANON_TIES, closeFriendsOf } from './townFriends';

const RESIDENTS = new Set(TOWN_PLACES.filter((p) => p.resident).map((p) => p.id));
const LINE_IDS = new Set(TOWN_STORIES.flatMap((e) => e.lines.map((l) => l.id)));

describe('canon friends', () => {
  it('ties people who exist, with evidence', () => {
    for (const t of CANON_TIES) {
      for (const id of [t.a, t.b]) expect(RESIDENTS.has(id) || !!cityPerson(id), id).toBe(true);
      expect(RESIDENTS.has(t.a) || RESIDENTS.has(t.b), `${t.a}–${t.b}: a town resident in every tie`).toBe(true);
      expect(t.a).not.toBe(t.b);
      expect(!!t.line || !!t.doc, `${t.a}–${t.b}: evidence`).toBe(true);
      if (t.line) expect(LINE_IDS.has(t.line), t.line).toBe(true);
    }
  });
  it('lists each pair once, and family is not here', () => {
    const keys = CANON_TIES.map((t) => [t.a, t.b].sort().join('|'));
    expect(new Set(keys).size).toBe(keys.length);
    for (const t of CANON_TIES) expect((RELATIVES[t.a] ?? []).includes(t.b), `${t.a}–${t.b} is family`).toBe(false);
  });
  it('is symmetric, and an ex is not a friend', () => {
    for (const t of CANON_TIES) {
      expect(areCloseFriends(t.a, t.b)).toBe(t.kind !== 'ex');
      expect(areCloseFriends(t.b, t.a)).toBe(t.kind !== 'ex');
      expect(closeFriendsOf(t.a).includes(t.b)).toBe(t.kind !== 'ex');
      expect(closeFriendsOf(t.b).includes(t.a)).toBe(t.kind !== 'ex');
    }
  });
});
