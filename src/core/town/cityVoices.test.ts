// Westbay's voices (owner, 2026-11-30: "không có clips thì dùng giọng trình duyệt, có thì dùng giọng gemini"), checked
// on the real content: everybody of the city has a Gemini voice of their sex; two people who speak in the same scene,
// job or drama scene never share one, nor somebody of the city with a town resident they speak with, nor any two the
// learner can date at once (the group scene); a forged line is clipped in the voice it pretends to be; a line plays
// its clip only when it is shipped and the learner wants the clips, else the browser's voice it always had.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_VOICES } from '../ai/defaults';
import { audioKey } from '../audioKey';
import { _resetAudioManifestForTests, loadAudioManifest } from '../audioManifest';
import { buildAudioInventory, defaultInventoryContent, isOptionalClip } from '../audioInventory';
import { CITY_CHAPTERS, CITY_OUTINGS, CITY_SCENES } from '../../data/city';
import { CITY_EVENT_SCENES } from '../../data/city/events';
import { CITY_OVERHEARD } from '../../data/city/overheard';
import { CITY_JOBS } from '../../data/city/jobs';
import { DRAMA_PACKS, packScenes, REGISTRY_FILE } from '../../data/romance/drama';
import { CITY_SUITORS } from '../../data/city/romance';
import { SUITORS } from '../../data/romance';
import { RIDE_SCENES } from '../../data/scenes/rides';
import { RADIO_SCENES } from '../../data/scenes/radio';
import { RADIO_CALLS } from '../../data/scenes/radioCalls';
import { PIRATE_SEGMENTS } from '../../data/scenes/pirate';
import { CITY_PEOPLE } from './cityPeople';
import { SCENE_VOICES } from './sceneTypes';
import { CAST_VOICES } from './voices';
import { anonVoice, CITY_VOICES, cityVoice, westbaySpeakVoice } from './cityVoices';
import { westbayClipLines, westbayLineCount } from './westbayLines';
import { dramaSpeaker } from './dramaAudio';
import { suitorScenes } from './romanceTypes';
import { everyLine } from './romanceBranch';

/** Westbay people heard apart by their delivery and accent though their Gemini voice is somebody else's (owner, 2026-12-10). */
const BY_DELIVERY = new Set(['priya']);
const IGNORE = new Set(['you', 'player', 'partner', 'kid', 'sam-fake', 'tom-fake']);
const voiceOf = (who: string): string | null => (Object.hasOwn(CAST_VOICES, who) ? CAST_VOICES[who].voice : (cityVoice(who)?.voice ?? null));

/** Every group of people who speak together, from the content. */
function units(): [string, string[]][] {
  const out: [string, string[]][] = [];
  const add = (id: string, whos: string[]) => out.push([id, [...new Set(whos.filter((w) => !IGNORE.has(w)))]]);
  for (const s of [...CITY_SCENES, ...CITY_CHAPTERS, ...CITY_OUTINGS, ...CITY_EVENT_SCENES, ...CITY_OVERHEARD, ...RIDE_SCENES, ...RADIO_SCENES, ...RADIO_CALLS, ...PIRATE_SEGMENTS]) add(s.id, s.lines.map((l) => l.who));
  // (a forged line says the words of the one it pretends to be, in their voice: not a second speaker)
  for (const j of CITY_JOBS) add(j.id, j.lines.filter((l) => !l.as).map((l) => l.who));
  for (const p of DRAMA_PACKS) for (const sc of packScenes(p)) add(sc.id, sc.lines.map((l) => l.speaker ?? dramaSpeaker(l.who, sc, p.who)));
  add(REGISTRY_FILE.id, REGISTRY_FILE.lines.map((l) => l.speaker ?? dramaSpeaker(l.who, REGISTRY_FILE, 'penrose')));
  // the ones a learner may date at once (M5's group scene): all of one sex, town and Westbay together
  // a Westbay courtship scene: the one courted and whoever else speaks in it ('other')
  for (const s of CITY_SUITORS) for (const sc of suitorScenes(s)) add(sc.id, [s.placeId, ...everyLine(sc).flatMap(({ line }) => (line.who === 'other' && line.as ? [line.as] : []))]);
  for (const g of ['male', 'female'] as const) add(`date-${g}`, [...SUITORS, ...CITY_SUITORS].filter((s) => s.courtedBy === g).map((s) => s.placeId));
  return out;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFileSync } = await nodeModule('node:fs');

/** Westbay people whose every fixed line ships as a Kokoro clip (`eng: 'kokoro'` in public/audio/manifest.json). */
function kokoroPeople(): Set<string> {
  const raw = JSON.parse(readFileSync(new URL('../../../public/audio/manifest.json', import.meta.url), 'utf8')) as { clips: Record<string, unknown> };
  const fp = (v: { voice: string; accent?: string }) => `${v.voice}|${v.accent ?? ''}`;
  const allKokoro = new Map<string, boolean>();
  for (const l of westbayClipLines()) {
    const e = raw.clips[audioKey('connected', l.text, l.voice)];
    const k = !!e && typeof e === 'object' && (e as { eng?: string }).eng === 'kokoro';
    allKokoro.set(fp(l.voice), (allKokoro.get(fp(l.voice)) ?? true) && k);
  }
  return new Set(Object.entries(CITY_VOICES).filter(([, v]) => allKokoro.get(fp(v)) === true).map(([id]) => id));
}

let map: Map<string, string>;
beforeEach(() => {
  map = new Map();
  const storage = {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
  vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {} });
});
afterEach(() => {
  vi.unstubAllGlobals();
  _resetAudioManifestForTests(null);
});

describe("Westbay's voices", () => {
  it('everybody of the city and every voice only heard there: a Gemini voice of their sex (never Kore, the app’s)', () => {
    const names = new Set<string>(GEMINI_VOICES);
    for (const p of CITY_PEOPLE) {
      const v = cityVoice(p.id);
      expect(v, p.id).toBeTruthy();
      expect(v!.gender, p.id).toBe(p.gender);
    }
    for (const [id, s] of Object.entries(SCENE_VOICES)) {
      // (the neighbours who gossip on a bench have no clips: their lines hold a name picked at run time)
      if ((id.startsWith('scanner') || id.startsWith('neighbour')) && !cityVoice(id)) continue;
      expect(cityVoice(id)?.gender, id).toBe(s.gender);
    }
    for (const [id, v] of Object.entries(CITY_VOICES)) {
      expect(names.has(v.voice), `${id} ${v.voice}`).toBe(true);
      expect(v.voice, id).not.toBe('Kore');
      expect(v.accent, id).toBeTruthy();
    }
  });

  it('nobody shares a voice with somebody they speak with (Westbay with Westbay, Westbay with the town), nor two who can be dated at once', () => {
    // a Westbay person whose every line ships as a Kokoro clip (docs/audio.md "Kokoro clips") is heard in a Kokoro voice
    // of their own, not in the Gemini voice their key still names; one whose note gives a delivery and an accent of their
    // own is heard apart from the others in that voice (owner, 2026-12-10: Priya, Gemini Achernar like Lily, brisk and
    // mid-low with a light British accent)
    const kokoro = kokoroPeople();
    const heard = (who: string) => (kokoro.has(who) ? `kokoro:${who}` : BY_DELIVERY.has(who) ? `${voiceOf(who)}:${who}` : voiceOf(who));
    const clash: string[] = [];
    for (const [id, whos] of units()) {
      for (const a of whos)
        for (const b of whos) {
          if (a >= b || (Object.hasOwn(CAST_VOICES, a) && Object.hasOwn(CAST_VOICES, b))) continue;
          const va = heard(a);
          if (va && va === heard(b)) clash.push(`${id}: ${a} / ${b} (${va})`);
        }
    }
    expect(kokoro.has('priya'), 'Priya moved to Gemini').toBe(false);
    expect(CITY_VOICES.priya).toMatchObject({ voice: 'Achernar', gender: 'female' });
    expect(CITY_VOICES.priya.accent).toMatch(/mid-low.*light British accent$/);
    expect(clash).toEqual([]);
    // the first test here to read every Westbay line: ~16,500 lines decoded once (half of them the scanner's), 2 to 3 s
    // on an idle machine and more in a full run. It measures the content, not the speed.
  }, 60_000);

  it('a forged line is clipped in the voice of the one it pretends to be', () => {
    const lines = new Map(westbayClipLines().map((l) => [l.ref, l]));
    const forged = CITY_JOBS.flatMap((j) => j.lines.filter((l) => l.as));
    expect(forged.length).toBeGreaterThan(3);
    for (const l of forged) {
      const clip = lines.get(l.id);
      if (Object.hasOwn(CAST_VOICES, l.who)) expect(clip, l.id).toBeUndefined(); // a resident's: the town's clip
      else expect(clip?.voice.voice, l.id).toBe(cityVoice(l.who)?.voice);
    }
    expect(cityVoice('sam-fake')).toEqual(CAST_VOICES.station);
    expect(cityVoice('tom-fake')).toEqual(CAST_VOICES.board);
  });

  it('a caller or a customer keeps one voice of their sex', () => {
    expect(anonVoice('dc-3', 'female', 'mumbling')).toEqual(anonVoice('dc-3', 'female', 'mumbling'));
    expect(anonVoice('dc-3', 'male').gender).toBe('male');
    expect(anonVoice('dc-3', 'female', 'hurried').accent).toMatch(/hurried/);
  });
});

describe('the clip groups', () => {
  it('every fixed Westbay line is in the inventory, connected, in its optional group; nothing with a blank to fill', () => {
    const inv = buildAudioInventory(defaultInventoryContent());
    const byKey = new Map(inv.clips.map((c) => [c.key, c]));
    const lines = westbayClipLines();
    expect(lines.length).toBeGreaterThan(5000);
    for (const l of lines) {
      expect(l.text, l.ref).not.toMatch(/\{\w*\}/);
      const c = byKey.get(audioKey('connected', l.text, l.voice));
      expect(c, l.ref).toBeTruthy();
      expect(c!.sources.includes(l.group) || c!.sources.includes('town'), l.ref).toBe(true);
    }
    // the town's own clips are required as before; Westbay's are optional
    expect(inv.clips.filter((c) => c.source === 'town').every((c) => !isOptionalClip(c))).toBe(true);
    expect(inv.clips.filter((c) => c.source.startsWith('city-')).every((c) => isOptionalClip(c))).toBe(true);
    // the count the city's setting shows: one per text and voice, about the inventory's
    const optional = inv.clips.filter((c) => isOptionalClip(c) && (c.sources ?? [c.source]).some((x) => x.startsWith('city-'))).length;
    expect(Math.abs(westbayLineCount() - optional)).toBeLessThan(optional * 0.05);
  }, 60_000);
});

describe('what plays', () => {
  const clip = cityVoice('rico')!;
  const browser = { voice: 'scene-rico', gender: 'male' as const };
  const text = 'Hey, you are Sam’s friend, right?';
  const withManifest = async (keys: string[]) => {
    _resetAudioManifestForTests(async () => ({ clips: Object.fromEntries(keys.map((k) => [k, { f: `${k}.mp3`, src: 'city-scenes' }])) }));
    return loadAudioManifest();
  };

  it('a shipped clip plays; a line without one, the browser choice or Cài đặt’s browser voice: the browser', async () => {
    vi.resetModules();
    const voices = await import('./cityVoices');
    const ui = await import('../../features/town/townUi');
    const settings = await import('../settings');
    const manifest = await import('../audioManifest');
    manifest._resetAudioManifestForTests(async () => ({ clips: { [audioKey('connected', text, clip)]: { f: 'a.mp3', src: 'city-scenes' } } }));
    expect(manifest.manifestClipsFrom((await manifest.loadAudioManifest())!, ['city-scenes'])).toBe(1);
    expect(voices.westbaySpeakVoice(clip, text, browser)).toEqual(clip);
    expect(voices.westbaySpeakVoice(clip, 'Something else entirely.', browser)).toEqual(browser);
    ui.setTownUi({ cityVoice: 'browser' });
    expect(voices.westbaySpeakVoice(clip, text, browser)).toEqual(browser);
    ui.setTownUi({ cityVoice: 'gemini' });
    settings.updateSettings({ voiceEngine: 'browser' });
    expect(voices.westbaySpeakVoice(clip, text, browser)).toEqual(browser);
    settings.updateSettings({ voiceEngine: 'clips' });
    expect(voices.westbaySpeakVoice(clip, text, browser)).toEqual(clip);
    manifest._resetAudioManifestForTests(null);
  });

  it('with no clip shipped (today): every Westbay line is the browser’s, exactly as before', async () => {
    await withManifest([]);
    expect(westbaySpeakVoice(clip, text, browser)).toEqual(browser);
  });
});
