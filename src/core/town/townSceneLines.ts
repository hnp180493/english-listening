// The lines the TOWN's residents say in the "cảnh nghe" (benches, the evening get-togethers: data/scenes/overheard.ts,
// events.ts), in Westbay's festivals, overheard talks and rides, and as somebody else in a Westbay partner's courtship
// (both were left out until 2026-12-16: heard in the browser's voice and counted nowhere), in the one optional clip group `town-scenes` (owner, 2026-12-15: "làm giọng gemini đi", reversing the
// browser-voice-only rule of 2026-11-25). Each resident speaks in their own Gemini voice and accent note of
// ./voices CAST_VOICES, exactly as in their episodes; a speaker with no resident voice (a heard-only voice, the
// learner) stays the browser's. Not here: Bay FM and its callers (Westbay's: ./westbayLines city-radio), the careful
// "Rõ từng từ" version (always the browser's). Made on request like Westbay's groups: `--source town-scenes`.

import { EVENT_SCENES } from '../../data/scenes/events';
import { OVERHEARD_SCENES } from '../../data/scenes/overheard';
import { CITY_EVENT_SCENES } from '../../data/city/events';
import { CITY_OVERHEARD } from '../../data/city/overheard';
import { CITY_SUITORS } from '../../data/city/romance';
import { RIDE_SCENES } from '../../data/scenes/rides';
import { HOST_LINES } from '../../data/gossip/hosts';
import { cityCastVoice, cityLineText } from './cityAudio';
import { romanceAudioText } from './romanceAudio';
import { everyLine } from './romanceBranch';
import { suitorScenes } from './romanceTypes';
import type { CastVoice } from './voices';

export const TOWN_SCENE_GROUP = 'town-scenes' as const;

export interface TownSceneClipLine {
  group: typeof TOWN_SCENE_GROUP;
  /** `<scene>-<n>`. */
  ref: string;
  /** What the clip says: exactly what sceneLinePlayback sends (connected). */
  text: string;
  voice: CastVoice;
}

let cache: TownSceneClipLine[] | null = null;

/** Every fixed line a town resident says in an overheard talk or an evening event (built once: decodes each line). */
export function townSceneClipLines(): readonly TownSceneClipLine[] {
  if (!cache) {
    cache = [];
    for (const s of [...OVERHEARD_SCENES, ...EVENT_SCENES, ...CITY_EVENT_SCENES, ...CITY_OVERHEARD, ...RIDE_SCENES]) {
      s.lines.forEach((line, i) => {
        const voice = cityCastVoice(line.who);
        const text = cityLineText(line, s.level);
        if (voice && /[\p{L}\p{N}]/u.test(text)) cache!.push({ group: TOWN_SCENE_GROUP, ref: `${s.id}-${i + 1}`, text, voice });
      });
    }
    // what a get-together's host says about the learner's story (core/town/gossipStore.ts withHostLine)
    for (const l of HOST_LINES) {
      const voice = cityCastVoice(l.host);
      if (voice) cache.push({ group: TOWN_SCENE_GROUP, ref: `host-${l.host}-${l.kind}`, text: cityLineText(l, 1), voice });
    }
    for (const s of CITY_SUITORS) {
      for (const scene of suitorScenes(s)) {
        for (const { line, ref } of everyLine(scene)) {
          const voice = line.who === 'other' && line.as && !line.careful ? cityCastVoice(line.as) : null;
          const text = voice && line.en ? romanceAudioText(line.en) : null;
          if (voice && text) cache.push({ group: TOWN_SCENE_GROUP, ref, text, voice });
        }
      }
    }
  }
  return cache;
}
