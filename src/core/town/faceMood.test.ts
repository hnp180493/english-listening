import { describe, expect, it } from 'vitest';
import { BASE_MOODS, FACE_MOODS, isFaceMood, lineFace, SHEET2_MOODS, SHEET3_MOODS, type FaceMood } from './faceMood';

type L = { who: string; mood?: FaceMood; key?: string };
const own = (l: L) => l.who === 'them';

describe('faces a line can carry', () => {
  it('27 faces, nine a sheet, the first nine the old ones', () => {
    expect(FACE_MOODS).toHaveLength(27);
    expect(new Set(FACE_MOODS).size).toBe(27);
    expect([BASE_MOODS.length, SHEET2_MOODS.length, SHEET3_MOODS.length]).toEqual([9, 9, 9]);
    expect(isFaceMood('cry')).toBe(true);
    expect(isFaceMood('crying')).toBe(false);
    expect(isFaceMood(undefined)).toBe(false);
  });

  it('the latest line with a mood wins; their own line without one ends it', () => {
    const lines: L[] = [{ who: 'them', mood: 'nervous' }, { who: 'you' }, { who: 'narr' }, { who: 'them' }, { who: 'you' }, { who: 'them', mood: 'cry' }];
    expect(lineFace(lines, 0, own)).toBe('nervous');
    // the learner's line and narration keep the face
    expect(lineFace(lines, 1, own)).toBe('nervous');
    expect(lineFace(lines, 2, own)).toBe('nervous');
    // their next line says none: their own face again
    expect(lineFace(lines, 3, own)).toBeNull();
    expect(lineFace(lines, 4, own)).toBeNull();
    expect(lineFace(lines, 5, own)).toBe('cry');
    // past the end: the last line's
    expect(lineFace(lines, 99, own)).toBe('cry');
    expect(lineFace(lines, -1, own)).toBeNull();
    expect(lineFace([], 0, own)).toBeNull();
  });

  it('narration may carry the face (what is seen of them); the walk back stops at the learner’s answer', () => {
    const lines: L[] = [{ who: 'them', mood: 'gentle' }, { who: 'narr', mood: 'wistful' }, { who: 'you', key: 'pick' }, { who: 'you' }];
    expect(lineFace(lines, 1, own)).toBe('wistful');
    const stop = (l: L) => l.key === 'pick';
    expect(lineFace(lines, 2, own, stop)).toBeNull();
    expect(lineFace(lines, 3, own, stop)).toBeNull();
    expect(lineFace(lines, 3, own)).toBe('wistful');
  });
});
