// A resident of the town is heard in ONE voice, their own (owner, 2026-12-17: "nhân vật cũ phải nói giọng cũ chứ làm ơn
// đừng xài giọng mới"). What used to break it: hard rain (a clip could not be quieter), the bench's gossip and a host's
// word about the learner's story (a name picked at run time, so no clip).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { audioKey } from '../audioKey';
import { GOSSIP_SCENES } from '../../data/gossip';
import { HOST_LINES } from '../../data/gossip/hosts';
import { CITY_EVENT_SCENES } from '../../data/city/events';
import { EVENT_SCENES } from '../../data/scenes/events';
import { OVERHEARD_SCENES } from '../../data/scenes/overheard';
import { createHtmlClipPlayer } from '../audioPlayer';
import { cityCastVoice, cityLineText } from './cityAudio';
import { GOSSIPERS, gossipScene, type LifeStory } from './gossip';
import { _resetAudioManifestForTests, loadAudioManifest } from '../audioManifest';
import { sceneLinePlayback } from './sceneAudio';
import { CAST_VOICES } from './voices';
import { townSceneClipLines } from './townSceneLines';

afterEach(() => {
  _resetAudioManifestForTests(null);
  vi.unstubAllGlobals();
});

describe('a resident keeps their voice', () => {
  it('every line of a resident in a talk, a get-together or a festival is said in their own voice once its clip is made', async () => {
    const keys = townSceneClipLines().map((l) => audioKey('connected', l.text, l.voice));
    _resetAudioManifestForTests(async () => ({ clips: Object.fromEntries(keys.map((k) => [k, { f: `${k}.mp3`, src: 'town-scenes' }])) }));
    await loadAudioManifest();
    let n = 0;
    for (const s of [...OVERHEARD_SCENES, ...EVENT_SCENES, ...CITY_EVENT_SCENES])
      for (const l of s.lines) {
        if (!cityCastVoice(l.who)) continue;
        n++;
        expect(sceneLinePlayback(l, s.level).options.voice, `${s.id} ${l.who}: ${l.text}`).toEqual(CAST_VOICES[l.who]);
      }
    expect(n).toBeGreaterThan(200);
  }, 60_000);

  it("a host's word about the learner's story: in the clip list, the same text at every level", () => {
    const listed = new Set(townSceneClipLines().map((l) => audioKey('connected', l.text, l.voice)));
    for (const l of HOST_LINES) for (const level of [1, 2, 3]) expect(listed.has(audioKey('connected', cityLineText(l, level), cityCastVoice(l.host)!)), l.text).toBe(true);
  });

  it('gossip on a bench is said by neighbours nobody has met, never by a resident', () => {
    for (const g of GOSSIP_SCENES) {
      const s = { id: `${g.kind}-x`, kind: g.kind, who: 'cafe', other: 'friend', role: 'partner', at: 0, until: 9e15 } as unknown as LifeStory;
      for (const l of gossipScene(s, GOSSIP_SCENES, 'male')!.lines) {
        expect(GOSSIPERS).toContain(l.who);
        expect(Object.hasOwn(CAST_VOICES, l.who)).toBe(false);
      }
    }
  });

  it('a clip is turned down for one line and back to full for the next', async () => {
    const made: { volume: number; src: string; fire: (t: string) => void }[] = [];
    class FakeAudio {
      volume = 1;
      src = '';
      private on = new Map<string, Set<() => void>>();
      constructor() {
        made.push(this);
      }
      addEventListener(t: string, f: () => void) {
        this.on.set(t, (this.on.get(t) ?? new Set()).add(f));
      }
      removeEventListener(t: string, f: () => void) {
        this.on.get(t)?.delete(f);
      }
      fire(t: string) {
        for (const f of [...(this.on.get(t) ?? [])]) f();
      }
      play() {
        return Promise.resolve();
      }
      pause() {}
    }
    vi.stubGlobal('Audio', FakeAudio);
    const p = createHtmlClipPlayer();
    const a = p.playUrl('a.mp3', 1, undefined, 0.6);
    expect(made[0].volume).toBe(0.6);
    made[0].fire('ended');
    await a;
    const b = p.playUrl('b.mp3', 1);
    expect(made[0].volume).toBe(1);
    made[0].fire('ended');
    await b;
  });
});
