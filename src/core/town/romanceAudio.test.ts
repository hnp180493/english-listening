import { describe, expect, it } from 'vitest';
import { KID_VOICES, PLAYER_FEMALE, romanceAudioText, romancePlayback, romanceVoice } from './romanceAudio';
import { CAST_VOICES } from './voices';
import { KID_LINES, SUITORS } from '../../data/romance';
import { CITY_SUITORS } from '../../data/city/romance';
import { CITY_EVENT_SCENES } from '../../data/city/events';
import { everyLine } from './romanceBranch';
import { suitorScenes } from './romanceTypes';
import { townSceneClipLines } from './townSceneLines';

describe('who says a scene line (owner: "mỗi người nên một giọng")', () => {
  it('the courted in their own voice, the learner by who they court, a child by their sex, narration silent', () => {
    expect(romanceVoice('them', { placeId: 'cafe' })).toBe(CAST_VOICES.cafe);
    expect(romanceVoice('you', { placeId: 'cafe' })).toBe(CAST_VOICES.player);
    expect(romanceVoice('you', { placeId: 'square' })).toBe(PLAYER_FEMALE);
    expect(romanceVoice('kid', { placeId: 'square', kid: 'boy' })).toBe(KID_VOICES.boy);
    expect(romanceVoice('narr', { placeId: 'cafe' })).toBeNull();
    // every voice is a distinct Gemini voice from the residents'
    const used = new Set(Object.values(CAST_VOICES).map((v) => v.voice));
    for (const v of [PLAYER_FEMALE, KID_VOICES.boy, KID_VOICES.girl]) expect(used.has(v.voice), v.voice).toBe(false);
  });

  it('a name called out at the start or the end is left out of the clip; one in the middle has no clip', () => {
    expect(romanceAudioText('{name}, the first day you came in, you ordered an iced latte.')).toBe('The first day you came in, you ordered an iced latte.');
    expect(romanceAudioText('I love you, {name}.')).toBe('I love you.');
    expect(romanceAudioText('Good night, {kid}!')).toBe('Good night!');
    expect(romanceAudioText('Well, {name}, here we are.')).toBe('Well, here we are.');
    expect(romanceAudioText('Tell {kid} I said hi.')).toBeNull();
    expect(romanceAudioText('{name}!')).toBeNull();
    expect(romanceAudioText('See you tomorrow.')).toBe('See you tomorrow.');
  });

  it('a name called out at the start or the end of ANY sentence of the line is left out', () => {
    expect(romanceAudioText("We're closed, {name}. And Max is picking me up soon.")).toBe("We're closed. And Max is picking me up soon.");
    expect(romanceAudioText('A little box? {name}, did you do this?')).toBe('A little box? Did you do this?');
    expect(romanceAudioText('Oh my gosh. {name}... yes! Yes, yes, yes!')).toBe('Oh my gosh. Yes! Yes, yes, yes!');
    expect(romanceAudioText('Is that a ring? {name}?')).toBe('Is that a ring?');
    // a name that is no call is needed: no half sentence ("Look at!", "'s first year")
    expect(romanceAudioText('Look at {kid}!')).toBeNull();
    expect(romanceAudioText("{kid}'s first year.")).toBeNull();
  });

  it('every spoken line of every courtship, family and Westbay scene can have a clip: none dropped without a word', () => {
    const scenes = [...SUITORS, ...CITY_SUITORS].flatMap((s) => suitorScenes(s)).concat(KID_LINES.baby, KID_LINES.toddler, KID_LINES.child);
    const bad = scenes.flatMap((s) => everyLine(s)).filter(({ line }) => line.en && line.who !== 'narr' && line.en.replace(/\{(name|kid)\}/g, '').match(/\p{L}/u) && romanceAudioText(line.en) === null);
    expect(bad.map((b) => b.line.en)).toEqual([]);
  });

  it('a town resident heard in a Westbay romance or festival is in the clip list, in their own voice', () => {
    const said = new Set(townSceneClipLines().map((l) => `${l.voice.voice}|${l.text}`));
    for (const s of CITY_SUITORS) {
      for (const scene of suitorScenes(s)) {
        for (const { line } of everyLine(scene)) {
          if (line.who !== 'other' || !line.as || !line.en || !Object.hasOwn(CAST_VOICES, line.as)) continue;
          expect(said.has(`${CAST_VOICES[line.as].voice}|${romanceAudioText(line.en)}`), line.en).toBe(true);
        }
      }
    }
    expect(townSceneClipLines().some((l) => l.ref.startsWith(CITY_EVENT_SCENES[2].id))).toBe(true);
  });

  it('the playback falls back to the line as shown', () => {
    const p = romancePlayback({ who: 'them', en: 'Hi, {name}.' }, { placeId: 'park' }, 'Hi, Lan.')!;
    expect(p).toEqual({ clip: 'Hi.', fallback: 'Hi, Lan.', mode: 'connected', voice: CAST_VOICES.park });
    expect(romancePlayback({ who: 'narr', vi: 'x' } as never, { placeId: 'park' }, '')).toBeNull();
  });
});
