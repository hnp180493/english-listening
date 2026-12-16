// A town resident's line in an overheard talk or an evening event plays their own Gemini clip when it is made, else
// the browser voice; Westbay's lines are unchanged (owner, 2026-12-15).
import { afterEach, describe, expect, it } from 'vitest';
import { audioKey } from '../audioKey';
import { _resetAudioManifestForTests, loadAudioManifest } from '../audioManifest';
import { buildAudioInventory, defaultInventoryContent, isOptionalClip, OPTIONAL_CLIP_SOURCES } from '../audioInventory';
import { updateSettings } from '../settings';
import { EVENT_SCENES } from '../../data/scenes/events';
import { OVERHEARD_SCENES } from '../../data/scenes/overheard';
import { RADIO_SCENES } from '../../data/scenes/radio';
import { sceneLinePlayback } from './sceneAudio';
import { CAST_VOICES } from './voices';
import { cityVoice } from './cityVoices';
import { townSceneClipLines } from './townSceneLines';

const lines = townSceneClipLines();

afterEach(() => {
  _resetAudioManifestForTests(null);
  updateSettings({ voiceEngine: 'clips' });
});

describe('the town-scenes inventory group', () => {
  it('is optional, and lists every resident line of the overheard talks and evening events, in their own voice', () => {
    expect(OPTIONAL_CLIP_SOURCES).toContain('town-scenes');
    const expected = [...OVERHEARD_SCENES, ...EVENT_SCENES].flatMap((s) => s.lines.filter((l) => Object.hasOwn(CAST_VOICES, l.who) && l.who !== 'player'));
    // (Westbay's festivals and courtships have residents' lines too: romanceAudio.test.ts)
    const town = new Set([...OVERHEARD_SCENES, ...EVENT_SCENES].map((x) => x.id));
    expect(lines.filter((l) => town.has(l.ref.replace(/-\d+$/, ''))).length).toBe(expected.length);
    expect(lines.length).toBeGreaterThan(expected.length);
    expect(lines.length).toBeGreaterThan(100);
    expect(lines.every((l) => l.group === 'town-scenes' && l.text.length > 0)).toBe(true);
    const inv = buildAudioInventory(defaultInventoryContent());
    const mine = inv.clips.filter((c) => c.refs.some((r) => r.startsWith('town-scenes:')));
    expect(mine.length).toBeGreaterThan(100);
    expect(mine.every((c) => c.sources.every((x) => x === 'town-scenes' || x.startsWith('city-')))).toBe(true);
    expect(inv.clips.filter((c) => c.source === 'town-scenes').every(isOptionalClip)).toBe(true);
    const first = lines[0];
    expect(mine.some((c) => c.key === audioKey('connected', first.text, first.voice))).toBe(true);
    // (the whole inventory is built: seconds on a busy CI runner, where 5 s timed out on 2026-12-15)
  }, 60_000);

  it('has no radio line (Bay FM is Westbay’s) and no Westbay speaker', () => {
    const radio = new Set(RADIO_SCENES.flatMap((s) => s.lines.map((l) => l.text)));
    const cast = Object.values(CAST_VOICES);
    for (const l of lines) expect(cast).toContainEqual(l.voice);
    expect(lines.some((l) => radio.has(l.text))).toBe(false);
  });
});

describe('what plays', () => {
  const scene = OVERHEARD_SCENES[0];
  const line = scene.lines[0];
  const entry = lines.find((l) => l.ref === `${scene.id}-1`)!;
  const withManifest = async (keys: string[]) => {
    _resetAudioManifestForTests(async () => ({ clips: Object.fromEntries(keys.map((k) => [k, { f: `${k}.mp3`, src: 'town-scenes' }])) }));
    await loadAudioManifest();
  };

  it('a resident’s line with a shipped clip plays their Gemini voice, browserOnly', async () => {
    await withManifest([audioKey('connected', entry.text, entry.voice)]);
    const p = sceneLinePlayback(line, scene.level);
    expect(p.text).toBe(entry.text);
    expect(p.options.voice).toEqual(entry.voice);
    expect(p.options).toMatchObject({ mode: 'connected', browserOnly: true });
  });

  it('without a clip: the browser voice; the careful version and Cài đặt’s browser voice too', async () => {
    await withManifest([]);
    expect(sceneLinePlayback(line, scene.level).options.voice?.voice).toBe(`scene-${line.who}`);
    await withManifest([audioKey('connected', entry.text, entry.voice)]);
    expect(sceneLinePlayback(line, scene.level, true).options.voice?.voice).toBe(`scene-${line.who}`);
    updateSettings({ voiceEngine: 'browser' });
    expect(sceneLinePlayback(line, scene.level).options.voice?.voice).toBe(`scene-${line.who}`);
  });

  it('a Westbay line is unchanged: its clip is looked up under its own voice, a heard-only speaker stays browser', async () => {
    const marcus = RADIO_SCENES[0].lines[0];
    await withManifest([]);
    expect(sceneLinePlayback(marcus, 2).options.voice).toEqual({ voice: 'scene-marcus', gender: 'male' });
    const text = sceneLinePlayback(marcus, 2).text;
    await withManifest([audioKey('connected', text, cityVoice('marcus')!)]);
    expect(sceneLinePlayback(marcus, 2).options.voice).toEqual(cityVoice('marcus'));
  });
});
