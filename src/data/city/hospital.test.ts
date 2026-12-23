// The four visits to Westbay Hospital after a tumble (./hospital.ts; docs/town.md §28 "A tumble and the hospital").
// Westbay's own line rules (decoding, SAPI, Vietnamese meanings, questions) are city.test.ts's, which reads these too.
import { describe, expect, it } from 'vitest';
import { decode, speakableFor } from '../../core/decoder';
import { LONE_APOSTROPHE, SAPI_MISREAD } from '../../core/decoder/sapiMisread';
import { cityVoice } from '../../core/town/cityVoices';
import { YOU } from '../../core/town/sceneTypes';
import { westbayClipLines } from '../../core/town/westbayLines';
import { HOSPITAL_VISITS, hospitalVisit } from './hospital';

describe('the hospital after a tumble', () => {
  it('four variants, each with Dr Osei and Nell in their own voices, short lines, the advice asked about', () => {
    expect(HOSPITAL_VISITS.map((v) => v.id)).toEqual(['wrist', 'knee', 'head', 'hand', 'fight']);
    expect(cityVoice('osei')).toBeTruthy();
    expect(cityVoice('nell')).toBeTruthy();
    for (const v of HOSPITAL_VISITS) {
      expect(hospitalVisit(v.id)).toBe(v);
      const s = v.scene;
      expect(s.at, v.id).toBe('osei');
      expect(new Set(s.lines.map((l) => l.who)), v.id).toEqual(new Set(['osei', 'nell', YOU]));
      // the doctor first, then the pharmacist: nobody else
      expect(s.lines[0].who).toBe('osei');
      expect(s.lines.at(-1)!.who).toBe('nell');
      expect(s.lines.length, v.id).toBeGreaterThanOrEqual(10);
      expect(s.lines.length, v.id).toBeLessThanOrEqual(12);
      for (const l of s.lines) expect(l.text.split(/\s+/).length, l.text).toBeLessThanOrEqual(13);
      expect(s.questions).toHaveLength(3);
    }
    // never word for word: no line said in two variants
    const texts = HOSPITAL_VISITS.flatMap((v) => [...v.scene.lines.map((l) => l.text), ...v.street.lines.map((l) => l.text)]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it('the passer-by on the street: two short lines that decode and are safe to speak, with a Vietnamese meaning', () => {
    for (const v of HOSPITAL_VISITS) {
      for (const l of v.street.lines) {
        expect(decode(l.text).tokens.length).toBeGreaterThan(0);
        const sent = speakableFor(l.text);
        expect(sent, sent).not.toMatch(SAPI_MISREAD);
        expect(sent, sent).not.toMatch(LONE_APOSTROPHE);
        expect(l.text.split(/\s+/).length, l.text).toBeLessThanOrEqual(10);
        expect(l.vi.trim()).toBe(l.vi);
        expect(l.vi.length).toBeGreaterThan(0);
      }
    }
  });

  it('Osei and Nell are in the clip inventory (city-scenes); the passer-by is not (the browser voice)', () => {
    const lines = westbayClipLines().filter((l) => l.ref.startsWith('cy-hospital-'));
    const spoken = HOSPITAL_VISITS.flatMap((v) => v.scene.lines.filter((l) => l.who !== YOU));
    expect(lines.length).toBe(spoken.length);
    expect(lines.every((l) => l.group === 'city-scenes')).toBe(true);
    // (it reads every line of Westbay: slow on a busy machine)
  }, 60_000);
});
