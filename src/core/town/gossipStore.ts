// IO of "the town knows" (./gossip.ts, docs/marriage-plan.md §5 M2): reads the stored book (KEYS.townLife, parsed by
// ./life as ./lifeStore does, without pulling the courtship's code in) and the scenes overheard lately (town-progress's
// daily sets `heard`), and hands the town's pages a line, a scene or a news item, or null. Nothing is written here.

import { audioKey } from '../audioKey';
import { hasShippedClip, peekAudioManifest } from '../audioManifest';
import { KEYS, loadJSON } from '../storage';
import { cityCastVoice, cityLineText } from './cityAudio';
import { parseTownLife, type TownLife } from './life';
import { benchStory, gossipScene, hostLine, lifeGreeting, radioItem, radioStories, streetLifeLine, type LifeGreeting } from './gossip';
import { breakupGreeting, type BreakupGreeting } from './breakup';
import { liveMaxClock } from './maxClock';
import { maxGreeting, type MaxGreeting } from './maxDrama';
import { queueRadioNews } from './radioNews';
import type { ListenScene } from './sceneTypes';
import { loadTownProgress } from './store';
import { scenesHeard } from './worldStore';
import { GOSSIP_SCENES, HOST_LINES, LIFE_GREETINGS, RADIO_LIFE, STREET_LIFE } from '../../data/gossip';

function lifeNow(): TownLife {
  return parseTownLife(loadJSON<unknown>(KEYS.townLife, null));
}

const genderOf = (life: TownLife): 'male' | 'female' => (life.profile?.gender === 'female' ? 'female' : 'male');
const heardLately = (): Set<string> => new Set(scenesHeard(loadTownProgress()));

/** The gossip a town bench plays now (the newest story of the learner's not overheard lately), or null. */
export function benchGossip(now: number = Date.now(), recent: ReadonlySet<string> = heardLately()): ListenScene | null {
  const life = lifeNow();
  const s = benchStory(life, now, recent);
  return s ? gossipScene(s, GOSSIP_SCENES, genderOf(life)) : null;
}

/**
 * This week's get-together with its host's line about the learner's story first, when there is one AND its clip is made:
 * the host is never heard in another voice than their own (owner, 2026-12-17), so a line without its clip is not said.
 */
export function withHostLine(scene: ListenScene | null, host: string, now: number = Date.now()): ListenScene | null {
  if (!scene) return null;
  const life = lifeNow();
  const line = hostLine(host, life, now, HOST_LINES, genderOf(life));
  const voice = line && cityCastVoice(line.who);
  const manifest = peekAudioManifest();
  if (!line || !voice || !manifest || !hasShippedClip(manifest, audioKey('connected', cityLineText(line, scene.level), voice))) return scene;
  return { ...scene, lines: [line, ...scene.lines] };
}

/** The line before a street talk with a friend or relative of the learner's partner or ex, or null. */
export function streetLifeNow(placeId: string, now: number = Date.now(), seed = 0): string | null {
  return streetLifeLine(placeId, lifeNow(), now, STREET_LIFE, heardLately(), seed);
}

/** A life greeting is news: said at most this many times on this browser (then the usual greetings). */
export const LIFE_GREETING_PLAYS = 2;

/** The greeting a resident says about the learner's life now (`plays`: how often this browser said it), or null. */
export function lifeGreetingNow(placeId: string, plays: (id: string) => number, now: number = Date.now()): LifeGreeting | null {
  const g = lifeGreeting(placeId, lifeNow(), now, LIFE_GREETINGS);
  return g && plays(g.id) < LIFE_GREETING_PLAYS ? g : null;
}

/**
 * What the ex or a named neighbour says about the learner's break-up in the 7 days after it (core/town/breakup, the approved
 * lines of data/romance/breakup): the ex when the learner stops by them, a neighbour when the learner is near them. Said in
 * their own voice, from a clip. `plays`: how often this browser said a line. Null when nothing is due.
 */
export function breakupGreetingNow(placeId: string, plays: (id: string) => number, now: number = Date.now()): BreakupGreeting | null {
  return breakupGreeting(placeId, lifeNow(), now, plays);
}

/**
 * What the four who feel Max's cold days, a bruised face and Zoe's three days say when the learner stops by (./maxDrama
 * maxGreeting): in their own voice, from a clip. Null when nothing is due.
 */
export function maxGreetingNow(placeId: string, plays: (id: string) => number, now: number = Date.now()): MaxGreeting | null {
  return maxGreeting(placeId, lifeNow(), now, liveMaxClock(now), plays);
}

/** Stories queued for Bay FM in this session (once each: a bulletin heard through drops it, ./radioNews). */
const queued = new Set<string>();

/** Bay FM's news about the learner (public, touching Westbay, fresh): queued once a session for the next bulletin. */
export function queueLifeNews(now: number = Date.now()): void {
  const life = lifeNow();
  for (const s of radioStories(life, now)) {
    if (queued.has(s.id)) continue;
    const item = radioItem(s, RADIO_LIFE, genderOf(life));
    if (item && queueRadioNews(item, now)) queued.add(s.id);
  }
}
