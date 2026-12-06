import { describe, expect, it } from 'vitest';
import { OUTFITS as SCRIPT_OUTFITS } from '../../../scripts/portraits.mjs';
import { isOutfit, lineOutfit, OUTFITS, stepOutfit, type Outfit } from './outfit';

describe('outfits in a scene', () => {
  it('the script knows every outfit but the everyday one, in the same order', () => {
    expect(['everyday', ...SCRIPT_OUTFITS]).toEqual([...OUTFITS]);
    expect(isOutfit('wedding')).toBe(true);
    expect(isOutfit('pyjamas')).toBe(false);
  });

  it('a step dresses them for it: the wedding dress, the date dress, clothes at home; everyday else', () => {
    expect(stepOutfit('wedding')).toBe('wedding');
    expect(stepOutfit('date')).toBe('date');
    expect(stepOutfit('proposal')).toBe('date');
    expect(stepOutfit('daily')).toBe('home');
    expect(stepOutfit('baby')).toBe('home');
    expect(stepOutfit('confess')).toBe('everyday');
    expect(stepOutfit('quarrel')).toBe('everyday');
  });

  it('an outfit named on a line holds to the end of the scene, until another is named', () => {
    const lines: { outfit?: Outfit }[] = [{}, { outfit: 'run' }, {}, {}, { outfit: 'home' }, {}];
    expect([0, 1, 2, 3, 4, 5, 9].map((i) => lineOutfit(lines, i))).toEqual([null, 'run', 'run', 'run', 'home', 'home', 'home']);
    expect(lineOutfit([], 0)).toBeNull();
  });
});

describe('which way they face', () => {
  it('a romance step faces the learner; a pose named on a line holds until another is named', async () => {
    const { linePose, stepPose } = await import('./outfit');
    expect(stepPose('date')).toBe('front');
    expect(stepPose('wedding')).toBe('front');
    const lines: { pose?: 'side' | 'front' }[] = [{}, { pose: 'front' }, {}, { pose: 'side' }];
    expect([0, 1, 2, 3].map((i) => linePose(lines, i))).toEqual([null, 'front', 'front', 'side']);
  });
});
