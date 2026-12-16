import { describe, expect, it } from 'vitest';
import { AFFECTION_DECLINE_LINES, AFFECTION_KID_LINES, AFFECTION_PARTNER_LINES } from '../../data/townAffection';
import { affectionClipLines, affectionLine, declineSay, partnerVoice, stageFits } from './affectionLines';
import { CAST_VOICES } from './voices';
import { SUITORS } from '../../data/romance';

const partner = (stage: 'dating' | 'engaged' | 'married' | 'separated') => ({ kind: 'partner' as const, who: 'cafe', stage, filed: false });
const kid = (age: 'baby' | 'toddler' | 'child') => ({ kind: 'kid' as const, id: 'k1', age });

describe('the lines of a "Thân mật" act', () => {
  it('every act has at least one line, and every line id is unique', () => {
    for (const lines of [...Object.values(AFFECTION_PARTNER_LINES), ...Object.values(AFFECTION_KID_LINES)]) {
      expect(lines.length).toBeGreaterThan(0);
    }
    const ids = [...Object.values(AFFECTION_PARTNER_LINES), ...Object.values(AFFECTION_KID_LINES)].flat().map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every line has English to speak and a Vietnamese meaning', () => {
    for (const l of [...Object.values(AFFECTION_PARTNER_LINES), ...Object.values(AFFECTION_KID_LINES)].flat()) {
      expect(l.en.trim()).not.toBe('');
      expect(l.vi.trim()).not.toBe('');
    }
  });

  it('a separated partner never says a line, a dating one never the bound lines', () => {
    expect(stageFits('any', 'separated')).toBe(false);
    expect(stageFits('bound', 'dating')).toBe(false);
    expect(stageFits('bound', 'engaged')).toBe(true);
    expect(stageFits('married', 'engaged')).toBe(false);
    expect(stageFits('married', 'married')).toBe(true);
    expect(affectionLine(partner('separated'), 'five', 0.5)).toBeNull();
    for (let i = 0; i < 40; i++) expect(affectionLine(partner('dating'), 'kiss', i / 40)).toBeNull();
  });

  it('a lift is only for a married partner', () => {
    for (let i = 0; i < 20; i++) {
      expect(affectionLine(partner('engaged'), 'lift', i / 20)).toBeNull();
      expect(affectionLine(partner('married'), 'lift', i / 20)?.id.startsWith('aff-lift-')).toBe(true);
    }
  });

  it('stepping back has English to hear for every reason, never the same line twice in a row when there are two', () => {
    for (const [why, lines] of Object.entries(AFFECTION_DECLINE_LINES)) {
      expect(lines.length, why).toBeGreaterThan(0);
      for (const l of lines) {
        expect(l.en.trim() && l.vi.trim(), l.id).toBeTruthy();
        const next = declineSay(why as keyof typeof AFFECTION_DECLINE_LINES, 0, l.id);
        expect(lines).toContain(next);
        if (lines.length > 1) expect(next.id).not.toBe(l.id);
      }
    }
  });

  it('a baby says nothing; a toddler and a child say their lines', () => {
    expect(affectionLine(kid('baby'), 'hug', 0.3)).toBeNull();
    expect(affectionLine(kid('toddler'), 'carry', 0.3)).not.toBeNull();
    expect(affectionLine(kid('child'), 'hug', 0.9)).not.toBeNull();
  });

  it('never repeats the line said last when another fits', () => {
    const first = affectionLine(partner('dating'), 'hug', 0.1)!;
    for (let i = 0; i < 30; i++) {
      const next = affectionLine(partner('dating'), 'hug', i / 30, first.id);
      expect(next?.id).not.toBe(first.id);
    }
  });

  it('the seed picks any line of the act, the same way each time', () => {
    const pool = AFFECTION_PARTNER_LINES.hug.map((l) => l.id);
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) seen.add(affectionLine(partner('dating'), 'hug', i / 100)!.id);
    expect([...seen].sort()).toEqual([...pool].sort());
    expect(affectionLine(partner('dating'), 'hug', 0.42)).toEqual(affectionLine(partner('dating'), 'hug', 0.42));
  });
});

describe('the voices and clips', () => {
  it('every dateable partner has a Gemini voice; Westbay has none here', () => {
    for (const s of SUITORS) expect(partnerVoice(s.placeId)).toBe(CAST_VOICES[s.placeId]);
    expect(partnerVoice('city-x')).toBeNull();
    expect(partnerVoice('player')).toBeNull();
  });

  it('the clip list is every partner in their voice and each child line in both children voices', () => {
    const clips = affectionClipLines();
    const partnerLines = [...Object.values(AFFECTION_PARTNER_LINES), ...Object.values(AFFECTION_DECLINE_LINES)].flat().length;
    const kidLines = Object.values(AFFECTION_KID_LINES).flat().length;
    const places = new Set(SUITORS.map((s) => s.placeId)).size;
    expect(clips.length).toBe(partnerLines * places + kidLines * 2);
    const refs = clips.map((c) => c.id);
    expect(new Set(refs).size).toBe(refs.length);
    for (const c of clips) expect(c.text.trim()).not.toBe('');
  });
});
