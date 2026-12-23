import { describe, expect, it } from 'vitest';
import { buildAudioInventory, defaultInventoryContent, isOptionalClip, OPTIONAL_CLIP_SOURCES } from './audioInventory';
import { audioKey } from './audioKey';
import { decode } from './decoder';
import { citationText } from './playback';
import { isSecondVoiceTurn, SECOND_VOICE, secondVoiceIn, STUDY_CLIP_GROUPS } from './studyVoice';
import { checkupClipVoice } from '../data/checkupVoices';
import { POOL_SENTENCES } from '../data/benchmarkPool';
import { PAIR_SETS } from '../data/pairs';
import { SENTENCES } from '../data/sentences';
import { dictationAudio } from '../features/dictation/decodeCache';

const inv = buildAudioInventory(defaultInventoryContent());
const of = (g: string) => inv.clips.filter((c) => c.source === g);

describe('the study part: optional clips', () => {
  it('four groups, made only when asked for, none shared with a required clip', () => {
    for (const g of STUDY_CLIP_GROUPS) {
      expect(OPTIONAL_CLIP_SOURCES).toContain(g);
      expect(of(g).length).toBeGreaterThan(200);
      expect(of(g).every(isOptionalClip)).toBe(true);
    }
  });

  it('"Rõ từng từ" of a missed place: the words in their citation form, never a lone word', () => {
    for (const c of of('study-spots')) {
      expect(c.mode).toBe('careful');
      expect(c.voice).toBeUndefined();
      expect(c.text).toMatch(/\S, \S/);
    }
    const a = decode('Did you get my message last night?').annotations[0];
    expect(inv.clips.some((c) => c.key === audioKey('careful', citationText(a.original)))).toBe(true);
  });

  it('the second voice says exactly what the page plays, in the same mode', () => {
    const s = SENTENCES[0];
    const key = audioKey('connected', dictationAudio(s).connected, SECOND_VOICE);
    expect(of('study-sentences').some((c) => c.key === key)).toBe(true);
    const o = PAIR_SETS[0].items[0].options[0];
    expect(of('study-pairs').some((c) => c.key === audioKey('plain', o, SECOND_VOICE))).toBe(true);
    for (const g of ['study-pairs', 'study-sentences', 'study-phrases']) expect(of(g).every((c) => c.voice === SECOND_VOICE.voice)).toBe(true);
  });

  it('is not a voice the checkup is read in', () => {
    for (const s of POOL_SENTENCES) expect(checkupClipVoice(s.voice)?.voice).not.toBe(SECOND_VOICE.voice);
  });
});

describe('when the second voice speaks', () => {
  const text = 'Turnid off, please.';
  const made = new Map([[audioKey('connected', text, SECOND_VOICE), 'x.mp3']]);
  it('every other time a card comes back, never the first', () => {
    expect([0, 1, 2, 3, 4].map(isSecondVoiceTurn)).toEqual([false, true, false, true, false]);
    expect(isSecondVoiceTurn(NaN)).toBe(false);
  });
  it('only from a clip that was made', () => {
    expect(secondVoiceIn(made, 'clips', 'connected', text, true)).toBe(SECOND_VOICE);
    expect(secondVoiceIn(new Map(), 'clips', 'connected', text, true)).toBeUndefined();
    expect(secondVoiceIn(null, 'clips', 'connected', text, true)).toBeUndefined();
    expect(secondVoiceIn(made, 'clips', 'careful', text, true)).toBeUndefined();
    expect(secondVoiceIn(made, 'browser', 'connected', text, true)).toBeUndefined();
    expect(secondVoiceIn(made, 'clips', 'connected', text, false)).toBeUndefined();
  });
});
