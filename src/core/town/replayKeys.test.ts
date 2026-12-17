// A line heard again (an episode re-listened, its Ôn tập card, the tape player, a courtship scene replayed or its
// Kỷ niệm card) must find the same shipped clip as the first hearing: the same text, mode and speaker, which is a key
// the audio inventory makes (core/audioInventory → the generated clips). Owner, 2026-12-10: "lily luyện tập lại sao tao
// nghe không giống ban đầu". A key outside the inventory has no clip and plays the browser's voice instead.

import { beforeAll, describe, expect, it } from 'vitest';
import { audioKey, clipVoiceId, type AudioClipMode } from '../audioKey';
import { buildAudioInventory } from '../audioInventory';
import { connectedText, dictationRate } from '../playback';
import { TOWN_STORIES } from '../../data/townStories';
import { SUITORS } from '../../data/romance';
import { createResolver, talkVoice } from '../../features/review/resolve';
import { dictationAudio, safeDecode } from '../../features/dictation/decodeCache';
import { playbackFor } from '../../features/dictation/usePlayer';
import { storyItems } from '../../features/town/episodeModel';
import { tapeLine } from '../../features/town/hideout/tape';
import type { CardId } from '../review/types';
import { allChatLineIds, chatLineById } from './chatLines';
import { romancePlayback } from './romanceAudio';
import { everyLine } from './romanceBranch';
import { suitorScenes } from './romanceTypes';
import type { TownEpisodeTurn } from './store';
import { lineForms } from './storyLines';
import { CAST_VOICES, type CastVoice } from './voices';
import { maxOthers } from './maxDrama';

let keys: Set<string>;
beforeAll(() => {
  keys = new Set(buildAudioInventory().clips.map((c) => c.key));
}, 60_000);

const key = (mode: AudioClipMode, text: string, voice: CastVoice | { voice: string; accent?: string } | null | undefined) => audioKey(mode, text, voice);
const misses = (list: readonly { k: string; what: string }[]) => list.filter((x) => !keys.has(x.k)).map((x) => x.what);

// Lily's every line, and a few of every other resident's (the whole town takes too long for one test)
const PLACES = [...new Set(TOWN_STORIES.map((e) => e.placeId))];
const episodes = PLACES.flatMap((p) => {
  const of = TOWN_STORIES.filter((e) => e.placeId === p);
  return p === 'park' ? of : of.slice(0, 1);
});
const chatIds = (() => {
  const seen = new Map<string, number>();
  return allChatLineIds().filter((id) => {
    const place = chatLineById(id)?.placeId ?? '';
    const n = seen.get(place) ?? 0;
    seen.set(place, n + 1);
    return place === 'park' || n < 3;
  });
})();

describe('a town line heard again plays the clip it was first heard with', () => {
  it('an episode (first listen and re-listen), its Ôn tập card and the tape: one clip, one speed', () => {
    const r = createResolver({ customs: [], media: [] });
    const out: { k: string; what: string }[] = [];
    let n = 0;
    for (const ep of episodes) {
      for (const base of ep.lines) {
        for (const form of lineForms(base)) {
          // the town: the whole exchange and each line (features/town/useStoryPass, useLinePlayer), new or re-listen
          const turn = { line: { id: form.id, text: form.text, vi: form.vi, level: ep.level, ...(form.say ? { say: form.say } : {}) }, who: form.who, speaker: '', base: base.id, pick: null } as TownEpisodeTurn;
          const [item] = storyItems(ep, [turn]);
          const first = playbackFor('normal', item.audio, 1);
          const firstCareful = playbackFor('careful', item.audio, 1);
          out.push({ k: key('connected', first.text, item.voice), what: `episode ${form.id}` }, { k: key('careful', firstCareful.text, item.voice), what: `episode careful ${form.id}` });

          // Ôn tập (features/review/items/DictItem → dictation Exercise): the same text, voice and speed
          const card = r.resolve(`talk:${form.id}` as CardId);
          expect(card?.kind, form.id).toBe('talk');
          if (card?.kind !== 'talk') continue;
          const voice = talkVoice(card);
          const audio = dictationAudio(card.sentence);
          const again = playbackFor('normal', audio, 1);
          expect(clipVoiceId(voice), form.id).toBe(clipVoiceId(item.voice));
          expect(key('connected', again.text, voice), form.id).toBe(key('connected', first.text, item.voice));
          expect(key('careful', playbackFor('careful', audio, 1).text, voice), form.id).toBe(key('careful', firstCareful.text, item.voice));
          expect(again.rate, form.id).toBe(first.rate);

          // the tape player (features/town/hideout TapeItem → ListenPair connectedPlan), at the town's speed
          const tape = tapeLine({ ref: form.id, added: 0, due: 0 });
          expect(tape, form.id).not.toBeNull();
          if (!tape) continue;
          expect(key('connected', connectedText(tape.text, safeDecode(tape.text), tape.say), tape.voice), form.id).toBe(key('connected', first.text, item.voice));
          expect(dictationRate(1, tape.level), form.id).toBe(first.rate);
          n++;
        }
      }
    }
    expect(n).toBeGreaterThan(100);
    expect(misses(out)).toEqual([]);
  }, 60_000);

  it('a quick chat or street talk line, in the town and in Ôn tập', () => {
    const r = createResolver({ customs: [], media: [] });
    const out: { k: string; what: string }[] = [];
    for (const id of chatIds) {
      const hit = chatLineById(id)!;
      // the town (features/town/Conversation: the resident's own voice, dictationAudio of the line)
      const voice = CAST_VOICES[hit.placeId];
      const first = playbackFor('normal', dictationAudio(hit.line), 1);
      out.push({ k: key('connected', first.text, voice), what: `chat ${id}` });
      const card = r.resolve(`talk:${id}` as CardId);
      if (card?.kind !== 'talk') throw new Error(id);
      const again = playbackFor('normal', dictationAudio(card.sentence), 1);
      expect(key('connected', again.text, talkVoice(card)), id).toBe(key('connected', first.text, voice));
      expect(again.rate, id).toBe(first.rate);
      const tape = tapeLine({ ref: id, added: 0, due: 0 })!;
      expect(dictationRate(1, tape.level), id).toBe(first.rate);
    }
    expect(chatIds.some((id) => chatLineById(id)?.placeId === 'park')).toBe(true);
    expect(misses(out)).toEqual([]);
  }, 60_000);

  it('a courtship scene and its Kỷ niệm card: every line, its careful re-say too', () => {
    const out: { k: string; what: string }[] = [];
    let careful = 0;
    for (const s of SUITORS) {
      for (const scene of suitorScenes(s)) {
        for (const { line, ref } of everyLine(scene)) {
          // features/town/romance/StoryChat and features/town/cg/MemoriesPanel both play romancePlayback's mode
          // (Max's drama: a line with {other} is one clip per name)
          for (const other of line.en?.includes('{other}') ? maxOthers() : [undefined]) {
            const p = romancePlayback(line, { placeId: s.placeId, ...(other ? { other } : {}) }, line.en ?? '');
            if (!p?.clip || !Object.hasOwn(CAST_VOICES, s.placeId)) continue;
            if (line.who === 'kid') continue; // a child's line needs the child's sex (scenes with a kid: the inventory's own test)
            expect(p.mode, ref).toBe(line.careful ? 'careful' : 'connected');
            if (line.careful) careful++;
            out.push({ k: key(p.mode, p.clip, p.voice), what: `${ref} (${p.mode})` });
          }
        }
      }
    }
    // Zoe's key lines said again clearly (data/romance/cinema): Kỷ niệm played them as connected, a clip nobody makes
    expect(careful).toBeGreaterThan(0);
    expect(misses(out)).toEqual([]);
  }, 60_000);
});
